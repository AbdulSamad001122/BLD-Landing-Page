import { useEffect, useState } from 'react'
import { CtaButton } from '../components/primitives.jsx'
import Blinds from '../components/Blinds.jsx'
import { hero } from '../copy.jsx'

/*
 * Hero: ticker under the nav (eyebrow + lead), headline + CTA on the left,
 * Ledge on the right with the two sub lines popping up as speech bubbles over his folded arms.
 * Every string comes from copy.jsx, word for word.
 */

/*
 * Background "blinds": full-height vertical strips, each fading from near-black into Steel Blue.
 * d  = where the strip starts turning blue (desktop); dm = same on stacked/mobile layouts.
 * c/f = where the strip itself fades in (clear until c, fully visible by f), so the top of the hero
 *       stays blank. Strips behind the text column (0–5) start below the line under the CTA;
 *       strips behind the photo fade in from higher up.
 */
const BLINDS = [
  { d: 58, dm: 44, c: 84, f: 98 }, { d: 60, dm: 50, c: 84, f: 98 }, { d: 62, dm: 54, c: 84, f: 98 },
  { d: 62, dm: 56, c: 84, f: 98 }, { d: 58, dm: 56, c: 83, f: 98 }, { d: 48, dm: 54, c: 62, f: 88 },
  { d: 36, dm: 50, c: 42, f: 78 }, { d: 26, dm: 46, c: 30, f: 72 }, { d: 18, dm: 42, c: 30, f: 72 },
  { d: 12, dm: 38, c: 30, f: 72 },
]

/** Scrolling strip under the nav: fixed label + the lead sentence on a loop. */
function Ticker() {
  // Two identical runs so the loop is seamless; the second is hidden from screen readers.
  const run = (hidden) => (
    <div className="ticker__run" aria-hidden={hidden || undefined}>
      <span className="ticker__inlabel">{hero.eyebrow}</span>
      <span className="ticker__text">{hero.lead}</span>
      <span className="ticker__sep" aria-hidden="true" />
    </div>
  )
  return (
    <div className="ticker">
      <p className="ticker__label">{hero.eyebrow}</p>
      <div className="ticker__window">
        <div className="ticker__track">
          {run(false)}
          {run(true)}
        </div>
      </div>
    </div>
  )
}

/** Chat bubble: shows a typing indicator, then the line. */
function Bubble({ children, className = '' }) {
  return (
    <div className={`speech ${className}`}>
      <span className="speech__typing" aria-hidden="true"><i /><i /><i /></span>
      <p className="speech__text">{children}</p>
    </div>
  )
}

// last word before the highlight ("LAND ") is kept on the same line as "$100K+"
const PRE_MAIN = hero.headlinePre.replace(/\S+\s*$/, '')
const PRE_LAST = hero.headlinePre.slice(PRE_MAIN.length)
// three set lines on wider screens: "What would it take for you / to land $100K+ contracts / with big logos?"
const LINE_1 = PRE_MAIN.trim().replace(/\s+\S+$/, '') // "WHAT WOULD IT TAKE FOR YOU"
const LINE_2_START = PRE_MAIN.trim().slice(LINE_1.length).trim() + ' ' // "TO "

/**
 * "$100K+ CONTRACTS" with the number rolling in like an odometer: one spinning wheel per digit,
 * so all digits are always visible (no gaps while counting). Built from the copy string, so the
 * final text is exactly the doc's; screen readers get the final text only.
 */
function CountingHighlight({ text, lead = '' }) {
  const m = text.match(/^(\D*)(\d+)(.*)$/) // "$" · "100" · "K+ CONTRACTS"
  const [rolled, setRolled] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setRolled(true), 350) // start as the headline finishes rising in
    return () => clearTimeout(t)
  }, [])
  if (!m) return <>{lead}<span className="hl-red">{text}</span></>
  const digits = m[2].split('')
  const [head, rest] = [m[3].split(' ')[0], m[3].slice(m[3].split(' ')[0].length)] // "K+" · " CONTRACTS"
  // "land" rides on the same line as "$100K+"; "contracts" may wrap to the next line
  return (
    <>
      <span aria-hidden="true">
        <span className="hl-group">{lead}<span className="hl-red nowrap">
        {m[1]}
        <span className={`odo ${rolled ? 'is-rolled' : ''}`}>
          {digits.map((d, i) => {
            // later digits spin more full turns, like a real counter
            const turns = digits.length - i
            const stop = turns * 10 + Number(d)
            return (
              <span key={i} className="odo__col">
                <span className="odo__strip" style={{ '--stop': stop, '--i': i }}>
                  {Array.from({ length: stop + 1 }, (_, k) => <span key={k}>{k % 10}</span>)}
                </span>
              </span>
            )
          })}
        </span>
        <span className="keep-case">{head}</span></span></span>
        <span className="hl-red">{rest}</span>
      </span>
      <span className="sr-only">{lead}{text}</span>
    </>
  )
}

export default function Hero() {
  return (
    <section className="hero" id="top">
      <Blinds strips={BLINDS} className="hero__blinds" />
      <Ticker />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__ask">{hero.ask}</p>
          <h1 className="hero__headline">
            <span className="hl-line">{LINE_1}</span>{' '}
            <span className="hl-line">{LINE_2_START}<CountingHighlight lead={PRE_LAST} text={hero.headlineHighlight} /></span>{' '}
            <span className="hl-line">{hero.headlinePost.trim()}</span>
          </h1>
          <CtaButton>{hero.cta}</CtaButton>
          <p className="hero__under">{hero.under}</p>
        </div>

        <div className="hero__media">
          <div className="hero__figure">
            <img className="hero__img" src={hero.photo} alt={hero.photoAlt} width="900" height="1076" fetchpriority="high" />
            <div className="hero__bubbles">
              <Bubble className="speech--1">{hero.sub[0]}</Bubble>
              <Bubble className="speech--2">{hero.sub[1]}</Bubble>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
