import { useEffect, useState } from 'react'
import { anchor } from '../lib/scroll'
import { HardHat } from './Icons'

const LINKS = [
  { id: 'services', label: 'Services' },
  { id: 'why', label: 'Why BookingBob' },
  { id: 'pricing', label: 'Pricing' },
]

export default function Nav() {
  const [current, setCurrent] = useState('')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // underline the section crossing the middle of the screen
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => setCurrent((c) => (e.isIntersecting ? e.target.id : c === e.target.id ? '' : c))),
      { rootMargin: '-45% 0px -54% 0px' },
    )
    LINKS.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const link = (id: string) => {
    const a = anchor(id)
    return {
      ...a,
      onClick: (e: React.MouseEvent) => {
        a.onClick(e)
        setOpen(false)
      },
    }
  }

  return (
    <header className={`nav ${scrolled || open ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav__inner wrap">
        <a className="logo" {...link('top')} aria-label="BookingBob home">
          <HardHat size={26} />
          <span>BookingBob</span>
        </a>
        <nav className="nav__links" id="site-menu" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.id} {...link(l.id)} className={current === l.id ? 'is-active' : ''}>
              {l.label}
            </a>
          ))}
          <a className="btn btn--small" {...link('contact')}>
            Get Started
          </a>
        </nav>
        <button
          className="nav__burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
