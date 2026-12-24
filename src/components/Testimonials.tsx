import { useEffect, useRef, useState } from 'react'
import { TESTIMONIALS } from '../testimonials'
import BobMark from './BobMark'
import { IconArrow } from './Icons'

/** Customer quotes (src/testimonials.ts) in a row that scrolls sideways */
export default function Testimonials() {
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
        <p className="lead">Here’s what it’s like to work with us, from people who have.</p>
      </div>
      <div className="floor">
        <ul className="quotes" ref={row} tabIndex={0} role="group" aria-label="Testimonials, scroll sideways">
          {TESTIMONIALS.map((t) => (
            <li key={t.name}>
              <figure>
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  <b>{t.name}</b>
                  {t.business}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <BobMark id="testimonials" job="value" place="floor" point={-1} />
      </div>
      <div className="wrap reviews" data-in>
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
