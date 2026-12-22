import { useSyncExternalStore } from 'react'

/**
 * Tiny shared state between the page and Bob's 3D frame. The 3D side reads the
 * mutable `world` object every frame, so nothing here re-renders React.
 */

export type Anim =
  | 'idle' | 'walk' | 'jump' | 'wave' | 'type' | 'point' | 'celebrate'
  | 'thumbsUp' | 'think' | 'checkWatch' | 'adjustHat' | 'stretch' | 'lookAround'
export type ServiceId = 'website' | 'ai' | 'marketing'

/** the services, in the order they are presented (`short` is for the form) */
export const SERVICES: { id: ServiceId; name: string; short: string }[] = [
  { id: 'website', name: 'Website Design & Development', short: 'Website' },
  { id: 'ai', name: 'AI Customer Service Automation', short: 'AI automation' },
  { id: 'marketing', name: 'Digital Marketing', short: 'Digital marketing' },
]

/** every place on the page where Bob stops to work (see BobMark.tsx) */
export type SpotId = 'hero' | 'value' | 'website' | 'ai' | 'marketing' | 'why' | 'pricing' | 'contact'

export const world = {
  /** a one-off action asked of the Bob in one spot */
  action: null as null | { spot: SpotId; anim: Anim; until: number },
  /** visitor is in the contact form: Bob types along */
  formFocus: false,
  /** 0..1, pulses when the visitor types: Bob nods along */
  nod: 0,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}

export const now = () => performance.now() / 1000

export function play(spot: SpotId, anim: Anim, seconds = 1.6) {
  if (!world.reducedMotion) world.action = { spot, anim, until: now() + seconds }
}

export function actionActive(spot: SpotId): Anim | null {
  const a = world.action
  return a && a.spot === spot && a.until > now() ? a.anim : null
}

/* ---------- services ticked in the contact form (the service buttons preselect one) ---------- */
let interest: ServiceId[] = []
const interestListeners = new Set<() => void>()
export function setInterest(ids: ServiceId[]) {
  interest = ids
  interestListeners.forEach((l) => l())
}
export function useInterest() {
  return useSyncExternalStore(
    (cb) => {
      interestListeners.add(cb)
      return () => interestListeners.delete(cb)
    },
    () => interest,
  )
}

/* ---------- speech bubble (React-subscribed) ---------- */
let speech = ''
let timer: number | undefined
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function say(text: string, ms = 3400) {
  speech = text
  emit()
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    speech = ''
    emit()
  }, ms)
}

/** true while the speech bubble is showing (drives Bob's talking mouth) */
export function isSpeaking() {
  return speech !== ''
}

export function useSpeech() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => speech,
  )
}
