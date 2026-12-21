import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { IconHouse, IconScissors, IconSparkle, IconTooth } from './Icons'
import BobZone from './BobZone'

const TRADES = [
  {
    icon: IconScissors,
    title: 'Salons & Barbershops',
    body: 'Move loyal regulars off Fresha and Vagaro onto your own branded booking page.',
  },
  {
    icon: IconSparkle,
    title: 'Med Spas & Aesthetics',
    body: 'High-trust sites with consultation booking, deposits, and client intake flows.',
  },
  {
    icon: IconTooth,
    title: 'Dental & Cosmetic Clinics',
    body: 'Turn Google Ads spend into booked patient consults instead of leaky contact forms.',
  },
  {
    icon: IconHouse,
    title: 'Home & Local Pros',
    body: 'Fast local websites with instant quote requests and calendar scheduling.',
  },
]

/**
 * Who we build for. Bob is still at his workbench (the services spot, screen
 * left), so the cards stack on the right like job tickets pinned to a board.
 */
export default function WhoFor() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      tl.from('.whofor__head > *', { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' }).from(
        '.trade-card',
        { y: 28, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' },
        '-=0.45',
      )
    },
    { scope: root },
  )

  return (
    <section id="who" className="whofor" ref={root}>
      <div className="whofor__inner">
        <header className="whofor__head">
          <p className="kicker"><span className="shiny">Who we build for</span></p>
          <h2 className="h2">
            Built for the chair, <span className="hl">the clinic &amp; the crew.</span>
          </h2>
        </header>
        <BobZone stage="services" className="bob-zone--whofor" />
        <ul className="trade-cards">
          {TRADES.map(({ icon: I, title, body }, i) => (
            <li className="trade-card magic" key={title}>
              <div className="trade-card__top">
                <span className="card__icon">
                  <I size={24} />
                </span>
                <span className="trade-card__num">TKT-0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
