import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Bob, type BobHandle, type BobMotion } from './Bob'
import { AIModule, Desk } from './Modules'
import { FLOOR, stageFor, VIEW } from './stage'
import { actionActive, isSpeaking, now, play, say, useSpeech, world, type Anim, type JobId } from '../lib/store'

/**
 * One Bob for the whole page. He lives on a single transparent canvas, just big
 * enough for him and his desk, that is moved around over the page: no frames,
 * no copies. Sections only place marks (<BobMark>); he walks and hops from one
 * to the next as you scroll, and while a mark is still off screen he keeps up
 * along the edge of the window, a little smaller, so he is always there.
 *
 * Positions are in page pixels, so while he stands still the browser scrolls
 * him with the page and nothing can lag.
 */

/** Bob's height, in world units */
const TALL = 3.3

type Job = {
  /** the way he turns while he works */
  face: number
  prop?: 'desk' | 'robot'
  /** what he does here: on for a while, then back to his notes */
  job?: { anim: Anim; on: number; off: number }
  idles?: [Anim, number][]
}
const DESK: Job = { face: 0.72, prop: 'desk', job: { anim: 'type', on: 1, off: 0 } }
const ROBOT: Job = { face: 0.15, prop: 'robot', idles: [['thumbsUp', 2.2], ['checkWatch', 1.9]] }
const POINT: Job = { face: 0.35, job: { anim: 'point', on: 4.5, off: 3 } }
const THINK: Job = { face: 0.25, job: { anim: 'think', on: 3, off: 5 }, idles: [['checkWatch', 1.9], ['thumbsUp', 2]] }
const JOBS: Record<JobId, Job> = {
  desk: DESK,
  robot: ROBOT,
  point: POINT,
  think: THINK,
  hero: { face: 0.15, idles: [['checkWatch', 1.9], ['adjustHat', 1.6]] },
  value: { face: 0.2, idles: [['thumbsUp', 2], ['adjustHat', 1.6]] },
  website: DESK,
  app: POINT,
  ai: ROBOT,
  marketing: POINT,
  why: POINT,
  pricing: THINK,
  contact: DESK,
}

/* ---------- the marks on the page ---------- */
type Mark = { id: string; job: JobId; hello?: string; x: number; y: number; h: number; point: 1 | -1 }
let marks: Mark[] = []
function measure() {
  marks = [...document.querySelectorAll<HTMLElement>('[data-bob]')].map((el) => {
    const b = el.getBoundingClientRect()
    return {
      id: el.dataset.bob!,
      job: el.dataset.job as JobId,
      hello: el.dataset.hello,
      x: b.left + b.width / 2 + window.scrollX,
      y: b.bottom + window.scrollY,
      h: b.height,
      point: el.dataset.point === '-1' ? (-1 as const) : (1 as const),
    }
  }).filter((m) => m.h > 0) // some stops are only there on phones
}

/* ---------- where Bob is ---------- */
const me = {
  id: '',
  job: 'hero' as JobId,
  x: NaN,
  y: 0,
  /** his height in px right now */
  h: 0,
  face: 0,
  phase: 0,
  /** a hop in progress: 0..1, or -1 */
  hop: -1,
  lift: 0,
  power: 0,
  walking: false,
  here: false,
  /** seconds at this mark, and until the next fidget */
  t: 0,
  idleIn: 5,
}

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils

/** Moves him one step across the page */
function travel(dt: number) {
  const top = window.scrollY
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const small = vw < 700

  // the mark nearest the lower part of the window is where he is needed; the
  // one he is at wins a close call, so he does not dither
  const focus = top + vh * 0.86
  let mark = marks[0]
  let best = Infinity
  for (const m of marks) {
    const d = Math.abs(m.y - focus) - (m.id === me.id ? 70 : 0)
    if (d < best) {
      best = d
      mark = m
    }
  }
  // at the very top of a page he always welcomes you, even if more is showing
  if (top < 60) mark = marks[0]
  if (!mark) return
  if (mark.id !== me.id) {
    me.id = mark.id
    me.here = false
  }
  me.job = mark.job

  if (world.reducedMotion) {
    Object.assign(me, { x: mark.x, y: mark.y, h: mark.h, face: JOBS[me.job].face * mark.point, here: true })
    world.at = world.near = me.id
    return
  }

  // stay inside the window, with his hat clear of the menu
  const hi = top + vh - 14
  const ty = clamp(mark.y, Math.min(top + 60 + mark.h, hi), hi)
  // 0 at his mark … 1 keeping up along the edge
  const roam = smoothstep(Math.abs(mark.y - ty), 30, 190)
  const escort = Math.min(mark.h, small ? 92 : vw < 1000 ? 130 : vh * 0.3)
  const side = escort * 0.42
  // the privacy policy is for reading: where its margins are too narrow for him he waits outside the window
  const edge = mark.id === 'legal' || marks[1]?.id === 'legal' ? ((vw - 900) / 2 < escort * 0.8 ? -escort : side) : side
  const tx = roam > 0.5 ? (mark.x < vw / 2 ? edge : vw - edge) : mark.x
  const size = lerp(mark.h, escort, roam)

  if (Number.isNaN(me.x)) {
    // first entrance: he walks in from the side
    me.x = tx < vw / 2 ? -mark.h * 0.5 : vw + mark.h * 0.5
    me.y = ty
    me.h = size
  }

  me.h = damp(me.h, size, 5, dt)
  const unit = me.h / TALL
  const dx = tx - me.x
  const dy = ty - me.y

  // a level change is a hop; keeping up with the scroll is a jog
  if (me.hop < 0 && Math.abs(dy) > Math.max(70, me.h * 0.3)) {
    me.hop = 0
    me.power = Math.min(0.8, 0.35 + Math.abs(dy) / 900)
  }
  if (me.hop >= 0) {
    me.hop += dt / 0.52
    me.lift = Math.sin(Math.min(1, me.hop) * Math.PI) * me.power
    if (me.hop >= 1) me.hop = -1
  } else me.lift = 0
  me.y = Math.abs(dy) < 0.6 ? ty : damp(me.y, ty, me.hop >= 0 ? 9 : 14, dt)
  // however fast the page moves, he is never left behind
  me.y = clamp(me.y, top + 40, top + vh + me.h * 0.25)

  const far = Math.abs(dx) / unit
  if (far > 0.02) {
    // quick in the open, slowing into the last steps; the legs match the ground
    const step = Math.min(far, Math.min(4.4, 0.9 + far * 2.6) * dt)
    me.x += Math.sign(dx) * step * unit
    me.phase += step * 2.24
  } else me.x = tx
  const jogging = Math.abs(dy) > 3
  if (jogging && far < 0.3) me.phase += dt * 8.5
  me.walking = far > 0.05 || jogging
  const here = !me.walking && me.hop < 0 && roam < 0.05
  if (here && !me.here) me.t = 0
  me.here = here
  world.at = here ? me.id : ''
  world.near = !me.walking && me.hop < 0 ? me.id : ''
  const face = far > 0.3 ? Math.sign(dx) * 1.1 : here ? JOBS[me.job].face * mark.point : 0.12 * mark.point
  me.face = damp(me.face, face, 9, dt)
}

/** What he is doing right now */
function motion(dt: number): BobMotion {
  const def = JOBS[me.job]
  const mark = marks.find((m) => m.id === me.id)
  me.t += dt
  const action = me.hop < 0 && !me.walking ? actionActive(me.id) : null
  let anim: Anim = me.hop >= 0 ? 'jump' : me.walking ? 'walk' : (action ?? 'idle')
  if (me.here && !action) {
    const { job } = def
    if (world.reducedMotion) anim = def.prop === 'desk' ? 'type' : 'idle'
    else if (job && me.t % (job.on + job.off) < job.on) anim = job.anim
    else if (def.idles && (me.idleIn -= dt) <= 0) {
      const [a, secs] = def.idles[Math.floor(Math.random() * def.idles.length)]
      play(me.id, a, secs)
      me.idleIn = secs + 6 + Math.random() * 5
    }
  }
  world.nod = Math.max(0, world.nod - dt * 1.2)
  return {
    anim,
    side: anim === 'point' || anim === 'slice' || anim === 'give' ? (mark?.point ?? 1) : 1,
    look: { x: 0, y: 0 },
    phase: me.phase,
    surprise: 0,
    nod: me.id === 'contact' && world.formFocus ? world.nod : 0,
    delight: 0,
    action,
    since: action ? now() - world.action!.from : 0,
    speaking: isSpeaking(),
    handsFree: me.here && def.prop === 'desk',
  }
}

/** Something he works with: pops up when he gets there, tucks away when he leaves */
function Prop({ kind, children }: { kind: Job['prop']; children: ReactNode }) {
  const g = useRef<THREE.Group>(null!)
  const s = useRef({ v: 0, x: 0 })
  useFrame((_, dt) => {
    dt = Math.min(dt, 1 / 30)
    const on = me.here && JOBS[me.job].prop === kind
    const c = s.current
    if (world.reducedMotion) c.x = on ? 1 : 0
    else if (on) {
      // a springy arrival
      c.v += ((1 - c.x) * 190 - c.v * 17) * dt
      c.x += c.v * dt
    } else {
      c.x = damp(c.x, 0, 18, dt)
      c.v = 0
    }
    g.current.visible = c.x > 0.02
    g.current.scale.setScalar(Math.max(0.001, c.x))
  })
  return <group ref={g}>{children}</group>
}

/** Bob and his props, and the canvas they are on, all moved together */
function Troupe({ layer, bubble }: { layer: RefObject<HTMLDivElement | null>; bubble: RefObject<HTMLParagraphElement | null> }) {
  const bob = useRef<BobHandle>(null)
  const stand = useRef<THREE.Group>(null!)
  const desk = useRef<THREE.Group>(null!)
  const robot = useRef<THREE.Group>(null!)
  const greeted = useRef(new Set<string>())
  const last = useRef(0)
  const hand = useRef(new THREE.Vector3())
  const camera = useThree((s) => s.camera)
  const width = useThree((s) => s.size.width)

  useFrame(() => {
    const t = now()
    const gap = last.current ? t - last.current : 0
    last.current = t
    // real time for getting around, so he arrives promptly at any frame rate
    travel(Math.min(gap, 0.5))
    if (Number.isNaN(me.x)) return
    const dt = Math.min(gap, 1 / 20)

    const mark = marks.find((m) => m.id === me.id)
    const point = mark?.point ?? 1
    stand.current.position.y = me.lift
    stand.current.rotation.y = me.face
    stand.current.updateMatrixWorld()
    desk.current.rotation.y = JOBS[me.job].face * point
    robot.current.position.x = 1.45 * point
    robot.current.rotation.y = -0.35 * point
    bob.current?.pose('bob', motion(dt), t, dt, camera)

    const unit = me.h / TALL
    const k = (VIEW * unit) / width
    layer.current!.style.transform = `translate3d(${me.x - (VIEW * unit) / 2}px, ${me.y - (VIEW - FLOOR) * unit}px, 0) scale(${k})`
    const act = actionActive(me.id)
    if (act === 'give' || act === 'slice') {
      const p = bob.current!.hand(point, hand.current).project(camera)
      world.hand = { x: me.x + (p.x * VIEW * unit) / 2, y: me.y - (VIEW - FLOOR) * unit + ((1 - p.y) * VIEW * unit) / 2 }
    }
    // his speech bubble sits beside his hat, on the side with more room
    const right = me.x < document.documentElement.clientWidth / 2
    const b = bubble.current!
    b.dataset.side = right ? 'right' : 'left'
    b.style.transform = `translate3d(${me.x + (right ? 0.75 : -0.75) * unit}px, ${me.y - (TALL * 0.93 + me.lift) * unit}px, 0) translate(${right ? '0' : '-100%'}, -50%)`

    if (mark?.hello && me.here && !greeted.current.has(mark.hello)) {
      greeted.current.add(mark.hello)
      play(me.id, 'wave', 2.8)
      say(mark.hello, 3200)
    }
  })

  return (
    <>
      <group ref={stand}>
        <Bob handle={bob} />
      </group>
      <group ref={desk}>
        <group position={[0, 0, 0.86]}>
          <Prop kind="desk">
            <Desk />
          </Prop>
        </group>
      </group>
      <group ref={robot} position={[1.45, 0, 0.35]}>
        <Prop kind="robot">
          <group scale={0.62}>
            <AIModule />
          </group>
        </Prop>
      </group>
    </>
  )
}

/**
 * Builds the shaders before anything is drawn. They are all asked for first, in
 * short slices; the graphics driver then works on them in the background, and
 * each is only touched once it is finished, so the page never waits for one.
 */
function Warmup({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    // messages, not timers: timers slow to one a second in a background tab
    const next = new MessageChannel()
    let timer = 0
    const seen = new Set<THREE.Material>()
    const toBuild: THREE.Mesh[] = []
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      const mat = mesh.material as THREE.Material | undefined
      if (!mat || seen.has(mat)) return
      seen.add(mat)
      toBuild.push(mesh)
    })
    type Program = { isReady(): boolean; getUniforms(): unknown }
    const props = gl.properties as unknown as { get(m: THREE.Material): { currentProgram?: Program } }
    const program = (m: THREE.Mesh) => props.get(m.material as THREE.Material).currentProgram
    const toFinish = [...toBuild]
    next.port1.onmessage = () => {
      const t0 = performance.now()
      while (toBuild.length && performance.now() - t0 < 8) gl.compile(toBuild.shift()!, camera, scene)
      if (toBuild.length) return next.port2.postMessage(0)
      while (toFinish.length && performance.now() - t0 < 8) {
        const p = program(toFinish[0])
        if (p && !p.isReady()) {
          timer = window.setTimeout(() => next.port2.postMessage(0), 8)
          return
        }
        p?.getUniforms()
        toFinish.shift()
      }
      if (toFinish.length) next.port2.postMessage(0)
      else onReady()
    }
    next.port2.postMessage(0)
    return () => {
      window.clearTimeout(timer)
      next.port1.close()
    }
  }, [gl, scene, camera, onReady])
  return null
}

function Scene({ layer, bubble, onReady }: Parameters<typeof Troupe>[0] & { onReady: () => void }) {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#c9ced6', 1.5]} />
      {/* high and near the front, so his shadow stays close to his feet */}
      <directionalLight
        color="#ffffff"
        intensity={2.6}
        position={[-2, 8, 4.6]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-3.2}
        shadow-camera-right={3.2}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-2.6}
        shadow-camera-near={1}
        shadow-camera-far={16}
      />
      {/* edge light: separates him from dark backgrounds */}
      <directionalLight color="#dfe8f5" intensity={1.5} position={[4, 4, -4]} />
      <Troupe layer={layer} bubble={bubble} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <shadowMaterial transparent opacity={0.22} color="#1b2430" />
      </mesh>
      <Warmup onReady={onReady} />
    </>
  )
}

export default function BobStage() {
  const layer = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLParagraphElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  // drawn once at about the largest size he is shown at, then scaled
  const [box] = useState(() => (window.innerWidth < 700 ? 330 : 600))
  const onReady = useCallback(() => {
    measure()
    setReady(true)
  }, [])

  useLayoutEffect(() => {
    // still until everything is prepared, then drawn on every frame
    void stageFor(canvas.current!, box, ready, <Scene layer={layer} bubble={bubble} onReady={onReady} />)
  }, [box, ready, onReady])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', measure)
    window.addEventListener('bob:measure', measure) // a new page is in place
    // late fonts and images move things a little
    const timer = window.setInterval(measure, 1000)
    // a click on Bob (not on a link behind him) gets a wave
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('a, button, input, label')) return
      if (Math.abs(e.pageX - me.x) < me.h * 0.25 && e.pageY < me.y && e.pageY > me.y - me.h) play(me.id, 'wave', 2.2)
    }
    window.addEventListener('click', onClick)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('bob:measure', measure)
      window.clearInterval(timer)
      window.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <div className={`bob ${ready ? 'is-ready' : ''}`} aria-hidden>
      <div className="bob__layer" ref={layer} style={{ width: box, height: box }}>
        <canvas ref={canvas} style={{ display: 'block', width: box, height: box }} />
      </div>
      <Bubble innerRef={bubble} />
    </div>
  )
}

function Bubble({ innerRef }: { innerRef: RefObject<HTMLParagraphElement | null> }) {
  const text = useSpeech()
  // keep the last line while it fades out
  const [shown, setShown] = useState(text)
  if (text && text !== shown) setShown(text)
  return (
    <p className={`bubble ${text ? 'is-on' : ''}`} ref={innerRef}>
      <span>{shown}</span>
    </p>
  )
}
