import { useEffect, useRef, useState, type RefObject } from 'react'
import { world } from './store'

/* ---------- scroll-linked motion: CSS reads --p (0 entering … 1 gone) ---------- */
const tracked = new Set<HTMLElement>()
let queued = false
function paint() {
  queued = false
  const vh = window.innerHeight
  // read everything first, then write, so the page is laid out only once
  const next = [...tracked].map((el) => {
    const b = el.getBoundingClientRect()
    return [el, (vh - b.top) / (vh + b.height)] as const
  })
  for (const [el, p] of next) if (p > -0.2 && p < 1.2) el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
}
const queue = () => {
  if (!queued) {
    queued = true
    requestAnimationFrame(paint)
  }
}

/** Keeps --p on the element: how far it has travelled through the window */
export function useProgress<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current!
    if (!tracked.size) {
      window.addEventListener('scroll', queue, { passive: true })
      window.addEventListener('resize', queue)
    }
    tracked.add(el)
    queue()
    return () => {
      tracked.delete(el)
      if (tracked.size) return
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])
  return ref
}

/** Calls back when the element comes into or leaves the window */
export function useInView<T extends Element>(onChange: (inView: boolean) => void, rootMargin = '0px') {
  const ref = useRef<T>(null)
  const cb = useRef(onChange)
  useEffect(() => {
    cb.current = onChange
  })
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => cb.current(e.isIntersecting), { rootMargin })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [rootMargin])
  return ref
}

/**
 * A little scene that plays step by step while it is on screen, holds on the
 * last step, then starts over. `beats` are the milliseconds each step lasts.
 */
export function useSteps<T extends Element>(beats: number[]) {
  // the pre-built page always holds step 0, so the last step is set after it loads
  const [step, setStep] = useState(0)
  const [on, setOn] = useState(false)
  const ref = useInView<T>(setOn, '-15% 0px')
  useEffect(() => {
    if (world.reducedMotion) setStep(beats.length - 1)
    if (!on || world.reducedMotion) return
    const t = window.setTimeout(() => setStep((s) => (s + 1) % beats.length), beats[step])
    return () => window.clearTimeout(t)
  }, [on, step, beats])
  return [ref, step] as const
}

/** Fades sections in as they arrive: put data-in on anything that should */
export function watchReveals() {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      }),
    { rootMargin: '0px 0px -12% 0px' },
  )
  document.querySelectorAll('[data-in]').forEach((el) => io.observe(el))
  return () => io.disconnect()
}
