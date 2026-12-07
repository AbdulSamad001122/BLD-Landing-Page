import { Reveal } from '../components/primitives.jsx'
import { story } from '../copy.jsx'
import PainChart from './PainChart.jsx'
import CaseStudy from './CaseStudy.jsx'
import StoryLetter from './StoryLetter.jsx'
import StorySplit from './StorySplit.jsx'

/** Layout switch: default = version B (split, final). ?story=letter → version A (editorial letter), ?story=classic → old layout. */
const VARIANT = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('story') || 'split' : 'split'

/*
 * "From a $1.2M Ceiling to $4.8M in 18 Months…" — the story section, in the site design language:
 * light page + heavy dark headlines, sharp dark cards with the blinds-gradient bar, speech bubbles,
 * red 6px button, near-black (hero) bands for drama — no blinds.
 * Every word comes from copy.jsx, unchanged. The Velocity case study is a before → after (see CaseStudy.jsx).
 */

const [CYCLE, MEANWHILE, LIKE_YOU, SEEN] = story.body1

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
      {VARIANT === 'letter' ? <StoryLetter /> : VARIANT === 'split' ? <StorySplit /> : (
        <>
        {/* opening: headline, the three thoughts, "Maybe you can relate?", the promise — see PainChart.jsx */}
        <PainChart />

        <section className="st-light st-light--tight">
          <div className="st-wrap st-cols">
            <div>
              <Reveal as="p" className="st-p st-p--lead">{CYCLE}</Reveal>
              <Reveal as="p" className="st-p">{MEANWHILE}</Reveal>
            </div>
            <Reveal as="p" variant="right" className="st-pull">{LIKE_YOU}</Reveal>
          </div>
          <div className="st-wrap st-wrap--narrow">
            <Reveal as="p" className="st-statement">{SEEN}</Reveal>
          </div>
        </section>
        </>
      )}

      <section className="st-dark st-turn">
        <div className="st-wrap st-turn__inner">
          <Reveal variant="left" className="st-turn__photo">
            <img src="/images/thinking.webp" alt="" width="900" height="1427" loading="lazy" />
          </Reveal>
          <Reveal as="h2" className="st-turn__q"><TurnQuestion /></Reveal>
        </div>
      </section>

      <CaseStudy />
    </div>
  )
}
