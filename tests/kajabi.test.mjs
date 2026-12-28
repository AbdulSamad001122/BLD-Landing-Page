// node tests/kajabi.test.mjs : api/quiz-submit.js against a mocked Kajabi (no network, no real credentials)
import assert from 'node:assert/strict'
import { encode } from '../src/shared/resultCode.js'
import { PRICE_LINE, NEAR_MISS, FOCUS_AREA, WORKSHOP_LOOP } from '../src/shared/copyBlocks.js'

const EMAIL = 'pat.tester+quiz@example.com'
const FIRST = 'Pat'

// every console line the function writes, so we can prove the email/name never appear
const logged = []
for (const k of ['log', 'info', 'warn', 'error', 'debug']) {
  console[k] = ((orig) => (...a) => { logged.push(a.map(String).join(' ')); if (k === 'log') orig(...a) })(console[k])
}
const out = (...a) => process.stdout.write(a.join(' ') + '\n')

/* ---------- fake Kajabi ---------- */
const FIELD_TITLES = ['Current Clients Count', 'Monthly Fee Per Client', 'Proposals Per Win', 'Clients Replaced', 'Extra Clients',
  'Annual Roster', 'Proposals Avoided', 'Price Line', 'Near Miss Story', 'Focus Area', 'Workshop Loop', 'Result Code', 'Results Link', 'Split Group']
const HANDLE = Object.fromEntries(FIELD_TITLES.map((t, i) => [t, `custom_${i + 1}`]))

let calls = []
let script = {} // per-route overrides: key → array of statuses to return first
const json = (status, body, headers = {}) => new Response(body === undefined ? null : JSON.stringify(body), { status, headers })

globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url)
  const key = `${init.method} ${u.pathname}`
  const body = init.body
  calls.push({ key, url: u, init, body })
  const forced = script[key]?.shift()
  if (forced) return json(forced, { errors: [{ status: String(forced), title: 'boom', detail: `secret detail for ${EMAIL}` }] })

  if (key === 'POST /v1/oauth/token') return json(200, { access_token: 'tok-' + calls.length, refresh_token: 'r', token_type: 'Bearer', expires_in: 7200 })
  if (key === 'GET /v1/forms/2149822428') return json(200, { data: { id: '2149822428', type: 'forms', relationships: { site: { data: { id: '77', type: 'sites' } } } } })
  if (key === 'GET /v1/custom_fields') return json(200, {
    data: FIELD_TITLES.map((t, i) => ({ id: String(i), type: 'custom_fields', attributes: { handle: HANDLE[t], title: t, type: 'TextField', required: false } })),
    meta: { total_pages: 1 },
  })
  if (key === 'POST /v1/forms/2149822428/submit') return json(201, { data: { id: '1', type: 'form_submissions', relationships: { site: { data: { id: '77' } } } } })
  if (key === 'GET /v1/contacts') return json(200, { data: [
    { id: '900', type: 'contacts', attributes: { email: 'other' + EMAIL } },
    { id: '901', type: 'contacts', attributes: { email: EMAIL.toUpperCase() } },
  ] })
  if (key === 'PATCH /v1/contacts/901') return json(200, { data: { id: '901', type: 'contacts' } })
  if (key === 'POST /v1/contacts/901/relationships/tags') return json(200, { data: [] })
  if (key === 'GET /v1/contact_tags') return json(200, { data: [
    { id: '700', type: 'contact_tags', attributes: { name: 'BLD Quiz - Segment A (old)' } },
    { id: '777', type: 'contact_tags', attributes: { name: 'BLD Quiz - Segment A' } },
    { id: '888', type: 'contact_tags', attributes: { name: 'Quiz Taker Segment A' } },
  ], meta: { total_pages: 1 } })
  return json(404, { errors: [{ status: '404' }] })
}

/* ---------- fake Vercel req/res ---------- */
function req({ method = 'POST', body, origin = 'https://biglogodeals.vercel.app', ip = '1.1.1.1', headers = {} } = {}) {
  return { method, body, headers: { 'x-forwarded-for': ip, ...(origin ? { origin } : {}), ...headers } }
}
function res() {
  const r = { statusCode: 0, headers: {}, payload: undefined }
  r.setHeader = (k, v) => { r.headers[k.toLowerCase()] = v }
  r.status = (c) => { r.statusCode = c; return r }
  r.json = (p) => { r.payload = p; return r }
  return r
}

/* ---------- env ---------- */
const ENV = {
  KAJABI_CLIENT_ID: 'test-id', KAJABI_CLIENT_SECRET: 'test-secret',
  KAJABI_FIELD_RESULT_CODE: 'Result Code', KAJABI_FIELD_RESULT_URL: 'Results Link',
  KAJABI_TAG_SEGMENT_A: '501', KAJABI_TAG_SEGMENT_B: '502', KAJABI_TAG_SEGMENT_C: '503',
}
Object.assign(process.env, ENV)
for (const k of ['KAJABI_FORM_ID', 'KAJABI_TEXT_FORMAT', 'KAJABI_ALLOWED_HOSTS', 'VERCEL_URL', 'VERCEL_BRANCH_URL']) delete process.env[k]

const mod = await import('../api/quiz-submit.js')
const handler = mod.default
mod._test.setBackoff(0)
let ipN = 0
const freshIp = () => `10.0.0.${++ipN}`
async function run(opts = {}) {
  const r = res()
  await handler(req({ ip: freshIp(), ...opts }), r)
  return r
}
const fresh = () => { calls = []; script = {}; mod._test.reset() }
const only = (key) => calls.filter((c) => c.key === key)

// Example 1 of the doc: calc1 B, calc2 A, calc3 B → Clients Replaced 11, Extra Clients 5, Annual Roster $90,000, Proposals Avoided 44.
// Segment A (q2 A), Price Line 1 (calc4 C), Near_Miss 3 (calc6 A + calc7 C), Focus/Workshop 1.
const EX1 = encode({ q2: 'A', calc1: 'B', calc2: 'A', calc3: 'B', calc4: 'C', calc5: 'A', calc6: 'A', calc7: 'C' })
// Segment C, c5 D → focus 1; calc4 A → no price line; calc6 C + calc5 C → Near_Miss 7 with a LOGO_BAR
const SEGC = encode({ q2: 'D', c5: 'D', calc1: 'A', calc2: 'D', calc3: 'A', calc4: 'A', calc5: 'C', calc6: 'C' })
assert.ok(EX1 && SEGC)

let passed = 0
async function test(name, fn) { fresh(); await fn(); passed++; out('  ok -', name) }

await test('happy path: token once, every mapped field with the right value, tag for segment A', async () => {
  const r = await run({ body: { email: EMAIL, first: '  Pat  ', code: EX1.toLowerCase() } })
  assert.equal(r.statusCode, 200); assert.deepEqual(r.payload, { ok: true })
  assert.equal(only('POST /v1/oauth/token').length, 1)
  const tok = only('POST /v1/oauth/token')[0]
  assert.equal(tok.init.headers['Content-Type'], 'application/x-www-form-urlencoded')
  assert.deepEqual(Object.fromEntries(new URLSearchParams(tok.body)), { grant_type: 'client_credentials', client_id: 'test-id', client_secret: 'test-secret' })

  const sub = only('POST /v1/forms/2149822428/submit')
  assert.equal(sub.length, 1)
  assert.equal(sub[0].init.headers['Content-Type'], 'application/vnd.api+json')
  assert.match(sub[0].init.headers.Authorization, /^Bearer tok-/)
  const sent = JSON.parse(sub[0].body)
  assert.equal(sent.data.type, 'form_submissions')
  const a = sent.data.attributes
  const v = (t) => a[HANDLE[t]]
  assert.equal(a.name, 'Pat'); assert.equal(a.email, EMAIL)
  assert.equal(v('Current Clients Count'), '6')
  assert.equal(v('Monthly Fee Per Client'), '$1,250')
  assert.equal(v('Proposals Per Win'), '4')
  assert.equal(v('Clients Replaced'), '11')
  assert.equal(v('Extra Clients'), '5')
  assert.equal(v('Annual Roster'), '$90,000')
  assert.equal(v('Proposals Avoided'), '44')
  assert.equal(v('Price Line'), PRICE_LINE[1])
  assert.equal(v('Near Miss Story'), NEAR_MISS[3])
  assert.equal(v('Focus Area'), `ATTRACT. ${FOCUS_AREA[1].text}`)
  assert.equal(v('Workshop Loop'), WORKSHOP_LOOP[1])
  assert.equal(v('Result Code'), EX1)
  assert.equal(v('Results Link'), `https://biglogodeals.vercel.app/result?r=${EX1}`)
  assert.equal(Object.keys(a).length, 2 + FIELD_TITLES.length - 1) // all but Split Group (KAJABI_FIELD_SPLIT unset)

  const look = only('GET /v1/contacts')[0].url.searchParams
  assert.equal(look.get('filter[site_id]'), '77'); assert.equal(look.get('filter[email_contains]'), EMAIL)
  const patch = JSON.parse(only('PATCH /v1/contacts/901')[0].body) // exact-email match, not contact 900
  assert.deepEqual(patch.data, { type: 'contacts', id: '901', attributes: Object.fromEntries(Object.entries(a).filter(([k]) => k.startsWith('custom_'))) })
  const tag = only('POST /v1/contacts/901/relationships/tags')
  assert.equal(tag.length, 1); assert.deepEqual(JSON.parse(tag[0].body), { data: [{ type: 'contact_tags', id: '501' }] })
  assert.equal(calls.at(-1).key, 'POST /v1/contacts/901/relationships/tags') // tag is the last call
})

await test('token, site and field handles are reused across calls; segment C gets its tag', async () => {
  await run({ body: { email: EMAIL, code: EX1 } })
  calls = []
  const r = await run({ body: { email: EMAIL, code: SEGC } })
  assert.equal(r.statusCode, 200)
  assert.equal(only('POST /v1/oauth/token').length, 0)
  assert.equal(only('GET /v1/forms/2149822428').length, 0)
  assert.equal(only('GET /v1/custom_fields').length, 0)
  assert.deepEqual(JSON.parse(only('POST /v1/contacts/901/relationships/tags')[0].body).data[0].id, '503')
  const a = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes
  assert.equal(a.name, 'Friend') // no first name sent
  assert.equal(a[HANDLE['Price Line']], '') // "Rarely" → empty, clears an old value
  assert.equal(a[HANDLE['Near Miss Story']], NEAR_MISS[7].replace('[LOGO_BAR]', 'a recognizable national brand'))
  assert.equal(a[HANDLE['Focus Area']], `ATTRACT. ${FOCUS_AREA[1].text}`)
})

await test("TEXT_FORMAT 'name' sends block names", async () => {
  process.env.KAJABI_TEXT_FORMAT = 'name'
  const m = await import('../api/quiz-submit.js?name')
  m._test.setBackoff(0)
  const r = res()
  await m.default(req({ ip: freshIp(), body: { email: EMAIL, code: EX1 } }), r)
  delete process.env.KAJABI_TEXT_FORMAT
  assert.equal(r.statusCode, 200)
  const a = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes
  assert.equal(a[HANDLE['Price Line']], 'Price_Line 1')
  assert.equal(a[HANDLE['Near Miss Story']], 'Near_Miss 3')
  assert.equal(a[HANDLE['Focus Area']], 'Focus_Area 1 (Attract)')
  assert.equal(a[HANDLE['Workshop Loop']], 'Workshop_Loop 1')
  assert.equal(a[HANDLE['Clients Replaced']], '11')
})

await test('unset env: optional fields skipped, "Result Code" and Burhan\'s tag names ("Quiz Taker Segment A") used by default', async () => {
  for (const k of ['KAJABI_FIELD_RESULT_CODE', 'KAJABI_FIELD_RESULT_URL', 'KAJABI_TAG_SEGMENT_A']) delete process.env[k]
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  Object.assign(process.env, ENV)
  assert.equal(r.statusCode, 200)
  const a = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes
  assert.equal(a[HANDLE['Result Code']], EX1); assert.equal(a[HANDLE['Results Link']], undefined)
  assert.equal(a[HANDLE['Split Group']], undefined)
  assert.equal(JSON.parse(only('POST /v1/contacts/901/relationships/tags')[0].body).data[0].id, '888')
})

await test('405 for non-POST', async () => {
  const r = await run({ method: 'GET' })
  assert.equal(r.statusCode, 405); assert.equal(r.headers.allow, 'POST'); assert.deepEqual(r.payload, { ok: false, error: 'method_not_allowed' })
  assert.equal(calls.length, 0)
})

await test('400 for a bad code', async () => {
  for (const code of [undefined, '', 'nope', EX1.slice(0, -1) + (EX1.endsWith('A') ? 'B' : 'A'), 42]) {
    const r = await run({ body: { email: EMAIL, code } })
    assert.equal(r.statusCode, 400, String(code)); assert.deepEqual(r.payload, { ok: false, error: 'invalid_code' })
  }
  assert.equal(calls.length, 0)
})

await test('400 for a bad email', async () => {
  for (const email of [undefined, '', 'pat', 'pat@', '@x.com', 'pat@x', 'p at@x.com', 'a'.repeat(250) + '@x.com', 7]) {
    const r = await run({ body: { email, code: EX1 } })
    assert.equal(r.statusCode, 400, String(email)); assert.deepEqual(r.payload, { ok: false, error: 'invalid_email' })
  }
  assert.equal(calls.length, 0)
})

await test('400 bad JSON, 413 oversized body', async () => {
  assert.equal((await run({ body: '{nope' })).payload.error, 'bad_json')
  assert.equal((await run({ body: [1] })).payload.error, 'bad_json')
  const big = await run({ body: { email: EMAIL, code: EX1, pad: 'x'.repeat(3000) } })
  assert.equal(big.statusCode, 413)
  assert.equal((await run({ body: { email: EMAIL, code: EX1 }, headers: { 'content-length': '5000' } })).statusCode, 413)
  // a raw (unparsed) stream body works too
  const stream = req({ ip: freshIp(), body: undefined })
  stream[Symbol.asyncIterator] = async function* () { yield Buffer.from(JSON.stringify({ email: EMAIL, code: EX1 })) }
  const r = res(); await handler(stream, r)
  assert.equal(r.statusCode, 200)
})

await test('503 not_configured without credentials, and no Kajabi call', async () => {
  delete process.env.KAJABI_CLIENT_SECRET
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  Object.assign(process.env, ENV)
  assert.equal(r.statusCode, 503); assert.deepEqual(r.payload, { ok: false, error: 'not_configured' })
  assert.equal(calls.length, 0)
})

await test('Kajabi 500 on submit: NOT retried (no double automations), { ok:false } without Kajabi’s body', async () => {
  script['POST /v1/forms/2149822428/submit'] = [500]
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(r.statusCode, 502); assert.deepEqual(r.payload, { ok: false, error: 'kajabi_submit' })
  assert.equal(only('POST /v1/forms/2149822428/submit').length, 1)
  assert.equal(only('PATCH /v1/contacts/901').length, 0)
})

await test('429 on submit is retried once and succeeds', async () => {
  script['POST /v1/forms/2149822428/submit'] = [429]
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(r.statusCode, 200); assert.equal(only('POST /v1/forms/2149822428/submit').length, 2)
})

await test('Kajabi 500 on other calls: retried once, then { ok:false }', async () => {
  script['PATCH /v1/contacts/901'] = [502]
  const ok = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(ok.statusCode, 200); assert.equal(only('PATCH /v1/contacts/901').length, 2)
  fresh()
  script['GET /v1/custom_fields'] = [500, 503]
  const bad = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(bad.statusCode, 502); assert.deepEqual(bad.payload, { ok: false, error: 'kajabi_fields' })
  assert.equal(only('GET /v1/custom_fields').length, 2)
  assert.equal(only('POST /v1/forms/2149822428/submit').length, 0)
})

await test('concurrent cold requests share one token request', async () => {
  const rs = await Promise.all(Array.from({ length: 5 }, () => run({ body: { email: EMAIL, code: EX1 } })))
  assert.ok(rs.every((r) => r.statusCode === 200))
  assert.equal(only('POST /v1/oauth/token').length, 1)
})

await test('archived custom fields are ignored; contact found on a later page', async () => {
  const realFetch = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    const u = new URL(url)
    if (u.pathname === '/v1/custom_fields') {
      calls.push({ key: 'GET /v1/custom_fields' })
      return json(200, { data: [
        { attributes: { handle: 'custom_99', title: 'Clients Replaced', archived: true } },
        ...FIELD_TITLES.map((t) => ({ attributes: { handle: HANDLE[t], title: t, archived: false } })),
        { attributes: { handle: 'custom_98', title: 'Annual Roster', archived: true } },
      ], meta: { total_pages: 1 } })
    }
    if (u.pathname === '/v1/contacts' && init.method === 'GET') {
      calls.push({ key: 'GET /v1/contacts', url: u })
      const page = Number(u.searchParams.get('page[number]'))
      const filler = Array.from({ length: 100 }, (_, i) => ({ id: String(i), attributes: { email: 'x' + i + EMAIL } }))
      return json(200, { data: page === 1 ? filler : [{ id: '901', attributes: { email: EMAIL } }], meta: { total_pages: 2 } })
    }
    return realFetch(url, init)
  }
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  globalThis.fetch = realFetch
  assert.equal(r.statusCode, 200)
  const a = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes
  assert.equal(a.custom_99, undefined); assert.equal(a.custom_98, undefined)
  assert.equal(a[HANDLE['Clients Replaced']], '11'); assert.equal(a[HANDLE['Annual Roster']], '$90,000')
  assert.equal(only('GET /v1/contacts').length, 2)
  assert.equal(only('PATCH /v1/contacts/901').length, 1)
})

await test('name: cut at 80 characters without splitting an emoji; multibyte stream chunks decode whole', async () => {
  const long = 'a'.repeat(79) + '😀😀'
  await run({ body: { email: EMAIL, first: long, code: EX1 } })
  const name = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes.name
  assert.equal(name, 'a'.repeat(79) + '😀'); assert.ok(name.isWellFormed())
  fresh()
  const bytes = Buffer.from(JSON.stringify({ email: EMAIL, first: 'José', code: EX1 }))
  const cut = bytes.indexOf(Buffer.from('é')) + 1 // split inside the two-byte é
  const stream = req({ ip: freshIp(), body: undefined })
  stream[Symbol.asyncIterator] = async function* () { yield bytes.subarray(0, cut); yield bytes.subarray(cut) }
  const r = res(); await handler(stream, r)
  assert.equal(r.statusCode, 200)
  assert.equal(JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes.name, 'José')
})

await test('415 for form-encoded or multipart bodies', async () => {
  for (const type of ['application/x-www-form-urlencoded', 'multipart/form-data; boundary=x']) {
    const r = await run({ body: { email: EMAIL, code: EX1 }, headers: { 'content-type': type } })
    assert.equal(r.statusCode, 415, type); assert.equal(r.payload.error, 'unsupported_media_type')
  }
  assert.equal((await run({ body: { email: EMAIL, code: EX1 }, headers: { 'content-type': 'application/json; charset=utf-8' } })).statusCode, 200)
  assert.equal((await run({ body: JSON.stringify({ email: EMAIL, code: EX1 }), headers: { 'content-type': 'text/plain;charset=UTF-8' } })).statusCode, 200)
})

await test('expired token (401) is refreshed once', async () => {
  await run({ body: { email: EMAIL, code: EX1 } })
  calls = []
  script['POST /v1/forms/2149822428/submit'] = [401]
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(r.statusCode, 200); assert.equal(only('POST /v1/oauth/token').length, 1)
})

await test('origin rejected (403) for other sites and missing Origin/Referer', async () => {
  for (const origin of ['https://evil.example', 'https://biglogodeals.vercel.app.evil.example', 'https://someone-else.vercel.app',
    'https://biglogodeals-attacker.vercel.app', 'https://biglogodeals.vercel.app@evil.example', null]) {
    const r = await run({ origin, body: { email: EMAIL, code: EX1 } })
    assert.equal(r.statusCode, 403, String(origin)); assert.deepEqual(r.payload, { ok: false, error: 'forbidden_origin' })
  }
  assert.equal(calls.length, 0)
  // previews: only this deployment's own hosts (Vercel system env) or listed extra hosts
  process.env.VERCEL_URL = 'biglogodeals-abc123-nomads.vercel.app'
  process.env.VERCEL_BRANCH_URL = 'biglogodeals-git-wt-kajabi-api-nomads.vercel.app'
  process.env.KAJABI_ALLOWED_HOSTS = 'quiz.example.com, other.example.com'
  for (const origin of ['http://localhost:5180', 'https://BIGLOGODEALS.vercel.app', 'https://biglogodeals-git-wt-kajabi-api-nomads.vercel.app',
    'https://biglogodeals-abc123-nomads.vercel.app', 'https://quiz.example.com', 'https://other.example.com']) {
    assert.notEqual((await run({ origin, body: {} })).statusCode, 403, origin)
  }
  assert.equal((await run({ origin: 'https://biglogodeals-zzz999-nomads.vercel.app', body: {} })).statusCode, 403)
  for (const k of ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'KAJABI_ALLOWED_HOSTS']) delete process.env[k]
  const viaReferer = await run({ origin: null, headers: { referer: 'https://biglogodeals.vercel.app/quiz' }, body: {} })
  assert.equal(viaReferer.statusCode, 400)
})

await test('rate limit: 21st request from one IP within a minute gets 429', async () => {
  const codes = []
  for (let i = 0; i < 21; i++) {
    const r = res(); await handler(req({ ip: '9.9.9.9', body: { email: 'bad' } }), r); codes.push(r.statusCode)
  }
  assert.deepEqual(codes, [...Array(20).fill(400), 429])
  const other = res(); await handler(req({ ip: '9.9.9.8', body: { email: 'bad' } }), other)
  assert.equal(other.statusCode, 400)
})

await test('contact not found after retries → { ok:false, error:"kajabi_contact" }', async () => {
  const realFetch = globalThis.fetch
  globalThis.fetch = async (url, init) => (new URL(url).pathname === '/v1/contacts' && init.method === 'GET'
    ? (calls.push({ key: 'GET /v1/contacts' }), json(200, { data: [] })) : realFetch(url, init))
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  globalThis.fetch = realFetch
  assert.equal(r.statusCode, 502); assert.equal(r.payload.error, 'kajabi_contact'); assert.equal(only('GET /v1/contacts').length, 3)
})

await test('"Result Code" is sent by default when KAJABI_FIELD_RESULT_CODE is unset', async () => {
  delete process.env.KAJABI_FIELD_RESULT_CODE
  try {
    await run({ body: { email: EMAIL, code: EX1 } })
    const a = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes
    assert.equal(a[HANDLE['Result Code']], EX1)
  } finally { process.env.KAJABI_FIELD_RESULT_CODE = ENV.KAJABI_FIELD_RESULT_CODE }
})

await test('segment tag given by NAME: looked up once (exact name, not a partial match), then cached', async () => {
  process.env.KAJABI_TAG_SEGMENT_A = '  bld quiz - segment a '
  try {
    const r = await run({ body: { email: EMAIL, code: EX1 } })
    assert.equal(r.statusCode, 200)
    const look = only('GET /v1/contact_tags')
    assert.equal(look.length, 1)
    assert.equal(look[0].url.searchParams.get('filter[site_id]'), '77')
    assert.equal(look[0].url.searchParams.get('filter[name_cont]'), 'bld quiz - segment a')
    assert.equal(JSON.parse(only('POST /v1/contacts/901/relationships/tags')[0].body).data[0].id, '777')
    calls = []
    await run({ body: { email: EMAIL, code: EX1 } })
    assert.equal(only('GET /v1/contact_tags').length, 0)
    assert.equal(JSON.parse(only('POST /v1/contacts/901/relationships/tags')[0].body).data[0].id, '777')
  } finally { process.env.KAJABI_TAG_SEGMENT_A = ENV.KAJABI_TAG_SEGMENT_A }
})

await test('unknown tag name: the contact and fields are still saved, no tag call, 502 kajabi_tag_lookup', async () => {
  process.env.KAJABI_TAG_SEGMENT_A = 'Segment A typo'
  try {
    const r = await run({ body: { email: EMAIL, code: EX1 } })
    assert.equal(r.statusCode, 502); assert.equal(r.payload.error, 'kajabi_tag_lookup')
    assert.equal(only('POST /v1/forms/2149822428/submit').length, 1)
    assert.equal(only('PATCH /v1/contacts/901').length, 1)
    assert.equal(only('POST /v1/contacts/901/relationships/tags').length, 0)
  } finally { process.env.KAJABI_TAG_SEGMENT_A = ENV.KAJABI_TAG_SEGMENT_A }
})

await test('KAJABI_DRY_RUN=1: reads only, nothing submitted/updated/tagged; reports what would be sent', async () => {
  process.env.KAJABI_DRY_RUN = '1'
  process.env.KAJABI_TAG_SEGMENT_A = 'BLD Quiz - Segment A'
  try {
    const r = await run({ body: { email: EMAIL, first: FIRST, code: EX1 } })
    assert.equal(r.statusCode, 200)
    assert.equal(r.payload.ok, true); assert.equal(r.payload.dryRun, true)
    assert.equal(r.payload.segment, 'A'); assert.equal(r.payload.tag, '777')
    assert.deepEqual(r.payload.fields['Result Code'], { handle: HANDLE['Result Code'], value: EX1 })
    assert.equal(r.payload.fields['Clients Replaced'].value, '11')
    assert.deepEqual(r.payload.missingFields, [])
    assert.ok(!JSON.stringify(r.payload).includes(EMAIL) && !JSON.stringify(r.payload).includes(FIRST))
    for (const c of calls) assert.equal(c.init.method === 'GET' || c.key === 'POST /v1/oauth/token', true, `unexpected write: ${c.key}`)
    assert.equal(only('GET /v1/contacts').length, 0)
  } finally { delete process.env.KAJABI_DRY_RUN; process.env.KAJABI_TAG_SEGMENT_A = ENV.KAJABI_TAG_SEGMENT_A }
})

await test('dry run with an unknown tag name still reports the fields, plus a tagError', async () => {
  process.env.KAJABI_DRY_RUN = '1'
  process.env.KAJABI_TAG_SEGMENT_A = 'Segmnt typo'
  try {
    const r = await run({ body: { email: EMAIL, code: EX1 } })
    assert.equal(r.statusCode, 200)
    assert.equal(r.payload.tag, null); assert.match(r.payload.tagError, /no Kajabi tag named "Segmnt typo"/)
    assert.equal(r.payload.fields['Clients Replaced'].value, '11')
  } finally { delete process.env.KAJABI_DRY_RUN; process.env.KAJABI_TAG_SEGMENT_A = ENV.KAJABI_TAG_SEGMENT_A }
})

await test('a code with stray characters (" 1a-...w). ") is accepted and stored clean', async () => {
  const r = await run({ body: { email: EMAIL, code: ` ${EX1.toLowerCase()}). ` } })
  assert.equal(r.statusCode, 200)
  const a = JSON.parse(only('POST /v1/forms/2149822428/submit')[0].body).data.attributes
  assert.equal(a[HANDLE['Result Code']], EX1)
})

await test('submit refused (422) with fields: resubmitted with name + email only, fields then PATCHed', async () => {
  script['POST /v1/forms/2149822428/submit'] = [422]
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(r.statusCode, 200)
  const subs = only('POST /v1/forms/2149822428/submit')
  assert.equal(subs.length, 2)
  const second = JSON.parse(subs[1].body).data.attributes
  assert.deepEqual(Object.keys(second).sort(), ['email', 'name'])
  assert.equal(JSON.parse(only('PATCH /v1/contacts/901')[0].body).data.attributes[HANDLE['Result Code']], EX1)
  assert.equal(only('POST /v1/contacts/901/relationships/tags').length, 1)
})

await test('submit 500 is still not resubmitted (Kajabi may have run it)', async () => {
  script['POST /v1/forms/2149822428/submit'] = [500]
  const r = await run({ body: { email: EMAIL, code: EX1 } })
  assert.equal(r.statusCode, 502); assert.equal(only('POST /v1/forms/2149822428/submit').length, 1)
})

await test('KAJABI_FIELD_SPLIT: "0" or "1", the same for the same email on a retake, about half each', async () => {
  process.env.KAJABI_FIELD_SPLIT = 'Split Group'
  try {
    const got = []
    for (const email of [EMAIL, EMAIL.toUpperCase()]) {
      await run({ body: { email, code: EX1 } })
      got.push(JSON.parse(only('POST /v1/forms/2149822428/submit').at(-1).body).data.attributes[HANDLE['Split Group']])
    }
    assert.ok(got[0] === '0' || got[0] === '1', got[0]); assert.equal(got[1], got[0])
  } finally { delete process.env.KAJABI_FIELD_SPLIT }
  let ones = 0
  for (let i = 0; i < 4000; i++) ones += mod.splitGroup(`person${i}@agency${i % 37}.com`) === '1'
  assert.ok(ones > 1800 && ones < 2200, `${ones} of 4000 in group 1`)
})

await test('nothing logged contains the email, name, token or Kajabi bodies', async () => {
  assert.ok(logged.length > 0, 'expected at least one log line from the failure cases')
  for (const line of logged) {
    for (const bad of [EMAIL, EMAIL.toUpperCase(), FIRST, 'tok-', 'test-secret', 'secret detail']) assert.ok(!line.includes(bad), `log leaked "${bad}": ${line}`)
  }
})

out(`ok: ${passed} Kajabi tests passed (${logged.length} log lines checked, none contain the email or name)`)
