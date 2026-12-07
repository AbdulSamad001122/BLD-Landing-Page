import { Reveal } from '../components/primitives.jsx'
import { story } from '../copy.jsx'
import { JumpChart, MarkedHeadline, UserIcon } from './PainChart.jsx'

/*
 * Version A, "editorial letter": the story opening as one calm read on one dark background.
 * Replaces PainChart + the light "cycle" band (the current layout stays the default, see Story.jsx).
 *
 * Only three text styles below the headline:
 *   statement (.lt-statement)  – 2 lines only: the promise, and "You've seen what's out there…"
 *   body      (.lt-p)          – everything else, one size, one weight; .lt-p--strong for the single
 *                                line per beat that needs weight
 * One alignment (left, in a ~680px reading column). Every word is the doc's copy, unchanged.
 */

const [CYCLE, MEANWHILE, LIKE_YOU, SEEN] = story.body1

export default function StoryLetter() {
  return (
    <section className="dk lt">
      <div className="st-wrap dk__inner">
        <div className="dk__top">
          <Reveal as="h2" className="st-h2 st-h2--onDark dk__title"><MarkedHeadline /></Reveal>
          <div className="dk__chart"><JumpChart /></div>
        </div>

        <div className="lt-col">
          {/* beat 1: the thoughts */}
          <ol className="lt-thoughts">
            {story.painQuotes.map((q, i) => (
              <li key={i} className="thought">
                <span className="thought__avatar" aria-hidden="true"><UserIcon /></span>
                <p className="thought__text">{q}</p>
              </li>
            ))}
          </ol>

          {/* beat 2: relate → the promise */}
          <div className="lt-beat">
            <p className="lt-p lt-p--strong">{story.relate}</p>
            <p className="lt-p">{story.cycle}</p>
            <p className="lt-p">{story.fiveYears}</p>
            <p className="lt-statement">{story.promise}</p>
          </div>

          {/* beat 3: the years go by, competitors win */}
          <div className="lt-beat">
            <p className="lt-p">{CYCLE}</p>
            <p className="lt-p">{MEANWHILE}</p>
            <p className="lt-p lt-p--strong">{LIKE_YOU}</p>
            <p className="lt-statement">{SEEN}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
