/* line icons for the result page: 24px grid, 1.8 stroke, round joins, colour from currentColor */
const I = ({ children, size = 24, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
)

/* finding · selling · onboarding · delivering */
export const IcFind = (p) => <I {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></I>
export const IcSell = (p) => <I {...p}><path d="M4 19.5h7" /><path d="M14.5 4.5l5 5L10 19H5v-5z" /><path d="M12.5 6.5l5 5" /></I>
export const IcOnboard = (p) => <I {...p}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1" /><path d="M9 12.5l2 2 4-4.5" /></I>
export const IcDeliver = (p) => <I {...p}><path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z" /><path d="M3.5 8L12 12l8.5-4M12 12v8" /></I>

/* a small client (a shop front) and a big logo (a tower) */
export const IcClient = (p) => <I {...p}><path d="M4 10v10h16V10" /><path d="M3 10l2-6h14l2 6z" /><path d="M10 20v-5h4v5" /></I>
export const IcTower = (p) => (
  <I {...p}>
    <path d="M6 21V5l6-2v18M12 7l6 2v12" /><path d="M3 21h18" />
    <path d="M8.5 8h1M8.5 11h1M8.5 14h1M8.5 17h1M14.5 11h1M14.5 14h1M14.5 17h1" />
  </I>
)

/* what clients demand: discounts · scope creep · team stretched */
export const IcDiscount = (p) => <I {...p}><path d="M3.5 12.2V4.5a1 1 0 011-1h7.7l8.3 8.3a1.4 1.4 0 010 2l-6.2 6.2a1.4 1.4 0 01-2 0z" /><path d="M9 15l6-6" /><circle cx="9.5" cy="9.5" r=".6" fill="currentColor" /><circle cx="14.5" cy="14.5" r=".6" fill="currentColor" /></I>
export const IcScope = (p) => <I {...p}><rect x="8" y="8" width="8" height="8" rx="1" /><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5" /><path d="M3 3l4 4M21 3l-4 4M21 21l-4-4M3 21l4-4" /></I>
export const IcTeam = (p) => (
  <I {...p}>
    <circle cx="8" cy="8" r="3" /><circle cx="16.5" cy="9" r="2.5" />
    <path d="M2.5 20c.5-3.6 2.7-5.6 5.5-5.6s5 2 5.5 5.6" /><path d="M14 14.6c.8-.4 1.6-.6 2.5-.6 2.4 0 4.3 1.8 5 5" />
  </I>
)
export const IcClock = (p) => <I {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9.5 2.5h5" /></I>

/* position · sell · win */
export const IcTarget = (p) => <I {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></I>
export const IcTalk = (p) => <I {...p}><path d="M4 5.5h16v10H10l-4.5 3.5v-3.5H4z" /><path d="M8 9.5h8M8 12.5h5" /></I>
export const IcTrophy = (p) => <I {...p}><path d="M7.5 4h9v5a4.5 4.5 0 01-9 0z" /><path d="M7.5 6H4.5a3 3 0 003 4M16.5 6h3a3 3 0 01-3 4" /><path d="M12 13.5V17M8.5 20.5h7M9.5 17h5l.5 3.5h-6z" /></I>

export const IcPlay = (p) => <I {...p}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" /></I>
