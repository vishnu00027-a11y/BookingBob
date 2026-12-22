import type Lenis from 'lenis'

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
