import { CtaButton, Reveal } from '../components/primitives.jsx'
import { quizShows } from '../copy.jsx'

/*
 * "HERE'S WHAT THE $100K CONTRACT QUIZ WILL SHOW YOU:" — minimal editorial list.
 * Left: the headline and the button, pinned while you read. Right: the seven items, numbered 01–07,
 * bold lead + text, split by thin rules. Every word is the doc's copy, unchanged; the numbers are decorative.
 */
// the doc writes this headline in capitals; show it in sentence case like the other headlines (words unchanged)
const sentenceCase = (t) => (t.charAt(0) + t.slice(1).toLowerCase()).replace('$100k contract quiz', '$100K Contract Quiz')

export default function QuizShows() {
  return (
    <section className="qs">
      <div className="qs__wrap">
        <div className="qs__side">
          <Reveal as="h2" className="qs__h2">{sentenceCase(quizShows.headline)}</Reveal>
          <Reveal className="qs__cta"><CtaButton>{quizShows.cta}</CtaButton></Reveal>
        </div>

        <ol className="qs__list">
          {quizShows.items.map((it, i) => (
            <Reveal as="li" key={i} className="qs__item">
              <span className="qs__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <p className="qs__body">
                <strong className="qs__lead">{it.lead}</strong>{' '}
                <span className="qs__text">{it.text}</span>
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
