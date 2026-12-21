import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { play, world } from '../lib/store'
import { IconBolt, IconBot, IconBrowser, IconCalendar, IconCheck } from './Icons'
import { BorderBeam } from './magic'
import BobZone from './BobZone'

const SERVICES = [
  {
    icon: IconBrowser,
    title: 'Custom Websites',
    line: 'Fast, good-looking sites that make the phone ring.',
    body: 'Designed around how your customers actually find you and buy from you, not around a template.',
    points: ['Mobile-first design', 'Local SEO foundations', 'Edit it yourself, no developer needed'],
  },
  {
    icon: IconCalendar,
    title: 'Online Booking',
    line: 'Customers book while you sleep.',
    body: 'Appointments, reschedules and deposits handled 24/7, so you can stop playing phone tag.',
    points: ['Staff & calendar scheduling', 'Automatic text & email reminders', 'Deposits that cut no-shows'],
  },
  {
    icon: IconBot,
    title: 'AI Assistants',
    line: 'A front desk that never clocks out.',
    body: 'A friendly assistant, trained on your business, that answers questions, captures leads and books jobs.',
    points: ['Website chat & SMS', 'Knows your services and prices', 'Hands off to a human when needed'],
  },
  {
    icon: IconBolt,
    title: 'Business Automation',
    line: 'The busywork, handled.',
    body: 'Invoices, follow-ups, review requests and reports that quietly run themselves in the background.',
    points: ['Connects the tools you already use', 'Follow-ups & review requests', 'Fewer spreadsheets, more weekends'],
  },
]

export default function Services() {
  const root = useRef<HTMLElement>(null)
  const tape = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const p = self.progress
          world.build = p * 4.4 + 0.3
          tape.current?.style.setProperty('--p', String(p))
          const idx = Math.min(SERVICES.length - 1, Math.floor(p * 4.4))
          if (idx !== activeRef.current) {
            activeRef.current = idx
            setActive(idx)
            play('point', 1.3)
          }
        },
      })
      gsap.from('.services__head > *', {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
      })
    },
    { scope: root },
  )

  return (
    <section id="services" className="services" data-stage="services" ref={root}>
      <div className="services__sticky">
        <div className="services__inner">
          <div className="services__head">
            <p className="kicker"><span className="shiny">On the job site</span></p>
            <h2 className="h2">
              Four things Bob builds.{' '}
              <br />
              <span className="hl">Really, really well.</span>
            </h2>
          </div>

          <BobZone stage="services" />

          <div className="cards">
            {SERVICES.map((s, i) => {
              const I = s.icon
              const state = i === active ? 'is-active' : i < active ? 'is-past' : 'is-next'
              return (
                <article className={`card magic ${state}`} key={s.title} aria-hidden={i !== active}>
                  <BorderBeam size={150} duration={9} delay={i * 2} />
                  <div className="card__top">
                    <span className="card__icon">
                      <I size={28} />
                    </span>
                    <span className="card__num">0{i + 1}<small>/04</small></span>
                  </div>
                  <h3>{s.title}</h3>
                  <p className="card__line">{s.line}</p>
                  <p className="card__body">{s.body}</p>
                  <ul>
                    {s.points.map((p) => (
                      <li key={p}>
                        <IconCheck size={16} /> {p}
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>

          {/* Measuring tape progress */}
          <div className="mtape" ref={tape} aria-hidden>
            <div className="mtape__case">
              <span>BB</span>
            </div>
            <div className="mtape__blade">
              <div className="mtape__fill" />
              <div className="mtape__ticks" />
            </div>
            <ol className="mtape__labels">
              {SERVICES.map((s, i) => (
                <li key={s.title} className={i <= active ? 'on' : ''}>
                  {s.title}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
