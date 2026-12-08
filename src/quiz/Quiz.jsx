import { Fragment, useEffect, useRef, useState } from 'react'
import { SCREENS, LOGO_LABEL, LOGO_NAMES } from './quizData.js'
import { EXTRAS } from './extras.js'
import Blinds from '../components/Blinds.jsx'
import { delay, rich, Arrow, Tick, Btn } from './ui.jsx'

/* the landing hero's background strips, tuned for the question panel: the top stays dark behind
   the text and the steel-blue glow rises from the bottom, a little higher towards the right.
   d = where a strip turns blue, dm = same when stacked (phone), c/f = where the strip fades in */
const PANEL_BLINDS = [
  { d: 74, dm: 84, c: 80, f: 98 }, { d: 72, dm: 82, c: 78, f: 98 }, { d: 70, dm: 80, c: 76, f: 97 },
  { d: 66, dm: 78, c: 72, f: 95 }, { d: 62, dm: 76, c: 68, f: 93 }, { d: 58, dm: 74, c: 64, f: 90 },
  { d: 54, dm: 72, c: 60, f: 88 }, { d: 50, dm: 70, c: 56, f: 86 },
]

/* a pale version of the blinds for the light intro panel: white strips that turn the faintest blue
   towards the bottom, so they sit in the background without competing with the logos */
const LIGHT_BLINDS = [
  { d: 52, dm: 64, c: 30, f: 80 }, { d: 56, dm: 66, c: 34, f: 82 }, { d: 60, dm: 68, c: 38, f: 84 },
  { d: 64, dm: 70, c: 42, f: 86 }, { d: 60, dm: 68, c: 38, f: 84 }, { d: 56, dm: 66, c: 34, f: 82 },
  { d: 52, dm: 64, c: 30, f: 80 }, { d: 48, dm: 62, c: 26, f: 78 },
]

/* blue blinds for the empty sides of the chat slides: tallest at the outer edge, lower towards the thread */
const CHAT_BLINDS = [
  { d: 34, c: 6, f: 44 }, { d: 40, c: 12, f: 50 }, { d: 47, c: 19, f: 57 },
  { d: 54, c: 26, f: 64 }, { d: 61, c: 33, f: 71 }, { d: 68, c: 40, f: 78 },
]

/* the landing hero's blinds for the empty left side of a photo hero: the glow rises from the bottom,
   tallest at the left edge and fading out towards the photo */
const HERO_BLINDS = [
  { d: 58, dm: 70, c: 64, f: 92 }, { d: 61, dm: 72, c: 67, f: 93 }, { d: 64, dm: 74, c: 70, f: 94 },
  { d: 68, dm: 76, c: 73, f: 95 }, { d: 72, dm: 78, c: 76, f: 96 }, { d: 76, dm: 80, c: 80, f: 97 },
  { d: 80, dm: 82, c: 84, f: 98 },
]

/*
 * The quiz: layout modelled on the Sacred Sisterhood quiz.
 * Questions: split screen, navy question panel on the left, answers on a light panel on the right.
 * Response slides: a chat thread with Ledge, or a photo layout (see extras.js).
 * Copy comes from quizData.js. No branching yet: doc order (design preview).
 */

const LEDGE = '/images/ledge.webp'
const LOGO_FILES = {
  Nasdaq: ['nasdaq.svg', 1], Meta: ['meta.svg', 1], 'Siemens Energy': ['siemens-energy.svg', 1.15],
  Autodesk: ['autodesk.svg', 0.8], Snowflake: ['snowflake.svg', 1], 'General Dynamics': ['general-dynamics.svg', 0.62],
  Tyson: ['tyson.svg', 1.5], Skanska: ['skanska.svg', 0.8], Avalara: ['avalara.svg', 1],
  Alibaba: ['alibaba.svg', 0.95], NGINX: ['nginx.svg', 0.9], ServiceNow: ['servicenow.svg', 0.9],
}

const ex = (s) => EXTRAS[s.id] || {}

/* the quiz screens in doc order; the result page comes later */
const FLOW = SCREENS

/** sets the listed phrases in the accent colour */
function withHl(text, phrases = []) {
  const hits = phrases.map((p) => [text.indexOf(p), p]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])
  const out = []
  let pos = 0
  hits.forEach(([at, p], i) => {
    if (at < pos) return
    out.push(text.slice(pos, at), <span key={i} className="v2-hl">{p}</span>)
    pos = at + p.length
  })
  out.push(text.slice(pos))
  return out
}

/* sets “quoted self-talk” in its own style; the words themselves are untouched */
function withQuotes(text) {
  return text.split(/(“[^”]*”)/).map((part, i) =>
    part.startsWith('“') ? <span key={i} className="v2-story__q">{part}</span> : <Fragment key={i}>{part}</Fragment>,
  )
}

/* ============================================================== split screens */

function Split({ left, right, track, tone }) {
  return (
    <section className={`v2-split ${tone ? `v2-split--${tone}` : ''}`}>
      <aside className="v2-left">
        <Blinds strips={PANEL_BLINDS} className="v2-blinds" />
        {track != null && <div className="v2-track"><div style={{ height: `${track}%`, '--w': `${track}%` }} /></div>}
        <div className="v2-left__inner">{left}</div>
      </aside>
      <div className="v2-right">{right}</div>
    </section>
  )
}

/* the doc's logo line, held still, with the client logos rolling past beside it. When a logo stops level
   with the line, a sweep of the landing hero's blue gradient runs across it and leaves it in full colour.
   Heights balance each logo's visual weight (measured ink shape and density), so wide thin wordmarks and
   compact marks read the same size. Values are desktop px; phones scale them down. */
const REEL = LOGO_NAMES.split(', ')
const REEL_H = {
  Nasdaq: 46, Meta: 37, 'Siemens Energy': 45, Autodesk: 28, Snowflake: 46, 'General Dynamics': 21,
  Tyson: 62, Skanska: 30, Avalara: 39, Alibaba: 30, NGINX: 43, ServiceNow: 33,
}
function LogoReel() {
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = setInterval(() => setAt((v) => v + 1), 2100)
    return () => clearInterval(id)
  }, [])
  const n = REEL.length
  return (
    <div className="v2-reel v2-in" style={delay(2)}>
      {/* the doc says "Add1Zero + Our Clients"; with one logo on screen at a time that reads as if both were
          hired by the same company, so the user asked for "or" here */}
      <p className="v2-reel__label">{LOGO_LABEL.replace(' + ', ' or ')}</p>
      <ul className="v2-reel__list" aria-label={LOGO_NAMES}>
        {REEL.map((name, i) => {
          let d = (((i - at) % n) + n) % n
          if (d > n / 2) d -= n
          const far = Math.abs(d)
          const src = `/logos/${LOGO_FILES[name][0]}?v=2`
          return (
            <li key={name} className={`v2-reel__item ${d === 0 ? 'is-on' : ''}`}
                style={{ '--off': d, opacity: far === 0 ? 1 : far === 1 ? 0.4 : far === 2 ? 0.14 : 0,
                         transitionDuration: far > 3 ? '0s' : undefined }}>
              <span className="v2-reel__logo" style={{ '--h': REEL_H[name] }}>
                <img src={src} alt={name} />
                {d === 0 && <Fragment key={at}>
                  <img className="v2-reel__color" src={src} alt="" />
                  <span className="v2-reel__glow" style={{ WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` }} />
                </Fragment>}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Intro({ s, next }) {
  return (
    <Split
      tone="intro"
      left={<>
        <p className="v2-meta v2-in">{s.kicker}</p>
        <p className="v2-intro__to v2-in" style={delay(1)}>{s.kicker2}</p>
        <h1 className="v2-title v2-title--xl v2-in" style={delay(2)}>
          {/* the doc sets this in capitals; the page uses sentence case (no all-caps headlines), same words */}
          {withHl(s.headline.charAt(0) + s.headline.slice(1).toLowerCase(), ['$100k+ contracts with big logos'])}
        </h1>
        <div className="v2-in" style={delay(3)}>
          <button type="button" className="btn btn--lg v2-btn v2-start" onClick={next}><span className="btn__main">Start</span><Arrow /></button>
        </div>
      </>}
      right={<>
        <Blinds strips={LIGHT_BLINDS} className="blinds--light" />
        <div className="v2-intro2">
          {/* the landing page's cut-out of Ledge, fading away at the bottom into the logo line */}
          <figure className="v2-intro2__photo v2-in" style={delay(1)}>
            <img src="/images/hero-ledge.webp" alt="David “Ledge” Ledgerwood" width="900" height="1076" />
          </figure>
          <LogoReel />
        </div>
      </>}
    />
  )
}

function QuestionLeft({ s, meta, track }) {
  return <>
    {meta && <p className="v2-meta v2-in">{meta}</p>}
    {s.lead && <div className="v2-story">
      {/* lead copy on the same screen (client wants one slide): set-up line, story with the self-talk quotes lifted out */}
      <p className="v2-story__intro v2-in" style={delay(1)}>{rich(s.lead[0])}</p>
      {s.lead.slice(1).map((p, i) => <p key={i} className="v2-story__p v2-in" style={delay(i + 2)}>{p.includes('**') ? rich(p) : withQuotes(p)}</p>)}
    </div>}
    <h2 className="v2-title v2-in" style={delay(s.lead ? s.lead.length + 1 : 1)}>{withHl(s.question, ex(s).hl)}</h2>
    {s.hint && <p className="v2-sub v2-in" style={delay(3)}>{s.hint}</p>}
  </>
}

function metaFor(s) {
  if (s.calc) return `The $100K+ Calculator · ${s.calc} of 7`
  if (ex(s).num) return `Question ${ex(s).num}`
  return null
}

function Question({ s, value, onPick, next, track }) {
  const multi = !!s.multi
  const on = (k) => (multi ? (value || []).includes(k) : value === k)
  return (
    <Split
      track={track}
      tone={s.lead ? 'story' : undefined}
      left={<QuestionLeft s={s} meta={metaFor(s)} />}
      right={<>
        <div className="v2-answers" role="group" aria-label="Answers">
          {s.options.map((o, i) => (
            <button key={o.key} type="button" aria-pressed={on(o.key)} className={`v2-ans v2-in ${on(o.key) ? 'is-on' : ''} ${multi ? 'is-multi' : ''}`}
              style={delay(i, 220, 80)} onClick={() => onPick(o.key)}>
              <span className="v2-ans__check">{on(o.key) ? <Tick /> : o.key}</span>
              <span className="v2-ans__text">{o.text}</span>
            </button>
          ))}
        </div>
        {multi && <div className="v2-foot"><Btn onClick={next} disabled={!(value || []).length} /></div>}
        {s.after && <p className="v2-after v2-in" style={delay(6)}>{rich(s.after)}</p>}
      </>}
    />
  )
}

function Open({ s, value, onText, next, track }) {
  return (
    <Split
      track={track}
      left={<QuestionLeft s={s} />}
      right={<div className="v2-openbox v2-in" style={delay(2)}>
        <label className="sr-only" htmlFor="v2-open">{s.placeholder}</label>
        <textarea id="v2-open" rows={7} placeholder={s.placeholder} value={value || ''} onChange={(e) => onText(e.target.value)} />
        <div className="v2-foot"><Btn onClick={next} /></div>
      </div>}
    />
  )
}

function CalcIntro({ s, next }) {
  return (
    <Split
      tone="calc"
      left={<>
        <p className="v2-meta v2-in">{s.eyebrow}</p>
        <p className="v2-sub v2-sub--lead v2-in" style={delay(1)}>{s.lead}</p>
        <h2 className="v2-title v2-in" style={delay(2)}>{withHl(s.headline, ['one $100k contract'])}</h2>
        <p className="v2-sub v2-in" style={delay(3)}>{s.note}</p>
      </>}
      right={<div className="v2-calccard v2-in" style={delay(3)}>
        <p className="v2-calccard__intro">{s.listIntro}</p>
        <ol className="v2-steps">
          {s.list.map((t, i) => <li key={t} className="v2-in" style={delay(4 + i)}><span>{i + 1}</span>{t}</li>)}
        </ol>
        <Btn onClick={next} wide />
      </div>}
    />
  )
}

function Capture({ s }) {
  return (
    <Split
      tone="capture"
      left={<>
        <div className="v2-loader v2-in" aria-hidden="true"><span /><span /><span /></div>
        <h2 className="v2-title v2-in" style={delay(1)}>{withHl(s.headline, ['Calculating…'])}</h2>
        <p className="v2-sub v2-sub--lead v2-in" style={delay(2)}>{s.listIntro}</p>
        <ul className="v2-ticks">
          {s.list.map((t, i) => <li key={t} className="v2-in" style={delay(3 + i)}><span><Tick /></span>{t}</li>)}
        </ul>
      </>}
      right={<form className="v2-form v2-in" style={delay(3)} onSubmit={(e) => { e.preventDefault() /* the result page comes later */ }}>
        <p className="v2-form__ask">{s.ask}</p>
        {s.fields.map((f) => (
          <label key={f.name} className="v2-field">
            <span>{f.label}</span>
            <input type={f.type} name={f.name} required={f.required} autoComplete={f.type === 'email' ? 'email' : 'given-name'} />
          </label>
        ))}
        <Btn type="submit" wide>Submit</Btn>
      </form>}
    />
  )
}

/* a message thread: the quiz taker's picked answer on the right (navy, "you" avatar), then Ledge's reply on
   the left (white, his photo beside it), after a short typing indicator. No names are added: the avatars and
   sides say who is speaking. */
const YouIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <circle cx="12" cy="8.5" r="4" fill="currentColor" />
    <path d="M4.5 20c.8-4 3.9-6.2 7.5-6.2s6.7 2.2 7.5 6.2" fill="currentColor" />
  </svg>
)
function Chat({ s, echo, bold = [], next }) {
  const lines = [s.headline, ...(s.sub ? [s.sub] : []), ...s.body, ...(s.closer ? [s.closer] : [])]
  // v2's key phrases in bold: the first line holding each phrase gets it wrapped in ** (rich() renders it)
  bold.forEach((p) => {
    const at = lines.findIndex((t) => t.includes(p))
    if (at >= 0) lines[at] = lines[at].replace(p, `**${p}**`)
  })
  const lead = (i) => i === 0 || (s.closer && i === lines.length - 1)
  const start = echo ? 2000 : 1450 // Ledge "types" first
  return (
    <section className="v2-slide v2-slide--chat">
      <div className="v2-chat-side v2-chat-side--l"><Blinds strips={CHAT_BLINDS} className="blinds--chat" /></div>
      <div className="v2-chat-side v2-chat-side--r"><Blinds strips={[...CHAT_BLINDS].reverse()} className="blinds--chat" /></div>
      <div className="v2-chat">
        <div className="v2-chat__thread">
          {echo && (
            <div className="v2-msg v2-msg--me v2-in" style={delay(0, 150)}>
              <p className="v2-bub v2-bub--me">{echo}</p>
              <span className="v2-msg__av v2-msg__av--me"><YouIcon /></span>
            </div>
          )}
          <div className="v2-msg v2-msg--ledge">
            <img className="v2-msg__av v2-in" style={delay(0, echo ? 700 : 150)} src={LEDGE} alt="Ledge" />
            <div className="v2-msg__col">
              <p className="v2-bub v2-typing" style={{ animationDelay: `${echo ? 700 : 150}ms` }} aria-hidden="true"><i /><i /><i /></p>
              {lines.map((t, i) => (
                <p key={i} className={`v2-bub v2-in ${lead(i) ? 'v2-bub--lead' : ''} ${t.startsWith('>') ? 'v2-bub--callout' : ''}`} style={delay(i, start, 170)}>
                  {rich(t.replace(/^>/, ''))}
                </p>
              ))}
            </div>
          </div>
        </div>
        <div className="v2-chat__foot v2-in" style={delay(lines.length, start, 170)}><Btn onClick={next} /></div>
      </div>
    </section>
  )
}

/* "Here's the good news: ..." -> lead-in before the colon set in navy; words unchanged */
function leadIn(text) {
  const at = text.indexOf(':')
  if (at < 0 || at > 40) return rich(text)
  return <><span className="v2-ps__lead">{text.slice(0, at + 1)}</span>{rich(text.slice(at + 1))}</>
}

/* long response slide (Q3 slide) laid out like a real web page: real photos, doc copy only, one type scale
   (display = headline, h = section lines, sub = lead paragraphs, body = the rest) */
function PhotoStory({ s, ph, next }) {
  const b = s.body
  return (
    <div className="v2-ps">
      <section className="v2-ps__hero">
        <img className="v2-ps__heroimg" src={ph.hero.img} alt="" />
        <Blinds strips={HERO_BLINDS} className="v2-ps__blinds" />
        <div className="v2-ps__wrap">
          <h2 className="v2-ps__display v2-in">{s.headline}</h2>
          {ph.hero.text.map((i, k) => <p key={i} className="v2-ps__sub v2-ps__sub--light v2-in" style={delay(k + 1)}>{rich(b[i])}</p>)}
        </div>
      </section>

      <section className="v2-ps__row v2-ps__wrap">
        <figure className="v2-ps__photo v2-in"><img src={ph.lean.img} alt="" /></figure>
        <div className="v2-ps__copy">
          <p className="v2-ps__sub v2-in" style={delay(1)}>{leadIn(b[ph.lean.lead])}</p>
          <h3 className="v2-ps__h v2-in" style={delay(2)}>{b[ph.lean.head]}</h3>
          {ph.lean.text.map((i, k) => <p key={i} className="v2-ps__p v2-in" style={delay(k + 3)}>{rich(b[i])}</p>)}
        </div>
      </section>

      <section className="v2-ps__dark">
        <div className="v2-ps__row v2-ps__row--flip v2-ps__wrap">
          <figure className="v2-ps__photo v2-in"><img src={ph.big.img} alt="" /></figure>
          <div className="v2-ps__copy">
            <h3 className="v2-ps__h v2-in" style={delay(1)}>{rich(b[ph.big.head])}</h3>
            {ph.big.text.map((i, k) => <p key={i} className="v2-ps__p v2-in" style={delay(k + 2)}>{rich(b[i])}</p>)}
          </div>
        </div>
        <div className="v2-ps__wrap v2-ps__stat">
          <b className="v2-in" aria-hidden="true">{ph.stat.num}<small>%</small></b>
          <div>
            <p className="v2-ps__p v2-in" style={delay(1)}>{rich(b[ph.stat.at])}</p>
            <p className="v2-ps__sub v2-ps__sub--light v2-ps__punch v2-in" style={delay(2)}>{rich(b[ph.punch])}</p>
          </div>
        </div>
      </section>

      <section className="v2-ps__end v2-ps__wrap">
        {ph.end.map((i, k) => <p key={i} className="v2-ps__p v2-in" style={delay(k)}>{rich(b[i])}</p>)}
        {s.closer && <p className="v2-ps__h v2-in" style={delay(2)}>{s.closer}</p>}
        <div className="v2-s-cta v2-in" style={delay(3)}><Btn onClick={next} /></div>
      </section>
    </div>
  )
}

/* any response slide on the photo layout: photo hero (with the landing blinds on its empty left side) holding
   the headline lines, then the body as one reading column. Doc copy only, same type scale as PhotoStory.
   Short slides (two paragraphs or less) keep everything, Continue included, in the hero. */
function PhotoSlide({ s, e, next }) {
  const body = s.body || []
  const short = body.length <= 2
  const para = (p, i, k, light) => {
    const callout = p.startsWith('>')
    const t = callout ? p.slice(1) : p
    const pull = callout || (t.startsWith('**') && t.endsWith('**'))
    return <p key={i} className={`${pull ? 'v2-ps__sub v2-ps__pull' : 'v2-ps__p'} ${light ? 'is-light' : ''} v2-in`} style={delay(k)}>{rich(t)}</p>
  }
  return (
    <div className="v2-ps">
      <section className={`v2-ps__hero ${short ? 'v2-ps__hero--full' : ''}`}>
        <img className="v2-ps__heroimg" src={e.img} alt="" style={e.pos ? { objectPosition: e.pos } : undefined} />
        <Blinds strips={HERO_BLINDS} className="v2-ps__blinds" />
        <div className="v2-ps__wrap">
          {s.pre && <p className="v2-ps__sub v2-ps__sub--light v2-in">{s.pre}</p>}
          <h2 className="v2-ps__display v2-in" style={delay(1)}>{s.headline}</h2>
          {s.cite && <p className="v2-ps__sub v2-ps__sub--light v2-in" style={delay(2)}>{s.cite}</p>}
          {s.sub && <p className="v2-ps__sub v2-ps__sub--light v2-in" style={delay(2)}>{s.sub}</p>}
          {short && <>
            {body.map((p, i) => para(p, i, i + 3, true))}
            {s.closer && <p className="v2-ps__h is-light v2-in" style={delay(5)}>{s.closer}</p>}
            <div className="v2-s-cta v2-in" style={delay(6)}><Btn onClick={next} /></div>
          </>}
        </div>
      </section>
      {!short && (
        <section className="v2-ps__end v2-ps__wrap">
          {body.map((p, i) => para(p, i, Math.min(i, 6)))}
          {s.closer && <p className="v2-ps__h v2-in" style={delay(7)}>{s.closer}</p>}
          <div className="v2-s-cta v2-in" style={delay(8)}><Btn onClick={next} /></div>
        </section>
      )}
    </div>
  )
}

/* response slides: 'chat' (message thread, see extras.js) or 'photo' (photo hero, or the long photo page with ph) */
function Slide({ s, next, answers }) {
  const e = ex(s)
  if (e.layout === 'chat') {
    const prev = SCREENS.find((x) => x.id === e.echo)
    const picked = prev && prev.options?.find((o) => o.key === answers[e.echo])
    return <Chat s={s} echo={picked?.text} bold={e.bold} next={next} />
  }
  return e.ph ? <PhotoStory s={s} ph={e.ph} next={next} /> : <PhotoSlide s={s} e={e} next={next} />
}

/* ============================================================== app */

export default function Quiz() {
  const [idx, setIdx] = useState(() => Math.max(0, FLOW.findIndex((s) => s.id === window.location.hash.slice(1))))
  const [answers, setAnswers] = useState({})
  const timer = useRef(null)
  const s = FLOW[idx]

  const go = (i) => {
    clearTimeout(timer.current)
    const n = Math.max(0, Math.min(FLOW.length - 1, i))
    setIdx(n)
    window.history.replaceState(null, '', `#${FLOW[n].id}`)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const next = () => go(idx + 1)
  const pick = (key) => {
    if (s.multi) {
      const cur = answers[s.id] || []
      setAnswers({ ...answers, [s.id]: cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key] })
      return
    }
    setAnswers({ ...answers, [s.id]: key })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => go(idx + 1), 420)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const progress = Math.round((idx / (FLOW.length - 1)) * 100)
  const props = { s, next, track: progress }

  return (
    <div className={`v2 v2--${s.type} v2--g-${s.group}`}>
      <header className="v2-top">
        <div className="v2-top__inner">
          <a href="/" className="v2-top__logo" aria-label="Big Logo Deals home"><img src="/images/a1z4-logo.png" alt="A1Z4 Big Logo Deals" /></a>
          {idx > 0
            ? <button type="button" className="v2-back" onClick={() => go(idx - 1)}><Arrow left /><span>Back</span></button>
            : <span />}
        </div>
        <div className="v2-bar"><span style={{ width: `${progress}%` }} /></div>
      </header>

      <main className="v2-main" key={s.id}>
        {s.type === 'intro' && <Intro {...props} />}
        {s.type === 'question' && <Question {...props} value={answers[s.id]} onPick={pick} />}
        {s.type === 'open' && <Open {...props} value={answers[s.id]} onText={(v) => setAnswers({ ...answers, [s.id]: v })} />}
        {s.type === 'slide' && <Slide {...props} answers={answers} />}
        {s.type === 'calcIntro' && <CalcIntro {...props} />}
        {s.type === 'capture' && <Capture {...props} />}
      </main>
    </div>
  )
}
