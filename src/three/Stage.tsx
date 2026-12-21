import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, Sparkles } from '@react-three/drei'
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
/* On small screens the layout decides where Bob stands: every section has a
   `.bob-zone` slot and the camera frames Bob into it (see zoneFrame). These
   values are the fallback and supply pitch / facing / animation. */
const MOBILE: Record<StageId, Frame> = {
  hero: { nx: -0.2, ny: 0.4, frac: 0.4, pitch: -0.02, face: -0.18, side: 1, anim: 'idle' },
  services: { nx: -0.25, ny: 0.15, frac: 0.3, pitch: -0.1, face: 0.35, side: 1, anim: 'work' },
  process: { nx: -0.3, ny: -0.6, frac: 0.28, pitch: -0.06, face: 0.25, side: 1, anim: 'point' },
  builder: { nx: -0.25, ny: 0.5, frac: 0.26, pitch: -0.06, face: -0.2, side: 1, anim: 'idle' },
  cta: { nx: -0.25, ny: 0.5, frac: 0.26, pitch: -0.06, face: -0.25, side: 1, anim: 'idle' },
}
/** how much of a zone's height Bob fills (his raised arms and hat need a margin) */
const ZONE_FILL = 0.86

type Zone = { el: Element; rect: DOMRect; vis: number }
/**
 * The `.bob-zone` to frame Bob into: the most visible slot of the current
 * chapter (a chapter can own several, e.g. contact + footer), or, if none of
 * them is on screen (mid-transition, fast jumps), the most visible slot at all.
 */
function pickZone(stage: StageId, H: number) {
  let own: Zone | null = null
  let any: Zone | null = null
  document.querySelectorAll('[data-zone]').forEach((el) => {
    const rect = el.getBoundingClientRect()
    if (!rect.height) return // hidden (desktop)
    const vis = Math.max(0, Math.min(H, rect.bottom) - Math.max(0, rect.top))
    const z = { el, rect, vis }
    if ((el as HTMLElement).dataset.zone === stage && (!own || vis > own.vis + 1)) own = z
    if (!any || vis > any.vis + 1) any = z
  })
  const o = own as Zone | null
  return o && o.vis > 0 ? o : (any as Zone | null)
}

function useIsMobile() {
  const query = '(max-width: 819px)'
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return mobile
}
/** Bob is built 15% larger than his base model; framing below scales with him */
const BOB_SCALE = 1.15
const BOB_H = 3.35 * BOB_SCALE
const BOB_MID = 1.65 * BOB_SCALE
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

function Director({ mobile, live }: { mobile: boolean; live: boolean }) {
  const { camera, size } = useThree()
  const rig = useRef<THREE.Group>(null!)
  const facing = useRef<THREE.Group>(null!)
  const sun = useRef<THREE.DirectionalLight>(null!)
  const fill = useRef<THREE.DirectionalLight>(null!)
  const sunTarget = useMemo(() => new THREE.Object3D(), [])
  const frames = mobile ? MOBILE : DESKTOP
  const f = useRef({ ...frames.hero })
  const motion = useRef({ v: 0, phase: 0, walking: false, idleIn: 5, surprise: 0, delight: 0, built: -1, clicks: 0 })
  const zoneRef = useRef<Element | null>(null)
  const look = useRef({ x: 0, y: 0 })

  // the greeting is timed from the first drawn frame, not from mount: frames
  // only start once every shader is compiled, which can take a few seconds
  const greet = useRef(0)
  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 20)
    const g = rig.current
    if (greet.current >= 0) {
      greet.current ||= performance.now()
      // wait for the canvas fade-in to finish before waving
      if (performance.now() - greet.current > 1100) {
        greet.current = -1
        if (world.stage === 'hero') {
          play('wave', 2.8)
          say('Hey there! I’m Bob. I build the tech. 👷', 4000)
        }
      }
    }
    rigRef.current = g
    const fr = frames[world.stage]
    const mo = motion.current

    /* ---- Bob walks (or jogs) to his spot ---- */
    // a mobile slot may ask Bob to stand a little off his chapter spot
    const zd = mobile ? (zoneRef.current as HTMLElement | null)?.dataset : undefined
    const tx = SPOTS[world.stage] + (Number(zd?.dx) || 0)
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
    const faceTarget = mo.walking ? Math.sign(dx) * 1.35 : zd?.face ? Number(zd.face) : fr.face
    facing.current.rotation.y = THREE.MathUtils.damp(facing.current.rotation.y, faceTarget, mo.walking ? 9 : 4, dt)

    /* ---- camera follows Bob with this chapter's framing ---- */
    const c = f.current
    let k = 2.4
    let tnx = fr.nx
    let tny = fr.ny
    let tfrac = Math.min(0.86, fr.frac * BOB_SCALE)
    if (mobile) {
      // frame Bob into the layout's slot for this chapter; the slot scrolls with
      // the page, so track it tightly
      const z = pickZone(world.stage, size.height)
      if (z) {
        const r = z.rect
        const ds = (z.el as HTMLElement).dataset
        const fill = Number(ds.fill) || ZONE_FILL
        const ax = ds.x ? Number(ds.x) : 0.5
        tfrac = THREE.MathUtils.clamp((r.height * fill * BOB_SCALE) / size.height, 0.1, 0.7)
        // feet on the bottom of the slot, leaving room above for the hat / raised arms
        const bobPx = tfrac * size.height
        const cy = r.bottom - r.height * 0.05 - bobPx / 2
        tny = THREE.MathUtils.clamp(1 - (2 * cy) / size.height, -1.2, 1.2)
        tnx = (2 * (r.left + r.width * ax)) / size.width - 1
        k = 9
        if (z.el !== zoneRef.current) {
          const was = zoneRef.current
          zoneRef.current = z.el
          // Bob strolls over to wave goodbye when the footer slot takes over
          if (was && z.el.classList.contains('bob-zone--footer') && !actionActive()) {
            play('wave', 2.2)
            say('Thanks for stopping by! 👋', 3000)
          }
        }
      }
    }
    c.nx = THREE.MathUtils.damp(c.nx, tnx, k, dt)
    c.ny = THREE.MathUtils.damp(c.ny, tny, k, dt)
    c.frac = THREE.MathUtils.damp(c.frac, tfrac, k, dt)
    c.pitch = THREE.MathUtils.damp(c.pitch, fr.pitch, 2.4, dt)
    const aspect = size.width / size.height
    const visH = BOB_H / c.frac
    const d = visH / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
    const visW = visH * aspect
    let p = c.pitch
    const fwd = _v.set(0, Math.sin(p), -Math.cos(p))
    const camX = g.position.x - (c.nx * visW) / 2
    let camY = BOB_MID - fwd.y * d - Math.cos(p) * ((c.ny * visH) / 2)
    const camZ = 0 - fwd.z * d - Math.sin(p) * ((c.ny * visH) / 2)
    if (camY < 0.6) {
      // Bob must sit high in (or above) the frame: keep the camera above the
      // ground and tilt it down instead, so he still lands exactly at ny
      camY = 0.6
      const want = Math.atan(c.ny * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
      p = Math.max(-1.2, Math.atan2(BOB_MID - camY, camZ) - want)
    }
    camera.position.set(camX, camY, camZ)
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
    const head = _v.set(g.position.x, 2.5 * BOB_SCALE, 0).project(camera)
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
  }, [])

  const onClick = () => {
    const n = motion.current.clicks++
    const anim: Anim = n % 3 === 2 ? 'celebrate' : n % 3 === 1 ? 'thumbsUp' : 'wave'
    play(anim, 2)
    say(CLICK_LINES[n % CLICK_LINES.length])
  }

  return (
    <>
      {/* soft sky/ground fill (stands in for an environment map, which cost ~3 s
          of main-thread shader work on first load) */}
      <hemisphereLight args={['#FFD9BE', '#8A5A40', 1.3]} />
      <directionalLight
        ref={sun}
        color="#FFB27A"
        intensity={3.4}
        castShadow
        target={sunTarget}
        shadow-mapSize={[mobile ? 1024 : 1536, mobile ? 1024 : 1536]}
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
          <group scale={BOB_SCALE}>
            <Bob getMotion={getMotion} onClick={onClick} />
          </group>
        </group>
        {/* added once the site is built: its shader stays off the load path */}
        {live && !mobile && <Sparkles count={36} scale={[14, 5, 8]} position={[0, 2.5, 0]} size={2.4} speed={0.25} opacity={0.55} color="#FFD9A0" />}
      </group>
    </>
  )
}

/**
 * Positions the DOM speech bubble (rendered outside the canvas) next to Bob's
 * head: above it when there's room under the nav, otherwise beside it on the
 * roomier side. Always kept fully inside the viewport; the tail points at Bob.
 */
function SpeechAnchor() {
  const p = useMemo(() => ({ top: new THREE.Vector3(), mid: new THREE.Vector3(), side: new THREE.Vector3() }), [])
  useFrame(({ camera, size }) => {
    const anchor = document.getElementById('bob-bubble')
    const bubble = anchor?.firstElementChild as HTMLElement | null
    const rig = rigRef.current
    if (!anchor || !bubble || !rig) return
    const W = size.width
    const H = size.height
    const px = (v: THREE.Vector3) => [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]
    const [hx, hTop] = px(p.top.set(rig.position.x, 3.5 * BOB_SCALE, 0).project(camera))
    const [, hMid] = px(p.mid.set(rig.position.x, 2.7 * BOB_SCALE, 0).project(camera))
    const [sx] = px(p.side.set(rig.position.x + 0.55 * BOB_SCALE, 2.7 * BOB_SCALE, 0).project(camera))
    const rad = Math.abs(sx - hx)
    const bw = bubble.offsetWidth
    const bh = bubble.offsetHeight
    const nav = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 70
    const pad = 12
    let place = 'above'
    let x = THREE.MathUtils.clamp(hx - bw / 2, pad, W - bw - pad)
    let y = hTop - bh - 16
    let tail = THREE.MathUtils.clamp(hx - x, 22, bw - 22)
    // on phones, prefer beside the head so the bubble never covers the copy
    if (y < nav + 8 || W < 820) {
      const roomR = W - pad - (hx + rad + 14)
      const roomL = hx - rad - 14 - pad
      place = roomR >= bw || roomR >= roomL ? 'right' : 'left'
      // never wider than the room on that side (the text wraps instead)
      bubble.style.maxWidth = W < 820 ? `${Math.max(150, Math.min(230, place === 'right' ? roomR : roomL)).toFixed(0)}px` : ''
      x = place === 'right' ? Math.min(hx + rad + 14, W - bubble.offsetWidth - pad) : Math.max(hx - rad - 14 - bubble.offsetWidth, pad)
      y = THREE.MathUtils.clamp(hMid - bh * 0.7, nav + 8, H - bh - pad)
      tail = THREE.MathUtils.clamp(hMid - y, 18, bh - 18)
    }
    anchor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    anchor.dataset.place = place
    // hide the bubble while Bob's head is scrolled out of view (or under the nav)
    anchor.dataset.off = hMid < nav || hMid > H + 20 ? '1' : ''
    bubble.style.setProperty('--tail', `${tail.toFixed(1)}px`)
  })
  return null
}

/**
 * Compiles the scene's shaders one object at a time in short slices before the
 * first frame. A whole-scene compile (or the first render) blocks the main
 * thread for seconds on some GPU drivers, freezing scroll and the hero intro;
 * KHR_parallel_shader_compile is unreliable there (ANGLE/Metal). Slicing keeps
 * every task short so the page stays responsive, and the first frame then finds
 * every program ready. The canvas fades in once a few frames have been drawn.
 */
function Warmup({ onCompiled, onReady }: { onCompiled: () => void; onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  const frames = useRef(0)
  useEffect(() => {
    let live = true
    let timer = 0
    const seen = new Set<string>()
    const queue: THREE.Object3D[] = []
    // Instanced meshes with and without per-instance colours need different
    // shaders. Giving every one a (white, so invisible) colour lets them all
    // share one, a whole shader less to build.
    const white = new THREE.Color(1, 1, 1)
    scene.traverse((o) => {
      const im = o as THREE.InstancedMesh
      if (im.isInstancedMesh && !im.instanceColor) for (let i = 0; i < im.count; i++) im.setColorAt(i, white)
    })
    scene.traverseVisible((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
      if (!m) return
      const key = (Array.isArray(m) ? m.map((x) => x.uuid).join() : m.uuid) + ((o as THREE.InstancedMesh).isInstancedMesh ? ':i' : '')
      if (seen.has(key)) return
      seen.add(key)
      queue.push(o)
    })
    const props = gl.properties as unknown as { get(m: THREE.Material): { currentProgram?: { getUniforms(): unknown } } }

    // Shadow-map depth shaders: three's compile() skips them, so they used to
    // compile together inside the first real frame (a ~2.5 s freeze on slower
    // GPUs). Which depth shader a caster needs depends on instancing and on the
    // material's side / alpha-test / displacement, so one caster of each kind
    // is enough to build them all, one hidden frame each.
    const casters: THREE.Mesh[] = []
    const kinds = new Map<string, THREE.Mesh>()
    scene.traverseVisible((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh || !mesh.castShadow) return
      casters.push(mesh)
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const key =
        ((mesh as THREE.InstancedMesh).isInstancedMesh ? 'i' : 'm') +
        ((mesh as THREE.SkinnedMesh).isSkinnedMesh ? 's' : '') +
        mats
          .map((m) => {
            const x = m as THREE.MeshStandardMaterial
            return [m.shadowSide ?? m.side, m.alphaTest > 0 && !!x.map, m.alphaHash, !!x.displacementMap, m.clippingPlanes?.length ?? 0].join('.')
          })
          .join()
      if (!kinds.has(key)) kinds.set(key, mesh)
    })
    // first a frame with no casters (buffer and texture uploads), then one per kind
    const passes: (THREE.Mesh | null)[] = [null, ...kinds.values()]
    const shadowPass = (only: THREE.Mesh | null) => {
      for (const c of casters) c.castShadow = false
      let culled = true
      if (only) {
        only.castShadow = true
        // the light's shadow frustum may not reach it yet: draw it regardless
        culled = only.frustumCulled
        only.frustumCulled = false
      }
      gl.shadowMap.needsUpdate = true
      gl.render(scene, camera)
      if (only) only.frustumCulled = culled
      for (const c of casters) c.castShadow = true
    }

    const step = () => {
      if (!live) return
      const t0 = performance.now()
      while (queue.length && performance.now() - t0 < 8) {
        const o = queue.shift()!
        // compile against the real scene so lights/fog/shadows match the render
        gl.compile(o, camera, scene)
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[]
        // reading uniforms waits for this program's link, so the cost lands here
        for (const x of Array.isArray(m) ? m : [m]) props.get(x).currentProgram?.getUniforms()
      }
      // the canvas is still invisible, so these frames are never seen
      if (!queue.length && passes.length) shadowPass(passes.shift()!)
      if (queue.length || passes.length) timer = window.setTimeout(step, 0)
      else onCompiled()
    }
    timer = window.setTimeout(step, 0)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [gl, scene, camera, onCompiled])
  useFrame(() => {
    frames.current += 1
    if (frames.current === 3) onReady()
  })
  return null
}

export default function Stage() {
  // capped at 1.5: pixel count drives the first-frame cost on slower GPUs
  const [dpr, setDpr] = useState(1.5)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const [compiled, setCompiled] = useState(false)
  const onCompiled = useCallback(() => setCompiled(true), [])
  const mobile = useIsMobile()
  return (
    <div className={`stage ${ready ? 'is-ready' : ''}`} aria-hidden="true">
      <Canvas
        // no frames until every shader is compiled off the main thread
        frameloop={compiled ? 'always' : 'never'}
        // PCF, not R3F's default PCFSoft: three r18x swaps PCFSoft for PCF at the
        // first shadow render, which invalidated every pre-compiled shader and
        // recompiled them all synchronously (a multi-second freeze on load)
        shadows="percentage"
        dpr={[1, mobile ? 1.25 : dpr]}
        camera={{ position: [0, 2, 10], fov: FOV, near: 0.2, far: 900 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
        onCreated={({ gl }) => {
          // the per-shader error log reads are extra GPU round trips: dev only
          gl.debug.checkShaderErrors = import.meta.env.DEV
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1.15)} onIncline={() => setDpr(1.5)} />
        <fog attach="fog" args={[FOG_COLOR, 24, 135]} />
        <Suspense fallback={null}>
          <World mobile={mobile} />
          <Director mobile={mobile} live={compiled} />
          <SpeechAnchor />
          <Warmup onCompiled={onCompiled} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  )
}
