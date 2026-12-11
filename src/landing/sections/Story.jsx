import { Reveal } from '../primitives.jsx'
import { story } from '../copy.jsx'
import CaseStudy from './CaseStudy.jsx'
import StorySplit from './StorySplit.jsx'

/*
 * "From a $1.2M Ceiling to $4.8M in 18 Months…" — the story section, in the site design language:
 * light page + heavy dark headlines, sharp dark cards with the blinds-gradient bar, speech bubbles,
 * red 6px button, near-black (hero) bands for drama — no blinds.
 * Every word comes from copy.jsx, unchanged. The Velocity case study is a before → after (see CaseStudy.jsx).
 */

/* ---------- shared pieces ---------- */

/** "So, what do they know that you don't?" with "they know" and "you don't?" on the red highlight (same sweep as the opening headline). */
function TurnQuestion() {
  const marks = ['they know', "you don't?"]
  const parts = story.question.split(new RegExp(`(${marks.map((m) => m.replace(/[?]/g, '\\?')).join('|')})`))
  let n = 0
  return parts.map((part, i) =>
    marks.includes(part) ? <span key={i} className="st-mark" style={{ '--m': n++ }}>{part}</span> : part
  )
}


/* ---------- the section: three beats (light, with a near-black band for the turn) ---------- */

export default function Story() {
  return (
    <div className="st st-v1">
      <StorySplit />

      <section className="st-dark st-turn">
        <div className="st-wrap st-turn__inner">
          <Reveal variant="left" className="st-turn__photo">
            <img src="/images/landing/thinking.webp" alt="" width="900" height="1427" loading="lazy" />
          </Reveal>
          <Reveal as="h2" className="st-turn__q"><TurnQuestion /></Reveal>
        </div>
      </section>

      <CaseStudy />
    </div>
  )
}
