import { useEffect, useRef } from 'react'

/*
 * Site-wide background "blinds" (the hero look): full-height vertical strips, each fading from
 * near-black into Steel Blue, with edge shading, film grain and a gentle cursor reaction.
 * Styles: .blind in styles/hero.css. Each strip: d = where it turns blue, dm = same on stacked/mobile,
 * c/f = where the strip itself fades in (blank until c, fully visible by f).
 */

/** Strips near the pointer lift their glow a little and brighten (--lift 0–1, eased in CSS). */
function useBlindsCursor(ref) {
  useEffect(() => {
    const wrap = ref.current
    const host = wrap?.parentElement
    if (!wrap || !host) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const strips = [...wrap.children]
    let raf = 0
    let x = null // pointer x as a fraction of the section width, null = not over it

    const paint = () => {
      raf = 0
      strips.forEach((el, i) => {
        const centre = (i + 0.5) / strips.length
        const lift = x === null ? 0 : Math.max(0, 1 - Math.abs(x - centre) / 0.25)
        el.style.setProperty('--lift', (lift * lift).toFixed(3))
      })
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(paint) }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const r = host.getBoundingClientRect()
      x = (e.clientX - r.left) / r.width
      schedule()
    }
    const onLeave = () => { x = null; schedule() }

    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [ref])
}

export default function Blinds({ strips, className = '' }) {
  const ref = useRef(null)
  useBlindsCursor(ref)
  return (
    <div className={`blinds ${className}`} aria-hidden="true" ref={ref}>
      {strips.map(({ d, dm = d, c, f }, i) => (
        <span
          key={i}
          className="blind"
          style={{ '--d-final': `${d}%`, '--dm-final': `${dm}%`, '--cd': `${c}%`, '--fd': `${f}%`, '--i': i }}
        />
      ))}
    </div>
  )
}
