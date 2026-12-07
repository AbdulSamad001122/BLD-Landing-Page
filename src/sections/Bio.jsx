import { Reveal } from '../components/primitives.jsx'
import { bio } from '../copy.jsx'

/*
 * Meet Ledge — light section, minimal: portrait on the left (sharp, greyscale until hover, blinds-gradient bar),
 * on the right the intro as a headline, three proof numbers, the story, the "I have, over and over again." punch,
 * and the quiz line. Every sentence is the doc's copy, unchanged; the numbers row repeats figures from the copy
 * and is hidden from screen readers.
 */

export default function Bio() {
  const [founder, closed, trenches, mostPeople, iHave, documented, quiz] = bio.body

  return (
    <section className="bo">
      <div className="bo__wrap">
        <Reveal variant="left" className="bo__media">
          <img className="bo__photo" src={bio.photo} alt="David “Ledge” Ledgerwood" width="800" height="800" loading="lazy" />
          <span className="bo__bar" aria-hidden="true" />
        </Reveal>

        <div className="bo__copy">
          <Reveal as="h2" className="bo__intro">{bio.intro}</Reveal>

          <Reveal as="ul" className="bo__stats" aria-hidden="true">
            <li><b>13×</b><span>startup founder</span></li>
            <li><b>$50M</b><span>in deals closed</span></li>
            <li><b>80%</b><span>close rate with $1B+ companies</span></li>
          </Reveal>

          <Reveal className="bo__body">
            <p>{founder}</p>
            <p>{closed}</p>
            <p>{trenches}</p>
          </Reveal>

          <Reveal className="bo__contrast">
            <p>{mostPeople}</p>
            <p className="bo__punch">{iHave}</p>
          </Reveal>

          <Reveal className="bo__body">
            <p>{documented}</p>
            <p className="bo__quiz">{quiz}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
