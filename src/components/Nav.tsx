import { useEffect, useState } from 'react'
import { anchor, scrollToId } from '../lib/scroll'
import { to, usePath } from '../lib/route'
import type { Path } from '../pages/meta'
import { HardHat } from './Icons'

const LINKS: { page: Path; label: string }[] = [
  { page: '/websites', label: 'Websites' },
  { page: '/app-development', label: 'Apps' },
  { page: '/ai-automation', label: 'AI Automation' },
  { page: '/digital-marketing', label: 'Marketing' },
  { page: '/live-projects', label: 'Projects' },
  { page: '/pricing', label: 'Pricing' },
  { page: '/about', label: 'About' },
]

export default function Nav() {
  const path = usePath()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // choosing anything closes the phone menu; the page you are on goes back to its top
  const link = (page: Path) => {
    const a = to(page)
    return {
      ...a,
      onClick: (e: React.MouseEvent) => {
        setOpen(false)
        if (page === path && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
          e.preventDefault()
          scrollToId('top')
        } else a.onClick(e)
      },
    }
  }
  const start = anchor('contact')

  return (
    <header className={`nav ${open ? 'nav--open' : ''}`}>
      <div className="nav__inner wrap">
        <a className="logo" {...link('/')} aria-label="BookingBob home">
          <HardHat size={26} />
          <span>BookingBob</span>
        </a>
        <nav className="nav__links" id="site-menu" aria-label="Primary">
          {LINKS.map((l) => (
            <a
              key={l.page}
              {...link(l.page)}
              className={path === l.page ? 'is-active' : ''}
              aria-current={path === l.page ? 'page' : undefined}
            >
              {l.label}
            </a>
          ))}
          <a
            className="btn btn--small"
            href={start.href}
            onClick={(e) => {
              setOpen(false)
              start.onClick(e)
            }}
          >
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
