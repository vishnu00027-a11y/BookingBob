/**
 * Small, dependency-free ports of Magic UI components (https://magicui.design,
 * MIT © Magic UI), adapted to this project's plain CSS + GSAP stack instead of
 * Tailwind + Motion. Styles live in styles.css under "Magic UI ports".
 *
 *  - <Shimmer/>        Shimmer Button: a spark that orbits the button edge
 *  - <HoverLabel/>     Interactive Hover Button: dot floods the pill, label slides
 *  - <BorderBeam/>     Border Beam: a light travelling around a panel's border
 *  - <Marquee/>        Marquee: an infinite, pause-on-hover ticker
 *  - useSpotlight()    Magic Card: a pointer-following glow on `.magic` elements
 */
import { useEffect, type CSSProperties, type ReactNode } from 'react'

/** Decorative layers for a shimmer button. Put inside an element with `.btn--hat`. */
export function Shimmer() {
  return (
    <>
      <span className="shimmer__spark" aria-hidden>
        <span className="shimmer__slide">
          <span className="shimmer__cone" />
        </span>
      </span>
      <span className="shimmer__backdrop" aria-hidden />
      <span className="shimmer__hl" aria-hidden />
    </>
  )
}

/** Label for an interactive hover button (`.btn--ghost`). */
export function HoverLabel({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <>
      <span className="hover__rest">
        <i className="hover__dot" aria-hidden />
        {icon}
        <span>{children}</span>
      </span>
      <span className="hover__active" aria-hidden>
        <span>{children}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </>
  )
}

export function BorderBeam({
  size = 140,
  duration = 9,
  delay = 0,
  from = 'var(--orange)',
  to = 'var(--green)',
  width = 1.5,
  reverse = false,
}: {
  size?: number
  duration?: number
  delay?: number
  from?: string
  to?: string
  width?: number
  reverse?: boolean
}) {
  return (
    <span className="beam" aria-hidden style={{ '--beam-w': `${width}px` } as CSSProperties}>
      <span
        className="beam__dot"
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            '--beam-from': from,
            '--beam-to': to,
            animationDuration: `${duration}s`,
            animationDelay: `${-delay}s`,
            animationDirection: reverse ? 'reverse' : 'normal',
          } as CSSProperties
        }
      />
    </span>
  )
}

export function Marquee({ children, duration = 38, reverse = false, className = '' }: { children: ReactNode; duration?: number; reverse?: boolean; className?: string }) {
  return (
    <div className={`marquee ${reverse ? 'marquee--reverse' : ''} ${className}`} style={{ '--marquee-d': `${duration}s` } as CSSProperties}>
      {[0, 1, 2].map((i) => (
        <div className="marquee__track" key={i} aria-hidden={i > 0 || undefined}>
          {children}
        </div>
      ))}
    </div>
  )
}

/** Magic Card spotlight: every `.magic` element gets --mx/--my from the pointer. */
export function useSpotlight() {
  useEffect(() => {
    let raf = 0
    let last: PointerEvent | null = null
    const run = () => {
      raf = 0
      const e = last
      if (!e) return
      document.querySelectorAll<HTMLElement>('.magic').forEach((el) => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${e.clientX - r.left}px`)
        el.style.setProperty('--my', `${e.clientY - r.top}px`)
      })
    }
    const onMove = (e: PointerEvent) => {
      last = e
      if (!raf) raf = requestAnimationFrame(run)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])
}
