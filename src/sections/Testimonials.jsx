import { testimonials } from '../copy.jsx'
import { useInView } from '../components/primitives.jsx'

/*
 * Testimonials: sharp-cornered numbered cards (site theme, no blinds).
 * Each card: headline · full quote · bottom strip with name/company + square greyscale photo · gradient bar
 * in the hero-blinds colours. Quotes, names and companies are the doc's words, unchanged
 * (incl. Jake's unclosed opening quote mark).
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
              <blockquote className="tcard2__quote">{t.quote}</blockquote>
            </div>
            <figcaption className="tcard2__foot">
              <span className="tcard2__who">
                <span className="tcard2__name">— {t.name},</span>{' '}
                <span className="tcard2__company">{t.company}</span>
              </span>
              <img className="tcard2__photo" src={t.photo} alt={t.name} width="400" height="400" loading="lazy" />
            </figcaption>
            <span className={`tcard2__bar tcard2__bar--${i % 2 ? 'light' : 'deep'}`} aria-hidden="true" />
          </figure>
        ))}
      </div>
    </section>
  )
}
