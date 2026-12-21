import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { anchor } from '../lib/scroll'
import { IconBolt, IconBot, IconBrowser, IconCalendar, IconPlay, IconTools } from './Icons'
import { HoverLabel, Shimmer } from './magic'
import BobZone from './BobZone'

const CHIPS = [
  { icon: IconBrowser, label: 'Custom Websites' },
  { icon: IconCalendar, label: 'Online Booking' },
  { icon: IconBot, label: 'AI Assistants' },
  { icon: IconBolt, label: 'Business Automation' },
]

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      // the intro itself is CSS (see .hero in styles.css): CSS transform/opacity
      // animations run off the main thread, so they finish smoothly even while
      // the 3D scene is being built
      // parallax the copy slightly as you scroll away (desktop only: on phones the
      // copy sits below Bob and the buttons are reached by scrolling, so it must stay solid)
      gsap.matchMedia().add('(min-width: 820px)', () => {
        gsap.to('.hero__copy', {
          yPercent: -14,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="top" className="hero" data-stage="hero" ref={root}>
      <BobZone stage="hero" />
      <div className="hero__copy">
        <p className="hand hero__hand">
          Meet Bob <span className="wave">👋</span>
          <svg className="hand__arrow" viewBox="0 0 60 40" aria-hidden>
            <path d="M4 6c14 0 30 6 38 24m0 0-9-3m9 3 2-9" />
          </svg>
        </p>
        <h1 className="hero__title">
          <span className="hero__line"><span>You run the</span></span>
          <span className="hero__line"><span>business.</span></span>
          <span className="hero__line"><span className="hl">Bob builds</span></span>
          <span className="hero__line"><span>the tech.</span></span>
        </h1>
        <p className="hero__sub">
          Websites, online booking systems, AI assistants and automation — built by a crew that works
          exclusively for <strong>American small businesses</strong>.
        </p>
        <div className="hero__ctas">
          <a className="btn btn--hat btn--lg" {...anchor('contact')}>
            <Shimmer />
            <IconTools size={20} /> Start Your Project
          </a>
          <a className="btn btn--ghost btn--lg" {...anchor('process')}>
            <HoverLabel icon={<IconPlay size={18} />}>See How It Works</HoverLabel>
          </a>
        </div>
        <ul className="chips" aria-label="What Bob builds">
          {CHIPS.map(({ icon: I, label }) => (
            <li className="chip magic" key={label}>
              <I size={24} />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="hero__scroll" aria-hidden>
        <span>Scroll to tour the job site</span>
        <i />
      </p>
    </section>
  )
}
