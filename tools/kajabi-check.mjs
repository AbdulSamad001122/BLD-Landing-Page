/*
 * Read-only check of the Kajabi API key, run on your own computer:   node tools/kajabi-check.mjs
 *
 * Asks for the API key (client id) and secret with hidden typing, uses them only for this run, and never prints,
 * logs or saves them. It only READS from Kajabi (no contact, form submission, field or tag is created or changed):
 *   1. the key and secret give a token
 *   2. the quiz form can be read (and which custom fields are attached to it)
 *   3. the custom fields: Burhan's 11 + "Result Code", with their custom_N numbers
 *   4. the tags: "All Quiz Takers" and the Segment A/B/C tags, with their ids
 *   5. contacts can be read
 * Kajabi has no way to ask "may this key WRITE?" without writing, so form submit / contact update / add tag
 * are only proven by the real test send (docs/kajabi-setup.md).
 */
import readline from 'node:readline'

const API = 'https://api.kajabi.com'
const FORM_ID = process.env.KAJABI_FORM_ID || '2149822428'
const WANT_FIELDS = ['Current Clients Count', 'Monthly Fee Per Client', 'Proposals Per Win', 'Clients Replaced', 'Extra Clients',
  'Annual Roster', 'Proposals Avoided', 'Price Line', 'Near Miss Story', 'Focus Area', 'Workshop Loop', 'Result Code']
const WANT_TAGS = ['All Quiz Takers', 'Segment A', 'Segment B', 'Segment C']

function ask(question, hidden) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    if (hidden) rl._writeToOutput = (s) => { if (s.includes(question)) rl.output.write(question) }
    rl.question(question, (a) => { rl.close(); if (hidden) process.stdout.write('\n'); resolve(a.trim()) })
  })
}

const ok = (m) => console.log(`  OK    ${m}`)
const bad = (m) => console.log(`  FAIL  ${m}`)
const warn = (m) => console.log(`  NOTE  ${m}`)

async function call(token, path) {
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.api+json' } })
  let body = null
  try { body = await r.json() } catch { /* not JSON */ }
  return { status: r.status, body }
}
const why = (res) => `HTTP ${res.status}${res.body?.errors?.[0]?.title ? ` (${res.body.errors[0].title})` : ''}`

const id = process.env.KAJABI_CLIENT_ID || await ask('Kajabi API key (client id): ', true)
const secret = process.env.KAJABI_CLIENT_SECRET || await ask('Kajabi API secret: ', true)
if (!id || !secret) { console.log('Both the key and the secret are needed.'); process.exit(1) }

console.log('\n1. Token')
const t = await fetch(`${API}/v1/oauth/token`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secret }),
})
const tj = await t.json().catch(() => ({}))
if (!t.ok || !tj.access_token) { bad(`the key and secret were refused (HTTP ${t.status}). Check them, or wait ~10 min after the API was switched on.`); process.exit(1) }
const token = tj.access_token
ok(`key accepted (token lasts ${Math.round((tj.expires_in || 0) / 3600)} h)`)
if (tj.scope) warn(`permissions on this key: ${tj.scope}`)

console.log('\n2. Quiz form')
const form = await call(token, `/v1/forms/${FORM_ID}?include=fields`)
let siteId = null
if (form.status === 200) {
  siteId = form.body?.data?.relationships?.site?.data?.id
  ok(`form ${FORM_ID} "${form.body?.data?.attributes?.title ?? form.body?.data?.attributes?.name ?? ''}" can be read`)
  const attached = (form.body?.included || []).map((x) => x.attributes?.title || x.attributes?.name || x.attributes?.handle).filter(Boolean)
  if (attached.length) warn(`fields on the form: ${attached.join(', ')}`)
} else bad(`form ${FORM_ID}: ${why(form)}`)

console.log('\n3. Custom fields')
const f = await call(token, `/v1/custom_fields?${siteId ? `filter[site_id]=${siteId}&` : ''}page[size]=150`)
if (f.status === 200) {
  const live = (f.body?.data || []).map((x) => x.attributes).filter((a) => a && !a.archived)
  for (const name of WANT_FIELDS) {
    const hit = live.find((a) => (a.title || '').trim().toLowerCase() === name.toLowerCase())
    hit ? ok(`${name} = ${hit.handle}  (email merge tag {{${hit.handle}}})`) : bad(`${name}: not found${name === 'Result Code' ? ' (Burhan still needs to create it)' : ''}`)
  }
} else bad(`custom fields: ${why(f)}`)

console.log('\n4. Tags')
for (const name of WANT_TAGS) {
  const tg = await call(token, `/v1/contact_tags?${siteId ? `filter[site_id]=${siteId}&` : ''}filter[name_cont]=${encodeURIComponent(name)}`)
  if (tg.status !== 200) { bad(`tags: ${why(tg)}`); break }
  const hit = (tg.body?.data || []).find((x) => (x.attributes?.name || '').trim().toLowerCase() === name.toLowerCase())
  hit ? ok(`"${name}" = tag id ${hit.id}`) : bad(`"${name}": not found${name.startsWith('Segment') ? ' (Burhan still needs to create it)' : ''}`)
}

console.log('\n5. Contacts')
const c = await call(token, `/v1/contacts?${siteId ? `filter[site_id]=${siteId}&` : ''}page[size]=1`)
c.status === 200 ? ok('contacts can be read') : bad(`contacts: ${why(c)}`)

console.log('\nNothing was created or changed in Kajabi. Writing (form submit, contact update, add tag) is proven only by the real test send.')
