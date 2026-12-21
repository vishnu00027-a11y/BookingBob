import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { play, world, SERVICE_ORDER, type ModuleId } from '../lib/store'
import { IconBolt, IconBot, IconBrowser, IconCalendar, IconCheck } from './Icons'
import { BorderBeam } from './magic'
import BobZone from './BobZone'

const ICONS: Record<ModuleId, typeof IconBrowser> = {
  booking: IconCalendar,
  website: IconBrowser,
  ai: IconBot,
  automation: IconBolt,
}

const COPY: Record<ModuleId, { title: string; line: string; body: string; points: string[] }> = {
  booking: {
    title: 'Direct Online Booking',
    line: 'Turn repeat clients into direct revenue.',
    body: 'A branded booking flow with your services, staff calendars, automatic SMS/email reminders, and deposits that cut no-shows—without marketplace commissions eating your margin.',
    points: ['Live service & staff scheduling', 'Card-on-file deposits to stop no-shows', 'Automatic SMS & email reminders'],
  },
  website: {
    title: 'Custom Websites',
    line: 'Built to convert local search & ad clicks.',
    body: 'Fast, mobile-first sites designed for high-ticket service businesses—not cookie-cutter templates. Turn Google Maps and Google Ads traffic straight into booked appointments.',
    points: ['Mobile-first, sub-second load', 'Local SEO & ad-ready landing pages', 'Edit services and prices yourself'],
  },
  ai: {
    title: 'AI Front Desk',
    line: 'Answer every inquiry, even after hours.',
    body: 'Trained on your exact service menu, pricing, and policies. Answers questions over website chat and SMS, qualifies leads, and books jobs while you’re with clients.',
    points: ['24/7 website chat & SMS', 'Knows your services, prices & policies', 'Hands off to your team anytime'],
  },
  automation: {
    title: 'Business Automation',
    line: 'Less admin, more repeat visits.',
    body: 'Automatic post-visit Google review requests, rebooking nudges, invoices, and follow-ups connected to the tools you already use.',
    points: ['Google review & rebooking flows', 'Connects with Square, Stripe & Google Calendar', 'Zero manual follow-up'],
  },
}

// the workshop behind the cards builds each piece in this same order
const SERVICES = SERVICE_ORDER.map((id) => ({ id, icon: ICONS[id], ...COPY[id] }))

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
