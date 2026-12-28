/*
 * Which words the result page shows for one result: Jill's copy (resultData.js) plus the doc's Copy Blocks
 * (src/shared/copyBlocks.js), chosen by computeResult() and filled with fill(). Plain JS, no React, so
 * tests/result.test.mjs checks exactly what the page renders.
 * The doc's all-caps lines are set in sentence case, as everywhere else on the page.
 */
import { RESULT as R, SHOW_COPY_BLOCKS } from './resultData.js'
import { FOCUS } from '../quiz/results.js'
import {
  ALT_HEADLINE, MEANING_LEAD, LOGO_SECTION, STAT_CARDS, AREAS_LINE, FOCUS_LEAD,
  PRICE_LINE, NEAR_MISS, FOCUS_AREA, WORKSHOP_LOOP, fill,
} from '../shared/copyBlocks.js'

/** "WHAT IT REPLACES ON YOUR ROSTER" → "What it replaces on your roster" */
export const sentence = (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()

/** everything the page's personal parts say, for one computeResult() object */
export function pageText(r, on = SHOW_COPY_BLOCKS) {
  const f = (t) => fill(t, r)
  const m = R.meaning
  const alt = on && r.altHeadline
  const focus = on && FOCUS_AREA[r.focusArea] ? r.focusArea : null
  return {
    x: r.clientsReplaced,
    // hero: Jill's "One $100K+ contract = [X] of your current average clients", or the A1 alternate headline
    eq: R.hero.eq,
    alt: alt ? { title: sentence(ALT_HEADLINE.title), line: ALT_HEADLINE.line } : null,

    // A3 logo bar and A4 stat cards (blocks on only)
    roster: on ? {
      label: sentence(LOGO_SECTION.label),
      bigTile: sentence(LOGO_SECTION.bigTile),
      caption: f(r.wholeRoster ? LOGO_SECTION.captionWhole : LOGO_SECTION.caption),
      count: r.clientCount,
      crossed: r.crossedTiles,
    } : null,
    stats: on ? STAT_CARDS.map((c) => ({
      label: sentence(c.label),
      value: f(c.value),
      caption: f(r.wholeRoster && c.captionWhole ? c.captionWhole : c.caption),
    })) : null,

    // Jill's two "instead of … clients" lines (A2 edits the first); hidden with the alternate headline
    lead: alt ? null : f(on ? MEANING_LEAD : m.lead),
    same: alt ? null : m.same,

    priceLine: on && PRICE_LINE[r.priceLine] ? PRICE_LINE[r.priceLine] : null,
    nearMiss: on && NEAR_MISS[r.nearMiss] ? f(NEAR_MISS[r.nearMiss]) : null,

    // A5 replaces Jill's areas line; the path names the doc's three stages, the visitor's focus stage marked
    areas: on ? AREAS_LINE : m.areas,
    areaWords: on ? [FOCUS[1], FOCUS[2], FOCUS[3]] : m.areaWords,
    focusIndex: focus ? focus - 1 : null,

    // A6 lead-in, [FOCUS_AREA], [WORKSHOP_LOOP] replace Jill's "If you want to know what those key areas are…"
    focusLead: focus ? FOCUS_LEAD : null,
    focus: focus ? { name: `${sentence(FOCUS_AREA[focus].name)}.`, text: FOCUS_AREA[focus].text } : null,
    loop: focus ? WORKSHOP_LOOP[focus] : null,
    watch: on && focus ? null : m.watch, // no focus area (cannot happen from the quiz): keep Jill's line
  }
}
