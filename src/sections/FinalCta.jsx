import { CtaButton, Reveal } from '../components/primitives.jsx'
import { finalCta } from '../copy.jsx'

/*
 * Final call to action — light, centred, minimal: the headline (“$100K+ contracts” on the red highlight, like the
 * hero), the closing lines with the question set larger, then an edge-to-edge blue band with the last line and the button. Copy unchanged.
 */
function Headline() {
  const mark = '$100K+ contracts'
  const [pre, post] = finalCta.headline.split(mark)
  return <>{pre}<span className="fc__mark">{mark}</span>{post}</>
}

export default function FinalCta() {
  const [seen, question, take] = finalCta.body
  return (
    <section className="fc" id="final-cta">
      <div className="fc__wrap">
        <Reveal as="h2" className="fc__h2"><Headline /></Reveal>
        <Reveal as="p" className="fc__p">{seen}</Reveal>
        <Reveal as="p" className="fc__q">{question}</Reveal>
      </div>

      {/* edge-to-edge blue band: the last line and the button side by side */}
      <div className="fc__band">
        <div className="fc__band-in">
          <Reveal as="p" className="fc__band-text">{take}</Reveal>
          <Reveal className="fc__cta"><CtaButton kicker={finalCta.ctaKicker}>{finalCta.cta}</CtaButton></Reveal>
        </div>
      </div>
    </section>
  )
}
