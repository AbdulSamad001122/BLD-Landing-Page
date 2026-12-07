import { CtaButton, Reveal } from '../components/primitives.jsx'
import { method } from '../copy.jsx'

/*
 * "What are the firms landing multiple $100K+ contracts doing differently?" — light section:
 *   headline (“multiple” on the red highlight) on the left, them over you on the right, each led by its price range ·
 *   the question + the secret · Attract / Close / Repeat as big dark cards that stack on top of each other
 *   as you scroll (CSS sticky, no scroll scripts) · closing line + CTA.
 * Every sentence is the doc's copy, unchanged. Labels and price ranges are decorative.
 */

const [THEM, YOU] = method.intro
const [O_ATTRACT, O_CLOSE, O_REPEAT, O_END] = method.outro
const CLASSIC = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('method') === 'classic'

// a few of the big logos already shown on the page, as proof inside the "Them" card (decorative)
const THEM_LOGOS = [
  { file: 'nasdaq.svg', h: 20 },
  { file: 'meta.svg', h: 20 },
  { file: 'siemens-energy.svg', h: 24 },
  { file: 'autodesk.svg', h: 16 },
]

/*
 * "The gap": headline centred, then two cards in the copy's order. Them is the big, lit card (price range,
 * copy, a strip of logos everyone recognizes); You is the smaller, plain, faded one. The difference in
 * size and light is the point, so the eye reads one card, then the other, no zigzag.
 */
function Gap() {
  return (
    <div className="gp">
      <Reveal as="h2" className="mx__h2 gp__h2">{method.headline}</Reveal>
      <div className="gp__cards">
        <Reveal className="gp__card gp__card--them">
          <span className="gp__label">Them</span>
          <span className="gp__fig" aria-hidden="true">$100K – $500K</span>
          <p className="gp__text">{THEM}</p>
          <div className="gp__logos" aria-hidden="true">
            {THEM_LOGOS.map((l) => <img key={l.file} src={`/logos/${l.file}?v=2`} alt="" style={{ height: l.h }} loading="lazy" />)}
          </div>
        </Reveal>
        <Reveal delay={140} className="gp__card gp__card--you">
          <span className="gp__label">You</span>
          <span className="gp__fig" aria-hidden="true">$5K – $10K</span>
          <p className="gp__text">{YOU}</p>
        </Reveal>
      </div>
    </div>
  )
}

const STAGES = method.stages.map((s, i) => ({ ...s, more: [O_ATTRACT, O_CLOSE, O_REPEAT][i] }))

export default function Method() {
  return (
    <section className="mx">
      <div className="mx__wrap">
        {/* headline on the left; them over you on the right, each led by its price range (figures from the copy) */}
        {CLASSIC ? (
        <div className="mx__top">
          <Reveal as="h2" className="mx__h2">{method.headline}</Reveal>
          <div className="mx__vs">
            <Reveal className="mx__row mx__row--them">
              <span className="mx__fig" aria-hidden="true"><span className="mx__label">Them</span>$100K – $500K</span>
              <p>{THEM}</p>
            </Reveal>
            <Reveal delay={120} className="mx__row mx__row--you">
              <span className="mx__fig" aria-hidden="true"><span className="mx__label">You</span>$5K – $10K</span>
              <p>{YOU}</p>
            </Reveal>
          </div>
        </div>
        ) : <Gap />}

        <div className="mx__secret">
          <Reveal as="p" className="mx__q">{method.question}</Reveal>
          <Reveal as="p" className="mx__lead">{method.secret}</Reveal>
        </div>

        <ol className="mx__stack">
          {STAGES.map((s, i) => (
            <li key={s.key} className={`mx__card mx__card--${s.key}`} style={{ '--i': i }}>
              <div>
                <h3 className="mx__title">{s.title}<i>.</i></h3>
              </div>
              <div>
                <p className="mx__text">{s.text}</p>
                <p className="mx__more">{s.more}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mx__close">
          <Reveal as="p" className="mx__end">{O_END}</Reveal>
          <CtaButton>{method.cta}</CtaButton>
        </div>
      </div>
    </section>
  )
}
