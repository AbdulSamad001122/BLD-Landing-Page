/*
 * All landing page copy, verbatim from the BLD quiz asset doc (Opt-In tab).
 * Bold / italic follows the doc's formatting.
 * Checked character-for-character against the LIVE doc (straight vs curly quotes follow the doc, which mixes both).
 * Flagged for Yemi (kept as written): "100’s of hours" in Attract.
 */

// Where every quiz button points: the quiz page, served at /quiz (clean URL; see vercel.json + vite.config.js).
export const QUIZ_URL = '/quiz'

export const hero = {
  eyebrow: 'For agencies, SaaS, and service firms:',
  lead: (
    <>
      If your Year Over Year Revenue has flatlined and you’re facing yet <em>another</em> year stuck at
      $400k-$700k, while other firms are surging ahead and breaking the $1M ceiling
    </>
  ),
  ask: 'It’s a good time to ask:',
  headlinePre: 'WHAT WOULD IT TAKE FOR YOU TO LAND ',
  headlineHighlight: '$100K+ CONTRACTS',
  headlinePost: ' WITH BIG LOGOS?',
  sub: [
    'Right now, there are 3-15 person firms like yours bagging these big names & big contracts…',
    'Aren’t you curious to know what’s giving them the confidence and tools to do it?',
  ],
  cta: 'START THE $100K+ CONTRACT QUIZ',
  // Right-hand hero image: transparent cut-out, already flipped to face the copy.
  photo: '/images/shared/hero-ledge.webp',
  photoAlt: 'David “Ledge” Ledgerwood',
  under: (
    <>
      Let’s find out what it would take to turn <strong><em>your</em></strong> $5k contracts into $100k+
      contracts so <strong><em>you’re</em></strong> <strong>the one surging ahead.</strong>
    </>
  ),
}

export const logos = {
  label: 'Our Add1Zero Method Has Closed:',
  names: [
    'Nasdaq', 'Meta', 'Siemens Energy', 'Autodesk', 'Snowflake', 'General Dynamics',
    'Tyson', 'Skanska', 'Avalara', 'Alibaba', 'NGINX', 'ServiceNow',
  ],
  more: 'and more',
}

/*
 * Testimonials: the three in the [FINAL] doc's Opt-In tab (Jill's "Changed testimonials", 2026-12-22), in its order.
 * quote = the doc's paragraphs, word for word. dash = the dash the doc uses before the name (— or –).
 * headline = the line at the top of each card:
 *   Derek: lifted from his own words in the quote (no headline in the doc).
 *   Isaac and the CEO: the headlines the same doc gives these two quotes on its Workshop Watch Page.
 */
export const testimonials = [
  {
    headline: 'We hit the 3 million mark.',
    quote: [
      'We were hovering under the 1 million range for a few years. [Ledge] helped us break through that barrier. Last year, we hit the 3 million mark.',
    ],
    dash: '—',
    name: 'Derek Gerber',
    company: 'Explainify',
    photo: '/images/shared/derek-gerber.webp',
  },
  {
    headline: 'Ledge is the go-to if you want to get the deal done',
    quote: [
      "Getting in front of the right clients and then understanding what to do every step of the way afterward is Ledge's specialty. From attracting big logos to contracting to delivery, Ledge is the go-to for the whole enterprise cycle if you want to get the deal done.",
    ],
    dash: '–',
    name: 'Isaac Marsh',
    company: 'Lead Cookie',
    photo: '/images/landing/isaac-marsh.webp',
  },
  {
    headline: 'We’re officially a million-dollar company',
    quote: [
      '"Add1Zero did exactly what they said they would and they added a zero to our business.”',
      'When I started working with Add1Zero, our revenue was around 20K per month. Today we have over 90K in monthly recurring revenue and we are officially a million dollar company.',
    ],
    dash: '–',
    // anonymous in the doc: a role instead of a name, and no photo (a user icon in its place)
    name: 'CEO of B2B Content Agency',
  },
]

export const story = {
  headline: 'From a $1.2M Ceiling to $4.8M in 18 Months…',
  painQuotes: [
    `"I'm not making enough money, and it's starting to feel personal."`,
    `"These clients complain constantly, and they still don't pay enough."`,
    `"My competitors are surging past me, and I don't know what they're doing differently."`,
  ],
  relate: 'Maybe you can relate?',
  cycle: 'Or, maybe you’ve found yourself in the same cycle as most of my clients…',
  fiveYears: 'Five years ago, they looked around and said,',
  promise: "“I won't be stuck here next year.”",
  body1: [
    'But that year came and went, and nothing changed. So they told themselves the same thing the next year, and the next year, and the next…',
    'Meanwhile, a competitor announces that Meta just cut them a $250K check. They watch as another agency lands a sweet HubSpot deal.',
    'Like you, they know the other agency’s work isn’t any better…',
    'You’ve seen what’s out there and you know you’ve got what it takes to be the one with that caliber of client.',
  ],
  question: "So, what do they know that you don't?",
  body2: [
    'Let’s take a media agency I’ll call “Velocity” (they are real, but the name has been changed).',
    'They were stuck in what I call the “mid-market maze” and couldn’t break through their $1.2M ceiling.',
    'Before I began working with them, their attempts to move upmarket were a disaster.',
  ],
  noMatter: [
    'No matter how they beefed up their team…',
    'No matter how much more they poured into their marketing…',
    'Or how much they scrambled to organize their operations…',
  ],
  body3: 'They simply couldn’t outgrow the mid-market maze. They didn’t know which levers to pull in order to serve these big logo companies well.',
  result: (
    <>
      When I started working with them, we focused on three areas – the very things the $100K+ Contract Quiz
      will test you on – <strong>and 18 months later Velocity hit $4.8M in revenue</strong>, landed{' '}
      <strong>three Fortune 500 clients</strong>, and now have their pick of <strong>SMB clients</strong>.
    </>
  ),
  jump: (
    <>
      That’s a jump from $100k/month to $400k/month thanks to just <em>three</em> big contracts…
    </>
  ),
  close: 'Maybe it’s worth finding out how you can make that jump as well?',
  cta: 'BREAK THE CEILING: START THE QUIZ',
}

export const method = {
  headline: (
    <>
      What are the firms landing <em>multiple</em> $100K+ contracts doing differently?
    </>
  ),
  intro: [
    "You know they're out there. Agencies that don't seem all that different from yours… except they're landing $100K, $250K, even $500K contracts with names everyone recognizes.",
    "Meanwhile, you're still trying to convince SMB clients why they should invest $5K – $10K in your services.",
  ],
  question: "So what do they know that you don't?",
  secret:
    "I've worked with agencies in more than 15 industries to close over $50M in Big Logo contracts. And here's the secret, the whole thing, in three words:",
  stages: [
    {
      key: 'attract',
      title: 'Attract',
      text: 'Get on a big logo buyer’s radar in a way that speaks to them. Without increasing your marketing budget or spending 100’s of hours in your DMs.',
    },
    {
      key: 'close',
      title: 'Close',
      text: 'Confidently navigate the entire sales cycle – from the first call to the Closed Won – even if you don’t have a huge team or any experience selling to big logos.',
    },
    {
      key: 'repeat',
      title: 'Repeat',
      text: 'Then go get the next logo, and the next. Fill up your logo bar with a repeatable system.',
    },
  ],
  outro: [
    'Find out how to market yourself to big logo buyers who can sign off on $100k contracts. It’s different from the typical tactics used to get SMBs attention, but perfect for attracting big logos.',
    "The 2-call close that works for smaller clients isn't going to get you far with these big logo companies. Closing these deals takes specialized insight.",
    'And once you’ve landed your first $100k+ big logo, you can run the playbook all over again on repeat.',
    'Those other firms that are surging ahead know how this works. Find out how they’re doing it differently so you can, too.',
  ],
  cta: 'DO IT DIFFERENTLY: TAKE THE $100K+ CONTRACT QUIZ',
}

export const bio = {
  photo: '/images/shared/ledge.webp',
  intro: "I'm David Ledgerwood, but my friends and colleagues call me Ledge — and you should too.",
  body: [
    "I'm a 13-time startup founder and Managing Partner at Add1Zero, a growth consultancy that helps B2B services firms scale from $500k to $5M in revenue.",
    'I’ve closed $50 million in deals over the last decade, with a close rate of 80% with companies doing $1B or more in revenue.',
    "I've been in the trenches of big logo deals for decades, and there's a noticeable pattern when it comes to Attracting, Closing, and Repeating these deals. And it’s one that no other program or guru out there helps you with.",
    'Most people teaching sales or marketing have never actually run an enterprise-level deal from the first call to the signed contract to the delivery.',
    'I have, over and over again.',
    'So I documented my years of insider experience to help founders like you succeed at landing these big contracts, instead of getting overwhelmed by them.',
    'When you take this quiz, you’ll find out where you are in this cycle, and what the next step is to closing $100k+ big logo deals.',
  ],
}

export const quizShows = {
  headline: 'HERE’S WHAT THE $100K+ CONTRACT QUIZ WILL SHOW YOU:',
  items: [
    {
      lead: 'Which part of the Big Logo process deserves your attention first:',
      text: 'Are you struggling to attract the right buyer, get a live opportunity across the finish line, or turn one lucky win into a repeatable process?',
    },
    {
      lead: 'Where your bigger opportunities tend to die:',
      text: 'Pinpoint whether you’re invisible to Big Logo buyers, losing momentum during the longer sales cycle, getting buried in contracting and procurement, or running into problems with cash flow and delivery.',
    },
    {
      lead: 'Whether you’ve been spending money on the wrong fix:',
      text: 'See why more marketing, another sales hire, or hours of cold outreach may not solve the problem you actually have.',
    },
    {
      lead: 'The seven-question snapshot of your current client model:',
      text: 'Put your client count, average monthly value, proposal close rate, price objections, logo-bar credibility, and previous Big Logo near-misses on the table.',
    },
    {
      lead: 'Your personal “$100K replacement number”:',
      text: 'Calculate how many of your current average clients it takes to generate the revenue of just one $100K Big Logo contract.',
    },
    {
      lead: 'What one larger contract could take off your plate:',
      text: 'See what fewer sales cycles, onboarding processes, and delivery obligations could mean for your time and team.',
    },
    {
      lead: 'The question you need to answer next:',
      text: 'Walk away knowing what one $100K contract could change—and what you need to investigate before you can start stacking recognizable names.',
    },
  ],
  cta: 'START THE $100K+ CONTRACT QUIZ',
}

export const finalCta = {
  headline: 'You already know $100K+ contracts are out there.',
  body: [
    "You've seen other firms land them. Firms that are not that different from you in terms of size, skill, and operations.",
    'The question is what it would take for you to land them, too.',
    'Take the quiz and find out where you stand, what may be holding you back, and what to focus on next.',
  ],
  ctaKicker: 'I’ll Show You How',
  cta: 'TAKE THE QUIZ',
}
