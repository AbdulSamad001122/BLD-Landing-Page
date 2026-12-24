/*
 * Result page copy (draft, the first and only result page): from "Quiz Assets _ Big Logo Deals _ Designers (1).docx".
 * Words are the doc's. Only changes: the doc's all-caps lines are set in sentence case (as on the rest of the quiz),
 * "::" after "firms" is one colon, and [X] is filled from the calculator (see clientsPerContract below).
 * **bold** = bold in the doc.
 */

export const RESULT = {
  steps: ['Your results', 'Watch the workshop', 'Book a $100K contract strategy call'],

  hero: {
    title: 'Your Big Logo Deals results are in…',
    question: 'What would just ONE $100K+ contract mean for your business?',
    based: 'Based on the numbers you gave us…',
    // "ONE $100K+ CONTRACT = [X] OF YOUR CURRENT AVERAGE CLIENTS"
    eq: ['One $100K+ contract =', 'of your current average clients'],
  },

  meaning: {
    lead: 'That means instead of finding, selling, onboarding, and delivering for [X] different clients to generate $100K…',
    same: 'You could generate the same revenue (or more) with one Big Logo client.',
    effort: 'Think about the time and effort that goes into finding and closing your current clients…',
    // "And then think about how much those clients demand from you: discounts, scope creep, your team stretched
    // beyond capacity…" — the three demands each get a tile
    demandLead: 'And then think about how much those clients demand from you:',
    demands: ['discounts', 'scope creep', 'your team stretched beyond capacity…'],
    replace: 'One $100K contract doesn’t just replace some of these existing clients…',
    changes: ['It completely changes how the market sees you.', 'You attract an entirely new level of client.'],
    areas: 'Even smaller firms are playing bigger now, thanks to AI. Like them, you can focus on three key areas that help you position, sell and win $100k+ contracts. Without completely reinventing your business.',
    areaWords: ['Position', 'Sell', 'Win'], // the three key areas, as named in the line above
    watch: 'If you want to know what those key areas are, watch the Big Logo Deals workshop to see which areas are holding you back, and the first thing you’d need to change in order to move towards $100k+ contracts.',
    close: 'The quiz showed you what’s possible. Now it’s time to find out how to make it happen.',
  },

  invite: {
    eyebrow: 'Exclusive invitation:',
    title: 'Watch the Big Logo Deals workshop',
    q: 'What’s standing between you and your first (or next) $100K contract?',
    intro: 'The **Big Logo Deals Workshop** is going to take you through 12 scored questions covering the four most important elements of attracting, closing, and repeating Big Logo Deals:',
    elements: [
      ['Marketing to Big Logos:', 'how do you attract the big buyers? It’s different than what SMB buyers look for.'],
      ['The Sales Cycle:', 'What you need to know so you don’t make the mistake of treating it like an SMB sale.'],
      ['Contracting, Procurement, Vendor Registration:', 'you don’t ever have to do this with SMBs and it can be a shock if you’re not prepared for it. So you’re going to want to be forewarned and forearmed.'],
      ['Operations:', 'How can you make sure your cash flow, margins, and team can handle the delivery flawlessly?'],
    ],
    diagnose: 'The Big Logo Deals Workshop will diagnose what you already know, and what you still need to work on. We’ll cover things like:',
    questions: [
      'If a Fortune 500 buyer landed on your website today, would you have what they’re looking for?',
      'Do you know who the stakeholders are, and who has authority to sign off on $100k contracts?',
      'If a 90-page Master Service Agreement landed on your desk today, would you know what the heck to do with it?',
      'Could your cash flow survive net-90 or net-150 payment terms?',
      'Could your current operations repeat the whole process in order for you to stack logos?',
    ],
    score: 'You’ll score yourself on each question and finish with a total score out of 120.',
    end: 'By the end, you’ll know where you’re in good shape, where you’re winging it, and what could be keeping that Big Logo deal out of reach.',
    cta: 'Watch the Big Logo Deals workshop now',
    callAsk: 'Ready to turn this into a plan ASAP?',
    callCta: 'Book your $100K contract strategy call',
  },

  club: {
    title: 'Agencies who survive the post-AI apocalypse',
    titleSub: '(and those who don’t…)',
    q: 'Who will be the winners once the dust settles?',
    census: 'Consider this U.S. Census data. For every 100 professional services firms:',
    stats: [
      [22, 'Only about 22 reach $1 million+ in annual revenue.'],
      [10, 'Only about 10 reach $2.5 million+.'],
      [5, 'Only about 5 reach $5 million+.'],
    ],
    body: [
      'That means the vast majority of service agencies, dev firms, and consultancies stay stuck at under $1M.',
      'They’re growing slowly, or not at all.',
    ],
    small: 'Those who become multi-million dollar firms are a pretty small club.',
    body2: [
      'It’s a club you’ll want to be part of to minimize your risk in this changing economy.',
      'So, what are the firms who make it into the club doing differently?',
      'Promethean Research studied 931 digital agencies over eight years to crack the code.',
      'The clearest indicators to growth were:',
    ],
    big: 'Larger engagements with bigger clients.',
    after: [
      'The client model that got your firm this far may not be the model that gets you where you want to go next.',
      'But what does making that move actually look like for a firm like yours?',
      'Here’s one example.',
    ],
  },

  story: {
    title: 'How a 10-person agency became a million-dollar company in 12 months',
    from: '$20K', to: '$90K', // figures from the story, shown beside it
    milestones: ['$20K', '$90K', '$1M', '$2M'], // the story's figures, in order: monthly before, monthly after, year one, year three
    body: [
      'Momentum Content* came to me with a solid $20K-per-month business.', // * = the pseudonym footnote (proof.note)
      'But the founder was frustrated. The agency had been hovering at the same plateau, and he knew the quality of their work should have been producing much greater growth.',
      'After implementing the Big Logo Deals playbook, Momentum Content grew to $90K in monthly recurring revenue.',
      'They officially became a million-dollar company within 12 months… and by year three reached $2M.',
      'Not by building a massive team. Their 10-person team was able to make the necessary operational adjustments and deliver.',
      'Not by pouring money into more marketing. This was a largely bootstrapped operation, utilizing marketing strategies that don’t have to drain you.',
      'They did it by strategically utilizing the expertise and resources they already had.',
      'These strategies are not always intuitive, which is why many firms will crash and burn without them.',
      'The Big Logo Deals workshop is going to diagnose which strategies you need to implement. Then, you can zero in on those right away in order to shorten your runway to signing $100k+ contracts.',
    ],
  },

  proof: {
    title: 'Big Logo Deals Workshop: Discover the Playbook',
    quotes: [
      {
        photo: '/images/result/enzo-garza.webp',
        quote: '“Ledge worked alongside us at Accounting Prose, and his guidance helped us grow revenue by roughly $1M. He… helped us rethink our offers so they reflected the value we deliver. What I valued most was that he made our team better…. If you’re a founder who needs an enterprise system that works, talk to Ledge.”',
        pull: 'His guidance helped us grow revenue by roughly $1M.', // verbatim lines from the quote below, used as its headline
        name: 'Enzo Garza, Founder, Accounting Prose',
      },
      {
        photo: '/images/shared/derek-gerber.webp',
        quote: 'We were hovering under the 1 million range for a few years. [Ledge] helped us break through that barrier. Last year, we hit the 3 million mark.',
        pull: 'Last year, we hit the 3 million mark.',
        name: 'Derek Gerber, Explainify',
      },
      {
        photo: '/images/result/rusty-goodsell.webp',
        quote: '“Ledge & Add1Zero helped us get more out of our webinar program…making sure we had a good sales process and followup around all of that. They helped with prospect & lead nurturing, following up, reconnecting with older leads and prospects. They used our content so that sales could have good reasons to reach back out consistently.\nWe had a process for continuing those conversations and using what we were already doing to support the sales team. They helped us connect the dots between the webinars, our prospects, and the actual sales process, and that was really valuable for us.”',
        pull: 'They helped us connect the dots between the webinars, our prospects, and the actual sales process.',
        name: 'Rusty Goodsell, New Orchard Founder',
      },
    ],
    // footnote for the case study's asterisk, placed where the doc has it: after these testimonials
    note: '*Momentum Content is a pseudonym for an actual agency we worked with',
  },

  rates: {
    title: 'Charge 3X, 5X, even 10X your current rates…',
    sub: 'For the same core services, while managing fewer accounts?',
    body: [
      'You bet. That’s how you get into the “club.”',
      'Yes, there’s going to be some upfront work involved…',
      'This isn’t a magic button.',
      'But you didn’t get this far because you were afraid to put in the work.',
      'The real question is whether you’re putting that work in the right place.',
      'Before you increase your ad budget, hire a $120K salesperson, or add another marketing channel, it’s worth finding out whether the real problem is your positioning, your authority, your sales process, or your operations.',
      'Otherwise, you can spend a lot of money solving the wrong problem.',
    ],
    ctaLead: 'Discover the Next Move for You:',
    cta: 'Big Logo Deals Workshop',
    quote: '“I wish I had this information years earlier. It would have saved us 7 figures. No exaggeration.”',
    quoteBy: 'CEO of a B2B consulting/MSP firm',
  },

  change: {
    title: 'One big logo changes more than just your revenue.',
    lead: 'It changes how the market sees you.',
    body: [
      'Now that you’re an A-player in your space…',
      'A prospect who ghosted you over price six months ago may suddenly find the budget to work with “the best”.',
    ],
    ticks: [
      'Your dream SMBs start lining up to pay your rates…',
      'You’re invited onto podcasts. Your DMs and cold outreach start getting a **very** different response.',
      'Peers start asking how **you** did it…',
      'You go from being a look-alike to becoming the firm everyone else in your space gets measured against.',
    ],
    proof: ['**The first logo becomes proof.**', 'That proof builds authority.', 'And that authority helps you land the next logo—and the next.'],
    goal: ['**One Big Logo isn’t the ultimate goal.**', 'It’s a logo bar full of them.'],
    cta: 'Watch the exclusive Big Logo Deals workshop',
    sign: ['Big Logo Deals:', 'It’s the Positioning, Authority, and Revenue That Changes Your Business Forever'],
  },
}

/*
 * [X] = how many of the visitor's current clients add up to $100K over a year, from Calculator Q2
 * ("What does a typical client pay you a month?"). Each answer's range is read at a middle value and
 * rounded up. DRAFT ASSUMPTION, to confirm with the client.
 */
const MONTHLY = { a: 1500, b: 3500, c: 7500, d: 12500 }
export function clientsPerContract(calc2) {
  const fee = MONTHLY[String(calc2 || '').toLowerCase()] || MONTHLY.b // the quiz stores 'A'-'D'; no answer (page opened directly): the second range
  return Math.max(1, Math.ceil(100000 / (fee * 12)))
}
