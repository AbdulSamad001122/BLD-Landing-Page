/*
 * Result-page logic from the doc's Quiz Logic tab (Sections 4 and 5) and Copy Blocks tab.
 * Works only from the quiz answers ({ screenId: answerKey }); answer keys are the letters in quizData.js.
 * Returns the calculated figures and WHICH copy block each placeholder uses. The copy itself stays in the doc /
 * result page; nothing here is shown to the quiz taker as-is except LOGO_BAR, which the doc defines word for word.
 */

// "Set this up as two variables ... so the numbers can be changed in one place" (Quiz Logic, Section on the big contract)
export const CONTRACT_VALUE = 162000
export const CONTRACT_MONTHS = 12
const CONTRACT_MONTHLY = CONTRACT_VALUE / CONTRACT_MONTHS // $13,500

// stand-in values for the answer ranges (Quiz Logic, Section 4)
export const CLIENTS = { A: 2, B: 6, C: 11, D: 18 } // Calculator Q1: 1 to 3 / 4 to 7 / 8 to 15 / More than 15
export const MONTHLY_FEE = { A: 1250, B: 3500, C: 7500, D: 13000 } // Calculator Q2: Under $2,000 / $2,000-$5,000 / $5,000-$10,000 / More than $10,000
export const PROPOSALS = { A: 2, B: 4, C: 7 } // Calculator Q3: One or two / Three to five / Six or more

/* Question 2 → segment (Quiz Logic, Section 1). In quizData.js: A = no big leads, B = contracting phase,
   C = in a conversation with a big logo lead, D = closed a big contract */
export const SEGMENT_OF_Q2 = { A: 'A', B: 'B', C: 'B', D: 'C' }

/* [NEAR_MISS_STORY] when Calculator Q6 is a "Yes" (A = "Yes, more than once", B = "Yes, once"), by the Q7 answer.
   Matched by meaning, as the Logic tab asks: the Copy Blocks triggers word two of these differently.
   E ("It went quiet") was added as the 5th answer on Yemi's go-ahead (Slack, 2026-12-09). */
const NEAR_MISS_OF_Q7 = {
  A: 5, // They rejected us right away
  B: 2, // We sent a quote and never heard back  ("We quoted, and never heard back")
  C: 3, // We went back & forth but the deal died  ("It dragged on and died")
  D: 4, // We looked at what it would take, and passed
  E: 1, // It went quiet
}
// [LOGO_BAR] for Near_Miss 6 and 7: the Calculator Q5 answer, as the Copy Blocks tab spells it
export const LOGO_BAR = { A: 'a local business', B: 'a regional company', C: 'a recognizable national brand', D: 'a Fortune 500 company' }

export const FOCUS = { 1: 'Attract', 2: 'Close', 3: 'Repeat' }

// own keys only, so text like 'toString' or 'constructor' can never be read as an answer
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)

export function segmentOf(answers) {
  return own(SEGMENT_OF_Q2, answers?.q2) ? SEGMENT_OF_Q2[answers.q2] : null
}

/** everything the result page needs; null if the calculator answers it depends on are missing */
export function computeResult(answers) {
  const a = answers
  const segment = segmentOf(a)
  if (!segment || !own(CLIENTS, a.calc1) || !own(MONTHLY_FEE, a.calc2) || !own(PROPOSALS, a.calc3)) return null

  // [CLIENTS_REPLACED]: $13,500 ÷ monthly fee, rounded to the nearest whole number, never lower than 1, no cap
  const clientsReplaced = Math.max(1, Math.round(CONTRACT_MONTHLY / MONTHLY_FEE[a.calc2]))
  const clientCount = CLIENTS[a.calc1]
  const extraClients = Math.max(0, clientsReplaced - clientCount) // "0 or less" = no extra clients
  const rosterAnnual = clientCount * MONTHLY_FEE[a.calc2] * 12
  const proposalsAvoided = clientsReplaced * PROPOSALS[a.calc3]

  // [PRICE_LINE] from Calculator Q4 (A = Rarely, B = Sometimes, C = Most of them)
  const priceLine = a.calc4 === 'C' ? 1 : a.calc4 === 'B' ? 2 : null

  // [NEAR_MISS_STORY]: Q6 + Q7, or Q6 ("Not yet") + Q5
  let nearMiss = null
  let logoBar = null
  if (a.calc6 === 'A' || a.calc6 === 'B') nearMiss = own(NEAR_MISS_OF_Q7, a.calc7) ? NEAR_MISS_OF_Q7[a.calc7] : null
  else if (a.calc6 === 'C' && own(LOGO_BAR, a.calc5)) {
    nearMiss = a.calc5 === 'A' || a.calc5 === 'B' ? 6 : 7
    logoBar = LOGO_BAR[a.calc5]
  }

  // [FOCUS_AREA] and [WORKSHOP_LOOP]: segment, plus Segment C Q5 for Segment C (D = "Positioning and outreach")
  const focus = segment === 'A' ? 1 : segment === 'B' ? 2 : a.c5 === 'D' ? 1 : ['A', 'B', 'C'].includes(a.c5) ? 3 : null

  return {
    segment,
    clientsReplaced,
    clientCount,
    extraClients,
    rosterAnnual,
    proposalsAvoided,
    altHeadline: clientsReplaced === 1, // Copy Blocks A1, and hide Jill's two "instead of ... clients" lines
    wholeRoster: extraClients > 0, // logo bar caption and "Clients replaced" stat: "whole roster" version
    crossedTiles: Math.min(clientsReplaced, clientCount),
    priceLine, // Price_Line 1 / 2, or null = show nothing
    nearMiss, // Near_Miss 1–7
    logoBar, // [LOGO_BAR] inside Near_Miss 6 / 7
    focusArea: focus, // Focus_Area 1 Attract / 2 Close / 3 Repeat
    workshopLoop: focus, // always the block matching the focus area
  }
}
