import { useSyncExternalStore } from 'react'
import { PAGES, type Path } from '../pages/meta'

/**
 * A very small router. Pages change without a reload, so Bob is never rebuilt:
 * he simply walks on to the next page.
 */
const inBrowser = typeof window !== 'undefined'
const read = (): Path => {
  if (!inBrowser) return '/'
  const p = window.location.pathname.replace(/\/+$/, '') || '/'
  return p in PAGES ? (p as Path) : '/'
}
let path = read()
/** where to scroll once the new page is in place */
export const arrival = { y: 0 }
const listeners = new Set<() => void>()

const keepPlace = () => window.history.replaceState({ y: window.scrollY }, '')
if (inBrowser) {
  window.history.scrollRestoration = 'manual'
  window.addEventListener('pagehide', keepPlace)
  window.addEventListener('popstate', (e) => change(e.state?.y ?? 0))
  arrival.y = window.history.state?.y ?? 0
}

const change = (y: number) => {
  arrival.y = y
  path = read()
  listeners.forEach((l) => l())
}
/** Only for the build, which writes every page to HTML (prerender.tsx) */
export const setBuildPath = (p: Path) => (path = p)

export function go(to: Path) {
  keepPlace()
  window.history.pushState({ y: 0 }, '', to)
  change(0)
}

export function usePath() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => path,
    () => path,
  )
}

/** Props for a link to another page; new-tab clicks still work as usual */
export function to(page: Path) {
  return {
    href: page,
    onClick: (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
      e.preventDefault()
      go(page)
    },
  }
}
