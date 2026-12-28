// node tests/resultCode.test.mjs : every reachable answer set must survive the link exactly, and junk must be refused
import assert from 'node:assert/strict'
import { computeResult } from '../src/quiz/results.js'
import { encode, decode, ALLOWED, CODE_LENGTH } from '../src/shared/resultCode.js'

const L = (f) => [...ALLOWED[f]]
let n = 0
const codes = new Set()
for (const q2 of L('q2')) for (const c5 of q2 === 'D' ? L('c5') : [undefined])
for (const calc1 of L('calc1')) for (const calc2 of L('calc2')) for (const calc3 of L('calc3'))
for (const calc4 of L('calc4')) for (const calc5 of L('calc5')) for (const calc6 of L('calc6'))
for (const calc7 of calc6 === 'C' ? [undefined] : L('calc7')) {
  const a = { q1: 'A', q2, calc1, calc2, calc3, calc4, calc5, calc6, feedback: 'free text', intent: 'B' }
  if (c5) a.c5 = c5
  if (calc7) a.calc7 = calc7
  const code = encode(a)
  assert.equal(code?.length, CODE_LENGTH, JSON.stringify(a))
  assert.match(code, /^[0-9A-Z-]+$/)
  assert.deepEqual(computeResult(decode(code)), computeResult(a), code)
  assert.deepEqual(computeResult(decode(code.toLowerCase())), computeResult(a))
  codes.add(code); n++
  // every single-character change is refused
  for (let i = 0; i < code.length; i++) for (const ch of '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-') {
    if (ch === code[i]) continue
    assert.equal(decode(code.slice(0, i) + ch + code.slice(i + 1)), null, `mutation of ${code}`)
  }
}
assert.equal(codes.size, n)

// incomplete answers never get a code
for (const bad of [{}, null, undefined, { q2: 'A' }, { q2: 'D', calc1: 'A', calc2: 'A', calc3: 'A', calc4: 'A', calc5: 'A', calc6: 'C' },
  { q2: 'A', calc1: 'A', calc2: 'A', calc3: 'A', calc4: 'A', calc5: 'A', calc6: 'A' }, { q2: 'A', calc1: 'toString', calc2: 'A', calc3: 'A', calc4: 'A', calc5: 'A', calc6: 'C' }])
  assert.equal(encode(bad), null, JSON.stringify(bad))

// junk codes are refused without throwing
for (const j of [undefined, null, 42, {}, [], '', ' ', '1', '2DBADCBCAE3', 'constructor', '__proto__', 'x'.repeat(10000), '1DBADCBCAE', '1DBADCBCAE33'])
  assert.equal(decode(j), null, String(j))

// stray characters a mail client or linkifier may glue on are tolerated; the answers are unchanged
{
  const code = [...codes][123]
  for (const v of [`${code}.`, `${code})`, `(${code})`, `${code}.,`, ` "${code}" `, `${code}/`, `<${code}>`])
    assert.deepEqual(decode(v), decode(code), v)
  assert.equal(decode(`${code}X`), null) // an extra code character is still refused
}

console.log(`ok: ${n} answer sets round-trip, ${codes.size} distinct codes, every single-character change refused`)
