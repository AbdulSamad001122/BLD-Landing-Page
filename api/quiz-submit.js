/*
 * POST /api/quiz-submit  — sends a finished quiz to Kajabi (Vercel Node serverless function).
 *
 * Body (JSON, ≤ 2 KB): { email, first?, code }. The browser sends only the result code; every figure and copy
 * block is recomputed here from the code with computeResult(), so nothing numeric from the browser is trusted.
 *
 * Kajabi calls, in order (see docs/kajabi-setup.md for the API facts and links):
 *   1. POST /v1/oauth/token                      client_credentials → access token (cached in module scope)
 *   2. GET  /v1/forms/{form}                     → site id (cached)
 *   3. GET  /v1/custom_fields?filter[site_id]=   → field title → handle (custom_N) map (cached 10 min)
 *   4. POST /v1/forms/{form}/submit              name, email + custom_N values (fires the form's automations)
 *   5. GET  /v1/contacts?filter[email_contains]= → contact id (exact, case-insensitive email match)
 *   6. PATCH /v1/contacts/{id}                   the same custom_N values again (backup if the submit dropped them)
 *   7. POST /v1/contacts/{id}/relationships/tags the Segment A/B/C tag, LAST, so it can signal "data complete"
 *
 * Credentials only from env (KAJABI_CLIENT_ID, KAJABI_CLIENT_SECRET). Never logs the email, name, token or any
 * Kajabi response body. Responses: { ok: true } or { ok: false, error: '<short code>' }.
 *
 * KAJABI_DRY_RUN=1: only steps 1–3 (reads, plus the tag lookup) run; nothing is submitted, updated or tagged, and the
 * response says what WOULD be sent. Used for local testing (the local /api in vite.config.js turns it on by default).
 */
import { computeResult, MONTHLY_FEE, PROPOSALS, FOCUS } from '../src/quiz/results.js'
import { decode, canonical, resultUrl } from '../src/shared/resultCode.js'
import { PRICE_LINE, NEAR_MISS, FOCUS_AREA, WORKSHOP_LOOP, fill } from '../src/shared/copyBlocks.js'

/* ───────────────────────────── configuration ───────────────────────────── */

// Vercel per-function setting: up to ~7 Kajabi calls with 8 s timeouts and one retry each (60 s is allowed on Hobby)
export const config = { maxDuration: 60 }

/** 'full' = the copy text from copyBlocks.js (placeholders filled); 'name' = the block name, e.g. "Near_Miss 3" */
const TEXT_FORMAT = process.env.KAJABI_TEXT_FORMAT === 'name' ? 'name' : 'full'

const money = (n) => `$${Number(n).toLocaleString('en-US')}`
const text = (full, name) => (TEXT_FORMAT === 'name' ? name : full)

/*
 * Kajabi custom field TITLE (exactly as in Kajabi, matched case-insensitively) → value function.
 * Keys starting with "env:" take the field title from that env var (or ENV_TITLE_DEFAULTS) and are skipped while
 * neither is set.
 * A value of '' is sent as '' so a retaken quiz clears an old value (e.g. Price Line for a "Rarely" answer).
 * ctx = { r: computeResult(answers), answers, code }
 */
export const FIELDS = {
  'Current Clients Count': ({ r }) => String(r.clientCount),
  'Monthly Fee Per Client': ({ answers }) => money(MONTHLY_FEE[answers.calc2]),
  'Proposals Per Win': ({ answers }) => String(PROPOSALS[answers.calc3]),
  'Clients Replaced': ({ r }) => String(r.clientsReplaced),
  'Extra Clients': ({ r }) => String(r.extraClients),
  'Annual Roster': ({ r }) => money(r.rosterAnnual),
  'Proposals Avoided': ({ r }) => String(r.proposalsAvoided),
  'Price Line': ({ r }) => (r.priceLine ? text(fill(PRICE_LINE[r.priceLine], r), `Price_Line ${r.priceLine}`) : ''),
  'Near Miss Story': ({ r }) => (r.nearMiss ? text(fill(NEAR_MISS[r.nearMiss], r), `Near_Miss ${r.nearMiss}`) : ''),
  'Focus Area': ({ r }) => (r.focusArea
    ? text(`${FOCUS_AREA[r.focusArea].name}. ${fill(FOCUS_AREA[r.focusArea].text, r)}`, `Focus_Area ${r.focusArea} (${FOCUS[r.focusArea]})`)
    : ''),
  'Workshop Loop': ({ r }) => (r.workshopLoop ? text(fill(WORKSHOP_LOOP[r.workshopLoop], r), `Workshop_Loop ${r.workshopLoop}`) : ''),
  'env:KAJABI_FIELD_RESULT_CODE': ({ code }) => code,
  'env:KAJABI_FIELD_RESULT_URL': ({ code }) => resultUrl(code, SITE_URL),
  'env:KAJABI_FIELD_SPLIT': ({ email }) => splitGroup(email),
}

/**
 * "0" or "1" for Burhan's subject-line A/B test (Kajabi has no A/B test in sequences, so his automation branches on
 * this field). Taken from a hash of the email, not Math.random(): about half get each, and a person who retakes the
 * quiz stays in the same group instead of being switched to the other subject lines.
 */
export function splitGroup(email) {
  let h = 0x811c9dc5 // FNV-1a
  for (const ch of String(email || '').trim().toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) }
  return String((h >>> 0) % 2)
}

/** field titles used when their env var is unset: the fields Burhan created (shared Kajabi handover doc) */
const ENV_TITLE_DEFAULTS = { KAJABI_FIELD_RESULT_CODE: 'Result Code', KAJABI_FIELD_SPLIT: 'Quiz Emails A/B Split Random' }

const API = 'https://api.kajabi.com'
const DEFAULT_FORM_ID = '2149822428' // "Quiz Takers Form"
const SEGMENT_TAG_ENV = { A: 'KAJABI_TAG_SEGMENT_A', B: 'KAJABI_TAG_SEGMENT_B', C: 'KAJABI_TAG_SEGMENT_C' }
/** the tag names Burhan created (shared Kajabi handover doc); a KAJABI_TAG_SEGMENT_* env var overrides them */
export const SEGMENT_TAG_DEFAULTS = {
  KAJABI_TAG_SEGMENT_A: 'Quiz Taker Segment A', KAJABI_TAG_SEGMENT_B: 'Quiz Taker Segment B', KAJABI_TAG_SEGMENT_C: 'Quiz Taker Segment C',
}
const segmentTag = (env) => process.env[env] || SEGMENT_TAG_DEFAULTS[env]
const NAME_FALLBACK = 'Friend' // Kajabi's form submit requires a name; used only when the quiz sent no first name

const MAX_BODY = 2048
const CALL_TIMEOUT_MS = 8000
const RATE_LIMIT = 20 // (shared office / event Wi-Fi sits behind one IP) requests per IP per window (best-effort: per warm instance only)
const RATE_WINDOW_MS = 60_000
const HANDLES_TTL_MS = 10 * 60_000
const TOKEN_EARLY_MS = 60_000 // refresh the token this long before Kajabi says it expires

const LIVE_HOST = 'biglogodeals.vercel.app'
// the public site address used in emailed links; set SITE_URL (e.g. https://quiz.example.com) when a custom domain
// goes live. Its host is also accepted by the origin check. Keep the vercel.app alias working so old links still open.
const SITE_URL = (process.env.SITE_URL || `https://${LIVE_HOST}`).replace(/\/+$/, '')
// Previews are allowed by exact host only (VERCEL_URL / VERCEL_BRANCH_URL of the running deployment, or
// KAJABI_ALLOWED_HOSTS): a pattern like biglogodeals-*.vercel.app would also match anyone's project named "biglogodeals-x".
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/* ───────────────────────────── module state (per warm instance) ───────────────────────────── */

let token = null // { value, expiresAt }
let tokenPending = null // one shared token request while several cold requests arrive together
let siteId = null
let handles = null // { map: Map(lowerTitle → handle), at }
const tagIds = new Map() // lower tag name → { id, at } (only when a KAJABI_TAG_SEGMENT_* env var holds a name)
const hits = new Map() // ip → [timestamps]
let backoffMs = 500

/** test hooks: reset caches and make retries instant. Not used in production. */
export const _test = {
  reset() { token = null; tokenPending = null; siteId = null; handles = null; tagIds.clear(); hits.clear() },
  setBackoff(ms) { backoffMs = ms },
}

/* ───────────────────────────── handler ───────────────────────────── */

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, 'method_not_allowed')
  }
  if (!originAllowed(req.headers)) return send(res, 403, 'forbidden_origin')
  if (!rateOk(clientIp(req))) return send(res, 429, 'rate_limited')

  let body
  try {
    body = await readBody(req)
  } catch (e) {
    return send(res, e.status || 400, e.code || 'bad_body')
  }

  const email = typeof body.email === 'string' ? body.email.trim() : ''
  if (!validEmail(email)) return send(res, 400, 'invalid_email')
  // cut by characters, not UTF-16 units, so an emoji is never split in half
  const first = typeof body.first === 'string' ? Array.from(body.first.replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, 80).join('').trim() : ''
  const answers = decode(body.code)
  const r = answers && computeResult(answers)
  if (!r) return send(res, 400, 'invalid_code')
  const code = canonical(body.code) // the same form decode() accepted, so Kajabi stores a clean code

  const clientId = process.env.KAJABI_CLIENT_ID
  const clientSecret = process.env.KAJABI_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    console.error('[quiz-submit] KAJABI_CLIENT_ID / KAJABI_CLIENT_SECRET not set: contact not sent to Kajabi')
    return send(res, 503, 'not_configured')
  }

  try {
    const dry = await sync({ clientId, clientSecret, email, first, answers, r, code })
    return res.status(200).json(dry ? { ok: true, dryRun: true, ...dry } : { ok: true })
  } catch (e) {
    // step + HTTP status only: never the email, name, token or Kajabi's body
    console.error(`[quiz-submit] kajabi ${e.step || 'unknown'} failed${e.status ? ` (HTTP ${e.status})` : ''}${e.kind ? ` (${e.kind})` : ''}`)
    return send(res, 502, e.step ? `kajabi_${e.step}` : 'kajabi_failed')
  }
}

function send(res, status, error) {
  return res.status(status).json({ ok: false, error })
}

/* ───────────────────────────── the Kajabi sequence ───────────────────────────── */

async function sync({ clientId, clientSecret, email, first, answers, r, code }) {
  const formId = process.env.KAJABI_FORM_ID || DEFAULT_FORM_ID
  const auth = { clientId, clientSecret }

  if (!siteId) {
    const form = await kajabi(auth, 'form', 'GET', `/v1/forms/${encodeURIComponent(formId)}`)
    siteId = form?.data?.relationships?.site?.data?.id
    if (!siteId) throw fail('form')
  }

  const map = await fieldHandles(auth)
  const custom = {}
  const sent = {} // title → handle (dry-run report)
  const missing = []
  const ctx = { r, answers, code, email }
  for (const [key, fn] of Object.entries(FIELDS)) {
    const title = key.startsWith('env:') ? (process.env[key.slice(4)] || ENV_TITLE_DEFAULTS[key.slice(4)]) : key
    if (!title) continue // env-named field not configured yet
    const handle = map.get(title.trim().toLowerCase())
    if (!handle) { console.warn(`[quiz-submit] no Kajabi custom field titled "${title}", skipped`); missing.push(title); continue }
    custom[handle] = fn(ctx)
    sent[title] = handle
  }

  const tagEnv = SEGMENT_TAG_ENV[r.segment]

  if (process.env.KAJABI_DRY_RUN === '1') {
    let tagId = null
    let tagError
    try {
      tagId = await segmentTagId(auth, segmentTag(tagEnv), tagEnv)
    } catch (e) {
      if (e.step !== 'tag_lookup') throw e
      tagError = `no Kajabi tag named "${String(segmentTag(tagEnv)).trim()}" (${tagEnv})` // still report the fields
    }
    console.log(`[quiz-submit] dry run: ${Object.keys(custom).length} fields mapped, ${missing.length} missing, segment ${r.segment} tag ${tagId || 'not set'}; nothing sent`)
    return {
      form: formId,
      fields: Object.fromEntries(Object.entries(sent).map(([t, h]) => [t, { handle: h, value: custom[h] }])),
      missingFields: missing,
      segment: r.segment,
      tag: tagId || null,
      ...(tagError ? { tagError } : {}),
    }
  }

  // not retried on 5xx: Kajabi may have processed it before failing, and a second submit re-fires its automations
  const submit = (attrs) => kajabi(auth, 'submit', 'POST', `/v1/forms/${encodeURIComponent(formId)}/submit`, {
    data: { type: 'form_submissions', attributes: { name: first || NAME_FALLBACK, email, ...attrs } },
  }, { retry5xx: false })
  try {
    await submit(custom)
  } catch (e) {
    // Kajabi refused the submit (nothing ran), e.g. a field value it would not accept: keep the lead by submitting
    // name + email only; the PATCH below then writes the fields (a bad field fails only that step)
    if (e.step !== 'submit' || (e.status !== 400 && e.status !== 422) || !Object.keys(custom).length) throw e
    console.warn(`[quiz-submit] kajabi submit refused with fields (HTTP ${e.status}); retrying with name and email only`)
    await submit({})
  }

  const contactId = await findContact(auth, email)
  if (!contactId) throw fail('contact')

  if (Object.keys(custom).length) {
    await kajabi(auth, 'update', 'PATCH', `/v1/contacts/${encodeURIComponent(contactId)}`, {
      data: { type: 'contacts', id: String(contactId), attributes: custom },
    })
  }

  // looked up only now, after the contact and its fields are saved: a wrong tag name must not lose the lead
  const tagId = await segmentTagId(auth, segmentTag(tagEnv), tagEnv)
  if (!tagId) console.error(`[quiz-submit] ${tagEnv} is not set: contact saved without a segment tag, so no results email is triggered`)
  if (tagId) {
    await kajabi(auth, 'tag', 'POST', `/v1/contacts/${encodeURIComponent(contactId)}/relationships/tags`, {
      data: [{ type: 'contact_tags', id: String(tagId) }],
    })
  }
}

/**
 * a KAJABI_TAG_SEGMENT_* value → tag id. Digits are used as the id; anything else is the tag's NAME as Burhan typed it
 * in Kajabi, looked up once (exact, case-insensitive) and cached. An unknown name fails the request (step tag_lookup)
 * so the Vercel log shows it, instead of silently sending no tag (the tag is what triggers the results email).
 */
async function segmentTagId(auth, value, envName) {
  const v = String(value || '').trim()
  if (!v) return null
  if (/^\d+$/.test(v)) return v
  const want = v.toLowerCase()
  const cached = tagIds.get(want)
  if (cached && Date.now() - cached.at < HANDLES_TTL_MS) return cached.id
  for (let page = 1; page <= 5; page++) {
    const q = `filter[site_id]=${encodeURIComponent(siteId)}&filter[name_cont]=${encodeURIComponent(v)}&page[number]=${page}&page[size]=100`
    const out = await kajabi(auth, 'tag_lookup', 'GET', `/v1/contact_tags?${q}`)
    const hit = (out?.data || []).find((t) => String(t?.attributes?.name || '').trim().toLowerCase() === want)
    if (hit?.id) { tagIds.set(want, { id: String(hit.id), at: Date.now() }); return String(hit.id) }
    const total = out?.meta?.total_pages
    if (!total || page >= total) break
  }
  console.error(`[quiz-submit] ${envName}: no Kajabi tag named "${v}"`)
  throw fail('tag_lookup')
}

async function fieldHandles(auth) {
  if (handles && Date.now() - handles.at < HANDLES_TTL_MS) return handles.map
  const map = new Map()
  for (let page = 1; page <= 5; page++) {
    const q = `filter[site_id]=${encodeURIComponent(siteId)}&page[number]=${page}&page[size]=100`
    const out = await kajabi(auth, 'fields', 'GET', `/v1/custom_fields?${q}`)
    for (const f of out?.data || []) {
      const t = f?.attributes?.title, h = f?.attributes?.handle
      if (f?.attributes?.archived === true) continue // an archived field may share a live field's title
      if (typeof t === 'string' && typeof h === 'string') map.set(t.trim().toLowerCase(), h)
    }
    const total = out?.meta?.total_pages
    if (!total || page >= total) break
  }
  handles = { map, at: Date.now() }
  return map
}

/**
 * the contact id for this exact email. Kajabi has no exact-email filter, only email_contains, so other contacts
 * whose email contains this one can come back too: page through up to 3 × 100. The form submit may create the
 * contact a moment later, so the whole search is tried 3 times.
 */
async function findContact(auth, email) {
  const want = email.toLowerCase()
  for (let i = 0; i < 3; i++) {
    if (i) await sleep(backoffMs * 2)
    for (let page = 1; page <= 3; page++) {
      const q = `filter[site_id]=${encodeURIComponent(siteId)}&filter[email_contains]=${encodeURIComponent(email)}&page[number]=${page}&page[size]=100`
      const out = await kajabi(auth, 'contact', 'GET', `/v1/contacts?${q}`)
      const list = out?.data || []
      const hit = list.find((c) => String(c?.attributes?.email || '').toLowerCase() === want)
      if (hit?.id) return hit.id
      const total = out?.meta?.total_pages
      if (list.length < 100 || !total || page >= total) break
    }
  }
  return null
}

/* ───────────────────────────── HTTP plumbing ───────────────────────────── */

async function getToken(auth, force = false) {
  if (!force && token && Date.now() < token.expiresAt) return token.value
  // concurrent requests share one token request instead of each fetching (and possibly invalidating) their own
  if (!tokenPending) tokenPending = fetchToken(auth).finally(() => { tokenPending = null })
  return tokenPending
}

async function fetchToken({ clientId, clientSecret }) {
  const res = await call('POST', `${API}/v1/oauth/token`, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: clientId, client_secret: clientSecret }).toString(),
  }, 'auth')
  const out = await res.json().catch(() => null)
  if (!out?.access_token) throw fail('auth', res.status)
  const life = Number(out.expires_in) > 0 ? Number(out.expires_in) * 1000 : 3600_000
  token = { value: out.access_token, expiresAt: Date.now() + Math.max(life - TOKEN_EARLY_MS, life / 2) }
  return token.value
}

/** one authenticated JSON:API call; a 401 refreshes the token once */
async function kajabi(auth, step, method, path, body, { retry5xx = true } = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const bearer = await getToken(auth, attempt > 0)
    const res = await call(method, `${API}${path}`, {
      headers: {
        Authorization: `Bearer ${bearer}`,
        Accept: 'application/vnd.api+json',
        ...(body ? { 'Content-Type': 'application/vnd.api+json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    }, step, retry5xx)
    if (res.status === 401 && attempt === 0) { if (token?.value === bearer) token = null; continue }
    if (!res.ok) throw fail(step, res.status)
    if (res.status === 204) return null
    return res.json().catch(() => null)
  }
  throw fail(step, 401)
}

/**
 * fetch with a timeout and one retry on 429 (Kajabi refused it, so nothing happened) and, unless retry5xx is false,
 * on 5xx. Never retried on a timeout, so a slow submit is not sent twice.
 */
async function call(method, url, init, step, retry5xx = true) {
  for (let attempt = 0; ; attempt++) {
    let res
    try {
      res = await fetch(url, { method, ...init, signal: AbortSignal.timeout(CALL_TIMEOUT_MS) })
    } catch (e) {
      throw fail(step, 0, e?.name === 'TimeoutError' ? 'timeout' : 'network')
    }
    if ((res.status === 429 || (retry5xx && res.status >= 500)) && attempt === 0) {
      const after = Number(res.headers?.get?.('retry-after'))
      await sleep(after > 0 && after <= 3 ? after * 1000 : backoffMs)
      continue
    }
    return res
  }
}

function fail(step, status, kind) {
  const e = new Error(`kajabi ${step}`)
  e.step = step; e.status = status; e.kind = kind
  return e
}

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))

/* ───────────────────────────── request checks ───────────────────────────── */

function hostOf(value) {
  try { return new URL(value).host.toLowerCase() } catch { return null }
}

function originAllowed(headers) {
  const host = hostOf(headers.origin) || hostOf(headers.referer)
  if (!host) return false
  const name = host.replace(/:\d+$/, '')
  if (name === LIVE_HOST || LOCAL_HOSTS.has(name)) return true
  // Vercel's own system env vars for this deployment, plus any extra hosts (e.g. a custom domain later)
  const extra = [hostOf(SITE_URL), process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, ...(process.env.KAJABI_ALLOWED_HOSTS || '').split(',')]
  return extra.some((h) => h && h.trim().toLowerCase() === name)
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  const ip = (Array.isArray(fwd) ? fwd[0] : fwd || '').split(',')[0].trim()
  return ip || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
}

function rateOk(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS)
  if (list.length >= RATE_LIMIT) { hits.set(ip, list); return false }
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(k)
    if (hits.size > 10000) hits.clear() // flood of distinct IPs: drop the history rather than grow without bound
  }
  return true
}

function validEmail(e) {
  return e.length >= 6 && e.length <= 254 && /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[a-z0-9-]{2,}$/i.test(e)
}

/** the JSON body as an object, whether Vercel already parsed it or not; ≤ MAX_BODY bytes */
async function readBody(req) {
  const err = (status, code) => Object.assign(new Error(code), { status, code })
  if (Number(req.headers['content-length']) > MAX_BODY) throw err(413, 'body_too_large')
  // JSON (or fetch's default text/plain) only; form-encoded / multipart bodies are refused. The real cross-site
  // guard is the exact-host Origin check above, which a browser page cannot forge.
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
  if (type && type !== 'application/json' && type !== 'text/plain') throw err(415, 'unsupported_media_type')

  let raw
  let parsed
  try { parsed = req.body } catch { throw err(400, 'bad_json') } // Vercel's lazy parser throws on invalid JSON
  if (parsed === undefined || parsed === null) {
    const parts = []
    let size = 0
    for await (const chunk of req) {
      const b = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : Buffer.from(chunk)
      size += b.length
      if (size > MAX_BODY) throw err(413, 'body_too_large')
      parts.push(b)
    }
    raw = Buffer.concat(parts).toString('utf8') // decoded once, so a character split across chunks stays whole
  } else if (typeof parsed === 'string' || Buffer.isBuffer(parsed)) {
    raw = String(parsed)
  }
  if (raw !== undefined) {
    if (Buffer.byteLength(raw) > MAX_BODY) throw err(413, 'body_too_large')
    try { parsed = JSON.parse(raw) } catch { throw err(400, 'bad_json') }
  } else if (Buffer.byteLength(JSON.stringify(parsed) || '') > MAX_BODY) {
    throw err(413, 'body_too_large')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw err(400, 'bad_json')
  return parsed
}
