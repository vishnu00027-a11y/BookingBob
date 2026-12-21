import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { anchor, callLink } from '../lib/scroll'
import { IconCalendar, IconCheck, IconTools } from './Icons'
import { HoverLabel, Shimmer } from './magic'
import BobZone from './BobZone'

const TRUST = [
  'Free custom mockup first',
  'Works alongside Fresha, Vagaro & Square',
  'You own 100% of your site & client list',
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
        <p className="kicker hero__kicker"><span className="shiny">Built for US service businesses</span></p>
        <h1 className="hero__title">
          <span className="hero__line"><span>Keep the marketplaces</span></span>
          <span className="hero__line"><span>for discovery.</span></span>
          <span className="hero__line"><span className="hl">Own every</span></span>
          <span className="hero__line"><span className="hl">repeat booking.</span></span>
        </h1>
        <p className="hero__sub">
          Custom websites, direct online booking, AI front-desk assistants, and automation for US salons, med
          spas, clinics, and local pros—so your regulars <strong>book with you, not next to your competitors.</strong>
        </p>
        <div className="hero__ctas">
          <a className="btn btn--hat btn--lg" {...anchor('contact')}>
            <Shimmer />
            <IconTools size={20} /> Get a Free Mockup
          </a>
          <a className="btn btn--ghost btn--lg" {...callLink()}>
            <HoverLabel icon={<IconCalendar size={18} />}>Book a 15-Min Call</HoverLabel>
          </a>
        </div>
        <ul className="trust" aria-label="Why it’s risk-free">
          {TRUST.map((t) => (
            <li key={t}>
              <IconCheck size={15} />
              <span>{t}</span>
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
