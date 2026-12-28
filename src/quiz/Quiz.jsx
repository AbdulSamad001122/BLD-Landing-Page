import { Fragment, useEffect, useRef, useState } from 'react'
import { SCREENS, GROUPS, LOGO_LABEL, LOGO_NAMES } from './quizData.js'
import { EXTRAS } from './extras.js'
import Blinds from '../shared/Blinds.jsx'
import { delay, rich, Arrow, Tick, Btn } from './ui.jsx'
import { FLOW, nextId, nextIdx, ctaLabel, routeOf, onRoute, reachable } from './flow.js'
import { encode } from '../shared/resultCode.js'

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
 * Copy comes from quizData.js. Branching follows the doc's screen labels (see nextId in flow.js).
 */

const LEDGE = '/images/shared/ledge.webp'
const LOGO_FILES = {
  Nasdaq: ['nasdaq.svg', 1], Meta: ['meta.svg', 1], 'Siemens Energy': ['siemens-energy.svg', 1.15],
  Autodesk: ['autodesk.svg', 0.8], Snowflake: ['snowflake.svg', 1], 'General Dynamics': ['general-dynamics.svg', 0.62],
  Tyson: ['tyson.svg', 1.5], Skanska: ['skanska.svg', 0.8], Avalara: ['avalara.svg', 1],
  Alibaba: ['alibaba.svg', 0.95], NGINX: ['nginx.svg', 0.9], ServiceNow: ['servicenow.svg', 0.9],
}

const ex = (s) => EXTRAS[s.id] || {}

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
            <img src="/images/shared/hero-ledge.webp" alt="David “Ledge” Ledgerwood" width="900" height="1076" />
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
  if (s.calc) return "The $100K+ Calculator" // the doc's own heading for this part; no added counter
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

/* the email form: hands the work email and first name to the parent's submit; Submit is disabled while sending */
function Capture({ s, onSubmit, sending }) {
  return (
    <Split
      tone="capture"
      left={<>
        <h2 className="v2-title v2-in" style={delay(1)}>
          {/* the doc's "Calculating…": the red pill carries a light sweep and its three dots rise in a wave */}
          {s.headline.split('Calculating…')[0]}
          <span className="v2-hl v2-calc">Calculating<span className="v2-calc__dots" aria-hidden="true"><i /><i /><i /></span><span className="v2-sr">…</span></span>
          {s.headline.split('Calculating…')[1]}
        </h2>
        <p className="v2-sub v2-sub--lead v2-in" style={delay(2)}>{s.listIntro}</p>
        <ul className="v2-ticks">
          {s.list.map((t, i) => <li key={t} className="v2-in" style={delay(3 + i)}><span><Tick /></span>{t}</li>)}
        </ul>
      </>}
      right={<form className="v2-form v2-in" style={delay(3)} onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        onSubmit({ email: String(f.get('email') || '').trim(), first: String(f.get('first') || '').trim() })
      }}>
        <p className="v2-form__ask">{s.ask}</p>
        {s.fields.map((f) => (
          <label key={f.name} className="v2-field">
            <span>{f.label}</span>
            <input type={f.type} name={f.name} required={f.required} autoComplete={f.type === 'email' ? 'email' : 'given-name'}
              {...(f.type === 'email' ? {
                pattern: EMAIL_PATTERN, maxLength: 254,
                // the browser's own "Please match the requested format." means nothing to a visitor
                onInvalid: (e) => e.currentTarget.setCustomValidity(e.currentTarget.validity.valueMissing ? '' : EMAIL_HELP),
                onInput: (e) => e.currentTarget.setCustomValidity(''),
              } : { maxLength: 80 })} />
          </label>
        ))}
        <Btn type="submit" wide disabled={sending}>{sending ? 'Sending…' : 'Submit'}</Btn>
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
/* ---- other ways to show the response slides (the ones after an answer). Same doc copy as the chat. ---- */
function withBold(s, bold = []) {
  const body = [...s.body]
  bold.forEach((p) => { const at = body.findIndex((t) => t.includes(p)); if (at >= 0) body[at] = body[at].replace(p, `**${p}**`) })
  return body
}

/* reply slide, option 1 (the client's pick): your answer, then the reply. The answer they picked sits on the left as a quote card; the response
   reads on the right like an editorial page. */
function AnswerReply({ s, echo, echoHl, bold, next, cta }) {
  const body = withBold(s, bold)
  return (
    <section className="v2-ar">
      <div className="v2-ar__side">
        <Blinds strips={PANEL_BLINDS} className="v2-blinds" />
        {echo && (
          <figure className="v2-ar__quote v2-in">
            <span className="v2-ar__mark" aria-hidden="true">“</span>
            <blockquote>{withHl(echo, echoHl)}</blockquote>
            <span className="v2-ar__you" aria-hidden="true"><YouIcon /></span>
          </figure>
        )}
      </div>
      <div className="v2-ar__main">
        <div className="v2-ar__text">
          <h2 className="v2-ar__h v2-in" style={delay(0, 250)}>{noCaps(s.headline)}</h2>
          {body.map((t, i) => <p key={i} className={`v2-ar__p v2-in ${i === 0 ? 'is-first' : ''}`} style={delay(i + 1, 250, 110)}>{rich(t)}</p>)}
          <div className="v2-ar__cta v2-in" style={delay(body.length + 1, 250, 110)}><Btn onClick={next}>{cta}</Btn></div>
        </div>
      </div>
    </section>
  )
}

/* the doc sets a few headlines in capitals; the quiz shows them in sentence case (no all-caps), same words */
function noCaps(t = '') {
  const letters = t.replace(/[^A-Za-z]/g, '')
  if (letters.length < 6 || letters.replace(/[^A-Z]/g, '').length / letters.length < 0.8) return t
  return t.charAt(0) + t.slice(1).toLowerCase()
}

/* "Here's the good news: ..." -> lead-in before the colon set in navy; words unchanged */
function leadIn(text) {
  const at = text.indexOf(':')
  if (at < 0 || at > 40) return rich(text)
  return <><span className="v2-ps__lead">{text.slice(0, at + 1)}</span>{rich(text.slice(at + 1))}</>
}

function StepCopy({ s, st, headline }) {
  const b = s.body
  return <>
    {headline && st.headline && <h2 className="v2-ps__h v2-in">{noCaps(s.headline)}</h2>}
    {st.lead != null && <p className="v2-ps__sub v2-in">{leadIn(b[st.lead])}</p>}
    {st.head != null && <h3 className="v2-ps__h v2-in" style={delay(1)}>{rich(b[st.head])}</h3>}
    {(st.big || []).map((i, k) => <p key={i} className="v2-ps__sub v2-tour__big v2-in" style={delay(k + 1)}>{rich(b[i])}</p>)}
    {(st.text || []).map((i, k) => <p key={i} className="v2-ps__p v2-in" style={delay(k + 2)}>{rich(b[i])}</p>)}
    {st.punch != null && <p className="v2-ps__sub v2-ps__pull v2-in" style={delay(4)}>{rich(b[st.punch])}</p>}
    {st.closer && <p className="v2-ps__h v2-tour__closer v2-in" style={delay(5)}>{s.closer}</p>}
  </>
}
/* how far the visitor has scrolled through the page (0–1), for the scroll options' reading bar */
function useScrolled() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 1)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return p
}
/* pinned to the bottom of the scroll options: how much is left, and Continue always in reach */
/* the long Q3 slide: its parts as cards that pile up on each other as you scroll, on the navy blinds. The bar at
   the bottom says "Keep scrolling" (and scrolls on to the next card) until the last card is in view; then it turns
   into the Continue button. No stock photos: only the last card has Ledge's photo. */
function StackScroll({ s, steps, next, cta }) {
  const p = useScrolled()
  const done = p > 0.97
  const more = () => window.scrollBy({ top: Math.round(window.innerHeight * 0.75), behavior: 'smooth' })
  return (
    <section className="v2-pile">
      <div className="v2-pile__bg"><Blinds strips={PANEL_BLINDS} className="v2-blinds" /></div>
      <div className="v2-pile__list">
        {steps.map((st, i) => (
          <article key={i} className={`v2-pile__card ${st.ledge ? 'has-ledge' : ''}`} style={{ '--i': i }}>
            {st.ledge && <div className="v2-pile__ledge"><Blinds strips={PANEL_BLINDS} className="v2-blinds" /><img src={st.ledge} alt="Ledge" /></div>}
            <div className="v2-pile__copy">
              {st.headline && <h2 className="v2-pile__title">{noCaps(s.headline)}</h2>}
              <StepCopy s={s} st={st} />
            </div>
          </article>
        ))}
      </div>
      <div className="v2-readbar">
        <div className="v2-readbar__inner">
          <div className="v2-readbar__track" aria-hidden="true"><span style={{ width: `${Math.round(p * 100)}%` }} /></div>
          {done ? <Btn onClick={next}>{cta}</Btn> : <Btn onClick={more} down>Keep scrolling</Btn>}
        </div>
      </div>
    </section>
  )
}

/* the other response slides: same split as the "Your answer" reply. The headline (and any line around it) sits
   on the navy blinds on the left, staying in view; the rest of the copy reads on the right. Doc copy only. */
function PhotoSlide({ s, e, next, cta }) {
  const body = s.body || []
  const para = (p, i) => {
    const callout = p.startsWith('>')
    const t = callout ? p.slice(1) : p
    const pull = callout || (t.startsWith('**') && t.endsWith('**'))
    return <p key={i} className={`${pull ? 'v2-ps__sub v2-ps__pull' : 'v2-ar__p'} ${i === 0 && !pull ? 'is-first' : ''} v2-in`} style={delay(Math.min(i, 8) + 1, 250, 110)}>{rich(t)}</p>
  }
  return (
    <section className="v2-ar v2-ar--slide">
      <div className="v2-ar__side">
        <Blinds strips={PANEL_BLINDS} className="v2-blinds" />
        {e.img && <img className="v2-ar__img" src={e.img} alt="" style={e.pos ? { objectPosition: e.pos } : undefined} />}
        <div className="v2-ar__head">
          {s.pre && <p className="v2-ar__pre v2-in">{s.pre}</p>}
          <h2 className="v2-ar__display v2-in" style={delay(1)}>{withHl(noCaps(s.headline), e.hl)}</h2>
          {s.cite && <p className="v2-ar__pre v2-in" style={delay(2)}>{s.cite}</p>}
          {s.sub && <p className="v2-ar__pre v2-in" style={delay(2)}>{s.sub}</p>}
        </div>
      </div>
      <div className="v2-ar__main">
        <div className="v2-ar__text">
          {body.map(para)}
          {s.closer && <p className="v2-ar__closer v2-in" style={delay(Math.min(body.length, 8) + 1, 250, 110)}>{s.closer}</p>}
          <div className="v2-ar__cta v2-in" style={delay(Math.min(body.length, 8) + 2, 250, 110)}><Btn onClick={next}>{cta}</Btn></div>
        </div>
      </div>
    </section>
  )
}

/* response slides: 'chat' (message thread), 'steps' (the long Q3 slide) or 'photo' (photo hero), see extras.js */
function Slide({ s, next, answers, backRef, cta }) {
  const e = ex(s)
  if (e.layout === 'chat') {
    const prev = SCREENS.find((x) => x.id === e.echo)
    // the answer they picked; when the slide is opened straight from the screens list, the answer that leads here
    const picked = prev && (prev.options?.find((o) => o.key === answers[e.echo])
      || prev.options?.find((o) => nextId(e.echo, { [e.echo]: o.key }) === s.id))
    return <AnswerReply s={s} echo={picked?.text} echoHl={e.echoHl?.[picked?.key]} bold={e.bold} next={next} cta={cta} />
  }
  if (e.layout === 'steps') {
    return <StackScroll s={s} steps={e.steps} next={next} cta={cta} />
  }
  return <PhotoSlide s={s} e={e} next={next} cta={cta} />
}

/* ============================================================== screens panel (jump to any screen) */

function ScreenList({ idx, go, onClose }) {
  let last = null
  return (
    <div className="qz-panel" role="dialog" aria-label="All quiz screens">
      <div className="qz-panel__head">
        <strong>All screens ({FLOW.length})</strong>
        <button type="button" className="qz-panel__x" onClick={onClose} aria-label="Close">×</button>
      </div>
      <ol className="qz-panel__list">
        {FLOW.map((s, i) => {
          const head = s.group !== last ? GROUPS[s.group] : null
          last = s.group
          return (
            <Fragment key={s.id}>
              {head && <li className="qz-panel__group">{head}</li>}
              <li>
                <button type="button" className={`qz-panel__item ${i === idx ? 'is-on' : ''}`} onClick={() => go(i)}>
                  <span className={`qz-panel__dot qz-panel__dot--${s.type}`} />{s.label}
                </button>
              </li>
            </Fragment>
          )
        })}
      </ol>
    </div>
  )
}

/* ============================================================== app */

/* this tab's progress (answers + Back trail), so a refresh mid-quiz carries on where the visitor was */
const PROGRESS = 'bld-quiz-progress'
const isKey = (x, k) => typeof k === 'string' && x.options.some((o) => o.key === k)
/* is v a usable answer to screen x? (a letter it offers, a non-empty pick list, or text) */
function answered(x, v) {
  if (x.type === 'open') return typeof v === 'string'
  if (!x.options) return false
  return x.multi ? Array.isArray(v) && v.length > 0 && v.every((k) => isKey(x, k)) : isKey(x, v)
}
/* only answers the quiz could have produced: anything else saved (old schema, edited storage) is dropped */
function cleanAnswers(raw) {
  const a = {}
  for (const x of FLOW) {
    if (!Object.prototype.hasOwnProperty.call(raw, x.id)) continue
    const v = raw[x.id]
    if (x.multi && Array.isArray(v)) a[x.id] = [...new Set(v.filter((k) => isKey(x, k)))]
    else if (answered(x, v)) a[x.id] = v
  }
  return onRoute(a)
}
function loadProgress() {
  try {
    const p = JSON.parse(sessionStorage.getItem(PROGRESS))
    if (p && typeof p.answers === 'object' && !Array.isArray(p.answers)) return { answers: cleanAnswers(p.answers) }
  } catch { /* nothing saved, unreadable, or storage blocked */ }
  return { answers: {} }
}
function saveProgress(answers, trail) {
  try { sessionStorage.setItem(PROGRESS, JSON.stringify({ answers, trail })) } catch { /* storage blocked: no restore on refresh */ }
}
function clearProgress() {
  try { sessionStorage.removeItem(PROGRESS) } catch { /* storage blocked */ }
}

/* where the email form sends the contact (a Vercel function that passes it on to Kajabi), and how long the
   visitor waits for it before going to their result anyway */
const SUBMIT_URL = '/api/quiz-submit'
/* the same rule api/quiz-submit.js checks (validEmail), so the browser stops an address the server would refuse
   (e.g. no dot in the domain) instead of the contact being dropped silently */
const EMAIL_PATTERN = '[^\\s@<>\\(\\)",;:\\\\]+@[^\\s@<>\\(\\)",;:\\\\]+\\.[A-Za-z0-9\\-]{2,}'
const EMAIL_HELP = 'Please enter your full work email, like name@company.com'
const SUBMIT_WAIT_MS = 2500

export default function Quiz() {
  const [saved] = useState(loadProgress)
  // the screen in the URL, if this visitor's answers can get there (a refresh mid-quiz); otherwise the start.
  // When running locally the Screens panel can open any screen, so any #screen link is allowed there.
  const [idx, setIdx] = useState(() => {
    const i = FLOW.findIndex((x) => x.id === window.location.hash.slice(1))
    return i > 0 && (import.meta.env.DEV || reachable(i, saved.answers)) ? i : 0
  })
  const [answers, setAnswers] = useState(saved.answers)
  const [panel, setPanel] = useState(false)
  const [sending, setSending] = useState(false)
  const timer = useRef(null)
  // screens visited, so Back retraces the route taken. After a refresh it is rebuilt from the route itself,
  // so a stale or edited saved trail can never lead off the route
  const trail = useRef((() => { const r = routeOf(saved.answers), at = r.indexOf(idx); return at > 0 ? r.slice(0, at) : [] })())
  const sendingRef = useRef(false) // the contact is being sent: no more moving between screens
  const backRef = useRef(null) // a screen with its own steps (Q3 slide) steps back through them first
  const s = FLOW[idx]

  const go = (i, back) => {
    if (sendingRef.current) return
    clearTimeout(timer.current)
    if (!back) trail.current.push(idx)
    setPanel(false)
    const n = Math.max(0, Math.min(FLOW.length - 1, i))
    setIdx(n)
    window.history.replaceState(null, '', `#${FLOW[n].id}`)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const next = () => go(nextIdx(idx, answers))
  const goBack = () => {
    if (backRef.current) return backRef.current()
    if (trail.current.length) return go(trail.current.pop(), true)
    // no history (e.g. a screen opened from the Screens panel): the screen before this one on the visitor's route
    const route = routeOf(answers)
    const at = route.indexOf(idx)
    go(at > 0 ? route[at - 1] : idx - 1, true)
  }
  const pick = (key) => {
    if (s.multi) {
      const cur = answers[s.id] || []
      setAnswers({ ...answers, [s.id]: cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key] })
      return
    }
    // answers from a path the visitor has left (a changed Question 2, Q3/Q4 or Calculator Q6) are dropped
    const now = onRoute({ ...answers, [s.id]: key })
    setAnswers(now)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => go(nextIdx(idx, now)), 420)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  // the #screen in the address always names the screen shown (e.g. an old #calculating that could not be restored)
  useEffect(() => { if (window.location.hash.slice(1) !== FLOW[idx].id) window.history.replaceState(null, '', idx ? `#${FLOW[idx].id}` : window.location.pathname) }, [])

  // keep the answers and the Back trail for this tab, so a refresh carries on where the visitor was
  const done = useRef(false)
  const answersRef = useRef(answers)
  answersRef.current = answers
  useEffect(() => { if (!done.current) saveProgress(answers, trail.current) }, [answers, idx])
  // each screen replaces the last one, which drops keyboard / screen-reader focus on <body>: move it to the new
  // screen's heading (not on first load, so the page does not jump or announce twice)
  const mainRef = useRef(null)
  const firstScreen = useRef(true)
  useEffect(() => {
    if (firstScreen.current) { firstScreen.current = false; return }
    const h = mainRef.current?.querySelector('h1, h2')
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }) }
  }, [idx])

  // coming back to this page from the result with the browser's Back (page kept in memory): the form works again
  useEffect(() => {
    const on = (e) => {
      if (!e.persisted) return
      sendingRef.current = false
      setSending(false)
      done.current = false
      saveProgress(answersRef.current, trail.current) // cleared on submit; saved again so a refresh keeps it
    }
    window.addEventListener('pageshow', on)
    return () => window.removeEventListener('pageshow', on)
  }, [])

  /* the email form: the result goes in the link (/result?r=CODE, no name or email in it); the contact goes to
     SUBMIT_URL. The visitor always lands on their result, even if that call fails or is slow. */
  const submit = async ({ email, first }) => {
    if (sendingRef.current) return
    const final = onRoute(answers)
    const code = encode(final)
    if (!code) {
      // not every question on their route is answered (e.g. /quiz#calculating opened directly): back to the first gap
      const route = routeOf(final)
      const gap = route.find((j) => FLOW[j].type === 'question' && !answered(FLOW[j], final[FLOW[j].id])) ?? 0
      trail.current = route.slice(0, Math.max(0, route.indexOf(gap))) // Back from there walks the route, not to here
      go(gap, true)
      return
    }
    sendingRef.current = true
    setSending(true)
    try { sessionStorage.setItem('bld-quiz-answers', JSON.stringify(final)) } catch { /* storage blocked: the code in the link is enough */ }
    // keepalive lets the request finish even after the page moves on, so it is not cancelled after the wait;
    // the wait only caps how long the visitor sits on this screen
    const sent = fetch(SUBMIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, first, code }),
      keepalive: true,
    }).then((r) => {
      if (!r.ok && import.meta.env.DEV) console.warn(`[quiz] ${SUBMIT_URL} answered ${r.status}`)
    }, (err) => {
      if (import.meta.env.DEV) console.warn(`[quiz] ${SUBMIT_URL} failed`, err?.message)
    })
    await Promise.race([sent, new Promise((ok) => setTimeout(ok, SUBMIT_WAIT_MS))])
    done.current = true
    clearProgress() // a retake starts fresh
    window.location.assign(`/result?r=${code}`)
  }

  const route = routeOf(answers)
  const step = route.indexOf(idx)
  const progress = Math.round((step >= 0 ? step / (route.length - 1) : idx / (FLOW.length - 1)) * 100)
  const props = { s, next, track: progress }

  return (
    <div className={`v2 v2--${s.type} v2--g-${s.group}`}>
      <header className="v2-top">
        <div className="v2-top__inner">
          <a href="/" className="v2-top__logo" aria-label="Big Logo Deals home"><img src="/images/shared/a1z4-logo.png" alt="A1Z4 Big Logo Deals" /></a>
          <div className="v2-top__mid">
          </div>
          {idx > 0
            ? <button type="button" className="v2-back" onClick={goBack}><Arrow left /><span>Back</span></button>
            : <span />}
        </div>
        <div className="v2-bar"><span style={{ width: `${progress}%` }} /></div>
      </header>

      <main className="v2-main" key={s.id} ref={mainRef}>
        {s.type === 'intro' && <Intro {...props} />}
        {s.type === 'question' && <Question {...props} value={answers[s.id]} onPick={pick} />}
        {s.type === 'open' && <Open {...props} value={answers[s.id]} onText={(v) => setAnswers({ ...answers, [s.id]: v })} />}
        {s.type === 'slide' && <Slide {...props} answers={answers} backRef={backRef} cta={ctaLabel(idx, answers)} />}
        {s.type === 'calcIntro' && <CalcIntro {...props} />}
        {s.type === 'capture' && <Capture {...props} onSubmit={submit} sending={sending} />}
      </main>

      {/* the Screens list is a review tool: shown when running locally (npm run dev), left out of the live build */}
      {import.meta.env.DEV && <>
      <button type="button" className="qz-fab" onClick={() => setPanel(!panel)} aria-expanded={panel}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 4.5h12M3 9h12M3 13.5h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        Screens <span className="qz-fab__n">{idx + 1}/{FLOW.length}</span>
      </button>
      {panel && <>
        <div className="qz-scrim" onClick={() => setPanel(false)} />
        <ScreenList idx={idx} go={go} onClose={() => setPanel(false)} />
      </>}
      </>}
    </div>
  )
}
