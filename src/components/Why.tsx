import BobMark from './BobMark'
import { Reel } from './Visuals'

const REASONS = [
  { title: 'Look more professional.', body: 'Present your business with confidence.' },
  { title: 'Build customer trust.', body: 'Make it easier for people to understand what you offer.' },
  { title: 'Respond faster.', body: 'Don’t leave interested customers waiting.' },
  { title: 'Get noticed.', body: 'Build visibility where your potential customers are looking.' },
]

/** The one dark section: a row of sites, lit up one after the other. */
export default function Why() {
  return (
    <section id="why" className="why">
      <div className="wrap head" data-in>
        <h2 className="h2">Stop looking like the business customers scroll past.</h2>
        <p className="lead">
          A professional online presence isn’t a luxury anymore. It’s part of how customers decide who deserves their
          business.
        </p>
      </div>
      <Reel clips={['hifire-hd', 'splash', 'valmora', 'agrumi', 'soft-cycle', 'odaline', 'dough', 'aera-hd', 'dentist']}>
        <BobMark id="why" />
      </Reel>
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
