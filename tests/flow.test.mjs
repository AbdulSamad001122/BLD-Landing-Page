// node tests/flow.test.mjs : walk every route through the quiz the way a visitor would (src/quiz/flow.js),
// and check each one reaches the capture screen with answers that make a valid result link.
import assert from 'node:assert/strict'
import { FLOW, AT, nextId, nextIdx, routeOf, onRoute, reachable } from '../src/quiz/flow.js'
import { computeResult } from '../src/quiz/results.js'
import { encode, decode, CODE_LENGTH } from '../src/shared/resultCode.js'

const END = AT.calculating
assert.ok(END != null, 'the capture screen is in the flow')
assert.ok(!('c-clarity' in AT), 'the Segment C Clarity slide is cut (Quiz Logic tab)')
assert.equal(nextId('q2-d', {}), 'c3', 'Segment C goes straight from the Q2 response slide to Segment C Q3')

// a question branches if a different answer leads to a different screen
const branches = (s) => s.options && new Set(s.options.map((o) => nextId(s.id, { [s.id]: o.key }))).size > 1
// these answers go into the result link, so every one of them is tried too
const IN_CODE = new Set(['c5', 'calc7'])

const finished = []
let seq = 0

/* one visitor step at a time from screen i; forks on every answer of a branching / coded question.
   Other questions get one answer, varied across routes so different letters are exercised. */
function walk(i, answers, visited) {
  for (let steps = 0; steps < 200; steps++) {
    const s = FLOW[i]
    assert.ok(reachable(i, answers), `screen ${s.id} reachable with ${JSON.stringify(answers)}`)
    visited = [...visited, i]
    if (i === END) { finished.push({ answers, visited }); return }
    if (s.type === 'question') {
      if (s.multi) {
        // multi-select (Segment A Q5): does not branch; one or two picks
        const n = 1 + (seq++ % 2)
        answers = { ...answers, [s.id]: s.options.slice(0, n).map((o) => o.key) }
      } else if (branches(s) || IN_CODE.has(s.id)) {
        for (const o of s.options) {
          const a = onRoute({ ...answers, [s.id]: o.key })
          walk(nextIdx(i, a), a, visited)
        }
        return
      } else {
        const o = s.options[seq++ % s.options.length]
        answers = onRoute({ ...answers, [s.id]: o.key })
      }
    } else if (s.type === 'open') {
      answers = { ...answers, [s.id]: seq++ % 2 ? 'some feedback' : '' }
    }
    i = nextIdx(i, answers)
    assert.ok(i < FLOW.length, `ran past the end after ${s.id}`)
  }
  assert.fail('no end reached within 200 steps')
}
walk(0, {}, [])

const ids = (v) => v.map((i) => FLOW[i].id)
const codes = new Set()
const segs = { A: 0, B: 0, C: 0 }
for (const { answers, visited } of finished) {
  const final = onRoute(answers)
  const path = ids(visited)
  // the screens walked are exactly the route the progress bar / Back fallback use
  assert.deepEqual(visited, routeOf(final), path.join(' > '))
  // calc7 only after a "Yes" (A/B) in calc6; c5 only in Segment C (q2 = D); Segment C goes q2-d > c3 (no Clarity slide)
  assert.equal(path.includes('calc7'), final.calc6 === 'A' || final.calc6 === 'B', path.join(' > '))
  assert.equal(path.includes('c5'), final.q2 === 'D')
  assert.ok(!path.includes('c-clarity'), path.join(' > '))
  if (final.q2 === 'D') assert.equal(path[path.indexOf('q2-d') + 1], 'c3', path.join(' > '))
  // every answer kept is from a screen on the route
  for (const id of Object.keys(final)) assert.ok(path.includes(id), `${id} not on route`)
  // the result link
  const code = encode(final)
  assert.equal(code?.length, CODE_LENGTH, JSON.stringify(final))
  const back = decode(code)
  assert.ok(back, code)
  assert.deepEqual(computeResult(back), computeResult(final), code)
  segs[computeResult(final).segment]++
  codes.add(code)
}
assert.ok(segs.A && segs.B && segs.C, `every segment walked: ${JSON.stringify(segs)}`)

// going back and switching Question 2 drops the answers from the segment left behind
const done = (seg) => finished.find(({ answers }) => computeResult(answers).segment === seg).answers
const segIds = (g) => FLOW.filter((x) => x.group === g && x.type === 'question').map((x) => x.id)
for (const [from, to, g] of [['A', 'B', 'a'], ['A', 'D', 'a'], ['B', 'A', 'b'], ['B', 'D', 'b'], ['C', 'A', 'c'], ['C', 'C', 'c']]) {
  const a = done(from)
  assert.ok(segIds(g).some((id) => id in a), `segment ${from} has answers to drop`)
  const switched = onRoute({ ...a, q2: to })
  for (const id of segIds(g)) assert.ok(!(id in switched), `${id} kept after switching q2 from segment ${from} to ${to}`)
  assert.equal(switched.q2, to)
  assert.equal(switched.calc1, a.calc1, 'answers shared by every segment are kept')
  if (to !== 'D') assert.ok(!('c5' in switched))
}
// switching Calculator Q6 from "Yes" to "Not yet" drops the Q7 answer
const yes = finished.find(({ answers }) => answers.calc7).answers
assert.ok(!('calc7' in onRoute({ ...yes, calc6: 'C' })))

// a refreshed #screen is refused when the answers can't get there
const segA = done('A')
assert.equal(reachable(END, {}), false)
assert.equal(reachable(AT['q2-a'], { q1: 'A' }), false, 'q2 unanswered')
assert.equal(reachable(AT.b3, segA), false, 'Segment B screen with Segment A answers')
assert.equal(reachable(AT.a6, { ...segA, a5: [] }), false, 'multi-select with no pick')
assert.equal(reachable(AT.calc7, { ...segA, calc6: 'C' }), false, 'calc7 after "Not yet"')
assert.equal(reachable(AT.calc7, { ...segA, calc6: 'A' }), true)

// a quiz left part-way has no code (the capture screen sends the visitor back instead)
assert.equal(encode(onRoute({ q1: 'A', q2: 'A' })), null)
assert.equal(encode({}), null)

console.log(`ok: ${finished.length} routes walked to the capture screen (segments ${JSON.stringify(segs)}), ${codes.size} distinct result codes`)
