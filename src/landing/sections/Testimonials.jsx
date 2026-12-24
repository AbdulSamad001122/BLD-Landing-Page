import { testimonials } from '../copy.jsx'
import { useInView } from '../primitives.jsx'

/*
 * Testimonials: sharp-cornered numbered cards (site theme, no blinds).
 * Each card: headline · full quote · bottom strip with name/company + square greyscale photo · gradient bar
 * in the hero-blinds colours. Quotes, names, companies and dashes are the doc's, unchanged; a quote with two
 * paragraphs in the doc keeps both. A testimonial with no photo (the anonymous CEO) shows a user icon.
 */
export default function Testimonials() {
  const [ref, inView] = useInView({ threshold: 0.2 })
  return (
    <section className={`tsec ${inView ? 'is-in' : ''}`} ref={ref}>
      <div className="container tsec__inner tcards">
        {testimonials.map((t, i) => (
          <figure key={t.name} className="tcard2" style={{ '--i': i }}>
            <div className="tcard2__main">
              <h3 className="tcard2__headline">{t.headline}</h3>
              <blockquote className="tcard2__quote">{t.quote.map((para) => <p key={para}>{para}</p>)}</blockquote>
            </div>
            <figcaption className="tcard2__foot">
              <span className="tcard2__who">
                <span className="tcard2__name">{t.dash} {t.name}{t.company ? ',' : ''}</span>
                {t.company && <>{' '}<span className="tcard2__company">{t.company}</span></>}
              </span>
              {t.photo
                ? <img className="tcard2__photo" src={t.photo} alt={t.name} width="400" height="400" loading="lazy" />
                : (
                  <span className="tcard2__photo tcard2__photo--icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="44%" height="44%" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                      <circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c1.2-3.8 4-5.8 7.5-5.8s6.3 2 7.5 5.8" />
                    </svg>
                  </span>
                )}
            </figcaption>
            <span className={`tcard2__bar tcard2__bar--${i % 2 ? 'light' : 'deep'}`} aria-hidden="true" />
          </figure>
        ))}
      </div>
    </section>
  )
}
