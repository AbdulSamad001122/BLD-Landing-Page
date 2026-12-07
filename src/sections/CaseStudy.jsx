import { CtaButton, Reveal, useCountUp, useInView } from '../components/primitives.jsx'
import { story } from '../copy.jsx'

/*
 * The Velocity case study as a plain before → after:
 *   intro line · BEFORE (pale card: stuck, the three "no matter how…", couldn't outgrow) → AFTER (dark card:
 *   the result, with $100k/month vs $400k/month as two bars) · the jump line · close + CTA.
 * Every sentence is the doc's copy, unchanged. Labels ("Before", "After", "ceiling", "in revenue") and the big
 * numbers repeat what the copy already says and are hidden from screen readers.
 */

const [VELOCITY, STUCK, BEFORE] = story.body2

/** "Let's take a media agency I'll call “Velocity” …" with “Velocity” on the red highlight. */
function Intro() {
  const [pre, post] = VELOCITY.split('“Velocity”')
  return <>{pre}<span className="st-mark">“Velocity”</span>{post}</>
}

function AfterNumber({ run }) {
  const v = useCountUp(4.8, run, { from: 1.2, duration: 1600 })
  return <>${v.toFixed(1)}M</>
}

export default function CaseStudy() {
  const [ref, inView] = useInView({ threshold: 0.3 })
  const [afterRef, afterIn] = useInView({ threshold: 0.35 }) // the After card counts up when it's actually on screen (matters on phones)
  return (
    <section className="st-light cs">
      <div className="st-wrap cs__wrap">
        <Reveal as="p" className="cs__intro"><span className="cs__eyebrow" aria-hidden="true">Case study</span><Intro /></Reveal>

        <div className={`cs__compare ${inView ? 'is-in' : ''}`} ref={ref}>
          <article className="cs__card cs__card--before">
            <header className="cs__head" aria-hidden="true">
              <span className="cs__tag">Before</span>
              <span className="cs__big cs__big--before">$1.2M</span>
              <span className="cs__unit">ceiling</span>
            </header>
            <p className="cs__p">{STUCK}</p>
            <p className="cs__p">{BEFORE}</p>
            <ul className="cs__tries">
              {story.noMatter.map((t, i) => (
                <li key={i} className="cs__try" style={{ '--i': i }}><span className="cs__x" aria-hidden="true">✕</span>{t}</li>
              ))}
            </ul>
            <p className="cs__p cs__p--strong">{story.body3}</p>
          </article>

          <span className="cs__arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>

          <article className={`cs__card cs__card--after ${afterIn ? 'is-in' : ''}`} ref={afterRef}>
            <header className="cs__head" aria-hidden="true">
              <span className="cs__tag cs__tag--after">After</span>
              <span className="cs__big"><AfterNumber run={afterIn} /></span>
              <span className="cs__unit">in revenue</span>
            </header>
            <p className="cs__p cs__p--after">{story.result}</p>
            <div className="cs__bars" aria-hidden="true">
              <div className="cs__bar"><span className="cs__bar-fill" style={{ '--w': 0.25 }} /><span className="cs__bar-label">$100k/month</span></div>
              <div className="cs__bar cs__bar--after"><span className="cs__bar-fill" style={{ '--w': 1 }} /><span className="cs__bar-label">$400k/month</span></div>
            </div>
                      </article>
        </div>

        <Reveal as="p" variant="zoom" className="cs__jump-q">{story.jump}</Reveal>

        <div className="st-close st-center">
          <Reveal as="p" className="st-close__q">{story.close}</Reveal>
          <CtaButton>{story.cta}</CtaButton>
        </div>
      </div>
    </section>
  )
}
