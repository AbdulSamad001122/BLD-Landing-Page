import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Blinds from '../shared/Blinds.jsx'
import { delay, rich, Arrow, Tick } from '../quiz/ui.jsx'
import { RESULT as R } from './resultData.js'
import { pageText } from './pageText.js'
import { GrainShop, GrainTower, GrainTag, GrainScope, GrainTeam, GrainTarget, GrainTalk, GrainTrophy } from './icons-grain.jsx'
import { IcPlay } from './icons.jsx'
import { logos } from '../landing/copy.jsx'

/*
 * Result page: the first (and only) result page from the doc, served at /result after the quiz.
 * Dark hero with the landing blinds and the result dial · reading column · workshop invitation ·
 * the "club" (census bars, Promethean Research stack) · case study · testimonials · rates · closing (dark).
 * Workshop / call links are placeholders until the real URLs are known.
 * The personal parts (the number, the logo bar, the stat cards and the swappable lines) come from pageText().
 */
const WORKSHOP_URL = '#workshop'

/* the landing hero's strips across the full width of the result hero, glow rising from the bottom */
/* the landing page's client-logo marquee, turned vertical: two columns gliding in opposite directions.
   Same logos, files and optical sizes as src/sections/LogoStrip.jsx */
const LOGO_FILES = {
  Nasdaq: ['nasdaq.svg', 1], Meta: ['meta.svg', 1], 'Siemens Energy': ['siemens-energy.svg', 1.15],
  Autodesk: ['autodesk.svg', 0.8], Snowflake: ['snowflake.svg', 1], 'General Dynamics': ['general-dynamics.svg', 0.62],
  Tyson: ['tyson.svg', 1.5], Skanska: ['skanska.svg', 0.8], Avalara: ['avalara.svg', 1],
  Alibaba: ['alibaba.svg', 0.95], NGINX: ['nginx.svg', 0.9], ServiceNow: ['servicenow.svg', 0.9],
}
function LogoColumn({ names, reverse }) {
  const run = (hidden) => (
    <div className="rs-vlogos__run" aria-hidden={hidden || undefined}>
      {names.map((n) => (
        <span key={n} className="rs-vlogos__cell">
          <img src={`/logos/${LOGO_FILES[n][0]}?v=2`} alt={hidden ? '' : n} style={{ '--s': LOGO_FILES[n][1] }} decoding="async" />
        </span>
      ))}
    </div>
  )
  return <div className={`rs-vlogos__col${reverse ? ' is-rev' : ''}`}><div className="rs-vlogos__track">{run(false)}{run(true)}</div></div>
}
function VerticalLogos() {
  const a = logos.names.filter((_, i) => i % 2 === 0), b = logos.names.filter((_, i) => i % 2 === 1)
  return <><LogoColumn names={a} /><LogoColumn names={b} reverse /></>
}

/* the market section's blinds: lower and quieter than the hero's, rising only along the bottom edge */
const MARKET_BLINDS = [
  { d: 80, dm: 86, c: 78, f: 98 }, { d: 83, dm: 88, c: 81, f: 99 }, { d: 86, dm: 90, c: 84, f: 99 },
  { d: 84, dm: 89, c: 82, f: 99 }, { d: 81, dm: 87, c: 79, f: 98 }, { d: 79, dm: 86, c: 77, f: 98 },
  { d: 82, dm: 88, c: 80, f: 99 }, { d: 85, dm: 90, c: 83, f: 99 }, { d: 83, dm: 88, c: 81, f: 99 },
  { d: 80, dm: 86, c: 78, f: 98 },
]

const RESULT_BLINDS = [
  { d: 62, dm: 74, c: 66, f: 94 }, { d: 66, dm: 76, c: 70, f: 95 }, { d: 70, dm: 78, c: 74, f: 96 },
  { d: 74, dm: 80, c: 78, f: 97 }, { d: 78, dm: 82, c: 82, f: 98 }, { d: 76, dm: 82, c: 80, f: 98 },
  { d: 72, dm: 80, c: 76, f: 97 }, { d: 68, dm: 78, c: 72, f: 96 }, { d: 64, dm: 76, c: 68, f: 95 },
  { d: 60, dm: 74, c: 64, f: 94 },
]

/* adds .is-in once the element scrolls into view (for the ring, the dot grids and the reveal of each section) */
function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

/* the three steps of the doc's top line = the page's three parts; the step whose part is in view is lit */
const STEP_IDS = ['results', 'workshop', 'call']
const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
function useStep() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.45
      let at = 0
      STEP_IDS.forEach((id, i) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < line) at = i })
      setStep(at)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return step
}

function LinkBtn({ href, children, ghost, blue }) {
  const onClick = href.startsWith('#') ? (e) => { e.preventDefault(); jump(href.slice(1)) } : undefined
  return (
    <a href={href} onClick={onClick} className={`btn btn--md v2-btn rs-btn ${ghost ? 'rs-btn--ghost' : ''} ${blue ? 'rs-btn--blue' : ''}`}>
      <span>{children}</span><Arrow />
    </a>
  )
}

/* the score ring: one segment per current client, filling one after another until the ring is whole
   (= one $100K+ contract). The number in the middle is [X]. */
/* ---------- hero: the dial ---------- */
function HeroSection({ hero, x, alt }) {
  return (
    <section className="rs-hero" id="results">
      <Blinds strips={RESULT_BLINDS} className="rs-hero__blinds" />
      <div className="v2-ps__wrap rs-hero__grid">
        <div>
          <h1 className="v2-ps__display v2-in">{hero.title}</h1>
          <p className="v2-ps__sub v2-ps__sub--light v2-in" style={delay(1)}>{hero.question}</p>
          <p className="rs-hero__based v2-in" style={delay(2)}>{hero.based}</p>
          {alt ? (
            <>
              <p className="rs-eq rs-eq--alt v2-in" style={delay(3)}>{alt.title}</p>
              <p className="rs-hero__altline v2-in" style={delay(4)}>{alt.line}</p>
            </>
          ) : (
            <p className="rs-eq v2-in" style={delay(3)}><span>{hero.eq[0]}</span> <b>{x}</b> <span>{hero.eq[1]}</span></p>
          )}
        </div>
        <div className="rs-hero__dial v2-in" style={delay(2)}><RingDial x={x} /></div>
        {/* Ledge, the same cut-out photo as the landing hero, standing on the bottom edge */}
        <div className="rs-hero__photo v2-in" style={delay(3)}>
          <img src="/images/shared/hero-ledge.webp" alt="David “Ledge” Ledgerwood" width="900" height="1076" fetchpriority="high" />
        </div>
      </div>
    </section>
  )
}

/* the ring as an instrument: a fine tick scale around it, thick grain segments, and the number on a glass disc */
function RingDial({ x }) {
  const [ref, seen] = useSeen()
  const r = 92, c = 2 * Math.PI * r, gap = x > 1 ? 8 : 0, seg = c / x - gap
  return (
    <div className={`rs-ring rs-dial ${seen ? 'is-in' : ''}`} ref={ref} aria-hidden="true">
      <svg viewBox="0 0 240 240">
        <defs>
          <linearGradient id="rs-dial-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dbe9f2" /><stop offset=".45" stopColor="#4a8fbb" /><stop offset="1" stopColor="#0d5683" />
          </linearGradient>
          <radialGradient id="rs-dial-disc" cx=".5" cy=".35" r=".7">
            <stop offset="0" stopColor="#0d3a5a" /><stop offset="1" stopColor="#000d18" />
          </radialGradient>
          <filter id="rs-dial-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .45 0" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        {Array.from({ length: 72 }, (_, i) => {
          const a = i * 5 * Math.PI / 180, long = i % 6 === 0, r1 = 117, r2 = long ? 108 : 112
          return <line key={i} className={`rs-dial__tick${long ? ' is-long' : ''}`} x1={120 + r1 * Math.cos(a)} y1={120 + r1 * Math.sin(a)} x2={120 + r2 * Math.cos(a)} y2={120 + r2 * Math.sin(a)} />
        })}
        <circle className="rs-ring__track rs-dial__track" cx="120" cy="120" r={r} />
        {Array.from({ length: x }, (_, i) => (
          <g key={i}>
            <circle className="rs-ring__seg rs-dial__seg" cx="120" cy="120" r={r} style={{ '--len': seg, '--c': c, '--rot': `${(360 / x) * i}deg`, '--i': i, '--n': x }} />
            <circle className="rs-ring__seg rs-dial__seg rs-dial__grain" cx="120" cy="120" r={r} filter="url(#rs-dial-grain)" style={{ '--len': seg, '--c': c, '--rot': `${(360 / x) * i}deg`, '--i': i, '--n': x }} />
          </g>
        ))}
        <circle className="rs-dial__disc" cx="120" cy="120" r="70" fill="url(#rs-dial-disc)" />
      </svg>
      <b className="rs-ring__num rs-dial__num">{x}</b>
    </div>
  )
}

/* ---------- booking: a demo calendar in the Calendly layout (pick a day, then a time) ----------
   Placeholder until the client sends the Calendly link: nothing is booked or sent anywhere.
   With the link, this whole block is swapped for Calendly's inline embed. */
const DEMO_TIMES = ['9:00am', '10:30am', '1:00pm', '2:30pm', '4:00pm']
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
function DemoCalendar({ title }) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [day, setDay] = useState(null)
  const [time, setTime] = useState(null)
  const first = month.getDay(), days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const open = (d) => { const w = d.getDay(); return d > today && w !== 0 && w !== 6 }
  const isFirstMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const shift = (n) => { setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1)); setDay(null); setTime(null) }
  const label = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  return (
    <div className="rs-cal">
      <p className="rs-cal__demo"><span>Demo</span> Calendly link needed to make this calendar live</p>
      <div className="rs-cal__card">
        <div className="rs-cal__host">
          <img src="/images/shared/ledge.webp" alt="" width="44" height="44" />
          <div><span>David “Ledge” Ledgerwood</span><b>{title}</b></div>
        </div>
        <div className="rs-cal__body">
          <div className="rs-cal__month">
            <div className="rs-cal__nav">
              <button type="button" onClick={() => shift(-1)} disabled={isFirstMonth} aria-label="Previous month">‹</button>
              <span>{label}</span>
              <button type="button" onClick={() => shift(1)} aria-label="Next month">›</button>
            </div>
            <div className="rs-cal__grid">
              {WEEKDAYS.map((w, i) => <i key={i}>{w}</i>)}
              {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const d = new Date(month.getFullYear(), month.getMonth(), i + 1)
                const on = day && d.getTime() === day.getTime()
                return open(d)
                  ? <button key={i} type="button" className={on ? 'is-on' : ''} onClick={() => { setDay(d); setTime(null) }}>{i + 1}</button>
                  : <span key={i} className="is-off">{i + 1}</span>
              })}
            </div>
          </div>
          {day && (
            <div className="rs-cal__times">
              <p>{day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
              {DEMO_TIMES.map((t) => (
                <button key={t} type="button" className={t === time ? 'is-on' : ''} onClick={() => setTime(t)}>{t}</button>
              ))}
              {time && <p className="rs-cal__note">Demo only: booking goes live once the Calendly link is added.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- rates: three layouts ---------- */
/* the four places the real problem may be, marked inside the doc's own sentence (no words added) */
function markProblems(t) {
  const parts = t.split(/(your positioning|your authority|your sales process|your operations)/)
  return parts.map((x, i) => (i % 2 ? <mark key={i} className="rs-mark">{x}</mark> : x))
}
function RatesCta({ rates, className = '' }) {
  return (
    <Reveal className={`rs-rcta ${className}`}>
      <p className="rs-rcta__lead">{rates.ctaLead}</p>
      <LinkBtn href={WORKSHOP_URL}>{rates.cta}</LinkBtn>
    </Reveal>
  )
}
function RatesCeo({ rates, className = '' }) {
  return (
    <Reveal as="figure" className={`rs-rceo ${className}`}>
      <span className="rs-rceo__mark" aria-hidden="true">“</span>
      <blockquote>{rates.quote.replace(/^“|”$/g, '')}</blockquote>
      <figcaption>— {rates.quoteBy}</figcaption>
    </Reveal>
  )
}
/* ---------- Promethean Research album: the study page + its three graphs as loose prints; tap one to see it full size ---------- */
const ALBUM = [
  { src: 'promethean-study.webp', w: 676, h: 382, fit: 'cover', alt: 'Promethean Research: What Makes Digital Agencies Grow Faster: 5 Factors From 8 Years of Data' },
  { src: 'promethean-engagements.webp', w: 855, h: 481, alt: 'Promethean Research: share of Fast-growth agencies by year when their typical engagement got bigger vs smaller, 2018 to 2025' },
  { src: 'promethean-clients.webp', w: 640, h: 196, alt: 'Promethean Research: share of Fast-growth agencies by year when their clients got larger, smaller or stayed the same, 2023 to 2025' },
]
const ALBUM_DIR = '/images/result/'
function Album() {
  const n = ALBUM.length
  const [open, setOpen] = useState(-1)
  const [top, setTop] = useState(0) // which print is on top of the stack
  const [out, setOut] = useState(-1) // the print being tucked to the back
  const [hold, setHold] = useState(false) // pointer over the stack, or keyboard focus inside it
  const [seen, setSeen] = useState(false)
  const box = useRef(null)
  const next = () => { setOut(top); setTop((t) => (t + 1) % n) }
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || hold || !seen || open >= 0) return
    const t = setTimeout(next, 3200)
    return () => clearTimeout(t)
  }, [top, hold, seen, open])
  useEffect(() => {
    if (out < 0) return
    const t = setTimeout(() => setOut(-1), 900)
    return () => clearTimeout(t)
  }, [out])
  useEffect(() => {
    if (open < 0) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(-1)
      if (e.key === 'ArrowRight') setOpen((i) => (i + 1) % ALBUM.length)
      if (e.key === 'ArrowLeft') setOpen((i) => (i + ALBUM.length - 1) % ALBUM.length)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open])
  return (
    <>
      <Reveal className="rs-album-wrap">
        <div
          ref={box}
          className="rs-album"
          onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)} onBlur={() => setHold(false)}
        >
          {ALBUM.map((p, i) => {
            const d = (i - top + n) % n // 0 = on top
            return (
              <button
                key={p.src} type="button" tabIndex={d === 0 ? 0 : -1} aria-hidden={d === 0 ? undefined : true}
                className={`rs-print${i === out ? ' is-out' : ''}`}
                style={{ '--sd': d, zIndex: n - d }}
                onClick={() => setOpen(i)} aria-label={p.alt}
              >
                <span className="rs-print__bar" aria-hidden="true"><i /><i /><i /></span>
                <span className="rs-print__photo">
                  <img src={ALBUM_DIR + p.src} alt="" width={p.w} height={p.h} loading="lazy" style={{ objectFit: p.fit || 'contain' }} />
                </span>
              </button>
            )
          })}
        </div>
        <div className="rs-album__dots">
          {ALBUM.map((p, i) => (
            <button key={p.src} type="button" className={i === top ? 'on' : undefined} aria-label={`${i + 1} of ${n}`} aria-current={i === top ? 'true' : undefined} onClick={() => { setOut(-1); setTop(i) }} />
          ))}
        </div>
      </Reveal>
      {open >= 0 && createPortal(
        <div className="rs-lightbox" role="dialog" aria-modal="true" aria-label={ALBUM[open].alt} onClick={() => setOpen(-1)}>
          <img src={ALBUM_DIR + ALBUM[open].src} alt={ALBUM[open].alt} onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % ALBUM.length) }} />
          <button type="button" className="rs-lightbox__x" aria-label="Close" onClick={() => setOpen(-1)}>
            <svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <div className="rs-lightbox__dots" aria-hidden="true">{ALBUM.map((p, i) => <i key={p.src} className={i === open ? 'on' : undefined} />)}</div>
        </div>,
        document.body,
      )}
    </>
  )
}
function RatesSection({ rates }) {
  const b = rates.body
  const short = b.slice(0, 4), real = b[4], long = b[5], pull = b[6]
  return (
    <section className="rs-rv rs-rv--a">
      <div className="v2-ps__wrap">
          <div className="rs-rv__top">
            <Reveal className="rs-rv__head">
              <h2 className="rs-title">{rates.title}</h2>
              <p className="v2-ps__sub">{rates.sub}</p>
            </Reveal>
            <Reveal className="rs-mult" aria-hidden="true">
              {[['3X', 34], ['5X', 56], ['10X', 100]].map(([n, h], i) => (
                <div key={n} className="rs-mult__col" style={{ '--h': h, '--i': i }}><b>{n}</b><span /></div>
              ))}
            </Reveal>
          </div>
          <div className="rs-rv__cols">
            <Reveal className="rs-rv__short">{short.map((t, i) => <p key={t} className={i === 0 ? 'rs-rv__lead' : 'v2-ps__p'}>{t}</p>)}</Reveal>
            <Reveal className="rs-rv__long">
              <p className="rs-rv__q">{real}</p>
              <p className="v2-ps__p">{markProblems(long)}</p>
              <p className="v2-ps__p rs-rv__pull">{pull}</p>
            </Reveal>
          </div>
          <div className="rs-rv__end"><RatesCta rates={rates} /><RatesCeo rates={rates} /></div>

      </div>
    </section>
  )
}

/* "hovering at the same plateau" then the climb: one big line, sampled from a function so text can be placed against known points.
   flat and restless up to xT, an S-curve up to the peak at xE, then (optionally) a gentle rise to the edge */
function growthY({ W, xT, yP, xE, yE }, x) {
  const wob = 7 * Math.sin(x * 0.045) + 4 * Math.sin(x * 0.11 + 1)
  if (x <= xT) return yP + wob
  if (x <= xE) { const t = (x - xT) / (xE - xT), e = t * t * (3 - 2 * t); return yP + wob * (1 - t) + (yE - yP) * e }
  return yE - (x - xE) * 0.12
}
function GrowthChart({ g, marks = [], divider = false, id }) {
  const { W, H, xT, yP } = g
  const pts = []; for (let x = 0; x <= W; x += 4) pts.push(`${x} ${growthY(g, x).toFixed(1)}`)
  const line = `M${pts.join(' L')}`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="rs-gc">
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a8fbb" stopOpacity=".6" /><stop offset=".7" stopColor="#0d5683" stopOpacity=".12" /><stop offset="1" stopColor="#0d5683" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}g`}><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .4 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
      </defs>
      {[.2, .4, .6, .8].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="rs-gc__grid" />)}
      <path d={`${line} L${W} ${H} L0 ${H} Z`} fill={`url(#${id}f)`} />
      <path d={`${line} L${W} ${H} L0 ${H} Z`} fill="#fff" filter={`url(#${id}g)`} opacity=".2" />
      {divider && <line x1={xT} x2={xT} y1={yP + 24} y2={H} className="rs-gc__div" />}
      {marks.map((m) => m.drop && <line key={`d${m.x}`} x1={m.x} x2={m.x} y1={growthY(g, m.x) + 14} y2={H} className="rs-gc__div" />)}
      <path d={line} pathLength="1" className="rs-gc__line" />
      {marks.map((m) => {
        const y = growthY(g, m.x)
        return (
          <g key={m.x}>
            <circle cx={m.x} cy={y} r={m.big ? 11 : 8} className={`rs-gc__dot${m.big ? ' rs-gc__dot--big' : ''}`} />
            {m.label && <text x={m.x + (m.dx || 0)} y={y + (m.dy || -28)} textAnchor={m.anchor || 'middle'} className={`rs-gc__lbl${m.big ? ' rs-gc__lbl--big' : ''}`}>{m.label}</text>}
          </g>
        )
      })}
    </svg>
  )
}
function StorySection({ story }) {
  const b = story.body, m = story.milestones
  const p = (i, cls = '') => <p key={i} className={`v2-ps__p ${i === 2 ? 'rs-story__key' : ''} ${cls}`}>{b[i]}</p>
  const g = { W: 1200, H: 520, xT: 330, yP: 430, xE: 940, yE: 120 }
  const [lead, ...rest] = b.slice(7)
  return (
    <section className="rs-story-band rs-sv rs-sv--c">
      <div className="v2-ps__wrap">
        <Reveal as="h2" className="v2-ps__h rs-gb__title">{story.title}</Reveal>
        <Reveal className="rs-gc3__chart" aria-hidden="true">
          <GrowthChart id="gc" g={g} marks={[{ x: 48, label: m[0], drop: true, anchor: 'start', dx: 24, dy: -30 }, { x: 448, label: m[1], drop: true, anchor: 'start', dx: 24, dy: 52 }, { x: 848, label: m[3], big: true, drop: true, anchor: 'start', dx: 28, dy: 70 }]} />
        </Reveal>
        <div className="rs-gc3__cols">
          <Reveal className="rs-gc3__col">{p(0)}{p(1)}</Reveal>
          <Reveal className="rs-gc3__col">{p(2)}</Reveal>
          <Reveal className="rs-gc3__col">{p(3)}</Reveal>
        </div>

        {/* how they did it: the two "not by" lines quiet on the left, the answer big on the right */}
        <div className="rs-how">
          <Reveal className="rs-how__nots">
            {[[GrainTeam, b[4]], [GrainTalk, b[5]]].map(([Ic, t]) => (
              <div key={t} className="rs-how__not">
                <span className="rs-how__ico"><Ic size="100%" /><HowBadge /></span>
                <p>{t}</p>
              </div>
            ))}
          </Reveal>
          <Reveal className="rs-how__yes">
            <span className="rs-how__ico rs-how__ico--yes"><GrainTarget size="100%" /><HowBadge yes /></span>
            <p>{b[6]}</p>
          </Reveal>
        </div>
        <Reveal className="rs-how__close">
          <p className="rs-how__lead">{lead}</p>
          <div>{rest.map((t) => <p key={t} className="v2-ps__p">{t}</p>)}</div>
        </Reveal>
      </div>
    </section>
  )
}
function HowBadge({ yes }) {
  return (
    <i className={`rs-how__badge${yes ? ' is-yes' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 20 20" width="14" height="14">{yes
        ? <path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}</svg>
    </i>
  )
}

/* the row of client buildings in the "[X] clients = one $100K+ contract" line: one per client replaced (1 to 11),
   in rows that stay inside the page: up to 6 a row on wider screens, up to 4 on a phone (more rows, centred) */
function useNarrow(q = '(max-width: 640px)') {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q), on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}
function ClientChips({ n }) {
  const phone = useNarrow()
  const max = phone ? 4 : 6
  const rows = Math.ceil(n / max), per = Math.ceil(n / rows)
  // fuller rows at the bottom, where the line to the tower starts
  const sizes = Array.from({ length: rows }, (_, i) => Math.floor((n + i) / rows))
  let k = 0
  return (
    <span className={`rs-chips${rows > 1 ? ' is-rows' : ''}`} style={{ '--per': per }}>
      {sizes.map((size, r) => (
        <span key={r} className="rs-chips__row">
          {Array.from({ length: size }, () => { const i = k++; return <span key={i} className="rs-chip" style={{ '--i': i }}><GrainShop size="100%" /></span> })}
        </span>
      ))}
    </span>
  )
}

/* the doc's logo bar (A3): [CLIENT_COUNT] small tiles, [CROSSED] of them struck through, an arrow, one large
   "One big logo" tile; the caption under it names the picture for screen readers. Then the three stat cards (A4). */
function RosterSection({ roster, stats }) {
  const [ref, seen] = useSeen()
  const cols = Math.min(roster.count, 6)
  return (
    <section className={`rs-roster${seen ? ' is-in' : ''}`} ref={ref} aria-labelledby="rs-roster-label">
      <div className="v2-ps__wrap">
        <p className="rs-roster__label" id="rs-roster-label">{roster.label}</p>
        <div className="rs-roster__bar" role="img" aria-labelledby="rs-roster-cap" style={{ '--n': roster.count, '--cols': cols, '--x': roster.crossed }}>
          <span className="rs-roster__tiles">
            {Array.from({ length: roster.count }, (_, i) => (
              <span key={i} className={`rs-roster__tile${i < roster.crossed ? ' is-out' : ''}`} style={{ '--i': i }}>
                <GrainShop size="100%" />
              </span>
            ))}
          </span>
          <span className="rs-roster__arrow"><Arrow /></span>
          <span className="rs-roster__big"><GrainTower size="100%" /><b>{roster.bigTile}</b></span>
        </div>
        <p className="rs-roster__cap" id="rs-roster-cap">{roster.caption}</p>
        <ul className="rs-stats">
          {stats.map((c, i) => (
            <li key={c.label} className="rs-stat" style={{ '--i': i }}>
              <span className="rs-stat__label">{c.label}</span>
              <b className="rs-stat__num">{c.value}</b>
              <span className="rs-stat__cap">{c.caption}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* fades a block in when it scrolls into view */
function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const [ref, seen] = useSeen()
  return <Tag ref={ref} className={`rs-reveal ${seen ? 'is-in' : ''} ${className}`} {...rest}>{children}</Tag>
}

/* No word left alone on a last line: join each paragraph's last two words with a non-breaking space.
   Runs on the rendered text (copy unchanged), after every render, so new or changed text is covered too. */
function useNoOrphans(rootRef) {
  useEffect(() => {
    const root = rootRef.current; if (!root) return
    root.querySelectorAll('p, li, h1, h2, h3, h4, b, figcaption span, .rs-bar__label span, .rs-btn > span, .rs-steps a').forEach((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let last = null, n
      while ((n = walker.nextNode())) if (n.data.trim()) last = n
      if (!last) return
      const t = last.data.replace(/\s+$/, '')
      const i = t.lastIndexOf(' ')
      if (t.slice(i + 1).includes(' ')) return   // already joined on an earlier render: never join a third word
      if (i > 0) last.data = t.slice(0, i) + ' ' + t.slice(i + 1) + last.data.slice(t.length)
    })
  })
}

export default function Result({ result }) {
  const t = pageText(result)
  const x = t.x
  const { hero, meaning, invite, club, story, proof, rates, change } = R
  const step = useStep()
  const rootRef = useRef(null)
  useNoOrphans(rootRef)

  return (
    <div className="v2-ps rs" ref={rootRef}>
      {/* steps from the doc's top line, as a sub-nav to the three parts of the page */}
      <nav className="rs-steps" aria-label="Result page">
        {STEP_IDS.map((id, i) => (
          <a key={id} href={`#${id}`} className={i === step ? 'is-on' : ''} onClick={(e) => { e.preventDefault(); jump(id) }}>
            <span>{i + 1}</span>{R.steps[i]}
          </a>
        ))}
      </nav>

      {/* hero: the result, as a dial */}
      <HeroSection hero={hero} x={x} alt={t.alt} />

      {/* what the number means */}
      <section className="rs-mean">
        {/* the doc's logo bar (A3) and three stat cards (A4), right after the headline */}
        {t.roster && <RosterSection roster={t.roster} stats={t.stats} />}

        {/* [X] small-business icons = one $100K+ Big Logo, with Jill's two lines (hidden with the alternate headline) */}
        {t.lead && <Reveal className="rs-scale" style={{ '--per': Math.min(x, 6) }}>
          <div className="v2-ps__wrap rs-flow">
            <div className={`rs-eqrow${x > 3 ? ' is-many' : ''}`} aria-hidden="true">
              <div className="rs-eqrow__clients">
                <ClientChips n={x} />
              </div>
              <span className="rs-eqrow__eq">=</span>
              <span className="rs-flow__line" />
              <span className="rs-logo-block"><GrainTower size="100%" /><b>$100K+</b></span>
            </div>
            <div className="rs-scale__caps">
              <p className="v2-ps__sub">{t.lead}</p>
              <p className="v2-ps__h rs-flow__same">{t.same}</p>
            </div>
          </div>
        </Reveal>}

        {/* time and effort, then what clients demand */}
        <div className="rs-demand-band">
          <div className="v2-ps__wrap rs-demand">
            <Reveal className="rs-demand__lead">
              <p className="v2-ps__h">{meaning.effort}</p>
              <p className="v2-ps__sub">{meaning.demandLead}</p>
            </Reveal>
            <div className="rs-demand__tiles">
              {meaning.demands.map((t, i) => {
                const Ic = [GrainTag, GrainScope, GrainTeam][i]
                return (
                  <Reveal key={t} className="rs-tile" style={{ '--i': i }}>
                    <span className="rs-tile__ico"><Ic size="100%" /></span>
                    <p>{t.charAt(0).toUpperCase() + t.slice(1)}</p>
                  </Reveal>
                )
              })}
            </div>
            {t.priceLine && <Reveal as="p" className="rs-demand__price">{t.priceLine}</Reveal>}
          </div>
        </div>

        {/* how the market sees you */}
        <div className="rs-market">
          <Blinds strips={MARKET_BLINDS} className="rs-market__blinds" />
          <div className="v2-ps__wrap rs-market__grid">
            <Reveal className="rs-vlogos"><VerticalLogos /></Reveal>
            <Reveal className="rs-market__copy">
              <p className="v2-ps__sub v2-ps__sub--light">{meaning.replace}</p>
              <p className="rs-market__big">{meaning.changes[0]}</p>
              <p className="rs-market__next">{meaning.changes[1]}</p>
              {t.nearMiss && <p className="rs-market__story">{t.nearMiss}</p>}
            </Reveal>
          </div>
        </div>

        {/* three key areas */}
        <div className="v2-ps__wrap rs-areas">
          <Reveal className="rs-areas__copy"><p className="v2-ps__sub">{t.areas}</p></Reveal>
          <Reveal as="ol" className={`rs-areas__path${t.focusIndex != null ? ' has-focus' : ''}`}>
            {t.areaWords.map((w, i) => {
              const Ic = [GrainTarget, GrainTalk, GrainTrophy][i]
              const on = i === t.focusIndex
              return <li key={w} className={on ? 'is-focus' : undefined} aria-current={on ? 'step' : undefined} style={{ '--i': i }}><span><Ic size="100%" /></span><b>{w}</b></li>
            })}
          </Reveal>
        </div>

        {/* the visitor's first focus area (A6 lead-in, [FOCUS_AREA], [WORKSHOP_LOOP]) */}
        {t.focus && (
          <div className="v2-ps__wrap rs-focus">
            <Reveal className="rs-focus__card">
              <p className="rs-focus__lead">{t.focusLead}</p>
              <div className="rs-focus__body">
                <span className="rs-focus__ico">{(() => { const Ic = [GrainTarget, GrainTalk, GrainTrophy][t.focusIndex]; return <Ic size="100%" /> })()}</span>
                <p className="rs-focus__text"><b>{t.focus.name}</b> {t.focus.text}</p>
              </div>
              <p className="rs-focus__loop">{t.loop}</p>
            </Reveal>
          </div>
        )}

        {/* workshop teaser: its own band, headline and lead centred over a wide video */}
        <div className="rs-teaser-band">
          <div className="v2-ps__wrap rs-teaser">
            <Reveal className="rs-teaser__copy">
              <h2 className="rs-title">{meaning.close}</h2>
              {t.watch && <p className="v2-ps__sub">{t.watch}</p>}
            </Reveal>
            <Reveal as="a" href="#workshop" className="rs-teaser__thumb" onClick={(e) => { e.preventDefault(); jump('workshop') }} aria-label={invite.title}>
              <img src="/images/result/workshop-thumb.webp" alt="" width="1600" height="900" loading="lazy" />
              <span className="rs-teaser__play"><IcPlay size={34} /></span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* workshop invitation */}
      <section className="rs-invite" id="workshop">
        <Blinds strips={MARKET_BLINDS} className="rs-invite__blinds" />
        <div className="v2-ps__wrap rs-invite__inner">
          <div className="rs-invite__top">
            <Reveal className="rs-invite__head">
              <p className="rs-eyebrow">{invite.eyebrow}</p>
              <h2 className="rs-title">{invite.title}</h2>
            </Reveal>
            <Reveal className="rs-invite__intro">
              <h3 className="v2-ps__h">{invite.q}</h3>
              <p className="v2-ps__p">{rich(invite.intro)}</p>
            </Reveal>
          </div>
          <Reveal as="ol" className="rs-elems">
            {invite.elements.map(([head, text], i) => (
              <li key={head} style={{ '--i': i }}>
                <span className="rs-elems__n">0{i + 1}</span>
                <h4>{head.replace(/:$/, '')}</h4>
                <p>{text.charAt(0).toUpperCase() + text.slice(1)}</p>
              </li>
            ))}
          </Reveal>
          <div className="rs-diag">
            {/* doc order: lead, the five questions, then the score lines (on desktop the questions sit on the right) */}
            <Reveal className="rs-diag__lead">
              <p className="v2-ps__sub"><strong>{invite.diagnose}</strong></p>
            </Reveal>
            <Reveal as="ul" className="rs-qs">
              {invite.questions.map((q, i) => <li key={q} style={{ '--i': i }}><span><Tick /></span>{q}</li>)}
            </Reveal>
            <Reveal className="rs-diag__after">
              <p className="v2-ps__p">{invite.score}</p>
              <p className="v2-ps__p">{invite.end}</p>
            </Reveal>
          </div>
          <Reveal className="rs-ctas">
            <LinkBtn href={WORKSHOP_URL} blue>{invite.cta}</LinkBtn>
          </Reveal>
          <Reveal className="rs-call" id="call">
            <div className="rs-call__copy">
              <p className="v2-ps__h">{invite.callAsk}</p>
              <p className="rs-call__sub">{invite.callCta}</p>
            </div>
            <DemoCalendar title={invite.callCta} />
          </Reveal>
        </div>
      </section>

      {/* the club */}
      <section className="rs-club">
        <div className="v2-ps__wrap">
          <div className="rs-club__top">
            <Reveal className="rs-club__title">
              <h2 className="rs-title">{club.title} <span>{club.titleSub}</span></h2>
            </Reveal>
            <Reveal className="rs-club__intro">
              <p className="v2-ps__sub">{club.q}</p>
              <p className="v2-ps__p">{club.census}</p>
            </Reveal>
          </div>
          <Reveal className="rs-bars">
            {club.stats.map(([n, t], i) => (
              <div key={n} className="rs-bar" style={{ '--r': i }}>
                <div className="rs-bar__label"><b>{n}</b><span>{t}</span></div>
                <span className="rs-bar__track" aria-hidden="true">
                  {Array.from({ length: 100 }, (_, d) => <i key={d} className={d < n ? 'on' : undefined} style={{ '--dd': d }} />)}
                </span>
              </div>
            ))}
          </Reveal>
          <div className="rs-club__cols">
            <Reveal>
              {club.body.map((t) => <p key={t} className="v2-ps__p">{t}</p>)}
              <p className="v2-ps__sub v2-ps__punch">{club.small}</p>
            </Reveal>
            <Reveal>
              {club.body2.map((t) => <p key={t} className="v2-ps__p">{t}</p>)}
            </Reveal>
          </div>
          {/* the Promethean Research study (doc comment: "Visual: Can screenshot the web page?") + its three graphs, as one album */}
          <Album />
          <Reveal className="rs-answer">
            <p className="rs-big">{club.big}</p>
            <div className="rs-answer__after">
              {club.after.map((t, i) => (
                <p key={t} className={i === club.after.length - 1 ? 'v2-ps__p rs-answer__next' : 'v2-ps__p'}>
                  {t}{i === club.after.length - 1 && <span className="rs-answer__arrow" aria-hidden="true"><Arrow /></span>}
                </p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* case study */}
      <StorySection story={story} />

      {/* testimonials */}
      <section className="rs-proof">
        <div className="v2-ps__wrap">
          <Reveal as="h2" className="rs-title">{proof.title}</Reveal>
          <div className="rs-quotes">
            {proof.quotes.map((q, i) => (
              <Reveal as="figure" key={q.name} className={`rs-quote rs-quote--${i + 1}`} style={{ '--i': i }}>
                <span className="rs-quote__mark" aria-hidden="true">“</span>
                {q.pull && <h3 className="rs-quote__pull">{q.pull}</h3>}
                <blockquote>{q.quote.replace(/^“|”$/g, '').split('\n').map((p) => <p key={p}>{p}</p>)}</blockquote>
                <figcaption><img src={q.photo} alt="" width="56" height="56" loading="lazy" /><span>— {q.name}</span></figcaption>
              </Reveal>
            ))}
          </div>
          {proof.note && <p className="rs-proof__note">{proof.note}</p>}
        </div>
      </section>

      {/* rates */}
      <RatesSection rates={rates} />

      {/* closing */}
      <section className="rs-end">
        <Blinds strips={RESULT_BLINDS} className="rs-hero__blinds" />
        <div className="v2-ps__wrap rs-end__inner">
          <Reveal>
            <h2 className="rs-title rs-title--light">{change.title}</h2>
            <p className="v2-ps__sub v2-ps__sub--light">{change.lead}</p>
            {change.body.map((t) => <p key={t} className="v2-ps__p">{t}</p>)}
          </Reveal>
          <Reveal as="ul" className="rs-ticks">
            {change.ticks.map((t, i) => { const Ic = [GrainTag, GrainTalk, GrainTeam, GrainTrophy][i] || GrainTarget; return <li key={t} style={{ '--i': i }}><span className="rs-ticks__ico"><Ic size="100%" /></span><p>{rich(t)}</p></li> })}
          </Reveal>
          <div className="rs-end__lines">
            <Reveal>{change.proof.map((t) => <p key={t} className="v2-ps__sub v2-ps__sub--light">{rich(t)}</p>)}</Reveal>
            <Reveal>{change.goal.map((t) => <p key={t} className="v2-ps__sub v2-ps__sub--light">{rich(t)}</p>)}</Reveal>
          </div>
          <Reveal className="rs-ctas rs-ctas--center">
            <LinkBtn href={WORKSHOP_URL}>{change.cta}</LinkBtn>
          </Reveal>
          <Reveal as="p" className="rs-sign"><strong>{change.sign[0]}</strong> {change.sign[1]}</Reveal>
        </div>
      </section>
    </div>
  )
}
