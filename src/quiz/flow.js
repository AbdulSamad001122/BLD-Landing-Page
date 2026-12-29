/*
 * Quiz routing (Quiz Logic tab, Sections 1 to 3): which screen comes next for each answer, the visitor's route,
 * and the clean-up of answers from a path they left. Plain JS so it can be tested outside the browser.
 */
import { SCREENS } from './quizData.js'
import { EXTRAS } from './extras.js'

/* the quiz screens in doc order; the result page comes later. The Quiz Logic tab (checked Dec 29) says the Segment C
   Clarity slide "has been cut": Segment C goes straight from the Question 2 response slide to Segment C Q3. Its copy
   stays in the Quiz tab, so it stays in quizData.js and is only left out here. To bring it back, empty this set and
   point 'q2-d' at 'c-clarity' in nextId. */
export const CUT = new Set(['c-clarity'])
export const FLOW = SCREENS.filter((x) => !CUT.has(x.id))
export const AT = Object.fromEntries(FLOW.map((x, i) => [x.id, i]))

/*
 * where each screen leads, per the doc's labels:
 *  Q2 answer picks the response slide and the segment: A → 2A + Segment A, B & C → 2B&C + Segment B, D → 2D + Segment C
 *  Segment A Q4: A → 4A, B & C → 4B&C, D → 4D. Segment B Q3 → slide 3A–3D, Q4 → slide 4A–4D (one per answer)
 *  each segment ends at the calculator. Calculator Q7 ("What happened to it?") follows up on a "Yes" in Q6,
 *  so "Not yet" goes on to the feedback question.
 * Anything else (or no answer yet, when a screen is opened from the Screens panel): the next screen in doc order.
 */
export function nextId(id, a) {
  const k = a[id]
  switch (id) {
    case 'q2': return k && { A: 'q2-a', B: 'q2-bc', C: 'q2-bc', D: 'q2-d' }[k]
    case 'q2-a': return 'a3'
    case 'q2-bc': return 'b3'
    case 'q2-d': return 'c3'
    case 'a4': return k && { A: 'a4-a', B: 'a4-bc', C: 'a4-bc', D: 'a4-d' }[k]
    case 'a4-a': case 'a4-bc': case 'a4-d': return 'a5'
    case 'a8': return 'calc'
    case 'b3': return k && `b3-${k.toLowerCase()}`
    case 'b3-a': case 'b3-b': case 'b3-c': case 'b3-d': return 'b4'
    case 'b4': return k && `b4-${k.toLowerCase()}`
    case 'b4-a': case 'b4-b': case 'b4-c': case 'b4-d': return 'b5'
    case 'b7': return 'calc'
    case 'calc6': return k === 'C' ? 'feedback' : null
    default: return null
  }
}
export const nextIdx = (i, a) => { const id = nextId(FLOW[i].id, a); return id && id in AT ? AT[id] : i + 1 }

/* "Continue to Q4": the number of the next numbered question on this visitor's route (plain "Continue" if none) */
export function ctaLabel(i, a) {
  for (let j = nextIdx(i, a), n = 0; j < FLOW.length && n < 10; j = nextIdx(j, a), n++) {
    if (FLOW[j].type !== 'slide') { const num = EXTRAS[FLOW[j].id]?.num; return num ? `Continue to Q${num}` : 'Continue' }
  }
  return 'Continue'
}

/* the route this visitor is on (unanswered questions read as their first answer), for the progress bar */
export function routeOf(a) {
  const path = [0]
  while (path[path.length - 1] < FLOW.length - 1) {
    const i = path[path.length - 1]
    const s = FLOW[i]
    path.push(nextIdx(i, s.options && !a[s.id] ? { ...a, [s.id]: s.options[0].key } : a))
  }
  return path
}

/* answers only from the route the visitor is on now: going back and changing Question 2 (segment), a Q4/Q3 answer
   or Calculator Q6 drops the answers from the path they left, so nothing stale reaches the result or the handoff */
export function onRoute(a) {
  const ids = new Set(routeOf(a).map((i) => FLOW[i].id))
  return Object.fromEntries(Object.entries(a).filter(([id]) => ids.has(id)))
}


/* can the visitor be on screen i with these answers? It must be on their route, and every question before it on
   that route must be answered (the open feedback answer may be blank). Used when the page is reloaded. */
export function reachable(i, a) {
  const route = routeOf(a)
  const pos = route.indexOf(i)
  if (pos < 0) return false
  return route.slice(0, pos).every((j) => {
    const s = FLOW[j]
    if (s.type !== 'question') return true
    const v = a[s.id]
    return Array.isArray(v) ? v.length > 0 : v != null
  })
}
