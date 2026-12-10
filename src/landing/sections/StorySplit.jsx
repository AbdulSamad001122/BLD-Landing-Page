import { useEffect, useRef } from 'react'
import { Reveal } from '../primitives.jsx'
import { story } from '../copy.jsx'

/** Headline with the dollar figures ("$1.2M", "$4.8M") wrapped in a red highlight that sweeps in on scroll. */
function MarkedHeadline() {
  const parts = story.headline.split(/(\$\d+(?:\.\d+)?M)/)
  let n = 0
  return parts.map((part, i) =>
    /^\$\d/.test(part) ? <span key={i} className="st-mark" style={{ '--m': n++ }}>{part}</span> : part
  )
}

/*
 * The story opening: headline on the left and a horizontal bar chart on the right, then the story below in
 * three compact thought cards, then the rest of the letter as a pinned "story reel"
 * (one sentence in focus at a time, in the middle of the screen). Plain: no numbers, no red rules, one weight.
 * Copy unchanged.
 */

const [CYCLE, MEANWHILE, LIKE_YOU, SEEN] = story.body1

/*
 * The story reel. The letter is one continuous story, so it reads like a teleprompter: the stage pins to the
 * screen and, as you scroll, the sentences slide up through the middle one at a time. Only the sentence in the
 * centre is bright; the ones you've read and the ones coming up sit dimmed above and below, so the eye stays
 * in one spot. Each sentence holds in focus for most of its scroll distance before handing over to the next.
 * Scroll work writes straight to the DOM (no re-renders). Reduced motion: a plain, fully lit column.
 */
const REEL = [
  { t: story.relate },
  { t: story.cycle },
  { t: story.fiveYears },
  { t: story.promise, quote: true },
  { t: CYCLE },
  { t: MEANWHILE },
  { t: LIKE_YOU },
  { t: SEEN, quote: true },
]
const STEP_VH = 42 // scroll distance per sentence

/*
 * Photos that come in beside the text, one at a time, alternating left and right as you scroll (not tied to
 * particular sentences). `at` = the REEL lines each one stays up for.
 * Wide screens: in the empty space left and right of the centred text. Narrower screens: small, above the text.
 */
const REEL_PHOTOS = [
  { src: '/images/landing/story-ledge-desk.webp', alt: 'Ledge’s desk: the setup he runs Big Logo Deals from', side: 'left', at: [0, 1] },
  { src: '/images/landing/story-ledge.webp', alt: 'David “Ledge” Ledgerwood at work on his laptop', side: 'right', at: [2, 3] },
  { src: '/images/landing/story-meta.webp', alt: 'Meta sign at a trade show', side: 'left', at: [4, 5] },
  { src: '/images/landing/story-hubspot.webp', alt: 'HubSpot office lobby', side: 'right', at: [6, 7] },
]

function StoryReel() {
  const wrapRef = useRef(null)
  const trackRef = useRef(null)
  const photosRef = useRef(null)
  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!wrap || !track) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { wrap.classList.add('sr--static'); return }
    const lines = [...track.children]
    const photos = photosRef.current ? [...photosRef.current.children] : []
    let centers = []
    const measure = () => { centers = lines.map((l) => l.offsetTop + l.offsetHeight / 2) }
    let raf = 0
    const update = () => {
      raf = 0
      const r = wrap.getBoundingClientRect()
      const total = wrap.offsetHeight - window.innerHeight
      const p = Math.min(1, Math.max(0, -r.top / total))
      const raw = p * (lines.length - 1)
      const i0 = Math.floor(raw)
      const f = raw - i0
      const eased = Math.min(1, Math.max(0, (f - 0.35) / 0.3)) // hold, then a quick hand-over
      const pos = i0 + eased
      const i1 = Math.min(i0 + 1, lines.length - 1)
      const y = centers[i0] + (centers[i1] - centers[i0]) * eased
      track.style.transform = `translate3d(0, ${(-y).toFixed(1)}px, 0)`
      const focus = Math.round(pos)
      const pinned = r.top <= 1 && r.bottom >= window.innerHeight - 1 // the stage overlaps the cards above until it pins
      photos.forEach((ph, k) => {
        const [a, b] = REEL_PHOTOS[k].at
        ph.classList.toggle('is-on', pinned && focus >= a && focus <= b)
      })
      lines.forEach((l, i) => {
        const d = Math.abs(i - pos)
        // focus line 1, neighbours ~.2, everything further ~.07
        l.style.opacity = (d < 1 ? 1 - d * 0.8 : Math.max(0.07, 0.2 - (d - 1) * 0.13)).toFixed(3)
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    const onResize = () => { measure(); onScroll() }
    measure(); update()
    document.fonts?.ready.then(onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div className="sr" ref={wrapRef} style={{ '--steps': REEL.length - 1, '--step': `${STEP_VH}vh` }}>
      <div className="sr__stage">
        <div className="sr__mask">
          <div className="sr__track" ref={trackRef}>
            {REEL.map((l, i) => (
              <p key={i} className={`sr__line ${l.quote ? 'sr__line--quote' : ''}`}>{l.t}</p>
            ))}
          </div>
        </div>
        <div className="sr__photos" ref={photosRef}>
          {REEL_PHOTOS.map((ph) => (
            <figure key={ph.src} className={`sr__photo sr__photo--${ph.side}`}>
              <img src={ph.src} alt={ph.alt} loading="lazy" decoding="async" />
            </figure>
          ))}
        </div>
      </div>
    </div>
  )
}

/*
 * Horizontal version of the jump chart: two bars on one scale (1.2 : 4.8 = 25% : 100%), lit like the hero
 * blinds (dark on the left, Steel Blue toward the end), stacked close together, each figure sitting just past
 * the end of its bar, and the "4× revenue" chip on the long bar. Static. Decorative (figures are in
 * the headline), so hidden from screen readers.
 */
function HChart() {
  return (
    <figure className="hc" aria-hidden="true">
      <div className="hc__track" style={{ '--f': 0.25 }}>
        <span className="hc__bar" />
        <span className="hc__end"><span className="hc__num">$1.2M</span><span className="hc__cap">Stuck for years</span></span>
      </div>
      <div className="hc__track" style={{ '--f': 1 }}>
        <span className="hc__bar hc__bar--after">
          <span className="hc__chip">
            <svg viewBox="0 0 12 12" width="12" height="12"><path d="M3 9 L9 3 M4 3 H9 V8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            4× revenue
          </span>
        </span>
        <span className="hc__end"><span className="hc__num hc__num--after">$4.8M</span><span className="hc__cap">18 months later</span></span>
      </div>
    </figure>
  )
}

/** Avatar placeholder: a filled steel-blue disc with a solid person silhouette. Swap for a real photo later. */
function Avatar() {
  return (
    <span className="tb__avatar" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22">
        <circle cx="12" cy="8.6" r="4.4" fill="currentColor" />
        <path d="M3.8 21.5c.7-4.6 4.1-7.2 8.2-7.2s7.5 2.6 8.2 7.2Z" fill="currentColor" />
      </svg>
    </span>
  )
}

/* The three thoughts as small, compact cards: avatar on the left, the thought beside it. Static. */
function ThoughtBoxes() {
  return (
    <ul className="tb">
      {story.painQuotes.map((q, i) => (
        <li key={i} className="tb__card">
          <Avatar />
          <p className="tb__text">{q}</p>
        </li>
      ))}
    </ul>
  )
}

export default function StorySplit() {
  return (
    <section className="dk sp">
      <div className="st-wrap dk__inner">
        <div className="sp__top">
          <Reveal as="h2" className="st-h2 st-h2--onDark sp__title"><MarkedHeadline /></Reveal>
          <HChart />
        </div>

        <ThoughtBoxes />

        <StoryReel />
      </div>
    </section>
  )
}
