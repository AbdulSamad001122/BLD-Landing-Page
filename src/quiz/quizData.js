/*
 * Big Logo Deals quiz: every screen from the "Quiz Assets | Big Logo Deals | Designers" doc, in doc order.
 * Copy is the doc's, word for word (typos included). **text** = bold in the doc.
 * `label` = the doc's wireframe heading for the screen (shown in the draft screen list, not to quiz takers).
 * `group` = which part of the doc the screen sits in.
 * Answer letters: where the doc gives a bullet with no letter, the letter is inferred from the 2x2 layout
 * and from which response slide answers it. No branching logic yet: screens run in doc order.
 */

export const GROUPS = {
  start: 'Start',
  a: 'Segment A',
  b: 'Segment B',
  c: 'Segment C',
  calc: 'Calculator',
  all: 'All branches',
}

export const LOGO_LABEL = 'Add1Zero + Our Clients Have Been Hired By'
export const LOGO_NAMES = 'Nasdaq, Meta, Siemens Energy, Autodesk, Snowflake, General Dynamics, Tyson, Skanska, Avalara, Alibaba, NGINX, ServiceNow'

const opts = (...list) => list.map((text, i) => ({ key: 'ABCDE'[i], text }))

export const SCREENS = [
  /* ------------------------------------------------------------------ start */
  {
    id: 'intro', type: 'intro', group: 'start', label: 'Big Logo Deals Quiz Wireframe',
    kicker: 'Take the $100k+ Contract Challenge',
    kicker2: 'to discover:',
    headline: 'WHAT IT WILL TAKE FOR YOU TO START STACKING $100K+ CONTRACTS WITH BIG LOGOS',
  },
  {
    id: 'q1', type: 'question', group: 'start', label: 'QUESTION 1: Which Role Best Describes You?',
    question: 'Which of these most closely describes where you are at right now with a big logo deal?',
    options: opts('Founder', 'AE/Sales', 'Managing Partner', 'Head of Marketing'),
  },
  {
    id: 'q2', type: 'question', group: 'start', label: 'QUESTION 2: Segmentation',
    question: 'Where do you see yourself when it comes to landing a $100k contract?',
    options: opts(
      'I don’t have leads who could afford to sign off on a $100k contract right now',
      'I’m at the contracting and vendor registration phase, but I don’t know what to do with all this legalese and procurement hoops',
      'I’m in a conversation with a big logo lead but I don’t know how to manage it so I can close a $100k contract',
      'I’ve closed a big contract (even if it’s not $100k) but I don’t have a process to keep landing those $100k+ big logo deals',
    ),
  },
  {
    id: 'q2-a', type: 'slide', group: 'start', label: 'Question 2 RESPONSE 2A SLIDE',
    headline: 'You’re ready to make your move and go after those $100k+ contracts!',
    body: [
      'If you’re consistently closing projects and your clients are raving about you, that means you’re already delivering something amazing…',
      'So it’s not your offer or your work that’s standing in the way of signing $100k contracts.',
      'It’s that you’re delivering the right offer to the wrong people…',
      'And how do you attract the right people?',
      'The secret is positioning your business for the big logos who will happily sign off on $100k+ contracts. And you do that by having things like your own published media.',
    ],
  },
  {
    id: 'q2-bc', type: 'slide', group: 'start', label: 'Question 2 RESPONSE 2 B & C SLIDE',
    headline: 'A live lead with a big logo is worth a high-five. Congrats!',
    body: [
      'What happens next could be the domino that literally changes your business…',
      'And that can only happen if you know what it actually takes to get this deal across the finish line.',
      'For these $100k+ contracts with big logos, you will NOT be able to close them in a phone call or two. The typical way you’ve had success closing smaller logos doesn’t translate here.',
      'BUT, it’s worth learning how to champion a big lead like this, because it can amount to a much, much bigger payday.',
      'Even if it takes the energy you’d normally put into five smaller sales… if the ROI is 10x your normal deal size, that’s a pretty good trade off, right?',
    ],
  },
  {
    id: 'q2-d', type: 'slide', group: 'start', label: 'Question 2 RESPONSE 2D SLIDE',
    headline: 'You’ve already proven the hardest part is possible — you landed a big logo. Congrats!',
    body: [
      'Landing your first logo often feels like building the plane as you’re flying it…',
      'Maybe you and your team weren’t quite prepared for the longer payment terms, or how many resources it would take. Maybe you didn’t have the right SOPs in place, or you haven’t dialed how to leverage this in your marketing.',
      'All those things can break a business, even after a big logo is signed.',
      'Winging it every time and figuring these things out on the fly is not sustainable.',
      'But having a reliable system in place to attract, close, and deliver $100k+ contracts on repeat allows you to stack those logos instead of sink.',
      '**Let’s find out how you can do just that.**',
    ],
  },

  /* ------------------------------------------------------------- segment A */
  {
    id: 'a3', type: 'question', group: 'a', label: 'SEGMENT A QUESTION 3: Current State Audit',
    lead: [
      'I\'m curious if you\'ve been in this spot before:',
      'A few years ago you looked around and told yourself, “Next year, I won’t be stuck here again…” Maybe your goal was to double your revenue (or at least increase it.)',
      'And then a year goes by and it’s time to evaluate the firm’s finances…',
      'And you’ve barely made an increase. You’re in the same place, so you tell yourself once again, “Next year, I won’t be in the same place…”',
    ],
    question: 'If that’s you, what’s really holding you back from the growth you desire by this time next year:',
    options: opts(
      'I can’t get the right kind of leads in the door',
      'It feels like we’re in a price war. Prospects are flinching at our prices and requesting discounts',
      'Because of AI we’re getting fewer leads and fewer clients',
      'At this rate, I’m not even sure we’ll be in business this time next year',
    ),
  },
  {
    id: 'a3-s', type: 'slide', group: 'a', label: 'Segment A QUESTION 3 Slide: Universal',
    headline: 'There\'s a reason you\'re feeling this way…',
    body: [
      'It has nothing to do with whether you\'re "good enough" and everything to do with the type of buyer you\'re attracting.',
      'Here\'s the good news: AI is letting smaller firms play bigger than ever. A lean team can now produce work that used to take an entire department.',
      'But AI cuts both ways…',
      'Many SMBs now believe they can get a passable version of what **you do** at a fraction of the cost. Even if they know it\'s not as good as your work… they think it\'s good enough to get by.',
      'Big logos who pay $100k+ for your services don\'t see it that way.',
      'AI isn\'t what they\'re paying for. **If you don\'t have a human services element, you\'re not worth their time.**',
      'In fact, Gartner projects that by the end of 2026, 80% of organizations will have formalized AI policies addressing ethical, brand, and data risks…',
      '**Which means the tool that\'s commoditizing SMB work is the same tool big brands are locking out.**',
      'When their legal teams won\'t let AI touch their data, someone has to do the work. That someone gets the contract.',
      'The firms feeling the squeeze and the firms getting $100k contracts may be using similar tools. But they\'re selling to different buyers.',
    ],
    closer: 'Don\'t be the one getting squeezed by SMBs… keep going!',
  },
  {
    id: 'a4', type: 'question', group: 'a', label: 'SEGMENT A QUESTION 4: Alternatives Check',
    question: 'What have you already tried in order to land clients with budgets to sign off on $100k contracts?',
    options: opts(
      'Investing more in our current marketing & outreach efforts',
      'Hired a sales training program/coach/consultant',
      'Hired a sales executive',
      'Nothing yet',
    ),
  },
  {
    id: 'a4-a', type: 'slide', group: 'a', label: 'QUESTION 4A SLIDE',
    headline: 'You\'ve already invested real time and money into your outreach.',
    sub: 'There’s no shortage of marketing advice, services, and gurus – and you probably already know most of it.',
    body: [
      'What you might not know is that the big logos you want to reach have a different set of criteria you’re graded against before they ever book a call.',
      'Firms used to selling to SMBs usually have no idea what’s on that checklist.',
      'So it\'s not about your experience or how much marketing you\'re already doing... it\'s about whether you’re checking off boxes you probably don\'t even know exist.',
      'Keep following if you want to know what that checklist is…',
    ],
  },
  {
    id: 'a4-bc', type: 'slide', group: 'a', label: 'QUESTION 4B & C SLIDE',
    headline: 'Knowing Where to Spend, and When…',
    body: [
      'There\'s no shortage of programs, systems, and consultants for “enterprise sales training” out there. There are even fractional sales contractors, and enterprise sales executives.',
      'All of those things can and do serve a purpose.',
      'BUT, if you haven\'t built out a way to demonstrate your authority to these big-name buyers, making these kinds of hires is putting the cart before the horse.',
      'A common scenario I see happen over and over again:',
      '>An agency will hire an experienced enterprise-level salesperson at a $120,000 base salary, convinced that this is the missing piece. Eighteen months and over $250,000 later, they haven’t closed a single big logo deal.',
      'The agency paid $250,000 to learn the salesperson wasn\'t the missing piece….',
      'It was the right kind of positioning and authority.',
      'Keep going to see how you can get this part right before burning $250,000.',
    ],
  },
  {
    id: 'a4-d', type: 'slide', group: 'a', label: 'QUESTION 4D SLIDE',
    headline: 'This is actually good news…',
    sub: 'you haven’t spent a dime yet on the wrong solutions.',
    body: [
      'There’s no sales hire to walk back, no consultant who solved the wrong problem, no time lost on the wrong outreach.',
      'Because most businesses in your situation have spent $120,000 to $250,000 on a salesperson, convinced that was the missing piece…only to have zero sales a year later.',
      'Or they spend 100s of hours in their DMs on cold outreach only to realize these buyers aren’t like SMB buyers.',
      'You’re in a position to get straight to the most high-leverage moves without wasting time, money, and energy on the wrong ones.',
      'Follow along to see what really gets their attention, makes them reach out to you, and how to close that deal.',
    ],
  },
  {
    id: 'a5', type: 'question', group: 'a', label: 'SEGMENT A QUESTION 5: Familiarity Bias',
    question: 'Which marketing channel brings in most of your business today?',
    hint: '(Select all that apply)',
    multi: true,
    options: opts(
      'Referrals and my network',
      'Paid traffic',
      'Earned Media like podcast pitches, speaking engagements, PR',
      'Organic traffic: blogs, social content,, SEO',
      'Cold outbound: DMs, emails, etc.',
    ),
  },
  {
    id: 'a6', type: 'question', group: 'a', label: 'SEGMENT A QUESTION 6: Internal Obstacle',
    question: 'If you’re being honest with yourself, what’s actually holding you back from your growth goals?',
    options: opts(
      'I’m super busy and I’ve never had the bandwidth to pursue big logos',
      'I assumed it would take time, money and resources I don’t have',
      'I don’t even know where to start which can be paralyzing.',
      'I’ve held off going after names that size, because there’s nothing that big on our logo bar yet',
    ),
  },
  {
    id: 'a6-s', type: 'slide', group: 'a', label: 'SLIDE (Universal): Identity', tone: 'identity',
    headline: 'YOU DIDN’T BUILD THIS BUSINESS BY WAITING UNTIL YOU FELT COMPLETELY READY…',
    body: [
      'You do what it takes to become the best you can be.',
      'Now, it’s time for the next big move. Become the one who stops watching other firms announce their next Big Logo – and start getting in those rooms yourself.',
    ],
    closer: 'Ready?',
  },
  {
    id: 'a7', type: 'question', group: 'a', label: 'SEGMENT A QUESTION 7: Future Pace',
    question: 'When that first big logo does land, what’s the biggest thing that will change in your business?',
    options: opts(
      'I’ll finally break through the revenue plateau I’ve been stuck at because of that first $100k and all that follow it.',
      'I’ll become an A-player with real authority in my space',
      'Because of my authority, SMB clients now happily line up to pay my rates',
      'I’ll be able to reduce the amount of time I’m spending in marketing and cold outreach',
    ),
  },
  {
    id: 'a7-s', type: 'slide', group: 'a', label: 'SLIDE (Universal): Identity', tone: 'identity',
    headline: 'Picture your site with that first big name on it…',
    body: [
      'Then see your dream SMB clients — the ones who never had the budget before — suddenly finding it, because a big logo changed their perception of your market value.',
      'Picture that one deal boosting your marketing for you for months: peers asking what you’re doing differently, podcasts suddenly interested, referrals picking up — all without you adding a single new outreach effort. In fact you’ll probably get to do less, better.',
      'You’ve always wanted to “work smarter, not harder” and finally you feel like you’re on that path. You’re getting validation that your work stands up to the highest scrutiny.',
      'Imagine what it feels like to finally be an A-player with real authority in your space, invited into the room without having to beg for a shot.',
    ],
    closer: 'Yes, that can be you. Keep going to see how.',
  },
  {
    id: 'a8', type: 'question', group: 'a', label: 'SEGMENT A QUESTION 8: cost of inaction',
    question: 'What will next year look like for you if nothing changes?',
    options: opts(
      'I’ll be telling myself once again, “next year will be different”',
      'Same revenue projections',
      'Losing clients to AI tools and being undercut on price',
      'Another year where the biggest name on our site is one nobody recognizes',
    ),
    after: 'As the final step, we’re going to input your real numbers and calculate what just one $100k retainer can do for your business by this time next year.',
  },

  /* ------------------------------------------------------------- segment B */
  {
    id: 'b3', type: 'question', group: 'b', label: 'SEGMENT B QUESTIONS & SLIDES · SEGMENT B Question 3: Hinge',
    question: 'Where are you at with this lead right now?',
    options: opts(
      'A lead has come in and I’m not quite where to go from here.',
      'We’ve had a couple calls but nothing is happening: they’re not following up or getting back to me.',
      'The Master Service Agreement is on my desk now',
      'They want me to become a registered vendor / begin procurement',
    ),
  },
  {
    id: 'b3-a', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 3A', tone: 'quote',
    headline: '“I’ve had people tell me enterprise is a different beast. I thought, ‘no, it’s not.’ But when you actually get into the weeds… this IS a different beast.”',
    cite: '– Lead gen agency founder',
    body: [
      'I know you might not believe me but here’s the truth:',
      'Landing 100K contracts is very different to landing 5k contracts.',
      'Even if you\'re only really, really good at sales and you can close SME clients in your sleep once you get a meeting.',
      'Because it’s about more than just sales. It’s knowing how to manage the entire buying committee.',
      'So, see how prepared you are to navigate all the stakeholders and close this longer sales cycle.',
    ],
  },
  {
    id: 'b3-b', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 3B',
    headline: '“Are they ghosting me??”',
    body: [
      'Maybe you dropped the proposal and they’re not answering your emails anymore.',
      'Or you’ve tried reaching out to your contact multiple times and aren’t hearing back.',
      'You could be relentlessly following up and… nothing.',
      'So you start to lose hope each time you send an email.',
      'Are they busy? Did they choose somebody else? Do I just suck? (NO, you don’t!)',
      'Others have been there, too. The encouraging news is, you got on their radar at all.',
      'If you’re wondering what you can do at this stage, keep going…',
    ],
  },
  {
    id: 'b3-c', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 3C',
    pre: 'When the massive 90-page Master Service Agreement (MSA) lands on your desk for the first time, the most common reaction is,',
    headline: '“what the h*ll do I do with this?!”',
    body: [
      'Right now you’re probably weighing your options: hire a lawyer, use AI or one of those online legal services…',
      'Or just sign it quickly so the deal closes.',
      'It’s true that dense MSAs can have tricky “gotcha” clauses buried in all that legalese. You should absolutely read them carefully and understand what you’re signing.',
      'Keep going to make sure you can do just that!',
    ],
  },
  {
    id: 'b3-d', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 3D',
    headline: 'If you’ve got this far, you’ve already cleared a lot of the hurdles…',
    body: [
      'And now you’re up against the next one: procurement and vendor registration.',
      'Welcome to the wonderful world of procurement — where it can feel like you’re negotiating with the mafia.',
      'Procurement people can eat you alive because that’s their job: reducing the price and risk on their side.',
      'Becoming a registered vendor for these large companies can be daunting at first. But once you know what you’re dealing with, there are plenty of strategies to ensure you sail right through.',
      'Next, we’ll see how you keep the deal moving forward…',
    ],
  },
  {
    id: 'b4', type: 'question', group: 'b', label: 'SEGMENT B QUESTION 4: Alternatives Check',
    question: 'What have you already tried to keep this deal moving forward?',
    options: opts(
      'Lots of outreach and follow-up (maybe a little too much)',
      'Offered a discount or expanded the scope',
      'Looked for outside help: a lawyer, mentor, or consultant',
      'I’m mostly waiting and following their lead',
    ),
  },
  {
    id: 'b4-a', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 4A (Normalize Slides)',
    headline: 'Are You Coming Across As Thirsty or Confident?',
    body: [
      'I’ve been in deals that go quiet…and find myself wanting to reach out to everyone and anyone who can give me a response. Maybe even multiple times.',
      'Here’s the danger: over-communicating can come across as thirsty, and thirsty is repelling.',
      'The moment a big logo buyer senses you need this more than they need you, you’ve handed over your leverage.',
      'There’s definitely a delicate balance to strike here…',
    ],
  },
  {
    id: 'b4-b', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 4B',
    headline: 'Discounts: Yea or Nay?',
    body: [
      'Discounts can certainly be a strategic lever you pull…at the right time, and for the right reasons.',
      'Offering a discount before anyone even asks gives away your leverage. Same goes for changing your scope of service.',
      '>Concessions should be a trade-off, not a gift.',
      'If you’re new to these types of deals, and desperate to get the deal done, it can be quite tempting to reflexively offer discounts or throw in extra service.',
      'So how can you be strategic about using these as strategic levers?',
    ],
  },
  {
    id: 'b4-c', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 4C',
    headline: 'When Is It Time To Hire Help (and how much does it cost you…)?',
    body: [
      'When you’ve got a live deal in front of you, time is of the essence… where do you turn for answers to the questions you have right now?',
      'I don’t know of many (if any) firms your size with a legal department. And you probably already know that hiring a lawyer is expensive.',
      'Bringing in a consultant is likewise expensive. Not to mention time-consuming, as they get up to speed on your business and your deal.',
      'Hiring legal or consulting help might be the way to go…',
      'But before you go that route, there’s something important you can do first, that will save you a bunch of time and money.',
      '(Spoiler: it’s not running the contract through AI. That brings up its own problems.)',
      'But there’s a way you can educate yourself first, so you can intelligently make the most of your resources. When you come into these conversations with lawyers and consultants pre-educated, you’re able to communicate more effectively.',
      'Continue the quiz to find out how you can do this.',
    ],
  },
  {
    id: 'b4-d', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 4D',
    headline: 'How To Follow-Up, That Is The Question…',
    body: [
      'On the one hand, coming across as desperate is a major turn-off to a big name buyer…',
      'And on the other hand, being too passive can cost you the deal as well.',
      'It’s a Goldilocks balancing act, and there’s a cadence I use called Patient Persistence. It allows you to communicate confidence, and move the deal forward.',
    ],
  },
  {
    id: 'b5', type: 'question', group: 'b', label: 'SEGMENT B QUESTION 5: Internal Obstacle',
    question: 'What’s holding you back the most from getting this deal across the finish line?',
    options: opts(
      'Making sense of the MSA (things like insurance, payment terms, and gotcha clauses)',
      'I can’t get clear answers from my contact/champion',
      'The longer sales cycle: knowing where I stand, who the stakeholders are, and what my next move is',
      'Completing procurement and vendor registration',
    ),
  },
  {
    id: 'b6', type: 'question', group: 'b', label: 'SEGMENT B Question 6: Future Pace',
    question: 'When this deal closes, what changes first in your business?',
    options: opts(
      'The way I’m valued in the market changes (and so do my rates)',
      'I’ll meet (or exceed) my revenue goals and finally break the plateau',
      'I’ll leverage that big logo into the next one, and the next',
      'I’ll be viewed as an A-player in my niche',
    ),
  },
  {
    id: 'b6-s', type: 'slide', group: 'b', label: 'RESPONSE SLIDE 6 (for all answers A, B, C, D)',
    headline: 'Ok, that might have been a bit of a trick question because guess what?...',
    body: [
      'All of those can and do become a reality that fundamentally changes your business.',
      'A $100k+ contract with a big name doesn’t just give you that one payday…',
      'It changes what the market believes you’re worth.',
      'The same SMB client who used to question your prices will suddenly find the budget. “If company X trusts them, they’re worth it.” Nothing changed except what it’s worth in their eyes.',
      '>That’s borrowed credibility, and it doesn’t stop at one deal: proof leads to perceived value, perceived value leads to better clients, better clients lead to stronger proof, and the loop repeats.',
      'You’re not trying to land one big logo…',
    ],
    closer: 'Keep going if you want to become the kind of firm that knows how to stack them.',
  },
  {
    id: 'b7', type: 'question', group: 'b', label: 'SEGMENT B QUESTION 7: Cost of Inaction',
    question: 'If this deal doesn’t close, what does that actually cost you?',
    options: opts(
      'The revenue I was counting on to hit this year’s numbers',
      'The proof I need to demonstrate my authority and worth to the market',
      'Sunk cost of what I’ve already invested to get here',
      'Perhaps my entire business',
    ),
    after: '**Next up: let’s put a real number on it.**',
  },

  /* ------------------------------------------------------------- segment C */
  {
    id: 'c-clarity', type: 'slide', group: 'c', label: 'SEGMENT C QUESTIONS & SLIDES · CLARITY SLIDE', tone: 'short',
    headline: 'You’ve already proven the hard part:  you landed a big logo. Congrats!',
    body: [
      'Now you need a reliable system to repeat it.',
    ],
    closer: 'Let’s find out what that looks like.',
  },
  {
    id: 'c3', type: 'question', group: 'c', label: 'SEGMENT C QUESTION 3: Current State Audit',
    question: 'How did your first big logo deal come about?',
    options: opts('A warm referral or introduction', 'Inbound – they found us', 'An existing relationship of mine'),
  },
  {
    id: 'c4', type: 'question', group: 'c', label: 'SEGMENT C QUESTION 4: Alternatives Check',
    question: 'What have you already tried in order to make this a repeatable process?',
    options: opts(
      'I’m working on how to leverage this into our marketing and outreach.',
      'Honestly, I’m just trying to deliver on this one first. There hasn’t been time to focus on creating a system.',
      'I’ve hired help, anticipating the next big contract (project managers, AMs, consultants)',
    ),
  },
  {
    id: 'c4-s', type: 'slide', group: 'c', label: 'RESPONSE SLIDE 4 (UNIVERSAL)',
    headline: 'Landing a logo is one thing…building systems to repeat those $100k contracts is another.',
    body: [
      'You’ve done what most haven’t been able to. You’ve landed that big deal. Congrats!',
      'Now I want to share what can happen if you don’t quickly get your systems up to scale to deliver and repeat…',
      'I once helped a company close Cisco. It was a huge win for them.',
      'But the win didn’t last. Unfortunately, that company had no system ready to deliver on the deal, let alone repeat the process. Sadly, they lost the Cisco contract and almost lost their entire business.',
      '**What helped them recover was having iron-clad systems in place built to attract, close and repeat those $100k+ contracts. That’s where I came in.**',
      'Once we put those things in place, they didn’t just recover…they grew bigger than they were before the Cisco deal.',
      '>That 10-person agency grew to $2M within 12 months, and is now at $3M by implementing some operational systems built to handle these big deals.',
      'You\'ve already proven you can take big swings at these big deals. Landing them is one thing…now it’s time to ramp up to deliver and repeat.',
    ],
    closer: 'Keep going to find out how.',
  },
  {
    id: 'c5', type: 'question', group: 'c', label: 'SEGMENT C QUESTION 5: Hinge',
    question: 'What’s the biggest obstacle standing in the way of you landing another $100k+ contract right now?',
    options: opts(
      'Delivery capacity',
      'Cash flow and payment terms',
      'Balancing our current SMB clients with our bigger client(s)',
      'Positioning and outreach. I don’t have much of a business development motion.',
    ),
  },
  {
    id: 'c5-s', type: 'slide', group: 'c', label: 'RESPONSE SLIDE 5 (UNIVERSAL)',
    headline: 'One Logo is Great. How Do I Get More?',
    body: [
      'A lot of times, that first big logo can happen almost by “accident”. A referral, an inbound call. You weren’t actively marketing to them and hunting them.',
      'At this point, you want to know… how do I get more? Maybe you’re used to relying on your network, or on inbound leads.',
      'Often, when the first big logo lands by accident, a firm realizes they don’t have the systems to even think about repeating it.',
      'Now that you’ve landed one, it’s time to build for more.',
    ],
    closer: 'Continue on to find out how.',
  },
  {
    id: 'c6', type: 'question', group: 'c', label: 'SEGMENT C QUESTION 6: Future Pace',
    question: 'If your business were actually built to repeat big $100k+ deals, what would that look like?',
    options: opts(
      'Efficient operations that can handle SMB and big logo delivery, without burning out the entire staff',
      'Positioning that attracts the right buyers, without price objections',
      'Cash flow that covers our costs, no matter the payment terms',
      'Exponential growth',
    ),
  },
  {
    id: 'c6-s', type: 'slide', group: 'c', label: 'RESPONSE SLIDE 6 (for A, B, C, D)',
    headline: 'All of the above!',
    body: [
      'Were you hoping that would be one of the options?',
      'It’s certainly possible.',
      '>Take Velocity, who was stuck at a $1.2M ceiling. They rebuilt their operations, cash flow, and enterprise presence, and turned one “lucky” big logo win into $4.8M with three Fortune 500 clients…without losing a single SMB client.',
      '>Or Explainify, who systemized their entire sales process after their first big logo deal, and took their close rate from 6.3% to 36% — same market, same team, six times the results.',
      'But the flip side is just as real.',
      'Like the Cisco story you saw earlier, where they couldn’t deliver on that first big contract.',
      'Or another lead generation agency that closed a big logo client totally by chance…then decided they never wanted to do it again, because nothing in their business was built to repeat it.',
      'So this is a real crossroads. This is exactly where you either build the system that stacks logos, or where the one you already have breaks down before you get the chance.',
    ],
  },
  {
    id: 'c7', type: 'question', group: 'c', label: 'SEGMENT C QUESTION 7: Cost of Inaction',
    question: 'If you don’t have a repeatable system to close more big logos, what happens?',
    options: opts(
      'I land the next one and it breaks something anyway',
      'I keep spending on the wrong fix',
      'I stay stuck at one, unable to repeat what worked',
      'I never find out if stacking logos was possible for this business',
    ),
  },
  {
    id: 'c7-s', type: 'slide', group: 'c', label: 'RESPONSE SLIDE 7 (FOR A, B, C, D)', tone: 'short',
    headline: 'It’s worth putting a real number on this.',
    body: ['The final step has some quick calculations to help you out.'],
  },

  /* ------------------------------------------------------------- calculator */
  {
    id: 'calc', type: 'calcIntro', group: 'calc', label: 'CALCULATOR: UNIVERSAL (Segments A, B, C)',
    eyebrow: 'THE $100K+ CALCULATOR',
    lead: 'Let’s run a few numbers , and find out….',
    headline: 'What would one $100k contract with a Big Logo replace on your current roster?',
    note: 'This is the last stop before we calculate your results.',
    listIntro: 'You’ll answer few quick questions using the numbers in your head to see:',
    list: [
      'How your current roster compares to one with a big logo',
      'How the market sees you after that $100k contract',
      'What’s possible when you make this move!',
    ],
  },
  {
    id: 'calc1', type: 'question', group: 'calc', calc: 1, label: 'Calculator Q1',
    question: 'How many clients are you serving right now?',
    hint: 'Anyone you are actively delivering for this month.',
    options: opts('1 to 3', '4 to 7', '8 to 15', 'More than 15'),
  },
  {
    id: 'calc2', type: 'question', group: 'calc', calc: 2, label: 'Calculator Q2',
    question: 'What does a typical client pay you a month?',
    hint: 'Rough average across the roster is fine.',
    options: opts('Under $2,000', '$2,000 - $5,000', '$5,000 - $10,000', 'More than $10,000'),
  },
  {
    id: 'calc3', type: 'question', group: 'calc', calc: 3, label: 'Calculator Q3',
    question: 'How many proposals go out before one comes back signed?',
    hint: 'Counting the ones that go quiet.',
    options: opts('One or two', 'Three to five', 'Six or more'),
  },
  {
    id: 'calc4', type: 'question', group: 'calc', calc: 4, label: 'Calculator Q4',
    question: 'How often does a prospect ask for a lower price?',
    options: opts('Rarely', 'Sometimes', 'Most of them'),
  },
  {
    id: 'calc5', type: 'question', group: 'calc', calc: 5, label: 'Calculator Q5',
    question: 'What is the biggest name on your website logo bar right now?',
    options: opts('A local business', 'A regional company', 'A recognizable national brand', 'A Fortune 500 company'),
  },
  {
    id: 'calc6', type: 'question', group: 'calc', calc: 6, label: 'Calculator Q6',
    question: 'Has a big-name company ever come close to working with you, but it never turned into signed work?',
    hint: 'In your inbox, your pipeline, or a conversation that felt real.',
    options: opts('Yes, more than once', 'Yes, once', 'Not yet'),
  },
  {
    id: 'calc7', type: 'question', group: 'calc', calc: 7, label: 'Calculator Q7',
    question: 'What happened to it?',
    hint: 'The one you think about.',
    options: opts(
      'They rejected us right away',
      'We sent a quote and never heard back',
      'We went back & forth but the deal died',
      'We looked at what it would take, and passed',
      'It went quiet', // 5th answer added on Yemi's go-ahead (Slack, 2026-12-09); triggers Near_Miss 1
    ),
  },

  /* ----------------------------------------------------------- all branches */
  {
    id: 'feedback', type: 'open', group: 'all', label: 'ALL BRANCHES: FEEDBACK LOOP QUESTION',
    question: 'What was going on in your business that made you take the quiz today?',
    placeholder: 'Open Answer',
  },
  {
    id: 'intent', type: 'question', group: 'all', label: 'ALL BRANCHES: INTENT QUESTION',
    lead: [
      '**If we could work together to close $100k+ contracts in the next 90 days…**',
      '**And become a top, recognizable firm in your space…**',
      '**And fill your logo bar with recognizable names…**',
      '**And let’s say it cost around $2,000.**',
    ],
    question: 'How likely are you to want to get started?',
    options: opts(
      'I needed this yesterday. Let’s have a call ASAP!',
      'This looks good. Can I have more information?',
      'I’m curious, but I’d need to learn more about you and your client results.',
      'I’m just curious about my results.',
    ),
  },
  {
    id: 'calculating', type: 'capture', group: 'all', label: 'ALL BRANCHES: CALCULATING',
    headline: 'Your $100k Contract Quiz is Calculating…',
    listIntro: 'Two things are waiting on the other side of this:',
    list: [
      'What just ONE $100K+ contract will look like for your business.',
      'And an on-demand workshop that lets you (and your team) map out your next steps landing that big logo.',
    ],
    ask: 'Where should we send them?',
    fields: [
      { name: 'email', label: 'Your Work Email*', type: 'email', required: true },
      { name: 'first', label: 'Your First Name', type: 'text' },
    ],
  },
]
