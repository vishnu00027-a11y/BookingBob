import { useState } from 'react'
import { FACEBOOK_REVIEWS, TESTIMONIALS } from '../testimonials'
import BobMark from './BobMark'
import { IconFacebook, IconPause, IconPlay } from './Icons'

/**
 * Customer quotes (src/testimonials.ts) in one row that moves by itself. The
 * list is there twice, so the row starts over without a seam.
 */
export default function Testimonials() {
  const [still, setStill] = useState(false)

  return (
    <section id="testimonials" className="block">
      <div className="wrap head" data-in>
        <h2 className="h2">Don’t take our word for it.</h2>
        <p className="lead">Here’s what our customers say about us on Facebook.</p>
      </div>
      <div className="floor">
        <div className={still ? 'quotes is-still' : 'quotes'}>
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-hidden={copy || undefined}>
              {TESTIMONIALS.map((t) => (
                <li key={t.name}>
                  <figure>
                    <figcaption>
                      <img src={`/reviews/${t.photo}.jpg`} alt="" width={40} height={40} decoding="async" />
                      <div>
                        <b>{t.name}</b>
                        <span>Facebook review</span>
                      </div>
                      <i aria-hidden>
                        <IconFacebook size={17} />
                      </i>
                    </figcaption>
                    <blockquote>“{t.quote}”</blockquote>
                  </figure>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <BobMark id="testimonials" job="value" place="floor" point={-1} />
      </div>
      <div className="wrap reviews" data-in>
        <a className="btn btn--line" href={FACEBOOK_REVIEWS} target="_blank" rel="noopener">
          Review Us on Facebook
        </a>
        <button
          type="button"
          className="reviews__pause"
          aria-label={still ? 'Play the reviews' : 'Pause the reviews'}
          onClick={() => setStill(!still)}
        >
          {still ? <IconPlay size={18} /> : <IconPause size={18} />}
        </button>
      </div>
    </section>
  )
}
