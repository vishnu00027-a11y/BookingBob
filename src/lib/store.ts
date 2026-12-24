import { useSyncExternalStore } from 'react'

/**
 * Tiny shared state between the page and Bob's 3D frame. The 3D side reads the
 * mutable `world` object every frame, so nothing here re-renders React.
 */

export type Anim =
  | 'idle' | 'walk' | 'jump' | 'wave' | 'type' | 'point' | 'celebrate'
  | 'thumbsUp' | 'think' | 'checkWatch' | 'adjustHat' | 'stretch' | 'lookAround'
  | 'slice' | 'give'
export type ServiceId = 'website' | 'app' | 'ai' | 'marketing'

/** the services, in the order they are presented (`short` is for the form) */
export const SERVICES: { id: ServiceId; name: string; short: string }[] = [
  { id: 'website', name: 'Website Design & Development', short: 'Website' },
  { id: 'app', name: 'App Development', short: 'App' },
  { id: 'ai', name: 'AI Customer Service Automation', short: 'AI automation' },
  { id: 'marketing', name: 'Digital Marketing', short: 'Digital marketing' },
]

/** what Bob can be busy with where he stops (see BobMark.tsx and JOBS in BobStage.tsx) */
export type JobId =
  | 'hero' | 'value' | 'website' | 'app' | 'ai' | 'marketing' | 'why' | 'pricing' | 'contact'
  | 'desk' | 'robot' | 'point' | 'think'

export const world = {
  /** a one-off action asked of the Bob in one spot */
  action: null as null | { spot: string; anim: Anim; from: number; until: number },
  /** the mark Bob is standing at, or '' while he is on his way */
  at: '',
  /** the mark he belongs to and is standing still for, even if it is a little off screen */
  near: '',
  /** where his free hand is on the page while he cuts or gives something */
  hand: null as null | { x: number; y: number },
  /** visitor is in the contact form: Bob types along */
  formFocus: false,
  /** 0..1, pulses when the visitor types: Bob nods along */
  nod: 0,
  reducedMotion: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}

export const now = () => performance.now() / 1000

export function play(spot: string, anim: Anim, seconds = 1.6) {
  if (!world.reducedMotion) world.action = { spot, anim, from: now(), until: now() + seconds }
}

export function actionActive(spot: string): Anim | null {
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
export const addInterest = (id: ServiceId) => {
  if (!interest.includes(id)) setInterest([...interest, id])
}
export function useInterest() {
  return useSyncExternalStore(
    (cb) => {
      interestListeners.add(cb)
      return () => interestListeners.delete(cb)
    },
    () => interest,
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
    () => speech,
  )
}
