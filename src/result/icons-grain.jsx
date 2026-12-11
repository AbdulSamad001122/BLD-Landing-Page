import { useId, useLayoutEffect, useRef, useState } from 'react'

/*
 * "Grain" icons, set 2, after the airbrushed tableware references (the jug most of all):
 *  - a pure silhouette, front-on, softly rounded corners, nothing drawn on top: no outlines, no line details
 *  - every part of the object is the same material: one gradient, deepest at the top edge (the jug's rim),
 *    fading fast to a pale middle, with the sides and the foot a touch deeper again, like light inside glass
 *  - a soft white glow in the body
 *  - two pieces side by side may overlap, and the overlap reads deeper (the beaker and flask)
 *  - fine film grain over everything: real pixel noise, one speck per screen pixel at any size, so it stays crisp
 * 120 x 120 grid, our blues (#0d5683 · #3f88bd · #a9cbe0 · near-white).
 */
/* the blinds' own colours (styles/hero.css .blind): near-black navy → deep blue → steel blue → pale blue */
const N = '#001a2e', D = '#0d5683', M = '#4a8fbb', P = '#a9cbe0', L = '#cfe3ef'

/* Crisp grain. A small tile of random grey pixels, made once on a canvas, laid over the shapes as a pattern.
   The pattern is sized from the icon's real width on screen so one noise pixel = one device pixel: it never
   scales up and blurs the way an SVG noise filter does when the icon is drawn larger than its 120 grid. */
const TILE = 128
let tileUrl = null
function noiseTile() {
  if (tileUrl || typeof document === 'undefined') return tileUrl
  const c = document.createElement('canvas'); c.width = c.height = TILE
  const ctx = c.getContext('2d'), img = ctx.createImageData(TILE, TILE)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return (tileUrl = c.toDataURL())
}

/* how many 120-grid units one device pixel covers, kept current as the icon resizes */
function useUnitsPerPixel(ref) {
  const [k, setK] = useState(120 / 120)
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return
    /* layout width, not the on-screen box: entrance animations scale the icon and must not change the grain */
    const set = (w) => { if (w) setK(120 / (w * (window.devicePixelRatio || 1))) }
    set(parseFloat(getComputedStyle(el).width))
    const ro = new ResizeObserver(([e]) => set(e.contentRect.width)); ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return k
}

function GrainDefs({ id, k }) {
  const t = TILE * k
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={t} height={t}>
      <image href={noiseTile()} width={t} height={t} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} />
    </pattern>
  )
}

/* the grain laid over one shape: soft-light keeps the colours, adds tooth */
function GrainOver({ id, d, amount = 0.22 }) {
  return <path d={d} fillRule="evenodd" fill={`url(#${id})`} opacity={amount} style={{ mixBlendMode: 'soft-light' }} />
}

/* the jug's material for a shape: top rim deep → pale middle → slightly deeper foot; deeper at both sides; a glow */
function Material({ u, name, d, glow, top = D, foot = M }) {
  const g = (n) => `${u}${name}${n}`
  return (
    <>
      <defs>
        <linearGradient id={g('v')} x1="0" y1="0" x2="0" y2="1">
          {/* the same run as a blind strip: dark at the top, through deep and steel blue, settling on pale blue */}
          <stop offset="0" stopColor={N} /><stop offset=".14" stopColor={D} /><stop offset=".42" stopColor={M} />
          <stop offset=".78" stopColor={P} /><stop offset="1" stopColor={P} />
        </linearGradient>
        <linearGradient id={g('h')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={N} stopOpacity=".3" /><stop offset=".22" stopColor={N} stopOpacity="0" />
          <stop offset=".8" stopColor={N} stopOpacity="0" /><stop offset="1" stopColor={N} stopOpacity=".28" />
        </linearGradient>
        <clipPath id={g('clip')}><path d={d} clipRule="evenodd" /></clipPath>
      </defs>
      <path d={d} fillRule="evenodd" fill={`url(#${g('v')})`} />
      <g clipPath={`url(#${g('clip')})`}>
        <path d={d} fillRule="evenodd" fill={`url(#${g('h')})`} />
        {glow && <ellipse {...glow} fill={L} opacity=".45" filter={`url(#${u}blur)`} />}
      </g>
    </>
  )
}

/* a small client: one house silhouette, the roof peak the deepest point; the door a soft deep shape at the foot */
export function GrainHouse({ size = 120, ...rest }) {
  const u = useId().replace(/:/g, '')
  const ref = useRef(null), k = useUnitsPerPixel(ref)
  const house = 'M60 18c1.4 0 2.6.5 3.6 1.4l38 33.6c2.6 2.3 1 6.5-2.4 6.5H96V94a8 8 0 01-8 8H32a8 8 0 01-8-8V59.5h-3.2c-3.4 0-5-4.2-2.4-6.5l38-33.6c1-.9 2.2-1.4 3.6-1.4z'
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true" style={{ isolation: 'isolate' }} {...rest}>
      <defs>
        <GrainDefs id={`${u}grain`} k={k} />
        <filter id={`${u}blur`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="11" /></filter>
        <filter id={`${u}soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter>
        <linearGradient id={`${u}door`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={M} stopOpacity=".35" /><stop offset="1" stopColor={D} />
        </linearGradient>
      </defs>
      <g>
        <Material u={u} name="h" d={house} glow={{ cx: 58, cy: 76, rx: 26, ry: 18 }} />
        <path d="M51 102V86a9 9 0 0118 0v16z" fill={`url(#${u}door)`} filter={`url(#${u}soft)`} clipPath={`url(#${u}hclip)`} />
        <GrainOver id={`${u}grain`} d={house} />
      </g>
    </svg>
  )
}

/* a big logo: a tall tower stepping down to a shoulder on one side, and a lower block beside it that overlaps */
export function GrainTower({ size = 120, ...rest }) {
  const u = useId().replace(/:/g, '')
  const ref = useRef(null), k = useUnitsPerPixel(ref)
  const tower = 'M51 8h14a4 4 0 014 4v14h11a4 4 0 014 4v72H47V12a4 4 0 014-4z'
  const block = 'M28 58h26a4 4 0 014 4v40H24V62a4 4 0 014-4z'
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true" style={{ isolation: 'isolate' }} {...rest}>
      <defs>
        <GrainDefs id={`${u}grain`} k={k} />
        <filter id={`${u}blur`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <g>
        <Material u={u} name="t" d={tower} glow={{ cx: 64, cy: 66, rx: 16, ry: 30 }} />
        <g style={{ mixBlendMode: 'multiply' }} opacity=".92">
          <Material u={u} name="b" d={block} glow={{ cx: 40, cy: 86, rx: 14, ry: 12 }} />
        </g>
        <GrainOver id={`${u}grain`} d={tower} />
        <GrainOver id={`${u}grain`} d={block} />
      </g>
    </svg>
  )
}


/* ---- the "demand" set: same material, grain and overlaps ---- */

/* the frame every icon shares: grain sized to the screen, a glow blur, a soft blur for airbrushed details */
function Shell({ size, rest, children }) {
  const u = useId().replace(/:/g, '')
  const ref = useRef(null), k = useUnitsPerPixel(ref)
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true" style={{ isolation: 'isolate' }} {...rest}>
      <defs>
        <GrainDefs id={`${u}grain`} k={k} />
        <filter id={`${u}blur`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id={`${u}soft`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" /></filter>
        <linearGradient id={`${u}deep`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={D} /><stop offset="1" stopColor={M} stopOpacity=".55" />
        </linearGradient>
      </defs>
      {children(u)}
    </svg>
  )
}

/* time and effort: a stopwatch, the crown its deepest part; the hand an airbrushed deep stroke, like the house door */
export function GrainClock({ size = 120, ...rest }) {
  const body = 'M60 26a40 40 0 110 80 40 40 0 010-80z'
  const crown = 'M53 12h14a3 3 0 013 3v4a3 3 0 01-3 3H53a3 3 0 01-3-3v-4a3 3 0 013-3z'
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <Material u={u} name="c" d={crown} />
      <Material u={u} name="b" d={body} glow={{ cx: 54, cy: 74, rx: 22, ry: 20 }} />
      <path d="M58 68V44a2 2 0 014 0v24a2 2 0 01-4 0z" fill={`url(#${u}deep)`} filter={`url(#${u}soft)`} />
      <GrainOver id={`${u}grain`} d={body} /><GrainOver id={`${u}grain`} d={crown} />
    </g>}</Shell>
  )
}

/* discounts: a price tag, tilted, with its hole cut through */
export function GrainTag({ size = 120, ...rest }) {
  const tag = 'M44 30h44a8 8 0 018 8v44a8 8 0 01-8 8H44a6 6 0 01-4.4-1.9L20 66.6a8 8 0 010-13.2L39.6 31.9A6 6 0 0144 30zM40 55a5 5 0 100 10 5 5 0 000-10z'
  return (
    <Shell size={size} rest={rest}>{(u) => <g transform="rotate(-24 60 60)">
      <Material u={u} name="t" d={tag} glow={{ cx: 66, cy: 66, rx: 22, ry: 16 }} />
      <GrainOver id={`${u}grain`} d={tag} />
    </g>}</Shell>
  )
}

/* scope creep: the small square you agreed to, and the much bigger one it grew into; the overlap reads deeper */
export function GrainScope({ size = 120, ...rest }) {
  const big = 'M30 14h70a6 6 0 016 6v70a6 6 0 01-6 6H30a6 6 0 01-6-6V20a6 6 0 016-6z'
  const small = 'M20 62h34a6 6 0 016 6v34a6 6 0 01-6 6H20a6 6 0 01-6-6V68a6 6 0 016-6z'
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <g opacity=".75"><Material u={u} name="g" d={big} glow={{ cx: 72, cy: 50, rx: 24, ry: 22 }} /></g>
      <g style={{ mixBlendMode: 'multiply' }} opacity=".95">
        <Material u={u} name="s" d={small} glow={{ cx: 34, cy: 88, rx: 12, ry: 10 }} />
      </g>
      <GrainOver id={`${u}grain`} d={big} /><GrainOver id={`${u}grain`} d={small} />
    </g>}</Shell>
  )
}

/* your team stretched: three people, shoulder to shoulder, overlapping; the one in front deepest */
const person = (x, y, s) => {
  const r = 11 * s, w = 26 * s, h = 28 * s, top = y + r * 2 + 4 * s
  return `M${x} ${y}a${r} ${r} 0 110 ${2 * r} ${r} ${r} 0 010-${2 * r}z` +
    `M${x - w / 2 + 10 * s} ${top}h${w - 20 * s}a${10 * s} ${10 * s} 0 01${10 * s} ${10 * s}v${h - 10 * s}H${x - w / 2}v-${h - 10 * s}a${10 * s} ${10 * s} 0 01${10 * s}-${10 * s}z`
}
export function GrainTeam({ size = 120, ...rest }) {
  const left = person(32, 40, 1), right = person(88, 40, 1), mid = person(60, 33, 1.18)
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <Material u={u} name="l" d={left} glow={{ cx: 32, cy: 92, rx: 10, ry: 10 }} />
      <Material u={u} name="r" d={right} glow={{ cx: 88, cy: 92, rx: 10, ry: 10 }} />
      <g style={{ mixBlendMode: 'multiply' }} opacity=".95">
        <Material u={u} name="m" d={mid} glow={{ cx: 60, cy: 92, rx: 13, ry: 12 }} />
      </g>
      <GrainOver id={`${u}grain`} d={left} /><GrainOver id={`${u}grain`} d={right} /><GrainOver id={`${u}grain`} d={mid} />
    </g>}</Shell>
  )
}

/* a small client: the tower's small block on its own (same proportions, same ground line at y 102),
   with two windows and a door as airbrushed deep shapes, like the house's door */
export function GrainShop({ size = 120, ...rest }) {
  const body = 'M41 40h38a5 5 0 015 5v57H36V45a5 5 0 015-5z'
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <Material u={u} name="s" d={body} glow={{ cx: 58, cy: 80, rx: 16, ry: 16 }} />
      {/* two rows of windows and a straight door, only lightly softened so they read as a building */}
      <g fill={D} opacity=".55">
        <rect x="45" y="49" width="10" height="9" rx="1.5" /><rect x="65" y="49" width="10" height="9" rx="1.5" />
        <rect x="45" y="65" width="10" height="9" rx="1.5" /><rect x="65" y="65" width="10" height="9" rx="1.5" />
      </g>
      <path d="M54 102V85a2 2 0 012-2h8a2 2 0 012 2v17z" fill={`url(#${u}deep)`} opacity=".85" />
      <GrainOver id={`${u}grain`} d={body} />
    </g>}</Shell>
  )
}

/* ---------- the three key areas: position, sell, win ---------- */
const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`

/* position: a target, rings cut through so the background shows between them */
export function GrainTarget({ size = 120, ...rest }) {
  const d = [44, 32, 21, 10, 4].map((r) => ring(60, 58, r)).join('')
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <Material u={u} name="p" d={d} glow={{ cx: 66, cy: 70, rx: 24, ry: 16 }} />
      <GrainOver id={`${u}grain`} d={d} />
    </g>}</Shell>
  )
}

/* sell: a speech bubble with two lines of talk cut out */
export function GrainTalk({ size = 120, ...rest }) {
  const d = 'M28 20h64a12 12 0 0112 12v36a12 12 0 01-12 12H54l-22 18V80h-4a12 12 0 01-12-12V32a12 12 0 0112-12z'
    + 'M36 40h48a3 3 0 010 6H36a3 3 0 010-6zM36 54h30a3 3 0 010 6H36a3 3 0 010-6z'
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <Material u={u} name="k" d={d} glow={{ cx: 70, cy: 64, rx: 24, ry: 12 }} />
      <GrainOver id={`${u}grain`} d={d} />
    </g>}</Shell>
  )
}

/* win: a trophy; the base sits deeper, like the tower's small block */
export function GrainTrophy({ size = 120, ...rest }) {
  const cup = 'M36 14h48v28a24 24 0 01-48 0z'
    + 'M36 20H20v8a20 20 0 0018 20l-1-8a12 12 0 01-9-12v0h8z'
    + 'M84 20h16v8a20 20 0 01-18 20l1-8a12 12 0 009-12v0h-8z'
    + 'M55 66h10v18H55z'
  const base = 'M40 84h40a4 4 0 014 4v14H36V88a4 4 0 014-4z'
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      <Material u={u} name="c" d={cup} glow={{ cx: 66, cy: 40, rx: 16, ry: 18 }} />
      <g style={{ mixBlendMode: 'multiply' }}><Material u={u} name="b" d={base} /></g>
      <GrainOver id={`${u}grain`} d={cup} /><GrainOver id={`${u}grain`} d={base} />
    </g>}</Shell>
  )
}

/* growth: four rising bars, each one a blind strip (dark top, pale foot), with the grain; heights in % of the box */
export function GrainBars({ size = 120, heights = [24, 46, 70, 96], ...rest }) {
  const w = 22, gap = (120 - 4 * w) / 3, ground = 114
  const bar = (i) => {
    const x = i * (w + gap), h = heights[i] * 1.1, y = ground - h
    return `M${x + 5} ${y}h${w - 10}a5 5 0 015 5v${h - 5}H${x}V${y + 5}a5 5 0 015-5z`
  }
  return (
    <Shell size={size} rest={rest}>{(u) => <g>
      {heights.map((_, i) => (
        <g key={i}>
          <Material u={u} name={`b${i}`} d={bar(i)} glow={{ cx: i * (w + gap) + 14, cy: ground - 10, rx: 10, ry: 14 }} />
          <GrainOver id={`${u}grain`} d={bar(i)} amount={0.14} />
        </g>
      ))}
    </g>}</Shell>
  )
}
