import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { Bob, type BobMotion } from './Bob'
import World, { FOG_COLOR, SPOTS } from './World'
import { actionActive, MODULES, now, play, say, world, type Anim, type StageId } from '../lib/store'

/* -------------------------------------------------------------------------- */
/*  Camera framing per chapter.                                                 */
/*  Bob stands at a world spot; the camera is solved so that Bob's middle lands */
/*  at (nx, ny) on screen and he fills `frac` of the screen height.             */
/* -------------------------------------------------------------------------- */
type Frame = { nx: number; ny: number; frac: number; pitch: number; face: number; side: 1 | -1; anim: Anim }
const DESKTOP: Record<StageId, Frame> = {
  hero: { nx: 0.38, ny: -0.06, frac: 0.7, pitch: 0.035, face: -0.32, side: 1, anim: 'idle' },
  services: { nx: -0.42, ny: 0.06, frac: 0.33, pitch: -0.13, face: 0.32, side: 1, anim: 'work' },
  process: { nx: 0.64, ny: -0.02, frac: 0.42, pitch: -0.08, face: -0.5, side: -1, anim: 'point' },
  builder: { nx: 0.42, ny: 0.1, frac: 0.33, pitch: -0.15, face: -0.25, side: -1, anim: 'idle' },
  cta: { nx: 0.46, ny: 0.06, frac: 0.36, pitch: -0.12, face: -0.3, side: -1, anim: 'idle' },
}
const MOBILE: Record<StageId, Frame> = {
  hero: { nx: 0.04, ny: 0.36, frac: 0.36, pitch: -0.02, face: -0.12, side: 1, anim: 'idle' },
  services: { nx: 0, ny: 0.24, frac: 0.17, pitch: -0.16, face: 0.15, side: 1, anim: 'work' },
  process: { nx: 0.42, ny: -0.52, frac: 0.22, pitch: -0.08, face: -0.5, side: -1, anim: 'point' },
  builder: { nx: 0, ny: 0.52, frac: 0.19, pitch: -0.16, face: -0.1, side: -1, anim: 'idle' },
  cta: { nx: 0.42, ny: -0.52, frac: 0.22, pitch: -0.1, face: -0.3, side: -1, anim: 'idle' },
}
const BOB_H = 3.35
const BOB_MID = 1.65
const FOV = 34

const IDLE_VARIATIONS: [Anim, number][] = [
  ['checkWatch', 1.9],
  ['adjustHat', 1.6],
  ['stretch', 1.7],
  ['thumbsUp', 1.5],
  ['lookAround', 2.6],
  ['wave', 1.8],
]

const CLICK_LINES = [
  'Hey there! 👋',
  'Hard hat zone. Tech under construction!',
  'Online booking? I can frame that up by lunch.',
  'Fuelled by coffee and clean code. ☕',
  'You run the business. I’ll handle the tech.',
  'Measure twice, deploy once.',
]

const rigRef: { current: THREE.Group | null } = { current: null }
const _v = new THREE.Vector3()

function Director({ mobile }: { mobile: boolean }) {
  const { camera, size } = useThree()
  const rig = useRef<THREE.Group>(null!)
  const facing = useRef<THREE.Group>(null!)
  const sun = useRef<THREE.DirectionalLight>(null!)
  const fill = useRef<THREE.DirectionalLight>(null!)
  const sunTarget = useMemo(() => new THREE.Object3D(), [])
  const frames = mobile ? MOBILE : DESKTOP
  const f = useRef({ ...frames.hero })
  const motion = useRef({ v: 0, phase: 0, walking: false, idleIn: 5, surprise: 0, delight: 0, built: -1, clicks: 0 })
  const look = useRef({ x: 0, y: 0 })

  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 20)
    const g = rig.current
    rigRef.current = g
    const fr = frames[world.stage]
    const mo = motion.current

    /* ---- Bob walks (or jogs) to his spot ---- */
    const tx = SPOTS[world.stage]
    const dx = tx - g.position.x
    const dist = Math.abs(dx)
    if (world.reducedMotion) {
      g.position.x = tx
      mo.walking = false
    } else if (dist > 0.05) {
      const maxV = Math.min(8, dist * 2.4 + 0.8)
      mo.v = Math.min(maxV, mo.v + 10 * dt)
      g.position.x += Math.sign(dx) * Math.min(dist, mo.v * dt)
      mo.phase += mo.v * 2.3 * dt
      mo.walking = true
    } else {
      mo.v = 0
      mo.walking = false
    }
    const faceTarget = mo.walking ? Math.sign(dx) * 1.35 : fr.face
    facing.current.rotation.y = THREE.MathUtils.damp(facing.current.rotation.y, faceTarget, mo.walking ? 9 : 4, dt)

    /* ---- camera follows Bob with this chapter's framing ---- */
    const c = f.current
    const k = 2.4
    c.nx = THREE.MathUtils.damp(c.nx, fr.nx, k, dt)
    c.ny = THREE.MathUtils.damp(c.ny, fr.ny, k, dt)
    c.frac = THREE.MathUtils.damp(c.frac, fr.frac, k, dt)
    c.pitch = THREE.MathUtils.damp(c.pitch, fr.pitch, k, dt)
    const aspect = size.width / size.height
    const visH = BOB_H / c.frac
    const d = visH / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
    const visW = visH * aspect
    const p = c.pitch
    const fwd = _v.set(0, Math.sin(p), -Math.cos(p))
    const camX = g.position.x - (c.nx * visW) / 2
    const camY = BOB_MID - fwd.y * d - Math.cos(p) * ((c.ny * visH) / 2)
    const camZ = 0 - fwd.z * d - Math.sin(p) * ((c.ny * visH) / 2)
    camera.position.set(camX, Math.max(0.6, camY), camZ)
    camera.rotation.set(p, 0, 0)
    // a touch of handheld drift so the shot breathes
    const t = state.clock.elapsedTime
    camera.position.x += Math.sin(t * 0.31) * 0.04
    camera.position.y += Math.sin(t * 0.43) * 0.03

    /* ---- lights follow the action so shadows stay crisp ---- */
    sunTarget.position.set(g.position.x, 0, 0)
    sun.current.position.set(g.position.x + 14, 18, -16)
    fill.current.position.set(g.position.x - 8, 9, 14)

    /* ---- context: surprise on fast scroll, delight when pointer is on Bob ---- */
    const sv = Math.abs(world.scrollVel)
    mo.surprise = THREE.MathUtils.damp(mo.surprise, THREE.MathUtils.clamp((sv - 18) / 40, 0, 1), 6, dt)
    world.nod = Math.max(0, world.nod - dt * 1.2)
    const head = _v.set(g.position.x, 2.5, 0).project(camera)
    const near = Math.hypot(world.pointer.x - head.x, (world.pointer.y - head.y) * 0.6) < 0.18
    mo.delight = THREE.MathUtils.damp(mo.delight, near ? 1 : 0, 5, dt)

    // where to look: a UI element Bob was asked to glance at, else the pointer,
    // else (pointer idle) straight at the visitor
    let lx = 0
    let ly = 0
    if (world.lookAt && world.lookAt.until > now()) {
      lx = world.lookAt.x - head.x
      ly = world.lookAt.y - head.y
    } else if (now() - world.pointerAt < 4) {
      lx = (world.pointer.x - head.x) * 1.2
      ly = world.pointer.y - head.y
    }
    look.current.x = THREE.MathUtils.damp(look.current.x, THREE.MathUtils.clamp(lx, -1, 1), 5, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, THREE.MathUtils.clamp(ly, -1, 1), 5, dt)

    /* ---- idle life: random little behaviours when nothing else is going on ---- */
    if (!mo.walking && !actionActive() && fr.anim === 'idle' && !world.formFocus && !world.reducedMotion) {
      mo.idleIn -= dt
      if (mo.idleIn <= 0) {
        const [anim, secs] = IDLE_VARIATIONS[Math.floor(Math.random() * IDLE_VARIATIONS.length)]
        play(anim, secs)
        mo.idleIn = secs + 3.5 + Math.random() * 4
      }
    }

    /* ---- builder chapter: react to modules being toggled ---- */
    if (world.stage === 'builder') {
      const built = MODULES.filter((m) => world.modules[m]).length
      if (mo.built >= 0 && built !== mo.built) {
        if (built > mo.built) play(built === 4 ? 'celebrate' : 'work', built === 4 ? 2.4 : 1.2)
        else play('lookAround', 1.4)
        if (built === 4) say('Full crew package! Now we’re cooking. 🎉')
      }
      mo.built = built
    } else mo.built = -1
  })

  const getMotion = (): BobMotion => {
    const mo = motion.current
    const fr = frames[world.stage]
    let anim: Anim = fr.anim
    const a = actionActive()
    if (mo.walking) anim = 'walk'
    else if (a) anim = a
    else if (world.formFocus) anim = 'think'
    else if (world.reducedMotion) anim = 'idle'
    const side = a === 'wave' || a === 'thumbsUp' || a === 'adjustHat' ? 1 : fr.side
    return {
      anim,
      side,
      look: mo.walking ? { x: 0, y: 0 } : look.current,
      phase: mo.phase,
      surprise: mo.surprise,
      nod: world.nod,
      delight: mo.delight,
    }
  }

  useEffect(() => {
    rig.current.position.x = SPOTS[world.stage]
    const id = window.setTimeout(() => {
      if (world.stage !== 'hero') return
      play('wave', 2.8)
      say('Hey there! I’m Bob. I build the tech. 👷', 4000)
    }, 900)
    return () => window.clearTimeout(id)
  }, [])

  const onClick = () => {
    const n = motion.current.clicks++
    const anim: Anim = n % 3 === 2 ? 'celebrate' : n % 3 === 1 ? 'thumbsUp' : 'wave'
    play(anim, 2)
    say(CLICK_LINES[n % CLICK_LINES.length])
  }

  return (
    <>
      <hemisphereLight args={['#A7B4FF', '#8A5A40', 1.0]} />
      <directionalLight
        ref={sun}
        color="#FFB27A"
        intensity={3.4}
        castShadow
        target={sunTarget}
        shadow-mapSize={[mobile ? 1024 : 2048, mobile ? 1024 : 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <primitive object={sunTarget} />
      <directionalLight ref={fill} color="#FFE2CC" intensity={1.5} />

      <group ref={rig}>
        <group ref={facing}>
          <Bob getMotion={getMotion} onClick={onClick} />
        </group>
        {!mobile && <Sparkles count={36} scale={[14, 5, 8]} position={[0, 2.5, 0]} size={2.4} speed={0.25} opacity={0.55} color="#FFD9A0" />}
      </group>
    </>
  )
}

/** Positions the DOM speech bubble (rendered outside the canvas) above Bob's head. */
function SpeechAnchor() {
  useFrame(({ camera, size }) => {
    const el = document.getElementById('bob-bubble')
    const rig = rigRef.current
    if (!el || !rig) return
    _v.set(rig.position.x, 3.55, 0).project(camera)
    const x = THREE.MathUtils.clamp((_v.x * 0.5 + 0.5) * size.width, 150, size.width - 150)
    const y = Math.max(120, (-_v.y * 0.5 + 0.5) * size.height)
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
  })
  return null
}

export default function Stage() {
  const [dpr, setDpr] = useState(1.75)
  const mobile = typeof window !== 'undefined' && window.innerWidth < 820
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        shadows
        dpr={[1, mobile ? 1.5 : dpr]}
        camera={{ position: [0, 2, 10], fov: FOV, near: 0.2, far: 900 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1.15)} onIncline={() => setDpr(1.75)} />
        <fog attach="fog" args={[FOG_COLOR, 24, 135]} />
        <Suspense fallback={null}>
          <Environment resolution={128} frames={1} environmentIntensity={0.55}>
            <Lightformer form="rect" intensity={3} color="#FFB070" position={[12, 3, -14]} scale={[24, 6, 1]} />
            <Lightformer form="rect" intensity={1.2} color="#8C9CFF" position={[0, 14, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} />
            <Lightformer form="rect" intensity={1.4} color="#FFE0C8" position={[-10, 4, 12]} scale={[14, 6, 1]} />
          </Environment>
          <World mobile={mobile} />
          <Director mobile={mobile} />
          <SpeechAnchor />
        </Suspense>
      </Canvas>
    </div>
  )
}
