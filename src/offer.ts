import { useSyncExternalStore } from 'react'

/**
 * The new customer offer: a website for DEAL instead of REGULAR with the code,
 * for 24 hours from a visitor's first look at the site. The start is kept in
 * their browser, so a reload doesn't restart it. api/contact.ts says in the
 * enquiry email whether a code came in time.
 */
export const REGULAR = '$1,399'
export const DEAL = '$699'
export const CODE = 'NEWBOB50'
const LASTS = 24 * 60 * 60 * 1000
const KEY = 'bookingbob-offer'

type Saved = { start: number; claimed?: number }
type Offer = { live: boolean; claimed: boolean }

let saved: Saved | undefined
let offer: Offer = { live: true, claimed: false }
let deadline = ''
const listeners = new Set<() => void>()

function load(): Saved | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (typeof s?.start === 'number') return s
  } catch {
    // storage is off or unreadable: the offer runs for this visit only
  }
}
function keep() {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // as above
  }
}

function tick() {
  if (!saved) return
  const live = saved.start + LASTS > Date.now()
  const claimed = !!saved.claimed
  const ends = new Date(saved.start + LASTS)
  const day = ends.toDateString() === new Date().toDateString() ? 'today' : 'tomorrow'
  const time = ends.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase()
  const text = `Offer ends ${day} at ${time}.`
  if (text === deadline && live === offer.live && claimed === offer.claimed) return
  deadline = text
  if (live !== offer.live || claimed !== offer.claimed) offer = { live, claimed }
  listeners.forEach((l) => l())
}

/** Starts the clock, or picks it up where it was. Returns the clean-up. */
export function runOffer() {
  saved = load() ?? saved ?? { start: Date.now() }
  // a clock that was set back must not lengthen it
  saved.start = Math.min(saved.start, Date.now())
  keep()
  tick()
  const timer = window.setInterval(tick, 1000)
  // claimed in another tab
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return
    saved = load() ?? saved
    tick()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener('storage', onStorage)
  }
}

export function claimOffer() {
  if (!saved || saved.claimed) return
  saved = { ...saved, claimed: Date.now() }
  keep()
  tick()
}

/** For the enquiry: how long ago it began and was claimed (so a wrong clock here doesn't matter) */
export function offerAges() {
  const t = Date.now()
  return saved && { began: t - saved.start, claimed: saved.claimed ? t - saved.claimed : null }
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
const FRESH: Offer = { live: true, claimed: false }
/** the prerendered page shows the offer; it is gone right after loading if it ended */
export const useOffer = () => useSyncExternalStore(subscribe, () => offer, () => FRESH)
/** when it ends, in words; the visitor's clock is only known once the page is open */
export const useDeadline = () => useSyncExternalStore(subscribe, () => deadline, () => '')
