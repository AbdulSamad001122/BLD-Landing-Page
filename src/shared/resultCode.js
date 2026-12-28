/*
 * The result in the link: /result?r=CODE rebuilds a quiz taker's result page anywhere, with no database.
 *
 * CODE = VERSION + 9 answer letters + 1 check character (11 characters, only 0-9, A-Z and '-', so it is URL-safe).
 * Positions: q2, c5, calc1, calc2, calc3, calc4, calc5, calc6, calc7. '-' = not asked on this person's route
 * (c5 only in Segment C, calc7 only after a "Yes" in Calculator Q6). Nothing else is stored: no name, email or
 * open answer, only the multiple-choice letters the result page uses.
 *
 * RULE FOR LATER CHANGES: the letters are list positions in quizData.js and the page recomputes the figures from
 * the stand-in values in results.js. So if an answer list is reordered, an answer is inserted anywhere but the end,
 * or a stand-in value / CONTRACT_VALUE changes, old emailed links would quietly show different results.
 * When that happens: bump VERSION, and keep decoding the old version with its own frozen letters and values.
 * Adding a new answer at the END of a list only needs its letter added to ALLOWED.
 */
import { computeResult } from '../quiz/results.js'

export const VERSION = '1'
export const FIELDS = ['q2', 'c5', 'calc1', 'calc2', 'calc3', 'calc4', 'calc5', 'calc6', 'calc7']
export const ALLOWED = { q2: 'ABCD', c5: 'ABCD', calc1: 'ABCD', calc2: 'ABCD', calc3: 'ABC', calc4: 'ABC', calc5: 'ABCD', calc6: 'ABC', calc7: 'ABCDE' }
export const CODE_LENGTH = 1 + FIELDS.length + 1

const ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const has = (set, k) => typeof k === 'string' && k.length === 1 && set.includes(k)
const yes = (a) => a.calc6 === 'A' || a.calc6 === 'B'

// weighted mod-36 check character: catches any single changed character and any swap of two neighbours
function check(body) {
  let sum = 0
  for (let i = 0; i < body.length; i++) sum += (i + 1) * (body.charCodeAt(i) % 37)
  return ALPHA[sum % 36]
}

/** which answers must be present for a complete result (the route rules of flow.js) */
function required(a) {
  return FIELDS.filter((f) => (f === 'c5' ? a.q2 === 'D' : f === 'calc7' ? yes(a) : true))
}

/**
 * The code for a finished quiz, or null if the answers are not complete (for example the capture screen was
 * reached without answering everything). Never makes a code for a half-filled result.
 */
export function encode(answers) {
  const a = answers || {}
  if (!required(a).every((f) => has(ALLOWED[f], a[f]))) return null
  if (!computeResult(a)) return null
  const need = new Set(required(a))
  const body = VERSION + FIELDS.map((f) => (need.has(f) ? a[f] : '-')).join('')
  return body + check(body)
}

/**
 * a code as written in a link, tidied: upper case, and stray characters around it dropped (a mail client or linkifier
 * can glue on a trailing "." or ")"). Safe because a code always starts with the VERSION digit and its check character
 * is never "-", so nothing that belongs to the code is ever cut.
 */
export const canonical = (code) => (typeof code === 'string'
  ? code.toUpperCase().replace(/^[^0-9A-Z]+/, '').replace(/[^0-9A-Z]+$/, '')
  : '')

/** the answers inside a code, or null if it is not a valid, complete code (the page then shows its no-result version) */
export function decode(code) {
  if (typeof code !== 'string') return null
  const c = canonical(code)
  if (c.length !== CODE_LENGTH || c[0] !== VERSION) return null
  const body = c.slice(0, -1)
  if (check(body) !== c[c.length - 1]) return null
  const a = {}
  for (let i = 0; i < FIELDS.length; i++) {
    const f = FIELDS[i], ch = body[i + 1]
    if (ch === '-') continue
    if (!has(ALLOWED[f], ch)) return null
    a[f] = ch
  }
  // exactly the answers this route asks for: no missing ones, no extra ones
  const need = required(a)
  if (Object.keys(a).length !== need.length || !need.every((f) => f in a)) return null
  return a
}

/** the full link for a code */
export const resultUrl = (code, origin = 'https://biglogodeals.vercel.app') => `${origin}/result?r=${code}`
