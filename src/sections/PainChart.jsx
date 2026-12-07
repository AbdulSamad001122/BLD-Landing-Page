import { Reveal } from '../components/primitives.jsx'
import { story } from '../copy.jsx'

/*
 * Opening of the story section, one near-black band: headline beside a two-bar jump chart,
 * the three pain thoughts in a row below ($1.2M → $4.8M), then "Maybe you can relate?" and the promise.
 * The thoughts are the doc's words, unchanged, as plain text. The chart is decorative (see JumpChart).
 */

const QUOTES = story.painQuotes

/** Headline with the dollar figures ("$1.2M", "$4.8M") wrapped in a red highlight that sweeps in on scroll. */
export function MarkedHeadline() {
  const parts = story.headline.split(/(\$\d+(?:\.\d+)?M)/)
  let n = 0
  return parts.map((part, i) =>
    /^\$\d/.test(part) ? <span key={i} className="st-mark" style={{ '--m': n++ }}>{part}</span> : part
  )
}

/*
 * The jump, as two bars on one scale (poster style), each built from three "blinds" slats like the hero
 * background: the $1.2M bar barely lit, the $4.8M bar fully lit Steel Blue. A curved
 * arrow climbing from one into the other, and a "4×" chip. Bar heights are true to scale (1.2 : 4.8). Static: no animation.
 * Decorative: both figures are already in the headline, so it is hidden from screen readers.
 * Geometry lives in one 400×500 box (the arrow's SVG viewBox); the bars and labels use the same box in %.
 */
export function JumpChart() {
  return (
    <figure className="jc" aria-hidden="true">
      <span className="jc__floor" />

      <span className="jc__bar jc__bar--before">{[0, 1, 2].map((k) => <span key={k} className="jc__slat" />)}</span>
      <span className="jc__label jc__label--before">
        <span className="jc__num">$1.2M</span>
        <span className="jc__cap">Stuck for years</span>
      </span>

      <span className="jc__bar jc__bar--after">{[0, 1, 2].map((k) => <span key={k} className="jc__slat" />)}</span>
      <span className="jc__label jc__label--after">
        <span className="jc__num jc__num--after">$4.8M</span>
        <span className="jc__cap">18 months later</span>
      </span>

      <svg className="jc__arrow" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="jcArrow" gradientUnits="userSpaceOnUse" x1="125" y1="445" x2="300" y2="215">
            <stop offset="0" stopColor="#0b1520" />
            <stop offset=".45" stopColor="#7a1a22" />
            <stop offset="1" stopColor="#e8434f" />
          </linearGradient>
        </defs>
        <path className="jc__arrow-line" pathLength="1" d="M118 448 C 196 448, 182 300, 222 258 C 240 238, 258 228, 278 226" />
        <path className="jc__arrow-head" d="M270 204 L 306 226 L 270 248 Z" />
      </svg>

      <span className="jc__chip">
        <svg viewBox="0 0 12 12" width="12" height="12"><path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        4× revenue
      </span>
    </figure>
  )
}

/** Generic person icon for the thought cards (a stand-in for "you", not a real client). */
export function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30">
      <circle cx="12" cy="8.5" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4.5 20.5c.9-3.9 4-6 7.5-6s6.6 2.1 7.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export default function PainChart() {
  return (
    <section className="dk">
      <div className="st-wrap dk__inner">
        <div className="dk__top">
          <Reveal as="h2" className="st-h2 st-h2--onDark dk__title"><MarkedHeadline /></Reveal>
          <div className="dk__chart"><JumpChart /></div>
        </div>

        <ol className="eq__lines">
          {QUOTES.map((q, i) => (
            <li key={i} className="thought">
              <span className="thought__avatar" aria-hidden="true"><UserIcon /></span>
              <p className="thought__text">{q}</p>
            </li>
          ))}
        </ol>

        <div className="dk__outro">
          <Reveal className="dk__relate">
            <p className="dk__relate-q">{story.relate}</p>
            <p className="dk__relate-cycle">{story.cycle}</p>
          </Reveal>
          <Reveal variant="zoom" className="dk__promise">
            <p className="dk__five">{story.fiveYears}</p>
            <p className="dk__quote"><strong><em>{story.promise}</em></strong></p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
