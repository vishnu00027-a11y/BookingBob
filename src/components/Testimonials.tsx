import { useEffect, useRef, useState } from 'react'
import { TESTIMONIALS, TRUSTPILOT_URL } from '../testimonials'
import BobMark from './BobMark'
import { IconArrow } from './Icons'

/** shown until there are customer quotes; nothing here pretends to be one */
const UNTIL_THEN = [
  { title: 'In their own words.', body: 'Reviews are written by the people who hired us, not by our marketing.' },
  { title: 'Out of our hands.', body: 'They sit on an independent site, where we can’t rewrite what people say about us.' },
  { title: 'Open to everyone.', body: 'You don’t need an account to read them, and you don’t need to ask us first.' },
  { title: 'Worked with us?', body: 'Tell other business owners how it went. Good or bad, it helps them choose.' },
  { title: 'Still deciding?', body: 'Ask us anything before you hire us. A straight answer tells you a lot, too.' },
]

/** Customer quotes (src/testimonials.ts) in a row that scrolls sideways */
export default function Testimonials() {
  const some = TESTIMONIALS.length > 0
  const row = useRef<HTMLUListElement>(null)
  const [ends, setEnds] = useState({ start: true, end: false })

  useEffect(() => {
    const el = row.current!
    const look = () => setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 })
    const ro = new ResizeObserver(look)
    ro.observe(el)
    el.addEventListener('scroll', look, { passive: true })
    return () => {
      ro.disconnect()
      el.removeEventListener('scroll', look)
    }
  }, [])

  const go = (dir: number) => {
    const el = row.current!
    const card = el.firstElementChild as HTMLElement
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: calm ? 'auto' : 'smooth' })
  }

  return (
    <section id="testimonials" className="block">
      <div className="wrap head" data-in>
        <h2 className="h2">Don’t take our word for it.</h2>
        <p className="lead">
          {some
            ? 'Here’s what it’s like to work with us, from people who have.'
            : 'We collect reviews on Trustpilot, where customers write them and everyone can read them.'}
        </p>
      </div>
      <div className="floor">
        <ul className="quotes" ref={row} tabIndex={0} role="group" aria-label="Testimonials, scroll sideways">
          {some
            ? TESTIMONIALS.map((t) => (
                <li key={t.quote}>
                  <figure>
                    <blockquote>“{t.quote}”</blockquote>
                    <figcaption>
                      <b>{t.name}</b>
                      {t.business}
                    </figcaption>
                  </figure>
                </li>
              ))
            : UNTIL_THEN.map((r) => (
                <li key={r.title}>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </li>
              ))}
        </ul>
        <BobMark id="testimonials" job="value" place="floor" point={-1} />
      </div>
      <div className="wrap reviews" data-in>
        <a className="btn btn--line" href={TRUSTPILOT_URL} target="_blank" rel="noopener">
          See Us on Trustpilot
        </a>
        <div className={ends.start && ends.end ? 'reviews__nav is-still' : 'reviews__nav'}>
          <button type="button" aria-label="Previous" disabled={ends.start} onClick={() => go(-1)}>
            <IconArrow size={20} />
          </button>
          <button type="button" aria-label="Next" disabled={ends.end} onClick={() => go(1)}>
            <IconArrow size={20} />
          </button>
        </div>
      </div>
    </section>
  )
}
