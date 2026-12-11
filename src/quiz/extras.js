/*
 * Version 2 layer on top of the shared copy (quizData.js). No copy lives here, only:
 *  - num: the doc's question number shown as "Question N"
 *  - hl: phrases in the question / slide headline set on red (must appear in that text exactly)
 *  - echoHl: per answer letter, the phrase of their answer set on red on the "Your answer" card
 *  - layout: how each response slide is drawn. 'photo' = navy hero + the slide's copy (no stock photos; an
 *    optional img of the client, team or a customer, pos = object-position); 'chat' = reply to their answer.
 *  - echo: id of the question whose picked answer is shown back as "your" chat bubble
 *  - bold: chat phrases set in bold (only the first place each one appears in the thread; must match the copy)
 */
// the phrase set on red in their answer on the "Your answer" card (words from the answer itself)
const Q2_ANSWER_HL = { A: ['afford to sign off on a $100k contract'], B: ['legalese and procurement hoops'], C: ['close a $100k contract'], D: ['a process to keep landing'] }
export const EXTRAS = {
  q1: { num: 1, hl: ['big logo deal'] },
  q2: { num: 2, hl: ['landing a $100k contract'] },
  'q2-a': { layout: 'chat', echo: 'q2', echoHl: Q2_ANSWER_HL, bold: ['signing $100k contracts', 'the right offer to the wrong people', 'positioning your business for the big logos'] },
  'q2-bc': { layout: 'chat', echo: 'q2', echoHl: Q2_ANSWER_HL, bold: ['$100k+ contracts with big logos', 'NOT be able to close them in a phone call or two', '10x your normal deal size'] },
  'q2-d': { layout: 'chat', echo: 'q2', echoHl: Q2_ANSWER_HL, bold: ['a reliable system', '$100k+ contracts on repeat'] },

  a3: { num: 3, hl: ['what’s really holding you back'] },
  // the long Q3 slide as a pile of cards you scroll through: each card = body paragraphs (by index), no words added,
  // every paragraph used once, in order. headline = the slide headline on the first card, lead = lead-in line,
  // head = section line, text = paragraphs, punch = pull line, closer = s.closer, ledge = Ledge's photo on that card
  'a3-s': { layout: 'steps', steps: [
    { headline: true, big: [0] },
    { lead: 1, head: 2, text: [3] },
    { head: 4, text: [5] },
    { text: [6], punch: 7 },
    { ledge: '/images/shared/hero-ledge.webp', text: [8, 9], closer: true },
  ] },
  a4: { num: 4, hl: ['$100k contracts'] },
  'a4-a': { layout: 'photo', hl: ['real time and money'] },
  'a4-bc': { layout: 'photo', hl: ['Where to Spend'] },
  'a4-d': { layout: 'photo', hl: ['good news'] },
  a5: { num: 5, hl: ['most of your business'] },
  a6: { num: 6, hl: ['actually holding you back'] },
  'a6-s': { layout: 'photo', hl: ['completely ready'] },
  a7: { num: 7, hl: ['first big logo'] },
  'a7-s': { layout: 'photo', hl: ['first big name'] },
  a8: { num: 8, hl: ['if nothing changes'] },

  b3: { num: 3, hl: ['with this lead'] },
  'b3-a': { layout: 'photo', hl: ['this IS a different beast'] },
  'b3-b': { layout: 'photo', hl: ['ghosting me'] },
  'b3-c': { layout: 'photo', hl: ['what the h*ll'] },
  'b3-d': { layout: 'photo', hl: ['cleared a lot of the hurdles'] },
  b4: { num: 4, hl: ['keep this deal moving forward'] },
  'b4-a': { layout: 'photo', hl: ['Thirsty or Confident'] },
  'b4-b': { layout: 'photo', hl: ['Yea or Nay'] },
  'b4-c': { layout: 'chat', echo: 'b4', echoHl: { C: ['outside help'] }, bold: ['save you a bunch of time and money', 'educate yourself first'] },
  'b4-d': { layout: 'photo', hl: ['How To Follow-Up'] },
  b5: { num: 5, hl: ['across the finish line'] },
  b6: { num: 6, hl: ['what changes first'] },
  'b6-s': { layout: 'photo', hl: ['trick question'] },
  b7: { num: 7, hl: ['actually cost you'] },

  'c-clarity': { layout: 'photo', hl: ['you landed a big logo'] },
  c3: { num: 3, hl: ['first big logo deal'] },
  c4: { num: 4, hl: ['a repeatable process'] },
  'c4-s': { layout: 'photo', hl: ['building systems to repeat'] },
  c5: { num: 5, hl: ['biggest obstacle'] },
  'c5-s': { layout: 'photo', hl: ['How Do I Get More?'] },
  c6: { num: 6, hl: ['built to repeat'] },
  'c6-s': { layout: 'photo', hl: ['All of the above!'] },
  c7: { num: 7, hl: ['repeatable system'] },
  'c7-s': { layout: 'photo', hl: ['a real number'] },

  calc1: { hl: ['clients'] },
  calc2: { hl: ['a month'] },
  calc3: { hl: ['comes back signed'] },
  calc4: { hl: ['a lower price'] },
  calc5: { hl: ['biggest name'] },
  calc6: { hl: ['come close'] },
  calc7: { hl: ['What happened'] },

  feedback: { hl: ['made you take the quiz today'] },
  intent: { hl: ['How likely'] },
}
