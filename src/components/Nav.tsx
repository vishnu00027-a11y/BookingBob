import { useEffect, useState } from 'react'
import { anchor } from '../lib/scroll'
import { useStage } from '../lib/store'
import { HardHat, IconCalendar } from './Icons'
import { Shimmer } from './magic'

const LINKS = [
  { id: 'services', label: 'Services', stage: 'services' },
  { id: 'process', label: 'How We Build', stage: 'process' },
  { id: 'builder', label: 'Build Yours', stage: 'builder' },
] as const

export default function Nav() {
  const stage = useStage()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <a className="logo" {...anchor('top')} aria-label="BookingBob home">
        <HardHat size={38} />
        <span>
          Booking<b>Bob</b>
        </span>
      </a>
      <nav className="nav__links" aria-label="Primary">
        {LINKS.map((l) => {
          const a = anchor(l.id)
          return (
            <a
              key={l.id}
              {...a}
              onClick={(e) => {
                a.onClick(e)
                close()
              }}
              className={stage === l.stage ? 'is-active' : ''}
            >
              {l.label}
            </a>
          )
        })}
        <a
          className="btn btn--hat nav__cta"
          {...anchor('contact')}
          onClick={(e) => {
            anchor('contact').onClick(e)
            close()
          }}
        >
          <Shimmer />
          <IconCalendar size={18} /> Free Consultation
        </a>
      </nav>
      <button className="nav__burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span />
        <span />
      </button>
    </header>
  )
}
