/*
 * The result page's personal copy, word for word from the Copy Blocks tab of "Quiz Assets | Big Logo Deals | Designers"
 * (Part A: new and edited fixed copy; Part B: swappable blocks). Which block shows is decided by computeResult()
 * in src/quiz/results.js. Shared by the result page and the Kajabi fields, so both always say the same thing.
 * Placeholders in square brackets are filled by fill() below. The doc's all-caps lines are kept as written here;
 * the page decides how to set them.
 */

// A1: replaces the headline (and hides Jill's two "instead of ... clients" lines) when [CLIENTS_REPLACED] = 1
export const ALT_HEADLINE = {
  title: 'YOUR CLIENTS ALREADY PAY LIKE BIG CLIENTS.',
  line: 'Your pricing is already at a level most firms never reach. What’s missing is the proof that gets you in front of buyers who sign $100K+ contracts: a recognizable name on your logo bar.',
}

// A2: Jill's line with "$100K+" (replaces her "[X] different clients to generate $100K…")
export const MEANING_LEAD = 'That means instead of finding, selling, onboarding, and delivering for [CLIENTS_REPLACED] different clients to generate $100K+…'

// A3: logo bar section, after the headline
export const LOGO_SECTION = {
  label: 'WHAT IT REPLACES ON YOUR ROSTER',
  bigTile: 'ONE BIG LOGO',
  caption: '[CLIENTS_REPLACED] of your [CLIENT_COUNT] clients, replaced by one big logo', // [EXTRA_CLIENTS] 0 or less
  captionWhole: 'Your whole roster, plus [EXTRA_CLIENTS] more clients like them', // [EXTRA_CLIENTS] above 0
}

// A4: three stat cards, after the logo bar caption
export const STAT_CARDS = [
  { label: 'CLIENTS REPLACED', value: '[CLIENTS_REPLACED]',
    caption: 'of the [CLIENT_COUNT] clients you serve now', captionWhole: 'your whole roster of [CLIENT_COUNT], plus [EXTRA_CLIENTS] more' },
  { label: 'ADDED IF YOU KEEP THEM', value: '$100K+', caption: 'on top of the [ROSTER_ANNUAL] your roster brings in a year' },
  { label: 'PROPOSALS NOT WRITTEN', value: '[PROPOSALS_AVOIDED]', caption: 'what it takes you to win that revenue in pieces' },
]

// A5: replaces Jill's "Even smaller firms are playing bigger now…" line; sits after [NEAR_MISS_STORY]
export const AREAS_LINE = 'None of this puts big logos out of reach for a firm your size. Even smaller firms are playing bigger now, thanks to AI. Like them, you can focus on the three stages that help you position, sell, and win $100k+ contracts: Attract, Close, and Repeat. Without completely reinventing your business.'

// A6: replaces Jill's "If you want to know what those key areas are…" line; then [FOCUS_AREA], [WORKSHOP_LOOP],
// then Jill's "The quiz showed you what's possible. Now it's time to find out how to make it happen."
export const FOCUS_LEAD = 'Based on your answers, your first focus area is:'

// [PRICE_LINE]: after "And then think about how much those clients demand from you: …". Calculator Q4 "Rarely" = nothing.
export const PRICE_LINE = {
  1: 'When most prospects open by asking for a lower price, they’re usually pricing you against the clients they can see on your website.',
  2: 'Even occasional price pushback is a buyer deciding what you’re worth based on who you’ve already worked with.',
}

// [NEAR_MISS_STORY]: after "It completely changes how the market sees you. You attract an entirely new level of client."
export const NEAR_MISS = {
  1: 'Then there’s the big-name deal that went quiet. With a big company, silence rarely means no. Your contact is usually waiting on a budget cycle, a legal review, or a boss who hasn’t answered them either. From your side, it looks exactly like being ghosted. Knowing what’s happening behind the silence, and how to follow up without sounding thirsty, is what keeps these deals alive.',
  2: 'And the quote that never got a reply? Big companies read proposals differently from SMB clients. A price built for a $5K client can look too small to take seriously, or the proposal lands with someone who can’t sign off on it. These deals are often lost at the proposal, long before anyone says no.',
  3: 'Then there’s the big-name deal that dragged on and died. That happens a lot, and it usually has little to do with how well you sold. Between the first yes and a signed contract sit legal review, procurement, and vendor registration, and a deal can stall at each one. One agency I worked with lost an automotive brand after months of promising conversations, because procurement disqualified them on their operational structure. Their work was never in question.',
  4: 'As for the big-name deal you passed on: with the business you had then, that was a reasonable call. Big logo delivery comes with longer payment terms, heavier reporting, and more people to keep happy. The firms that say yes usually set up their cash flow and operations before the deal arrives.',
  5: 'As for the big-name company that turned you down right away: quick rejections usually happen before anyone looks at your work. Big buyers check your website, your logo bar, and how you present yourself, and if those don’t match their checklist, you’re out before the first call.',
  6: 'If no big-name company has come close yet, look at your logo bar. When the biggest name on it is [LOGO_BAR], big buyers read that as your price range. They shortlist firms that someone their size has already trusted.',
  7: 'With [LOGO_BAR] already on your logo bar, the proof is there. If no big-name company has come close yet, they likely aren’t finding it, or it isn’t presented in a way that speaks to them.',
}

// [FOCUS_AREA]: after FOCUS_LEAD. The doc sets the first word in bold capitals.
export const FOCUS_AREA = {
  1: { name: 'ATTRACT', text: 'Big buyers need to find you, and they need proof you can handle a company their size. Until that proof is in place, more outreach and more marketing spend won’t change who shows up.' },
  2: { name: 'CLOSE', text: 'You already have a big name’s attention. What decides the deal now is everything between the first call and the signed contract: a longer sales cycle, more stakeholders, the MSA, and procurement. Each one is a place a big deal can stall.' },
  3: { name: 'REPEAT', text: 'You’ve proven you can land a big logo. The next one depends on whether your business can carry it: cash flow that survives long payment terms, a team that can deliver without burning out, and SMB clients who still get what they pay for.' },
}

// [WORKSHOP_LOOP]: after [FOCUS_AREA], before Jill's "The quiz showed you what's possible…"; same number as the focus area
export const WORKSHOP_LOOP = {
  1: 'Big logo buyers run through a checklist before they ever book a call, and firms used to selling to SMBs usually have no idea what’s on it. In the workshop, Ledge scores you against that checklist, starting with what a Fortune 500 buyer finds when they land on your website today.',
  2: 'Ledge calls it the Second Close: everything between a verbal yes and a signed contract. It’s where he once popped champagne over a deal that was dead a month later. In the workshop, you’ll score yourself on the three questions that decide whether your deal makes it through.',
  3: 'Your first big logo can test every inch of your business. In the workshop, Ledge scores you on the three questions that decide whether you can survive the next one, starting with what net-90 or net-150 payment terms would do to your cash flow.',
}

const money = (n) => `$${n.toLocaleString('en-US')}`

/** fills the square-bracket placeholders from a computeResult() object */
export function fill(text, r) {
  const v = {
    CLIENTS_REPLACED: r.clientsReplaced, CLIENT_COUNT: r.clientCount, EXTRA_CLIENTS: r.extraClients,
    ROSTER_ANNUAL: money(r.rosterAnnual), PROPOSALS_AVOIDED: r.proposalsAvoided, LOGO_BAR: r.logoBar ?? '', X: r.clientsReplaced,
  }
  return text.replace(/\[([A-Z_]+)\]/g, (m, k) => (k in v ? String(v[k]) : m))
}
