import { useProgress } from '../lib/fx'
import BobMark from './BobMark'
import Clip from './Clip'

const REASONS = [
  { title: 'Look more professional.', body: 'Present your business with confidence.' },
  { title: 'Build customer trust.', body: 'Make it easier for people to understand what you offer.' },
  { title: 'Respond faster.', body: 'Don’t leave interested customers waiting.' },
  { title: 'Get noticed.', body: 'Build visibility where your potential customers are looking.' },
]

/** The one dark section: grey look-alikes slide past, one site holds the eye. */
export default function Why() {
  const reel = useProgress<HTMLDivElement>()
  return (
    <section id="why" className="why">
      <div className="wrap head" data-in>
        <h2 className="h2">Stop looking like the business customers scroll past.</h2>
        <p className="lead">
          A professional online presence isn’t a luxury anymore. It’s part of how customers decide who deserves their
          business.
        </p>
      </div>
      <div className="reel" ref={reel}>
        <div className="reel__past" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <div className="dull" key={i}>
              <i />
              <i />
              <i />
            </div>
          ))}
        </div>
        <Clip name="gelato" className="reel__star" />
        <BobMark id="why" />
      </div>
      <ul className="reasons wrap">
        {REASONS.map((r) => (
          <li key={r.title} data-in>
            <h3>{r.title}</h3>
            <p>{r.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
