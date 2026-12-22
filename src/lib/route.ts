import { useSyncExternalStore } from 'react'
import { PAGES, type Path } from '../pages/meta'

/**
 * A very small router. Pages change without a reload, so Bob is never rebuilt:
 * he simply walks on to the next page.
 */
const read = (): Path => {
  const p = window.location.pathname.replace(/\/+$/, '') || '/'
  return p in PAGES ? (p as Path) : '/'
}
let path = read()
/** where to scroll once the new page is in place */
export const arrival = { y: 0 }
const listeners = new Set<() => void>()

const keepPlace = () => window.history.replaceState({ y: window.scrollY }, '')
window.history.scrollRestoration = 'manual'
window.addEventListener('pagehide', keepPlace)
arrival.y = window.history.state?.y ?? 0

const change = (y: number) => {
  arrival.y = y
  path = read()
  listeners.forEach((l) => l())
}
window.addEventListener('popstate', (e) => change(e.state?.y ?? 0))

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
