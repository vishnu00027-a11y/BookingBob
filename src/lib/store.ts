import { useSyncExternalStore } from 'react'

/**
 * Tiny shared "director" state between the DOM story and the 3D scene.
 * The 3D side reads the mutable `world` object every frame (no React re-renders);
 * the DOM side writes to it from scroll triggers and UI events.
 */

export type Anim =
  | 'idle' | 'walk' | 'wave' | 'work' | 'point' | 'celebrate'
  | 'thumbsUp' | 'think' | 'checkWatch' | 'adjustHat' | 'stretch' | 'lookAround'
export type StageId = 'hero' | 'services' | 'process' | 'builder' | 'cta'
export type ModuleId = 'website' | 'booking' | 'ai' | 'automation'

export const MODULES: ModuleId[] = ['website', 'booking', 'ai', 'automation']
/** the order the services chapter presents (and the workshop builds) them in */
export const SERVICE_ORDER: ModuleId[] = ['booking', 'website', 'ai', 'automation']

export const world = {
  stage: 'hero' as StageId,
  /** 0..4 — how far the services build sequence has progressed */
  build: 0,
  modules: { website: true, booking: true, ai: false, automation: false } as Record<ModuleId, boolean>,
  action: null as null | { anim: Anim; until: number },
  pointer: { x: 0, y: 0 },
  /** last time the pointer moved (s) */
  pointerAt: 0,
  /** a UI element Bob should glance at (NDC), until a time */
  lookAt: null as null | { x: number; y: number; until: number },
  /** Lenis scroll velocity (px/frame) */
  scrollVel: 0,
  /** visitor is focused in the contact form */
  formFocus: false,
  /** 0..1, pulses when the visitor types — Bob nods along */
  nod: 0,
  /** the work order was sent: the shop's OPEN sign lights up */
  opened: false,
  reducedMotion: false,
}

export const now = () => performance.now() / 1000

/** Ask Bob to glance at a DOM element for a moment */
export function glanceAt(el: Element, seconds = 1.6) {
  const r = el.getBoundingClientRect()
  world.lookAt = {
    x: ((r.left + r.width / 2) / window.innerWidth) * 2 - 1,
    y: -((r.top + r.height / 2) / window.innerHeight) * 2 + 1,
    until: now() + seconds,
  }
}

export function play(anim: Anim, seconds = 1.6) {
  world.action = { anim, until: now() + seconds }
}

export function actionActive(): Anim | null {
  if (world.action && world.action.until > now()) return world.action.anim
  return null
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

/** true while a speech bubble is showing (drives Bob's talking mouth) */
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

/* ---------- stage (React-subscribed, for UI like nav highlight) ---------- */
const stageListeners = new Set<() => void>()
export function setStage(s: StageId) {
  if (world.stage === s) return
  world.stage = s
  stageListeners.forEach((l) => l())
}
export function useStage() {
  return useSyncExternalStore(
    (cb) => {
      stageListeners.add(cb)
      return () => stageListeners.delete(cb)
    },
    () => world.stage,
  )
}
