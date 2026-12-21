import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { badgeTexture, plaidTexture } from './textures'
import type { Anim } from '../lib/store'

/* ========================================================================== */
/*  Bob — a young, cheerful digital builder.                                    */
/*                                                                              */
/*  Animation model: every animation is a function of time that returns target  */
/*  values for joints AND facial channels (brows, mouth, squint, gaze…). The     */
/*  rig damps toward those targets each frame, so any state blends into any     */
/*  other. Blinks, eye saccades, pointer-look, nods and surprise are layered on  */
/*  top additively, so Bob is never frozen.                                      */
/*  "a" = limb on +x (screen-right when facing camera), "b" = −x.                */
/* ========================================================================== */

const KEYS = [
  'rootY', 'shiftX', 'tilt', 'lean', 'twist', 'squash',
  'headX', 'headY', 'headZ',
  'aShX', 'aShZ', 'aElX', 'aElZ',
  'bShX', 'bShZ', 'bElX', 'bElZ',
  'aHipX', 'aKnee', 'bHipX', 'bKnee',
  'hammer', 'finger', 'thumb', 'hatX', 'hatY',
  'brow', 'mouth', 'squint', 'wink', 'gazeX', 'gazeY',
] as const
type Key = (typeof KEYS)[number]
export type Pose = Record<Key, number>

const face = (): Pose => {
  const p = Object.fromEntries(KEYS.map((k) => [k, 0])) as Pose
  p.squash = 1
  p.brow = 0.15
  p.mouth = 0.5
  p.squint = 0.1
  return p
}

function idle(t: number): Pose {
  const p = face()
  const ws = Math.sin(t * 1.15) // weight shift
  const br = Math.sin(t * 1.8) // breathing
  p.rootY = br * 0.012 + Math.abs(Math.sin(t * 2.3)) * 0.014
  p.shiftX = ws * 0.045
  p.lean = -ws * 0.035
  p.squash = 1 + br * 0.012
  p.twist = Math.sin(t * 0.45) * 0.08
  p.headZ = Math.sin(t * 1.15 + 0.6) * 0.07
  p.headX = Math.sin(t * 2.3) * 0.03 - 0.02
  p.aShZ = 0.15 + br * 0.02
  p.bShZ = -0.15 - br * 0.02
  p.aShX = 0.05 + Math.sin(t * 1.15 + 1) * 0.06
  p.bShX = 0.05 - Math.sin(t * 1.15 + 1) * 0.06
  p.aElX = -0.3
  p.bElX = -0.3
  p.aKnee = Math.max(0, ws) * 0.16 + 0.03
  p.bKnee = Math.max(0, -ws) * 0.16 + 0.03
  p.aHipX = -p.aKnee * 0.45
  p.bHipX = -p.bKnee * 0.45
  p.mouth = 0.5 + Math.sin(t * 0.7) * 0.08
  return p
}

function walk(_t: number, ph: number): Pose {
  const p = face()
  const s = Math.sin(ph)
  p.rootY = Math.abs(Math.cos(ph)) * 0.11
  p.tilt = 0.1
  p.twist = s * 0.13
  p.lean = s * 0.03
  p.aHipX = s * 0.68
  p.bHipX = -s * 0.68
  p.aKnee = Math.max(0, Math.sin(ph + 1.7)) * 1.1
  p.bKnee = Math.max(0, Math.sin(ph + 1.7 + Math.PI)) * 1.1
  p.aShX = -s * 0.65
  p.bShX = s * 0.65
  p.aShZ = 0.16
  p.bShZ = -0.16
  p.aElX = -0.6
  p.bElX = -0.6
  p.headZ = -s * 0.05
  p.headX = -0.05
  p.brow = 0.3
  p.mouth = 0.5
  return p
}

function wave(t: number): Pose {
  const p = idle(t)
  p.aShZ = 2.6 + Math.sin(t * 3) * 0.06
  p.aShX = -0.3
  p.aElX = 0
  p.aElZ = 0.35 + Math.sin(t * 10.5) * 0.55
  p.headZ = 0.14
  p.headY = 0.12
  p.lean = 0.05
  p.rootY += Math.abs(Math.sin(t * 5.25)) * 0.04
  p.brow = 0.75
  p.mouth = 0.9
  p.squint = 0.35
  return p
}

function work(t: number): Pose {
  const p = idle(t)
  const raw = (Math.sin(t * 6.5) + 1) / 2
  const s = Math.pow(raw, 0.55) // slow lift, fast strike
  p.aShX = -0.5 - s * 1.7
  p.aShZ = 0.12
  p.aElX = -0.35 - s * 1.0
  p.hammer = 1
  p.tilt = 0.14 + (1 - s) * 0.07
  p.headX = 0.32
  p.headZ = 0
  p.bShX = -0.75
  p.bShZ = -0.05
  p.bElX = -0.85
  p.rootY = (1 - s) * 0.02
  p.aKnee = p.bKnee = 0.14
  p.aHipX = p.bHipX = -0.1
  p.brow = -0.45
  p.mouth = 0.16
  p.squint = 0.25
  p.gazeY = -0.6
  return p
}

function point(t: number): Pose {
  const p = idle(t)
  p.aShZ = 1.4 + Math.sin(t * 2.2) * 0.04
  p.aShX = -0.45
  p.aElX = -0.05
  p.finger = 1
  p.headY = 0.42
  p.headX = -0.05
  p.lean = -0.07
  p.bShZ = -0.35
  p.bShX = -0.15
  p.bElX = -1.25
  p.brow = 0.55
  p.mouth = 0.62
  p.gazeX = 0.6
  return p
}

function celebrate(t: number): Pose {
  const p = face()
  const j = Math.abs(Math.sin(t * 6.2))
  p.rootY = j * 0.45
  p.squash = 1 + (j < 0.2 ? (0.2 - j) * -0.45 : j * 0.03)
  p.aShZ = 2.75 + Math.sin(t * 12.4) * 0.12
  p.bShZ = -(2.75 + Math.sin(t * 12.4 + 1.2) * 0.12)
  p.aElZ = 0.35
  p.bElZ = -0.35
  const crouch = 1 - j
  p.aHipX = p.bHipX = -crouch * 0.45
  p.aKnee = p.bKnee = crouch * 0.95
  p.tilt = crouch * 0.12
  p.headX = -0.25
  p.hatY = j * 0.07
  p.brow = 0.95
  p.mouth = 1
  p.squint = 0.8
  return p
}

function thumbsUp(t: number): Pose {
  const p = idle(t)
  p.aShX = -0.75
  p.aShZ = 0.32
  p.aElX = -1.4
  p.thumb = 1
  p.wink = 1
  p.mouth = 0.75
  p.brow = 0.5
  p.headZ = 0.14
  p.headY = 0.15
  p.lean = -0.03
  return p
}

function think(t: number): Pose {
  const p = idle(t)
  p.bShX = -1.0
  p.bShZ = 0.3
  p.bElX = -2.25
  p.aShX = -0.25
  p.aShZ = 0.5
  p.aElX = -1.5 // hand on hip
  p.headZ = -0.1
  p.headX = -0.1 + Math.sin(t * 1.3) * 0.03
  p.gazeX = 0.5
  p.gazeY = 0.6
  p.brow = 0.6
  p.mouth = 0.06
  return p
}

function checkWatch(t: number): Pose {
  const p = idle(t)
  p.bShX = -0.95
  p.bShZ = 0.25
  p.bElX = -1.45
  p.headX = 0.3
  p.headY = -0.28
  p.gazeY = -0.8
  p.gazeX = -0.4
  p.brow = 0.4
  p.mouth = 0.22
  return p
}

function adjustHat(t: number): Pose {
  const p = idle(t)
  p.aShZ = 2.25
  p.aShX = -0.55
  p.aElX = -1.05
  p.hatX = Math.sin(t * 7) * 0.08
  p.hatY = 0.03
  p.headZ = -0.08
  p.mouth = 0.55
  p.brow = 0.4
  p.squint = 0.25
  return p
}

function stretch(t: number): Pose {
  const p = idle(t)
  p.aShZ = 2.95
  p.bShZ = -2.95
  p.aElZ = 0.2
  p.bElZ = -0.2
  p.tilt = -0.13
  p.rootY = 0.04
  p.headX = -0.28
  p.mouth = 0.95
  p.squint = 0.95
  p.brow = 0.65
  return p
}

function lookAround(t: number): Pose {
  const p = idle(t)
  p.headY = Math.sin(t * 1.6) * 0.6
  p.headX = -0.06
  p.gazeX = Math.sin(t * 1.6 + 0.4) * 0.85
  p.brow = 0.35
  return p
}

const POSES: Record<Anim, (t: number, phase: number) => Pose> = {
  idle, walk, wave, work, point, celebrate, thumbsUp, think, checkWatch, adjustHat, stretch, lookAround,
}

/** Mirror a pose so the other arm leads (e.g. point to screen-left). */
function mirror(p: Pose): Pose {
  const m = { ...p }
  m.aShX = p.bShX; m.bShX = p.aShX
  m.aShZ = -p.bShZ; m.bShZ = -p.aShZ
  m.aElX = p.bElX; m.bElX = p.aElX
  m.aElZ = -p.bElZ; m.bElZ = -p.aElZ
  m.aHipX = p.bHipX; m.bHipX = p.aHipX
  m.aKnee = p.bKnee; m.bKnee = p.aKnee
  m.headY = -p.headY; m.headZ = -p.headZ
  m.lean = -p.lean; m.twist = -p.twist; m.shiftX = -p.shiftX
  m.gazeX = -p.gazeX
  return m
}

/* ========================================================================== */
/*  Head surface helpers — facial features are wrapped onto the head ellipsoid */
/* ========================================================================== */
/*
 * The head is a sculpted shape, not an ellipsoid: a slightly wider forehead,
 * cheeks that don't balloon, a gently tapered jaw and a small chin. Unit-sphere
 * points are pushed through `shape()`; `surfZ()` inverts the same mapping so
 * facial features sit exactly on the skin.
 */
const HEAD = { a: 0.5, b: 0.52, c: 0.5, bLow: 0.55 }
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}
/** width / depth / height profile by vertical position on the unit sphere */
const jaw = (uy: number) => smooth(0.0, -0.9, uy)
const widthAt = (uy: number) => 1.02 + 0.03 * smooth(0.0, 0.45, uy) - 0.27 * jaw(uy) - 0.05 * smooth(0.55, 1, uy)
const depthAt = (uy: number) => 1 - 0.1 * jaw(uy)
const heightOf = (uy: number) => (uy >= 0 ? uy * HEAD.b : uy * HEAD.bLow)
const chinAt = (uy: number) => 0.035 * Math.exp(-(((uy + 0.84) / 0.13) ** 2))
function shape(ux: number, uy: number, uz: number, out = new THREE.Vector3()) {
  // flatten the sides a touch so the face reads as planes, not a ball
  const side = 1 - 0.05 * Math.abs(ux) ** 3
  return out.set(ux * HEAD.a * widthAt(uy) * side, heightOf(uy), uz * HEAD.c * depthAt(uy) + chinAt(uy) * Math.max(uz, 0))
}
function shapedSphere(r = 1, ws = 64, hs = 48, phiStart = 0, phiLength = Math.PI * 2, thetaStart = 0, thetaLength = Math.PI) {
  const g = new THREE.SphereGeometry(1, ws, hs, phiStart, phiLength, thetaStart, thetaLength)
  const p = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    shape(p.getX(i), p.getY(i), p.getZ(i), v).multiplyScalar(r)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}
const invHeight = (y: number) => Math.max(-1, Math.min(1, y >= 0 ? y / HEAD.b : y / HEAD.bLow))
const surfZ = (x: number, y: number) => {
  const uy = invHeight(y)
  const ux = x / (HEAD.a * widthAt(uy))
  const uz = Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))
  return uz * HEAD.c * depthAt(uy) + chinAt(uy) * uz
}
const surfNormal = (x: number, y: number) => {
  const e = 0.004
  const dx = (surfZ(x + e, y) - surfZ(x - e, y)) / (2 * e)
  const dy = (surfZ(x, y + e) - surfZ(x, y - e)) / (2 * e)
  return new THREE.Vector3(-dx, -dy, 1).normalize()
}
/** position + orientation for a feature sitting on the face at (x, y) */
function onFace(x: number, y: number, lift = 0) {
  const z = surfZ(x, y)
  const n = surfNormal(x, y)
  const pos = new THREE.Vector3(x, y, z).addScaledVector(n, lift)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
  return { pos, rot: new THREE.Euler().setFromQuaternion(q) }
}

/* ========================================================================== */
/*  Materials                                                                  */
/* ========================================================================== */
function useMaterials() {
  return useMemo(() => {
    const std = (color: string, roughness = 0.6, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
      new THREE.MeshPhysicalMaterial({ color, roughness, ...extra })
    return {
      skin: std('#F1BE9D', 0.55, { sheen: 0.35, sheenColor: new THREE.Color('#ffb8a0'), sheenRoughness: 0.6 }),
      skinDark: std('#D9977C', 0.6),
      nose: std('#EDB092', 0.5),
      blush: new THREE.MeshStandardMaterial({ color: '#EE8B80', roughness: 0.8, transparent: true, opacity: 0.2, depthWrite: false }),
      freckle: std('#C27B58', 0.8),
      hair: std('#4F2C19', 0.7, { sheen: 0.45, sheenColor: new THREE.Color('#b27a4a') }),
      brow: std('#3A2113', 0.8),
      plaid: std('#ffffff', 0.9, { map: plaidTexture(), sheen: 0.45, sheenColor: new THREE.Color('#9fe0bd') }),
      tee: std('#EEE9DF', 0.85, { sheen: 0.3 }),
      overalls: std('#34487E', 0.82, { sheen: 0.4, sheenColor: new THREE.Color('#7f97d6') }),
      overallsDark: std('#26365F', 0.85),
      leather: std('#7A4322', 0.55),
      leatherDark: std('#46271A', 0.65),
      boot: std('#8C5630', 0.5),
      sole: std('#2A1E18', 0.85),
      lace: std('#FF7A2F', 0.5),
      metal: std('#D2D7DF', 0.22, { metalness: 0.9 }),
      brass: std('#E9B850', 0.3, { metalness: 0.85 }),
      eyeWhite: std('#FFFFFF', 0.12, { clearcoat: 1, clearcoatRoughness: 0.05 }),
      iris: std('#6F8A45', 0.3, { clearcoat: 1 }),
      irisRing: std('#2F3A1E', 0.35),
      pupil: std('#0A0B18', 0.2, { clearcoat: 1 }),
      glint: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      lash: std('#2B160C', 0.7),
      mouth: new THREE.MeshStandardMaterial({ color: '#5C1C24', roughness: 0.55, side: THREE.DoubleSide }),
      lip: new THREE.MeshStandardMaterial({ color: '#D88C7C', roughness: 0.5, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
      teeth: new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.3, side: THREE.DoubleSide }),
      tongue: new THREE.MeshStandardMaterial({ color: '#E0707A', roughness: 0.45, side: THREE.DoubleSide }),
      hat: std('#FF8A3A', 0.3, { clearcoat: 1, clearcoatRoughness: 0.15 }),
      hatDark: std('#D9581C', 0.38, { clearcoat: 0.6 }),
      hatBadge: new THREE.MeshStandardMaterial({ map: badgeTexture('#FFFFFF', '#141743', '#141743'), roughness: 0.35 }),
      bibBadge: new THREE.MeshStandardMaterial({ map: badgeTexture('#FF7A2F', '#FFFFFF', '#FFFFFF'), roughness: 0.5 }),
      watchScreen: new THREE.MeshStandardMaterial({ color: '#8DF5BE', emissive: '#2FD889', emissiveIntensity: 2.0, toneMapped: false }),
      wood: std('#C07F45', 0.65),
      pencil: std('#FFCB2E', 0.45),
      eraser: std('#FF8FA0', 0.6),
    }
  }, [])
}
type M = ReturnType<typeof useMaterials>

/* ========================================================================== */
/*  Bob                                                                        */
/* ========================================================================== */
export type BobMotion = {
  anim: Anim
  side: 1 | -1
  look: { x: number; y: number }
  phase: number
  /** 0..1 — scrolling fast etc. raises brows, opens mouth */
  surprise: number
  /** 0..1 — nodding along (e.g. while someone types) */
  nod: number
  /** 0..1 — pointer is right on Bob: bigger smile */
  delight: number
}

type BobProps = { getMotion: () => BobMotion; onClick?: () => void }

export function Bob({ getMotion, onClick }: BobProps) {
  const m = useMaterials()
  const cur = useRef<Pose>(idle(0))
  const blink = useRef({ next: 1.5, t: 0, double: false })
  const sacc = useRef({ x: 0, y: 0, tx: 0, ty: 0, next: 0.5 })
  const root = useRef<THREE.Group>(null!)

  const r = {
    body: useRef<THREE.Group>(null!),
    torso: useRef<THREE.Group>(null!),
    head: useRef<THREE.Group>(null!),
    hat: useRef<THREE.Group>(null!),
    aSh: useRef<THREE.Group>(null!),
    aEl: useRef<THREE.Group>(null!),
    bSh: useRef<THREE.Group>(null!),
    bEl: useRef<THREE.Group>(null!),
    aHip: useRef<THREE.Group>(null!),
    aKnee: useRef<THREE.Group>(null!),
    bHip: useRef<THREE.Group>(null!),
    bKnee: useRef<THREE.Group>(null!),
    hammer: useRef<THREE.Group>(null!),
    fingerA: useRef<THREE.Group>(null!),
    fingerB: useRef<THREE.Group>(null!),
    thumbA: useRef<THREE.Group>(null!),
  }
  const faceRig = useRef<FaceRig>(null!)

  // every part of Bob casts a shadow (decals on the face don't)
  useEffect(() => {
    root.current.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh && !mesh.userData.noShadow) mesh.castShadow = true
    })
  }, [])

  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 20)
    const t = state.clock.elapsedTime
    const mo = getMotion()
    let target = POSES[mo.anim](t, mo.phase)
    if (mo.side === -1 && mo.anim !== 'walk') target = mirror(target)
    const c = cur.current
    const fast = mo.anim === 'walk' || mo.anim === 'celebrate' || mo.anim === 'work' || mo.anim === 'wave'
    const lambda = fast ? 16 : 7
    for (const k of KEYS) c[k] = THREE.MathUtils.damp(c[k], target[k], k === 'gazeX' || k === 'gazeY' ? 12 : lambda, dt)

    /* --- additive layers ------------------------------------------------- */
    // eye saccades: small quick glances, held for a moment
    const s = sacc.current
    s.next -= dt
    if (s.next <= 0) {
      s.tx = (Math.random() - 0.5) * 0.7
      s.ty = (Math.random() - 0.5) * 0.4
      s.next = 0.6 + Math.random() * 2.2
    }
    s.x = THREE.MathUtils.damp(s.x, s.tx, 30, dt)
    s.y = THREE.MathUtils.damp(s.y, s.ty, 30, dt)

    const lookAmt = mo.anim === 'walk' || mo.anim === 'work' ? 0.25 : 1
    const nod = Math.sin(t * 13) * 0.09 * mo.nod
    const hx = c.headX - mo.look.y * 0.3 * lookAmt + nod
    const hy = c.headY + mo.look.x * 0.55 * lookAmt

    r.body.current.position.set(c.shiftX, 0.95 + c.rootY, 0)
    r.body.current.rotation.set(c.tilt, 0, c.lean)
    r.torso.current.rotation.y = c.twist
    const sq = c.squash || 1
    r.torso.current.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
    r.head.current.rotation.set(hx, hy - c.twist * 0.6, c.headZ)
    r.hat.current.position.y = 0.37 + c.hatY
    r.hat.current.rotation.z = c.hatX

    r.aSh.current.rotation.set(c.aShX, 0, c.aShZ)
    r.aEl.current.rotation.set(c.aElX, 0, c.aElZ)
    r.bSh.current.rotation.set(c.bShX, 0, c.bShZ)
    r.bEl.current.rotation.set(c.bElX, 0, c.bElZ)
    r.aHip.current.rotation.x = c.aHipX
    r.bHip.current.rotation.x = c.bHipX
    r.aKnee.current.rotation.x = c.aKnee
    r.bKnee.current.rotation.x = c.bKnee
    // keep the planted leg under the hips as the body shifts
    r.aHip.current.position.x = 0.24 + c.shiftX
    r.bHip.current.position.x = -0.24 + c.shiftX

    const vis = (g: THREE.Group, v: number) => g.scale.setScalar(Math.max(0.0001, v))
    vis(r.hammer.current, c.hammer > 0.5 ? Math.min(1, (c.hammer - 0.5) * 3) : 0)
    vis(r.fingerA.current, mo.side === 1 ? c.finger : 0)
    vis(r.fingerB.current, mo.side === -1 ? c.finger : 0)
    vis(r.thumbA.current, c.thumb)

    /* --- face ------------------------------------------------------------ */
    const b = blink.current
    b.t += dt
    let close = 0
    if (b.t > b.next) {
      const k = (b.t - b.next) / 0.16
      close = k < 1 ? Math.sin(k * Math.PI) : 0
      if (k >= 1) {
        b.t = 0
        b.double = !b.double && Math.random() < 0.2
        b.next = b.double ? 0.12 : 1.6 + Math.random() * 3.4
      }
    }
    const surprise = mo.surprise
    const delight = mo.delight
    faceRig.current?.update({
      blink: close,
      squint: Math.min(1, c.squint + delight * 0.25) * (1 - surprise * 0.8),
      wink: c.wink,
      brow: c.brow + surprise * 0.7 + delight * 0.2,
      mouth: Math.min(1.1, c.mouth + surprise * 0.35 + delight * 0.25),
      gazeX: THREE.MathUtils.clamp(c.gazeX + s.x + mo.look.x * 0.5, -1, 1),
      gazeY: THREE.MathUtils.clamp(c.gazeY + s.y + mo.look.y * 0.4, -1, 1),
    })
  })

  return (
    <group
      ref={root}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <Leg m={m} side={1} hip={r.aHip} knee={r.aKnee} />
      <Leg m={m} side={-1} hip={r.bHip} knee={r.bKnee} />

      <group ref={r.body} position={[0, 0.95, 0]}>
        {/* seat of the overalls */}
        <mesh material={m.overalls} position={[0, 0.06, 0]} scale={[0.52, 0.36, 0.42]}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>

        <group ref={r.torso}>
          {/* shirt */}
          <mesh material={m.plaid} position={[0, 0.47, 0]} scale={[1, 1, 0.88]}>
            <capsuleGeometry args={[0.41, 0.22, 12, 32]} />
          </mesh>
          {/* navy tee visible at the collar */}
          <mesh material={m.tee} position={[0, 0.9, 0.04]} scale={[1, 0.55, 0.9]}>
            <sphereGeometry args={[0.24, 20, 14]} />
          </mesh>
          {/* overalls lower */}
          <mesh material={m.overalls} position={[0, 0.25, 0]} scale={[1, 1, 0.88]}>
            <cylinderGeometry args={[0.445, 0.5, 0.36, 32]} />
          </mesh>
          {/* bib + patch */}
          <RoundedBox args={[0.5, 0.42, 0.12]} radius={0.05} position={[0, 0.56, 0.33]} rotation={[-0.1, 0, 0]} material={m.overalls} />
          <mesh material={m.bibBadge} position={[0, 0.58, 0.395]} rotation={[-0.1, 0, 0]} userData={{ noShadow: true }}>
            <circleGeometry args={[0.085, 28]} />
          </mesh>
          {[1, -1].map((s) => (
            <group key={s}>
              <mesh material={m.overalls} position={[s * 0.21, 0.88, 0.14]} rotation={[0.95, 0, s * 0.1]}>
                <boxGeometry args={[0.09, 0.44, 0.045]} />
              </mesh>
              <mesh material={m.brass} position={[s * 0.19, 0.74, 0.37]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.03, 16]} />
              </mesh>
            </group>
          ))}
          {/* tool belt */}
          <mesh material={m.leather} position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.88, 1]}>
            <torusGeometry args={[0.5, 0.05, 10, 40]} />
          </mesh>
          <RoundedBox args={[0.13, 0.09, 0.04]} radius={0.015} position={[0, 0.12, 0.45]} material={m.brass} />
          {[1, -1].map((s) => (
            <group key={s} position={[s * 0.42, 0.0, 0.26]} rotation={[0, s * 0.75, 0]}>
              <RoundedBox args={[0.2, 0.22, 0.1]} radius={0.035} material={m.leatherDark} />
              <mesh position={[s * 0.03, 0.17, 0]} material={m.metal}>
                <cylinderGeometry args={[0.016, 0.016, 0.2, 8]} />
              </mesh>
              <mesh position={[-s * 0.04, 0.16, 0.01]} material={m.hat}>
                <cylinderGeometry args={[0.026, 0.026, 0.14, 8]} />
              </mesh>
            </group>
          ))}

          <Arm m={m} side={1} sh={r.aSh} el={r.aEl} finger={r.fingerA} thumb={r.thumbA}>
            <Hammer m={m} innerRef={r.hammer} />
          </Arm>
          <Arm m={m} side={-1} sh={r.bSh} el={r.bEl} finger={r.fingerB} />

          {/* neck */}
          <mesh material={m.skin} position={[0, 1.0, 0]}>
            <cylinderGeometry args={[0.12, 0.14, 0.18, 16]} />
          </mesh>

          <group ref={r.head} position={[0, 1.47, 0.02]} scale={0.95}>
            <Head m={m} rigRef={faceRig} />
            <group ref={r.hat} position={[0, 0.37, -0.04]}>
              <HardHat m={m} />
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}

/* ------------------------------- limbs ------------------------------------ */

type R = React.RefObject<THREE.Group>

function Leg({ m, side, hip, knee }: { m: M; side: 1 | -1; hip: R; knee: R }) {
  return (
    <group ref={hip} position={[side * 0.24, 0.95, 0]}>
      <mesh material={m.overalls} position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.175, 0.2, 8, 20]} />
      </mesh>
      <group ref={knee} position={[0, -0.44, 0]}>
        <mesh material={m.overalls} position={[0, -0.13, 0]}>
          <capsuleGeometry args={[0.16, 0.14, 8, 20]} />
        </mesh>
        <mesh material={m.overallsDark} position={[0, -0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.045, 10, 24]} />
        </mesh>
        {/* chunky boot */}
        <group position={[0, -0.4, 0.06]}>
          <RoundedBox args={[0.32, 0.2, 0.46]} radius={0.09} smoothness={4} material={m.boot} />
          <mesh material={m.boot} position={[0, 0.02, 0.15]} scale={[1, 0.75, 1]}>
            <sphereGeometry args={[0.16, 20, 14]} />
          </mesh>
          <RoundedBox args={[0.34, 0.06, 0.5]} radius={0.025} position={[0, -0.09, 0.01]} material={m.sole} />
          {[0.0, 0.07].map((z) => (
            <mesh key={z} material={m.lace} position={[0, 0.1, z]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.015, 0.12, 4, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}

function Arm({ m, side, sh, el, finger, thumb, children }: { m: M; side: 1 | -1; sh: R; el: R; finger: R; thumb?: R; children?: React.ReactNode }) {
  return (
    <group ref={sh} position={[side * 0.5, 0.8, 0]}>
      <mesh material={m.plaid}>
        <sphereGeometry args={[0.165, 20, 16]} />
      </mesh>
      <mesh material={m.plaid} position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.135, 0.22, 8, 18]} />
      </mesh>
      <group ref={el} position={[0, -0.4, 0]}>
        <mesh material={m.plaid} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.12, 0.055, 10, 22]} />
        </mesh>
        <mesh material={m.skin} position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.105, 0.18, 8, 18]} />
        </mesh>
        {side === -1 && (
          <group position={[0, -0.27, 0]}>
            <mesh material={m.tee} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.105, 0.03, 8, 20]} />
            </mesh>
            <RoundedBox args={[0.05, 0.1, 0.09]} radius={0.015} position={[-0.115, 0, 0]} material={m.tee} />
            <mesh material={m.watchScreen} position={[-0.142, 0, 0]} rotation={[0, -Math.PI / 2, 0]} userData={{ noShadow: true }}>
              <planeGeometry args={[0.06, 0.075]} />
            </mesh>
          </group>
        )}
        <group position={[0, -0.38, 0]}>
          <mesh material={m.skin} scale={[1, 1.05, 0.92]}>
            <sphereGeometry args={[0.135, 20, 16]} />
          </mesh>
          <mesh material={m.skin} position={[-side * 0.1, 0.03, 0.07]} rotation={[0.3, 0, side * 0.6]}>
            <capsuleGeometry args={[0.042, 0.07, 6, 10]} />
          </mesh>
          <group ref={finger} scale={0.0001}>
            <mesh material={m.skin} position={[0, -0.17, 0.02]}>
              <capsuleGeometry args={[0.04, 0.13, 6, 10]} />
            </mesh>
          </group>
          {thumb && (
            <group ref={thumb} scale={0.0001}>
              <mesh material={m.skin} position={[0, 0.0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.05, 0.1, 6, 10]} />
              </mesh>
            </group>
          )}
          {children}
        </group>
      </group>
    </group>
  )
}

function Hammer({ m, innerRef }: { m: M; innerRef: R }) {
  return (
    <group ref={innerRef} scale={0.0001}>
      <mesh material={m.wood} position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.038, 0.58, 10]} />
      </mesh>
      <group position={[0, 0, 0.5]}>
        <mesh material={m.metal} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.065, 0.065, 0.28, 14]} />
        </mesh>
        <mesh material={m.metal} position={[0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.065, 0.05, 14]} />
        </mesh>
      </group>
    </group>
  )
}

/* -------------------------------- face ------------------------------------ */

type FaceState = { blink: number; squint: number; wink: number; brow: number; mouth: number; gazeX: number; gazeY: number }
type FaceRig = { update: (f: FaceState) => void }

const MOUTH_N = 16
/** A smile built as a triangle strip wrapped onto the head; its shape updates every frame. */
class MouthStrip {
  geo = new THREE.BufferGeometry()
  pos: Float32Array
  nor: Float32Array
  lift: number
  constructor(lift: number) {
    this.lift = lift
    this.pos = new Float32Array(MOUTH_N * 2 * 3)
    this.nor = new Float32Array(MOUTH_N * 2 * 3)
    const idx: number[] = []
    for (let i = 0; i < MOUTH_N - 1; i++) {
      const t0 = i * 2
      const b0 = i * 2 + 1
      const t1 = (i + 1) * 2
      const b1 = (i + 1) * 2 + 1
      idx.push(t0, b0, t1, t1, b0, b1)
    }
    this.geo.setIndex(idx)
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3))
  }
  set(i: number, row: 0 | 1, x: number, y: number) {
    const z = surfZ(x, y)
    const n = surfNormal(x, y)
    const k = (i * 2 + row) * 3
    this.pos[k] = x + n.x * this.lift
    this.pos[k + 1] = y + n.y * this.lift
    this.pos[k + 2] = z + n.z * this.lift
    this.nor[k] = n.x
    this.nor[k + 1] = n.y
    this.nor[k + 2] = n.z
  }
  commit() {
    this.geo.attributes.position.needsUpdate = true
    this.geo.attributes.normal.needsUpdate = true
    this.geo.computeBoundingSphere()
  }
}

function Head({ m, rigRef }: { m: M; rigRef: React.RefObject<FaceRig> }) {
  const eyeA = useRef<EyeHandles>(null!)
  const eyeB = useRef<EyeHandles>(null!)
  const browA = useRef<THREE.Group>(null!)
  const browB = useRef<THREE.Group>(null!)
  const strips = useMemo(
    () => ({ inner: new MouthStrip(0.004), teeth: new MouthStrip(0.007), tongue: new MouthStrip(0.008), lip: new MouthStrip(0.003) }),
    [],
  )
  const geo = useMemo(
    () => ({
      skull: shapedSphere(1, 72, 56),
      hair: shapedSphere(1.045, 56, 32, Math.PI * 0.9, Math.PI * 1.2, 0, Math.PI * 0.6),
    }),
    [],
  )

  // Bob's right brow (screen left) sits a touch higher: a hint of mischief
  const browBase = useMemo(() => [onFace(0.172, 0.15, 0.012), onFace(-0.172, 0.138, 0.012)], [])
  const bridge = useMemo(() => onFace(0, -0.035, -0.012), [])
  const nose = useMemo(() => onFace(0, -0.108, 0.012), [])
  const wings = useMemo(() => [onFace(0.036, -0.125, -0.004), onFace(-0.036, -0.125, -0.004)], [])
  const cheeks = useMemo(() => [onFace(0.27, -0.14, -0.01), onFace(-0.27, -0.14, -0.01)], [])
  const freckles = useMemo(
    () => [[0.22, -0.075], [0.255, -0.095], [0.205, -0.105], [-0.22, -0.08], [-0.25, -0.1], [-0.2, -0.1]].map(([x, y]) => onFace(x, y, 0.0015)),
    [],
  )
  const tufts = useMemo(
    () =>
      // a swept fringe peeking out from under the hard hat
      [
        [-0.32, 0.3, 0.12, 0.55],
        [-0.19, 0.335, 0.135, 0.4],
        [-0.05, 0.35, 0.14, 0.28],
        [0.09, 0.345, 0.13, 0.15],
        [0.22, 0.325, 0.12, 0.0],
        [0.33, 0.29, 0.1, -0.2],
      ].map(([x, y, s, rz]) => ({ ...onFace(x, y, -0.025), s, rz })),
    [],
  )
  const eyeAt = useMemo(() => [onFace(0.172, 0.022, -0.045), onFace(-0.172, 0.022, -0.045)], [])

  useEffect(() => {
    rigRef.current = {
      update(f) {
        eyeA.current?.set(Math.max(f.blink, f.squint * 0.38, f.wink), f.squint, f.gazeX, f.gazeY)
        eyeB.current?.set(Math.max(f.blink, f.squint * 0.38), f.squint, f.gazeX, f.gazeY)
        // brows: lift when happy/surprised, knit and lower when focused
        ;[browA.current, browB.current].forEach((g, i) => {
          if (!g) return
          const s = i === 0 ? 1 : -1
          const b = Math.max(-0.5, Math.min(1.2, f.brow))
          g.position.y = b * 0.032
          g.rotation.z = s * (0.28 * Math.max(-b, 0) - 0.09 * Math.max(b, 0)) + (i === 0 ? -0.04 : 0)
        })

        // mouth: a natural, slightly lopsided smile. `smile` lifts the corners,
        // `open` only parts the lips for real moments (laughing, cheering, surprise)
        const smile = Math.min(1, Math.max(0, f.mouth * 1.25))
        const open = Math.min(1, Math.max(0, (f.mouth - 0.45) / 0.6))
        const w = 0.098 + smile * 0.014 + open * 0.028
        const cy = -0.268
        const teethK = smooth(0.06, 0.3, open)
        for (let i = 0; i < MOUTH_N; i++) {
          const u = -1 + (2 * i) / (MOUTH_N - 1)
          const x = u * w
          const lift = u * u * (0.006 + 0.016 * smile) + 0.007 * smile * Math.max(0, u) ** 2
          const yTop = cy + lift
          const body = Math.pow(1 - u * u, 0.8)
          const depth = (0.006 + open * 0.08) * body
          strips.inner.set(i, 0, x, yTop)
          strips.inner.set(i, 1, x, yTop - depth)
          strips.teeth.set(i, 0, x * 0.9, yTop - 0.001)
          strips.teeth.set(i, 1, x * 0.9, yTop - 0.001 - Math.min(depth * 0.45, 0.028) * teethK)
          const tu = u * 0.62
          const tDepth = (0.006 + open * 0.08) * Math.pow(1 - tu * tu, 0.8)
          const tBot = cy + tu * tu * (0.006 + 0.016 * smile) - tDepth
          strips.tongue.set(i, 0, tu * w, tBot + Math.min(tDepth * 0.4, 0.04) * Math.pow(1 - u * u, 0.5) * teethK)
          strips.tongue.set(i, 1, tu * w, tBot + 0.002)
          // soft lower lip just under the mouth line
          const lb = yTop - depth - 0.004
          strips.lip.set(i, 0, x * 0.82, lb)
          strips.lip.set(i, 1, x * 0.82, lb - 0.018 * Math.pow(1 - u * u, 1.2))
        }
        strips.inner.commit()
        strips.teeth.commit()
        strips.tongue.commit()
        strips.lip.commit()
      },
    }
  }, [rigRef, strips])

  return (
    <group>
      {/* sculpted head */}
      <mesh material={m.skin} geometry={geo.skull} />
      {/* short hair at the back and sides */}
      <mesh material={m.hair} geometry={geo.hair} />
      {tufts.map((t, i) => (
        <group key={i} position={t.pos} rotation={t.rot}>
          <mesh material={m.hair} rotation={[0, 0, t.rz]} scale={[1.3, 0.62, 0.55]}>
            <sphereGeometry args={[t.s, 18, 12]} />
          </mesh>
        </group>
      ))}
      {[1, -1].map((s) => (
        <group key={s}>
          {/* short, tidy sideburn */}
          <mesh material={m.hair} position={[s * 0.485, 0.15, 0.06]} scale={[0.35, 0.85, 0.6]}>
            <sphereGeometry args={[0.1, 14, 10]} />
          </mesh>
          {/* ear */}
          <group position={[s * 0.5, -0.03, -0.02]} rotation={[0, s * 0.25, 0]}>
            <mesh material={m.skin} scale={[0.42, 0.9, 0.68]}>
              <sphereGeometry args={[0.12, 18, 12]} />
            </mesh>
            <mesh material={m.skinDark} position={[s * 0.022, 0, 0.022]} scale={[0.25, 0.58, 0.42]}>
              <sphereGeometry args={[0.12, 14, 10]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* pencil tucked behind the ear */}
      <group position={[0.53, 0.1, -0.05]} rotation={[0.2, 0, -1.0]}>
        <mesh material={m.pencil}>
          <cylinderGeometry args={[0.019, 0.019, 0.3, 6]} />
        </mesh>
        <mesh material={m.eraser} position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.019, 0.019, 0.035, 8]} />
        </mesh>
        <mesh material={m.wood} position={[0, -0.18, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.019, 0.05, 6]} />
        </mesh>
      </group>

      {/* eyes */}
      <Eye m={m} handles={eyeA} at={eyeAt[0]} />
      <Eye m={m} handles={eyeB} at={eyeAt[1]} />

      {/* brows: slim, nearly straight */}
      {browBase.map((bb, i) => (
        <group key={i} position={bb.pos} rotation={bb.rot}>
          <group ref={i === 0 ? browA : browB}>
            <mesh material={m.brow} position={[0, -0.24, 0]} rotation={[0, 0, Math.PI / 2 - 0.27 + (i === 0 ? -0.05 : 0.05)]} scale={[1, 1, 0.6]} userData={{ noShadow: true }}>
              <torusGeometry args={[0.24, 0.016, 8, 18, 0.54]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* nose: bridge, tip and wings */}
      <mesh material={m.skin} position={bridge.pos} rotation={bridge.rot} scale={[0.5, 1.5, 0.45]}>
        <sphereGeometry args={[0.042, 16, 12]} />
      </mesh>
      <mesh material={m.nose} position={nose.pos} rotation={nose.rot} scale={[1.05, 0.88, 1]}>
        <sphereGeometry args={[0.047, 20, 16]} />
      </mesh>
      {wings.map((w, i) => (
        <mesh key={i} material={m.nose} position={w.pos} rotation={w.rot} scale={[1, 0.8, 0.7]}>
          <sphereGeometry args={[0.024, 12, 10]} />
        </mesh>
      ))}

      {/* a hint of colour in the cheeks + freckles */}
      {cheeks.map((c, i) => (
        <mesh key={i} material={m.blush} position={c.pos} rotation={c.rot} scale={[1, 0.55, 0.2]} userData={{ noShadow: true }}>
          <sphereGeometry args={[0.08, 20, 12]} />
        </mesh>
      ))}
      {freckles.map((f, i) => (
        <mesh key={i} material={m.freckle} position={f.pos} userData={{ noShadow: true }}>
          <sphereGeometry args={[0.0065, 6, 6]} />
        </mesh>
      ))}

      {/* mouth */}
      <mesh geometry={strips.inner.geo} material={m.mouth} userData={{ noShadow: true }} frustumCulled={false} />
      <mesh geometry={strips.teeth.geo} material={m.teeth} userData={{ noShadow: true }} frustumCulled={false} />
      <mesh geometry={strips.tongue.geo} material={m.tongue} userData={{ noShadow: true }} frustumCulled={false} />
      <mesh geometry={strips.lip.geo} material={m.lip} userData={{ noShadow: true }} frustumCulled={false} />
    </group>
  )
}

type EyeHandles = { set: (close: number, squint: number, gx: number, gy: number) => void }

/** Upper lid rests slightly lowered over the iris: relaxed, confident, a little sly. */
const LID_OPEN = -0.98
const LID_CLOSED = 1.45

function Eye({ m, handles, at }: { m: M; handles: React.RefObject<EyeHandles>; at: { pos: THREE.Vector3; rot: THREE.Euler } }) {
  const upper = useRef<THREE.Group>(null!)
  const lower = useRef<THREE.Group>(null!)
  const iris = useRef<THREE.Group>(null!)
  useEffect(() => {
    handles.current = {
      set(close, squint, gx, gy) {
        upper.current.rotation.x = THREE.MathUtils.lerp(LID_OPEN, LID_CLOSED, Math.min(1, close))
        lower.current.rotation.x = THREE.MathUtils.lerp(0.78, -0.15, Math.min(1, squint))
        iris.current.position.set(gx * 0.024, gy * 0.018, 0)
      },
    }
  }, [handles])
  const R = 0.082
  return (
    <group position={at.pos} rotation={at.rot}>
      <group scale={[1.08, 1, 0.85]}>
        <mesh material={m.eyeWhite} userData={{ noShadow: true }}>
          <sphereGeometry args={[R, 28, 20]} />
        </mesh>
        <group ref={iris}>
          <mesh material={m.irisRing} position={[0, 0, R * 0.8]} scale={[1, 1, 0.45]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.05, 24, 16]} />
          </mesh>
          <mesh material={m.iris} position={[0, 0, R * 0.84]} scale={[1, 1, 0.45]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.043, 24, 16]} />
          </mesh>
          <mesh material={m.pupil} position={[0, 0, R * 0.92]} scale={[1, 1, 0.4]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.022, 20, 14]} />
          </mesh>
          <mesh material={m.glint} position={[0.016, 0.018, R * 0.99]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.0085, 10, 8]} />
          </mesh>
        </group>
        {/* eyelids rotate over the eyeball: real blinks and happy squints */}
        <group ref={upper} rotation={[LID_OPEN, 0, 0]}>
          <mesh material={m.skin} userData={{ noShadow: true }}>
            <sphereGeometry args={[R * 1.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh material={m.lash} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.6]} userData={{ noShadow: true }}>
            <torusGeometry args={[R * 1.1, 0.009, 6, 28]} />
          </mesh>
        </group>
        {/* soft crease above the lid gives the eye structure */}
        <mesh material={m.skinDark} position={[0, R * 0.42, R * 0.86]} rotation={[0, 0, Math.PI * 0.18]} userData={{ noShadow: true }}>
          <torusGeometry args={[R * 0.95, 0.005, 6, 20, Math.PI * 0.64]} />
        </mesh>
        <group ref={lower} rotation={[0.78, 0, 0]}>
          <mesh material={m.skin} userData={{ noShadow: true }}>
            <sphereGeometry args={[R * 1.07, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function HardHat({ m }: { m: M }) {
  return (
    <group rotation={[-0.3, 0, 0]} scale={0.88}>
      <mesh material={m.hat} scale={[1.02, 0.86, 1.06]}>
        <sphereGeometry args={[0.6, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* rear ridge only, so the badge stays clean */}
      <mesh material={m.hatDark} scale={[0.16, 0.9, 1.08]}>
        <sphereGeometry args={[0.6, 24, 16, Math.PI, Math.PI, 0, Math.PI / 2]} />
      </mesh>
      {/* brim with a longer front visor */}
      <mesh material={m.hat} position={[0, 0.0, 0.08]} scale={[1, 1, 1.14]}>
        <cylinderGeometry args={[0.7, 0.72, 0.05, 48]} />
      </mesh>
      <mesh material={m.hatDark} position={[0, -0.03, 0.08]} scale={[1, 1, 1.14]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.71, 0.02, 8, 48]} />
      </mesh>
      <mesh material={m.hatBadge} position={[0, 0.3, 0.535]} rotation={[-0.62, 0, 0]} userData={{ noShadow: true }}>
        <circleGeometry args={[0.15, 36]} />
      </mesh>
    </group>
  )
}
