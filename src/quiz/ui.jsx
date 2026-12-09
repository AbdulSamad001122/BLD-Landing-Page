import { Fragment } from 'react'

/* small pieces shared by the quiz screens */

export const delay = (i, base = 120, step = 90) => ({ animationDelay: `${base + i * step}ms` })

/** **bold** -> <strong> */
export function rich(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  )
}

export function Arrow({ left, down }) {
  return (
    <svg className="btn__arrow" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" style={left ? { transform: 'scaleX(-1)' } : down ? { transform: 'rotate(90deg)' } : undefined}>
      <path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
export const Tick = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export function Btn({ onClick, children = 'Continue', disabled, type = 'button', wide, down }) {
  return (
    <button type={type} className={`btn btn--md v2-btn ${wide ? 'v2-btn--wide' : ''}`} onClick={onClick} disabled={disabled}>
      <span>{children}</span><Arrow down={down} />
    </button>
  )
}
