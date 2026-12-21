import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { play, say, world } from '../lib/store'
import { IconArrow, IconCalendar } from './Icons'
import { BorderBeam, HoverLabel, Shimmer } from './magic'
import BobZone from './BobZone'
import { scrollToEl } from '../lib/scroll'

const COLORS = ['#FF7A2F', '#3CCF86', '#FFA66B', '#FFFFFF', '#8EE8B8', '#FFC629']

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const burst = useRef<HTMLDivElement>(null)
  const [sent, setSent] = useState(false)

  useGSAP(
    () => {
      gsap.from('.contact__title .hero__line > span', {
        yPercent: 130,
        duration: 1.1,
        stagger: 0.1,
        ease: 'power4.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
      gsap.from('.form', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.form', start: 'top 90%' },
      })
    },
    { scope: root },
  )

  const confetti = () => {
    const host = burst.current
    if (!host) return
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i')
      p.style.background = COLORS[i % COLORS.length]
      host.appendChild(p)
      gsap.fromTo(
        p,
        { x: 0, y: 0, rotate: 0, opacity: 1 },
        {
          x: gsap.utils.random(-260, 260),
          y: gsap.utils.random(-320, -80),
          rotate: gsap.utils.random(-540, 540),
          duration: gsap.utils.random(0.9, 1.5),
          ease: 'power3.out',
          onComplete: () => {
            gsap.to(p, { y: '+=260', opacity: 0, duration: 1, ease: 'power1.in', onComplete: () => p.remove() })
          },
        },
      )
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: connect to the real lead endpoint (CRM / email / scheduling tool)
    setSent(true)
    world.opened = true
    world.formFocus = false
    // on phones Bob stands above the form: bring him back into view to celebrate
    const zone = root.current?.querySelector('.bob-zone')
    if (zone && zone.getBoundingClientRect().height && zone.getBoundingClientRect().top < 60) scrollToEl(zone)
    confetti()
    play('celebrate', 2.6)
    say('Work order received! I’ll grab my hard hat. 🎉', 4200)
  }

  return (
    <section id="contact" className="contact" data-stage="cta" ref={root}>
      <div className="contact__inner">
        <BobZone stage="cta" />
        <p className="kicker"><span className="shiny">Free consultation</span></p>
        <h2 className="h1 contact__title">
          <span className="hero__line"><span>Ready to</span></span>
          <span className="hero__line"><span className="hl">break ground?</span></span>
        </h2>
        <p className="lead">
          Tell Bob about your business. A real person from our crew will get back to you to plan the build. No
          pressure, no jargon.
        </p>

        <div className="form-wrap">
          <div className="burst" ref={burst} aria-hidden />
          {sent ? (
            <div className="form form--sent" role="status">
              <span className="form__badge">✓</span>
              <h3>Work order received!</h3>
              <p>Thanks for reaching out. Bob’s crew will be in touch shortly to schedule your free consultation.</p>
              <button className="btn btn--ghost" onClick={() => setSent(false)}>
                <HoverLabel>Send another</HoverLabel>
              </button>
            </div>
          ) : (
            <form
              className="form"
              onSubmit={onSubmit}
              onFocus={() => (world.formFocus = true)}
              onBlur={() => (world.formFocus = false)}
              onInput={() => (world.nod = 1)}
            >
              <BorderBeam size={180} duration={10} />
              <BorderBeam size={180} duration={10} delay={5} from="var(--green)" to="var(--orange-soft)" />
              <div className="form__row">
                <label>
                  <span>Your name</span>
                  <input name="name" required autoComplete="name" placeholder="Jamie Rivera" />
                </label>
                <label>
                  <span>Business</span>
                  <input name="business" required autoComplete="organization" placeholder="Rivera’s Barbershop" />
                </label>
              </div>
              <label>
                <span>Email</span>
                <input name="email" type="email" required autoComplete="email" placeholder="you@yourbusiness.com" />
              </label>
              <label>
                <span>What should Bob build?</span>
                <select name="need" defaultValue="">
                  <option value="" disabled>
                    Pick one (or just say hi)
                  </option>
                  <option>A new website</option>
                  <option>Online booking</option>
                  <option>An AI assistant</option>
                  <option>Business automation</option>
                  <option>Not sure yet, help me figure it out</option>
                </select>
              </label>
              <button className="btn btn--hat btn--lg form__submit" type="submit">
                <Shimmer />
                <IconCalendar size={20} /> Get a Free Consultation <IconArrow size={18} />
              </button>
              <p className="form__fine">Exclusively serving small businesses in the United States.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
