import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import BobZone from './BobZone'

/**
 * The wedge: why a business that already lives on Fresha / Vagaro / Square
 * still needs its own booking site. Bob is still in his hero spot here, so the
 * argument sits on the left, beside him.
 */
export default function Wedge() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('.wedge__inner > :not(.bob-zone)', {
        y: 36,
        opacity: 0,
        stagger: 0.09,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 72%' },
      })
    },
    { scope: root },
  )

  return (
    <section id="why-direct" className="wedge" ref={root}>
      <div className="wedge__inner">
        <BobZone stage="hero" className="bob-zone--wedge" />
        <p className="kicker"><span className="shiny">Direct booking</span></p>
        <h2 className="h2 wedge__title">
          Your regulars already love you.{' '}
          <span className="hl">Why are they still booking through a marketplace?</span>
        </h2>
        <p className="lead wedge__body">
          Platforms like Fresha, Vagaro, and Square are great for getting discovered—but every time a loyal client
          rebooks there, you lose margin, brand control, and a direct relationship. BookingBob builds your own fast,
          branded booking site so your calendar stays full and your clients stay yours.
        </p>
      </div>
    </section>
  )
}
