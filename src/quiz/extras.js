/*
 * Version 2 layer on top of the shared copy (quizData.js). No copy lives here, only:
 *  - num: the doc's question number shown as "Question N"
 *  - hl: phrases in the question to set in the accent colour (must appear in the question text)
 *  - layout: how each response slide is drawn. 'photo' = Pexels photo hero + the slide's copy (img, optional pos =
 *    object-position); 'chat' = message thread.
 *  - echo: id of the question whose picked answer is shown back as "your" chat bubble
 *  - bold: chat phrases set in bold (only the first place each one appears in the thread; must match the copy)
 */
export const EXTRAS = {
  q1: { num: 1, hl: ['big logo deal'] },
  q2: { num: 2, hl: ['landing a $100k contract'] },
  'q2-a': { layout: 'chat', echo: 'q2', bold: ['signing $100k contracts', 'the right offer to the wrong people', 'positioning your business for the big logos'] },
  'q2-bc': { layout: 'chat', echo: 'q2', bold: ['$100k+ contracts with big logos', 'NOT be able to close them in a phone call or two', '10x your normal deal size'] },
  'q2-d': { layout: 'chat', echo: 'q2', bold: ['a reliable system', '$100k+ contracts on repeat'] },

  a3: { num: 3, hl: ['what’s really holding you back'] },
  // photo layout: the slide's body paragraphs (by index) placed beside real photos (Pexels, saved in /public/images/quiz).
  // No words are added; every paragraph is used once, in order.
  'a3-s': { layout: 'photo', ph: {
    hero: { img: '/images/quiz/feeling.jpg', text: [0] },
    lean: { img: '/images/quiz/lean-team.jpg', lead: 1, head: 2, text: [3] },
    big: { img: '/images/quiz/boardroom.jpg', head: 4, text: [5] },
    stat: { num: '80', at: 6 }, punch: 7, end: [8, 9],
  } },
  a4: { num: 4, hl: ['$100k contracts'] },
  'a4-a': { layout: 'photo', img: '/images/quiz/a4-a.jpg' },
  'a4-bc': { layout: 'photo', img: '/images/quiz/a4-bc.jpg' },
  'a4-d': { layout: 'photo', img: '/images/quiz/a4-d.jpg' },
  a5: { num: 5, hl: ['most of your business'] },
  a6: { num: 6, hl: ['actually holding you back'] },
  'a6-s': { layout: 'photo', img: '/images/quiz/a6-s.jpg' },
  a7: { num: 7, hl: ['first big logo'] },
  'a7-s': { layout: 'photo', img: '/images/quiz/a7-s.jpg' },
  a8: { num: 8, hl: ['if nothing changes'] },

  b3: { num: 3, hl: ['with this lead'] },
  'b3-a': { layout: 'photo', img: '/images/quiz/b3-a.jpg' },
  'b3-b': { layout: 'photo', img: '/images/quiz/b3-b.jpg' },
  'b3-c': { layout: 'photo', img: '/images/quiz/b3-c.jpg' },
  'b3-d': { layout: 'photo', img: '/images/quiz/b3-d.jpg' },
  b4: { num: 4, hl: ['keep this deal moving forward'] },
  'b4-a': { layout: 'photo', img: '/images/quiz/b4-a.jpg' },
  'b4-b': { layout: 'photo', img: '/images/quiz/b4-b.jpg' },
  'b4-c': { layout: 'chat', echo: 'b4', bold: ['save you a bunch of time and money', 'educate yourself first'] },
  'b4-d': { layout: 'photo', img: '/images/quiz/b4-d.jpg' },
  b5: { num: 5, hl: ['across the finish line'] },
  b6: { num: 6, hl: ['what changes first'] },
  'b6-s': { layout: 'photo', img: '/images/quiz/b6-s.jpg' },
  b7: { num: 7, hl: ['actually cost you'] },

  'c-clarity': { layout: 'photo', img: '/images/quiz/c-clarity.jpg' },
  c3: { num: 3, hl: ['first big logo deal'] },
  c4: { num: 4, hl: ['a repeatable process'] },
  'c4-s': { layout: 'photo', img: '/images/quiz/c4-s.jpg' },
  c5: { num: 5, hl: ['biggest obstacle'] },
  'c5-s': { layout: 'photo', img: '/images/quiz/c5-s.jpg' },
  c6: { num: 6, hl: ['built to repeat'] },
  'c6-s': { layout: 'photo', img: '/images/quiz/c6-s.jpg' },
  c7: { num: 7, hl: ['repeatable system'] },
  'c7-s': { layout: 'photo', img: '/images/quiz/c7-s.jpg' },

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
