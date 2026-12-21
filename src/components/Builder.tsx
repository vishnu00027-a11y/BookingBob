import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { MODULES, say, world, type ModuleId } from '../lib/store'
import { anchor } from '../lib/scroll'
import { HardHat, IconArrow, IconBolt, IconBot, IconBrowser, IconCalendar, IconCheck } from './Icons'
import { BorderBeam, Shimmer } from './magic'
import BobZone from './BobZone'

const LABELS: Record<ModuleId, { name: string; note: string; quip: string; icon: typeof IconBrowser }> = {
  website: { name: 'Website', note: 'Your storefront online', quip: 'Billboard’s up! Your website is live on site.', icon: IconBrowser },
  booking: { name: 'Online Booking', note: 'Book & pay, 24/7', quip: 'Booking calendar, bolted down!', icon: IconCalendar },
  ai: { name: 'AI Assistant', note: 'Answers & books for you', quip: 'Say hi to your new AI buddy. 🤖', icon: IconBot },
  automation: { name: 'Automation', note: 'Busywork on autopilot', quip: 'Gears in! The busywork runs itself now.', icon: IconBolt },
}

export default function Builder() {
  const root = useRef<HTMLElement>(null)
  const [mods, setMods] = useState<Record<ModuleId, boolean>>({ ...world.modules })
  const count = MODULES.filter((m) => mods[m]).length

  useEffect(() => {
    world.modules = { ...mods }
  }, [mods])

  const toggle = (id: ModuleId) => {
    const next = !mods[id]
    setMods((m) => ({ ...m, [id]: next }))
    say(next ? LABELS[id].quip : 'Okay, crossing that one off.', 2400)
  }

  useGSAP(
    () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 62%' } })
      tl.fromTo('.builder__head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
        .fromTo('.board', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', clearProps: 'transform' }, '-=0.5')
        .fromTo('.tile', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.07, ease: 'back.out(1.8)', clearProps: 'all' }, '-=0.5')
        .fromTo('.order', { y: 24, opacity: 0, rotate: -3 }, { y: 0, opacity: 1, rotate: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all' }, '-=0.3')
    },
    { scope: root },
  )

  return (
    <section id="builder" className="builder" data-stage="builder" ref={root}>
      <div className="builder__inner">
        <BobZone stage="builder" />
        <header className="builder__head">
          <p className="kicker"><span className="shiny">Build yours</span></p>
          <h2 className="h2">
            Draft your <span className="hl">work order.</span>
          </h2>
          <p className="lead">Flip the switches. Bob’s crew drops each piece onto the site, right there next to him.</p>
        </header>

        <div className="board">
          <BorderBeam size={160} duration={11} />
          <div className="board__bar">
            <span className="board__title">
              <HardHat size={22} /> Site job board
            </span>
            <span className="board__meter" aria-label={`${count} of 4 modules selected`}>
              <span className="board__count">
                {count}
                <small>/4</small>
              </span>
              <span className="board__track">
                <i style={{ transform: `scaleX(${count / 4})` }} />
              </span>
            </span>
          </div>

          <div className="tiles" role="group" aria-label="Choose modules">
            {MODULES.map((id, i) => {
              const L = LABELS[id]
              const I = L.icon
              return (
                <button key={id} className={`tile magic ${mods[id] ? 'is-on' : ''}`} aria-pressed={mods[id]} onClick={() => toggle(id)}>
                  <span className="tile__icon" aria-hidden>
                    <I size={22} />
                  </span>
                  <span className="tile__text">
                    <small>Pad 0{i + 1}</small>
                    <b>{L.name}</b>
                    <em>{L.note}</em>
                  </span>
                  <span className="switch" aria-hidden>
                    <span className="switch__knob" />
                  </span>
                </button>
              )
            })}
          </div>

          <div className="order">
            <span className="order__clip" aria-hidden />
            <div className="order__paper">
              <div className="order__head">
                <span>Work order</span>
                <span>#BB-{String(1000 + count * 137).slice(0, 4)}</span>
              </div>
              <div className="order__body">
                <ul>
                  {MODULES.filter((m) => mods[m]).map((m) => (
                    <li key={m}>
                      <IconCheck size={14} /> {LABELS[m].name}
                    </li>
                  ))}
                  {count === 0 && <li className="muted">Nothing yet. Flip a switch.</li>}
                </ul>
                <span className={`stamp ${count ? 'stamp--on' : ''}`}>{count === 4 ? 'Full crew!' : 'Ready to build'}</span>
              </div>
            </div>
            <a className="btn btn--hat order__cta" {...anchor('contact')}>
              <Shimmer />
              Send to Bob <IconArrow size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
