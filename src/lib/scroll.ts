import type Lenis from 'lenis'
import { CAL_LINK } from '../config'

let lenis: Lenis | undefined
export const setLenis = (l: Lenis | undefined) => (lenis = l)

/** Smooth-scroll to an in-page anchor; falls back to native when Lenis is off. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -20, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function anchor(id: string) {
  return {
    href: `#${id}`,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      scrollToId(id)
    },
  }
}

/** Smooth-scroll an element into view, leaving room for the fixed nav. */
export function scrollToEl(el: Element, offset = -72, duration = 0.9) {
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset, duration })
  else window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + offset, behavior: 'smooth' })
}

/**
 * Props for a "Book a 15-Min Call" link: your booking page (CAL_LINK in
 * src/config.ts) in a new tab, or the free mockup form until one is set.
 */
export function callLink() {
  return CAL_LINK ? { href: CAL_LINK, target: '_blank', rel: 'noopener noreferrer' } : anchor('contact')
}
