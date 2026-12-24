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
 * no copies. Sections only place marks (<BobMark>), a few to a page. He stands
 * at one and scrolls away with it; when the next comes into view he fades in
 * beside it and takes the last steps from the nearest edge of the window.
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
  ai: ROBOT,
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
      point: el.dataset.point === '-1' ? -1 : 1,
    }
  })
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
  /** 0 = faded away, 1 = there */
  show: 0,
  /** where his mark was when he last looked */
  markX: 0,
  markY: 0,
  /** seconds at this mark, and until the next fidget */
  t: 0,
  idleIn: 5,
}

const { damp } = THREE.MathUtils

/** How much of him would show at a mark: 0 = off screen, 1 = all of him */
const showing = (m: Mark, top: number, vh: number) => (Math.min(m.y, top + vh) - Math.max(m.y - m.h, top + 52)) / m.h

/** Where he should be: he stays until half of him has scrolled away, then goes where he can be seen */
function pick(top: number, vh: number) {
  const at = marks.find((m) => m.id === me.id)
  if (at && showing(at, top, vh) >= 0.5) return at
  // the price is cut: straight down to hand out the coupon
  const coupon = me.id === 'cut' && !at && marks.find((m) => m.id === 'pricing')
  if (coupon) return coupon
  let best: Mark | undefined
  for (const m of marks) if (showing(m, top, vh) >= 0.5 && (!best || m.y > best.y)) best = m
  return best ?? at
}

/** Moves him one step. Between marks he fades away and walks in again from the near edge, so he never crosses the words */
function travel(dt: number) {
  const top = window.scrollY
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const mark = pick(top, vh)

  if (world.reducedMotion) {
    if (mark) Object.assign(me, { id: mark.id, job: mark.job, x: mark.x, y: mark.y, h: mark.h, face: JOBS[mark.job].face * mark.point, here: true })
    me.show = mark ? 1 : 0
    world.at = mark ? me.id : ''
    return
  }

  // small shifts of the page carry him along; a big one is a new place
  const same = mark && mark.id === me.id && Math.abs(mark.y - me.markY) < 120 && Math.abs(mark.x - me.markX) < 120
  if (!mark || !same) {
    me.here = me.walking = false
    world.at = ''
    if (mark && me.id === 'cut' && mark.id === 'pricing' && vw >= 700) {
      me.hop = 0
      me.power = 0.7
    } else {
      const visible = me.y > top && me.y - me.h < top + vh
      me.show = visible ? Math.max(0, me.show - dt / 0.22) : 0
      if (me.show > 0 || !mark) return
      me.hop = -1
      me.x = mark.x + (mark.x < vw / 2 ? -0.7 : 0.7) * mark.h
      me.h = mark.h
    }
    me.id = mark.id
    me.job = mark.job
  }
  me.markX = mark.x
  me.markY = mark.y
  me.show = Math.min(1, me.show + dt / 0.35)

  if (me.hop >= 0) {
    me.hop += dt / 0.52
    me.lift = Math.sin(Math.min(1, me.hop) * Math.PI) * me.power
    me.y = damp(me.y, mark.y, 9, dt)
    me.h = damp(me.h, mark.h, 9, dt)
    if (me.hop >= 1 && Math.abs(me.y - mark.y) < 2) me.hop = -1
  } else {
    me.lift = 0
    me.y = mark.y
    me.h = mark.h
  }

  const unit = me.h / TALL
  const dx = mark.x - me.x
  const far = Math.abs(dx) / unit
  if (far > 0.02) {
    // quick in the open, slowing into the last steps; the legs match the ground
    const step = Math.min(far, Math.min(4.4, 0.9 + far * 2.6) * dt)
    me.x += Math.sign(dx) * step * unit
    me.phase += step * 2.24
  } else me.x = mark.x
  me.walking = far > 0.05
  const here = !me.walking && me.hop < 0
  if (here && !me.here) me.t = 0
  me.here = here
  world.at = here ? me.id : ''
  me.face = damp(me.face, far > 0.3 ? Math.sign(dx) * 1.1 : JOBS[me.job].face * mark.point, 9, dt)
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
  const all = useRef<THREE.Group>(null!)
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
    // nothing to draw while he is out of sight
    const top = window.scrollY
    all.current.visible = me.show > 0 && me.y > top - me.h * 0.2 && me.y - me.h * 1.3 < top + window.innerHeight
    layer.current!.style.opacity = bubble.current!.style.opacity = String(me.show)
    if (!all.current.visible) return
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
    <group ref={all}>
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
    </group>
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
      <div className="bob__layer" ref={layer} style={{ width: box, height: box, opacity: 0 }}>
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
