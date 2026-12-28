// node tests/result.test.mjs : every distinct result the quiz can produce renders complete words on the result
// page (no [PLACEHOLDER], "undefined" or "NaN"), with the copy blocks switched on and off, and the doc's examples hold.
import assert from 'node:assert/strict'
import { computeResult } from '../src/quiz/results.js'
import { ALLOWED } from '../src/shared/resultCode.js'
import { PRICE_LINE, NEAR_MISS, FOCUS_AREA, WORKSHOP_LOOP, fill } from '../src/shared/copyBlocks.js'
import { pageText } from '../src/result/pageText.js'
import { RESULT } from '../src/result/resultData.js'

const L = (f) => [...ALLOWED[f]]
const results = new Map()
let combos = 0
for (const q2 of L('q2')) for (const c5 of q2 === 'D' ? L('c5') : [undefined])
for (const calc1 of L('calc1')) for (const calc2 of L('calc2')) for (const calc3 of L('calc3'))
for (const calc4 of L('calc4')) for (const calc5 of L('calc5')) for (const calc6 of L('calc6'))
for (const calc7 of calc6 === 'C' ? [undefined] : L('calc7')) {
  const a = { q2, calc1, calc2, calc3, calc4, calc5, calc6 }
  if (c5) a.c5 = c5
  if (calc7) a.calc7 = calc7
  const r = computeResult(a)
  assert.ok(r, JSON.stringify(a))
  results.set(JSON.stringify(r), r)
  combos++
}

/** every string inside a pageText() object */
function strings(v, out = []) {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out))
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out))
  else if (typeof v === 'number') assert.ok(Number.isFinite(v), `number ${v}`)
  return out
}

const seen = { priceLine: new Set(), nearMiss: new Set(), focusArea: new Set(), alt: new Set(), whole: new Set() }
let texts = 0
for (const r of results.values()) {
  // each block number the logic picks exists in copyBlocks.js
  if (r.priceLine !== null) assert.ok(PRICE_LINE[r.priceLine], `PRICE_LINE ${r.priceLine}`)
  assert.ok(NEAR_MISS[r.nearMiss], `NEAR_MISS ${r.nearMiss}`)
  assert.ok(FOCUS_AREA[r.focusArea], `FOCUS_AREA ${r.focusArea}`)
  assert.ok(WORKSHOP_LOOP[r.workshopLoop], `WORKSHOP_LOOP ${r.workshopLoop}`)
  assert.equal(r.workshopLoop, r.focusArea)
  assert.ok(r.clientsReplaced >= 1 && r.clientsReplaced <= 11, `clientsReplaced ${r.clientsReplaced}`)
  assert.ok(r.crossedTiles >= 1 && r.crossedTiles <= r.clientCount)
  seen.priceLine.add(r.priceLine); seen.nearMiss.add(r.nearMiss); seen.focusArea.add(r.focusArea)
  seen.alt.add(r.altHeadline); seen.whole.add(r.wholeRoster)

  for (const on of [true, false]) {
    const t = pageText(r, on)
    for (const s of strings(t)) {
      assert.ok(!s.includes('['), `placeholder left in: ${s}`)
      assert.ok(!/undefined|NaN|null/.test(s), `bad value in: ${s}`)
      assert.ok(s.trim().length > 0, 'empty text')
      texts++
    }
    if (on) {
      assert.equal(Boolean(t.alt), r.altHeadline)
      assert.equal(t.lead === null, r.altHeadline) // Jill's two lines hidden exactly with the alternate headline
      assert.equal(t.same === null, r.altHeadline)
      assert.equal(t.priceLine, r.priceLine ? PRICE_LINE[r.priceLine] : null)
      assert.equal(t.nearMiss, fill(NEAR_MISS[r.nearMiss], r))
      assert.equal(t.loop, WORKSHOP_LOOP[r.focusArea])
      assert.equal(t.focusIndex, r.focusArea - 1)
      assert.equal(t.watch, null) // every reachable result has a focus area
      assert.equal(t.roster.count, r.clientCount)
      assert.equal(t.roster.crossed, r.crossedTiles)
      assert.equal(t.stats.length, 3)
    } else {
      // switch off: Jill's page as it was, with the [X] maths only
      assert.equal(t.alt, null); assert.equal(t.roster, null); assert.equal(t.stats, null)
      assert.equal(t.priceLine, null); assert.equal(t.nearMiss, null); assert.equal(t.focus, null)
      assert.equal(t.lead, RESULT.meaning.lead.replace('[X]', r.clientsReplaced))
      assert.equal(t.areas, RESULT.meaning.areas)
      assert.deepEqual(t.areaWords, RESULT.meaning.areaWords)
      assert.equal(t.watch, RESULT.meaning.watch)
    }
  }
}
// every variant is reachable
assert.deepEqual([...seen.priceLine].sort(), [1, 2, null].sort())
assert.deepEqual([...seen.nearMiss].sort(), [1, 2, 3, 4, 5, 6, 7])
assert.deepEqual([...seen.focusArea].sort(), [1, 2, 3])
assert.equal(seen.alt.size, 2); assert.equal(seen.whole.size, 2)

// the doc's sample calculations (Quiz Logic, Section 4)
const ex = (calc1, calc2, calc3) => computeResult({ q2: 'A', calc1, calc2, calc3, calc4: 'A', calc5: 'A', calc6: 'C' })
{
  const r = ex('B', 'A', 'B'), t = pageText(r, true)
  assert.deepEqual([r.clientsReplaced, r.clientCount, r.extraClients, r.rosterAnnual, r.proposalsAvoided, r.crossedTiles], [11, 6, 5, 90000, 44, 6])
  assert.equal(t.roster.caption, 'Your whole roster, plus 5 more clients like them')
  assert.equal(t.stats[0].caption, 'your whole roster of 6, plus 5 more')
  assert.equal(t.stats[1].caption, 'on top of the $90,000 your roster brings in a year')
  assert.equal(t.stats[2].value, '44')
  assert.equal(t.lead, 'That means instead of finding, selling, onboarding, and delivering for 11 different clients to generate $100K+…')
}
{
  const r = ex('C', 'C', 'C'), t = pageText(r, true)
  assert.deepEqual([r.clientsReplaced, r.clientCount, r.extraClients, r.rosterAnnual, r.proposalsAvoided, r.crossedTiles], [2, 11, 0, 990000, 14, 2])
  assert.equal(t.roster.caption, '2 of your 11 clients, replaced by one big logo')
  assert.equal(t.stats[0].caption, 'of the 11 clients you serve now')
}
{
  const r = ex('A', 'D', 'A'), t = pageText(r, true)
  assert.deepEqual([r.clientsReplaced, r.clientCount, r.rosterAnnual, r.proposalsAvoided, r.crossedTiles], [1, 2, 312000, 2, 1])
  assert.equal(t.alt.title, 'Your clients already pay like big clients.')
  assert.equal(t.lead, null)
  assert.equal(pageText(r, false).lead, RESULT.meaning.lead.replace('[X]', '1')) // switch off: no alternate headline
}

console.log(`ok: ${combos} answer combinations, ${results.size} distinct results, ${texts} rendered texts checked`)
