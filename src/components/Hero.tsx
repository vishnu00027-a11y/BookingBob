import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { anchor } from '../lib/scroll'
import { IconBolt, IconBot, IconBrowser, IconCalendar, IconPlay, IconTools } from './Icons'
import { HoverLabel, Shimmer } from './magic'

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
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.25 })
      tl.from('.hero__hand', { y: 20, opacity: 0, rotate: -6, duration: 0.8 })
        .from('.hero__line > span', { yPercent: 110, rotate: 3, duration: 1.1, stagger: 0.09 }, '-=0.5')
        .from('.hero__sub', { y: 24, opacity: 0, duration: 0.9 }, '-=0.7')
        .fromTo('.hero__ctas > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, clearProps: 'transform,opacity' }, '-=0.6')
        .fromTo(
          '.chip',
          { y: 26, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.07, ease: 'back.out(2)', clearProps: 'transform,opacity' },
          '-=0.5',
        )
        .from('.hero__scroll', { opacity: 0, duration: 0.6 }, '-=0.2')

      // parallax the copy slightly as you scroll away
      gsap.to('.hero__copy', {
        yPercent: -14,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    },
    { scope: root },
  )

  return (
    <section id="top" className="hero" data-stage="hero" ref={root}>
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
