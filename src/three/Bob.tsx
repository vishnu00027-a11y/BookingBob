import { useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBox } from './RoundedBox'
import { jobSheetTexture, labelTexture, strandTexture, twillTexture } from './textures'
import type { Anim } from '../lib/store'

/* ========================================================================== */
/*  Bob — the friendly veteran builder.                                        */
/*  Grey beard and handlebar moustache, round glasses, yellow hard hat,        */
/*  mustard shirt, brown suspenders, charcoal overalls, clipboard in hand.     */
/*                                                                              */
/*  Animation model: every animation is a function of time that returns target  */
/*  values for joints AND facial channels (brows, mouth, squint, gaze…). The     */
/*  rig damps toward those targets each frame, so any state blends into any     */
/*  other. Blinks, eye saccades, pointer-look, nods and surprise are layered on  */
/*  top additively, so Bob is never frozen.                                      */
/*  "a" = limb on +x (screen-right when facing camera), "b" = −x.                */
/*  The clipboard is held by both hands at rest; actions use the "a" arm while  */
/*  "b" keeps hold of the board (mirroring swaps the roles).                    */
/* ========================================================================== */

const KEYS = [
  'rootY', 'shiftX', 'tilt', 'lean', 'twist', 'squash',
  'headX', 'headY', 'headZ',
  'aShX', 'aShZ', 'aElX', 'aElZ',
  'bShX', 'bShZ', 'bElX', 'bElZ',
  'aHipX', 'aKnee', 'bHipX', 'bKnee',
  'aGrip', 'bGrip',
  'board', 'finger', 'open', 'thumb', 'slip', 'hatX', 'hatY',
  'brow', 'mouth', 'squint', 'wink', 'gazeX', 'gazeY',
] as const
type Key = (typeof KEYS)[number]
export type Pose = Record<Key, number>

/**
 * The clipboard grip, solved offline against Bob's real geometry for the "a"
 * (+x) arm: the palm rests flat on the board's side edge (facing inward), no
 * part of the palm or forearm passes through the board or his tummy, and the
 * elbow hangs relaxed beside him. The wrist bend only applies while gripping
 * (`aGrip`/`bGrip`), when the hand also swaps its mitten nubs for fingers that
 * wrap round the edge (see GripFingers). "b" is the mirror image.
 */
const HOLD = { shX: -0.875, shZ: 0.02, elX: -0.014, elZ: -0.351 }
const GRIP_WRIST = [1.527, -1.237, 0.36] as const
const holdA = (p: Pose) => {
  p.aShX = HOLD.shX
  p.aShZ = HOLD.shZ
  p.aElX = HOLD.elX
  p.aElZ = HOLD.elZ
  p.aGrip = 1
}
const holdB = (p: Pose) => {
  p.bShX = HOLD.shX
  p.bShZ = -HOLD.shZ
  p.bElX = HOLD.elX
  p.bElZ = -HOLD.elZ
  p.bGrip = 1
}

const face = (): Pose => {
  const p = Object.fromEntries(KEYS.map((k) => [k, 0])) as Pose
  p.squash = 1
  p.board = 1
  p.brow = 0.1
  p.mouth = 0.6
  p.squint = 0.1
  return p
}

function idle(t: number): Pose {
  const p = face()
  const ws = Math.sin(t * 1.15) // weight shift
  const br = Math.sin(t * 1.8) // breathing
  p.rootY = br * 0.008
  p.shiftX = ws * 0.035
  p.lean = -ws * 0.03
  p.squash = 1 + br * 0.012
  p.twist = Math.sin(t * 0.45) * 0.06
  p.headZ = Math.sin(t * 1.15 + 0.9) * 0.035
  p.headX = Math.sin(t * 0.9) * 0.02 - 0.02
  holdA(p)
  holdB(p)
  p.aKnee = Math.max(0, ws) * 0.12 + 0.03
  p.bKnee = Math.max(0, -ws) * 0.12 + 0.03
  p.aHipX = -p.aKnee * 0.45
  p.bHipX = -p.bKnee * 0.45
  return p
}

function walk(_t: number, ph: number): Pose {
  const p = face()
  const s = Math.sin(ph)
  p.rootY = Math.abs(Math.cos(ph)) * 0.08
  p.tilt = 0.08
  p.twist = s * 0.1
  p.lean = s * 0.03
  p.aHipX = s * 0.62
  p.bHipX = -s * 0.62
  p.aKnee = Math.max(0, Math.sin(ph + 1.7)) * 1.0
  p.bKnee = Math.max(0, Math.sin(ph + 1.7 + Math.PI)) * 1.0
  p.aShX = -s * 0.6
  p.aShZ = 0.18
  p.aElX = -0.55
  holdB(p)
  p.headZ = -s * 0.04
  p.headX = -0.04
  p.brow = 0.35
  p.mouth = 0.55
  return p
}

function wave(t: number): Pose {
  const p = idle(t)
  p.aShZ = 2.55 + Math.sin(t * 3) * 0.06
  p.aShX = -0.3
  p.aElX = 0
  p.aElZ = 0.35 + Math.sin(t * 8) * 0.42
  p.open = 1
  p.headZ = 0.12
  p.headY = 0.12
  p.lean = 0.05
  p.brow = 0.75
  p.mouth = 0.95
  p.squint = 0.4
  return p
}

/** Typing on the laptop; every few seconds he looks up to check the big screen. */
function type(t: number): Pose {
  const p = idle(t)
  const up = smooth(5, 5.5, t % 7.5) * (1 - smooth(7, 7.5, t % 7.5))
  const keys = 1 - up
  // quick, uneven taps, the two hands out of step
  const tapA = Math.max(0, Math.sin(t * 13) * Math.sin(t * 3.1 + 1)) * keys
  const tapB = Math.max(0, Math.sin(t * 11.5 + 2) * Math.sin(t * 2.7)) * keys
  p.aShX = -0.5
  p.bShX = -0.5
  p.aShZ = -0.1 + Math.sin(t * 1.9) * 0.03 * keys
  p.bShZ = 0.1 + Math.sin(t * 1.6) * 0.03 * keys
  p.aElX = -0.72 - tapA * 0.14
  p.bElX = -0.72 - tapB * 0.14
  p.aElZ = -0.5
  p.bElZ = 0.5
  p.aGrip = p.bGrip = 0
  p.board = 0
  p.tilt = 0.05 * keys
  p.twist = 0.12 * up
  p.headX = 0.3 * keys - 0.04
  p.headY = 0.78 * up
  p.headZ = 0
  p.gazeY = -0.55 * keys
  p.gazeX = Math.sin(t * 2.3) * 0.25 * keys + 0.4 * up
  p.brow = -0.1 + 0.5 * up
  return p
}

function point(t: number): Pose {
  const p = idle(t)
  p.aShZ = 1.4 + Math.sin(t * 2.2) * 0.04
  p.aShX = -0.45
  p.aElX = -0.05
  p.aElZ = 0
  p.finger = 1
  p.headY = 0.4
  p.headX = -0.05
  p.lean = -0.06
  p.brow = 0.6
  p.mouth = 0.75
  p.gazeX = 0.6
  return p
}

/** Hopping from one part of the page to the next: legs tucked, free arm up for balance */
function jump(t: number): Pose {
  const p = idle(t)
  p.aShZ = 1.75
  p.aShX = -0.2
  p.aElX = 0
  p.aElZ = 0.5
  p.open = 1
  p.aHipX = -0.85
  p.aKnee = 1.15
  p.bHipX = -0.3
  p.bKnee = 0.85
  p.tilt = 0.06
  p.headX = -0.08
  p.brow = 0.85
  p.mouth = 0.8
  return p
}

function celebrate(t: number): Pose {
  const p = idle(t)
  const j = Math.abs(Math.sin(t * 6.2))
  p.rootY = j * 0.38
  p.squash = 1 + (j < 0.2 ? (0.2 - j) * -0.4 : j * 0.03)
  p.aShZ = 2.7 + Math.sin(t * 12.4) * 0.14
  p.aShX = 0
  p.aElX = 0
  p.aElZ = 0.4
  p.open = 1
  const crouch = 1 - j
  p.aHipX = p.bHipX = -crouch * 0.42
  p.aKnee = p.bKnee = crouch * 0.9
  p.tilt = crouch * 0.1
  p.headX = -0.22
  p.hatY = j * 0.06
  p.brow = 0.95
  p.mouth = 1
  p.squint = 0.75
  return p
}

function thumbsUp(t: number): Pose {
  const p = idle(t)
  p.aShX = -0.75
  p.aShZ = 0.32
  p.aElX = -1.4
  p.aElZ = 0
  p.thumb = 1
  p.wink = 1
  p.mouth = 0.85
  p.brow = 0.55
  p.headZ = 0.12
  p.headY = 0.14
  p.lean = -0.03
  return p
}

function think(t: number): Pose {
  const p = idle(t)
  // hand to the beard, stroking it
  p.aShX = -1.0
  p.aShZ = -0.3
  p.aElX = -2.2 + Math.sin(t * 3) * 0.08
  p.aElZ = 0
  p.headZ = 0.1
  p.headX = -0.1 + Math.sin(t * 1.3) * 0.03
  p.gazeX = -0.5
  p.gazeY = 0.6
  p.brow = 0.6
  p.mouth = 0.12
  return p
}

function checkWatch(t: number): Pose {
  const p = idle(t)
  // the watch is on the "a" wrist; the other hand keeps the clipboard
  p.aShX = -0.95
  p.aShZ = -0.25
  p.aElX = -1.45
  p.aElZ = 0
  p.headX = 0.3
  p.headY = 0.28
  p.gazeY = -0.8
  p.gazeX = 0.4
  p.brow = 0.4
  p.mouth = 0.3
  return p
}

function adjustHat(t: number): Pose {
  const p = idle(t)
  p.aShZ = 2.2
  p.aShX = -0.55
  p.aElX = -1.05
  p.aElZ = 0
  p.hatX = Math.sin(t * 7) * 0.08
  p.hatY = 0.03
  p.headZ = -0.08
  p.mouth = 0.7
  p.brow = 0.45
  p.squint = 0.3
  return p
}

function stretch(t: number): Pose {
  const p = idle(t)
  // one-armed stretch and a roll of the neck
  p.aShZ = 2.9
  p.aShX = 0
  p.aElX = 0
  p.aElZ = 0.2
  p.lean = -0.1
  p.tilt = -0.08
  p.headZ = -0.2
  p.headX = -0.2
  p.mouth = 0.95
  p.squint = 0.9
  p.brow = 0.65
  return p
}

function lookAround(t: number): Pose {
  const p = idle(t)
  p.headY = Math.sin(t * 1.6) * 0.55
  p.headX = -0.06
  p.gazeX = Math.sin(t * 1.6 + 0.4) * 0.85
  p.brow = 0.4
  return p
}

/** A big karate chop through whatever is beside him (`s`: seconds since he began) */
function slice(t: number, _ph: number, s: number): Pose {
  const p = idle(t)
  const k = smooth(0.45, 0.62, s)
  p.aShZ = THREE.MathUtils.lerp(2.75, 1.0, k)
  p.aShX = -0.35
  p.aElX = 0
  p.aElZ = 0.45 * (1 - k)
  p.open = 1
  p.lean = THREE.MathUtils.lerp(0.09, -0.1, k)
  p.twist = THREE.MathUtils.lerp(-0.22, 0.2, k)
  p.headY = 0.5
  p.headX = -0.12 + k * 0.16
  p.gazeX = 0.6
  p.brow = 0.8
  p.mouth = 0.8
  p.aKnee = p.bKnee = 0.25 * k
  p.aHipX = p.bHipX = -0.12 * k
  return p
}

/** Tears a slip off his clipboard and holds it out */
function give(t: number, _ph: number, s: number): Pose {
  const p = idle(t)
  const k = smooth(0.4, 0.62, s)
  p.aShX = THREE.MathUtils.lerp(-1.3, -0.65, k)
  p.aShZ = THREE.MathUtils.lerp(-0.12, 1.25, k)
  p.aElX = THREE.MathUtils.lerp(-0.55, -0.1, k)
  p.aElZ = 0.1 * k
  p.headX = 0.25 * (1 - k)
  p.headY = 0.35 * k
  p.gazeY = -0.6 * (1 - k)
  p.gazeX = 0.5 * k
  p.lean = -0.07 * k
  p.brow = 0.7
  p.mouth = 0.8
  // on its way to the page after that
  p.slip = s > 0.3 && s < 1.15 ? 1 : 0
  return p
}

const POSES: Record<Anim, (t: number, phase: number, since: number) => Pose> = {
  idle, walk, jump, wave, type, point, celebrate, thumbsUp, think, checkWatch, adjustHat, stretch, lookAround,
  slice, give,
}

/** Mirror a pose so the other arm leads (e.g. point to screen-left). */
function mirror(p: Pose): Pose {
  const m = { ...p }
  m.aShX = p.bShX; m.bShX = p.aShX
  m.aShZ = -p.bShZ; m.bShZ = -p.aShZ
  m.aElX = p.bElX; m.bElX = p.aElX
  m.aElZ = -p.bElZ; m.bElZ = -p.aElZ
  m.aGrip = p.bGrip; m.bGrip = p.aGrip
  m.aHipX = p.bHipX; m.bHipX = p.aHipX
  m.aKnee = p.bKnee; m.bKnee = p.aKnee
  m.headY = -p.headY; m.headZ = -p.headZ
  m.lean = -p.lean; m.twist = -p.twist; m.shiftX = -p.shiftX
  m.gazeX = -p.gazeX
  return m
}

/* ========================================================================== */
/*  Geometry helpers                                                           */
/* ========================================================================== */
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

/** Skull: a slightly broad, soft ellipsoid (most of the jaw is beard) */
const SKULL = { a: 0.34, b: 0.37, c: 0.34 }
function onSkull(x: number, y: number, lift = 0) {
  const k = 1 - (x * x) / (SKULL.a * SKULL.a) - (y * y) / (SKULL.b * SKULL.b)
  const z = SKULL.c * Math.sqrt(Math.max(0, k))
  const n = new THREE.Vector3(x / SKULL.a ** 2, y / SKULL.b ** 2, z / SKULL.c ** 2).normalize()
  const pos = new THREE.Vector3(x, y, z).addScaledVector(n, lift)
  const rot = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n))
  return { pos, rot }
}

/** Full, rounded beard with combed grooves, sitting over the jaw */
function beardGeometry() {
  const g = new THREE.SphereGeometry(1, 96, 64)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const ux = p.getX(i)
    const uy = p.getY(i)
    const uz = p.getZ(i)
    const low = smooth(0.2, -1, uy)
    const w = 0.4 * (1 - 0.3 * low * low) * (1 + 0.06 * smooth(-0.2, 0.4, uy))
    const h = uy > 0 ? 0.17 : 0.28
    const ang = Math.atan2(ux, uz)
    const comb = smooth(0.45, -0.4, uy) * Math.max(0, uz + 0.3)
    const groove = 1 + (0.03 * Math.sin(ang * 15 + uy * 1.5) + 0.012 * Math.sin(ang * 37)) * comb
    let z = uz * 0.34 * groove
    if (z < 0) z *= 0.55 // hug the jaw at the back
    // round, slightly pointed bottom
    const y = uy * h - 0.03 * Math.max(0, uz) * low * low
    p.setXYZ(i, ux * w * groove, y, z)
  }
  g.computeVertexNormals()
  g.translate(0, -0.2, 0.05)
  return g
}

/** A tube along a curve with a varying radius (moustache, brows) */
function sweep(points: [number, number, number][], radius: (u: number) => number, segs = 48, radial = 14) {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)), false, 'centripetal')
  const g = new THREE.TubeGeometry(curve, segs, 1, radial, false)
  const p = g.attributes.position as THREE.BufferAttribute
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  for (let i = 0; i <= segs; i++) {
    const u = i / segs
    curve.getPointAt(u, c)
    const r = radius(u)
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c)
      p.setXYZ(k, v.x, v.y, v.z)
    }
  }
  g.computeVertexNormals()
  return g
}

/* ========================================================================== */
/*  Materials                                                                  */
/* ========================================================================== */
const makeMaterials = () => {
    // Every distinct material setup is its own GPU program, and on some GPUs
    // each one costs ~0.2-0.4 s to compile before Bob can appear. So Bob reuses
    // the programs the world already needs (plain standard, transparent
    // standard, basic) and keeps just one of his own: the sheen + strand bump
    // on his beard and hair, which is what really sells them.
    const std = (color: string, roughness = 0.6, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
      'sheen' in extra || 'clearcoat' in extra
        ? new THREE.MeshPhysicalMaterial({ color, roughness, ...extra })
        : new THREE.MeshStandardMaterial({ color, roughness, ...(extra as THREE.MeshStandardMaterialParameters) })
    const twill = twillTexture()
    return {
      // a faint warm glow stands in for the old sheen: skin stays peachy in shade
      skin: std('#EDBF9F', 0.55, { emissive: new THREE.Color('#7a3a24'), emissiveIntensity: 0.12 }),
      skinDark: std('#D99880', 0.6),
      nose: std('#E9A98F', 0.5),
      blush: new THREE.MeshStandardMaterial({ color: '#E98576', roughness: 0.8, transparent: true, opacity: 0.28, depthWrite: false }),
      beard: std('#A3A6AC', 0.85, { sheen: 0.7, sheenColor: new THREE.Color('#eef0f3'), sheenRoughness: 0.45, bumpMap: strandTexture('v', [16, 1]), bumpScale: 2.5 }),
      beardLight: std('#BFC2C7', 0.8, { sheen: 0.7, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.4, bumpMap: strandTexture('u', [1, 3]), bumpScale: 2 }),
      hair: std('#9A9DA3', 0.85, { sheen: 0.6, sheenColor: new THREE.Color('#e8eaee'), bumpMap: strandTexture('v', [10, 1]), bumpScale: 2 }),
      shirt: std('#D89A45', 0.86),
      shirtDark: std('#BE7F2F', 0.9),
      cuff: std('#9B5B34', 0.8),
      overalls: std('#48494D', 0.9, { map: twill }),
      overallsDark: std('#38393D', 0.92, { map: twill }),
      stitch: std('#C9A578', 0.8),
      strap: std('#8E5534', 0.6),
      pantCuff: std('#E3D4BD', 0.85),
      leather: std('#8A5230', 0.55),
      leatherDark: std('#5E3620', 0.65),
      boot: std('#9C5D31', 0.45),
      sole: std('#4A2E20', 0.85),
      lace: std('#D7A35C', 0.6),
      metal: std('#CDD2D9', 0.25, { metalness: 0.9 }),
      brass: std('#C9973F', 0.3, { metalness: 0.85 }),
      hat: std('#FAC63E', 0.3),
      hatDark: std('#E2AC2E', 0.5),
      hatClip: std('#EDE8DE', 0.45),
      hatLabel: new THREE.MeshStandardMaterial({ map: labelTexture('BOB'), roughness: 0.5 }),
      frame: std('#1E1C20', 0.25),
      lens: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false }),
      eyeWhite: std('#FBFAF7', 0.1),
      iris: std('#4A2E1B', 0.2),
      pupil: std('#0B0908', 0.15),
      // same setup as the world's flat materials, so no extra program
      glint: new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, fog: false }),
      lash: std('#3A2A22', 0.7),
      mouth: new THREE.MeshStandardMaterial({ color: '#4B191D', roughness: 0.6 }),
      teeth: new THREE.MeshStandardMaterial({ color: '#FBF7EE', roughness: 0.3 }),
      tongue: new THREE.MeshStandardMaterial({ color: '#D96E78', roughness: 0.45 }),
      lip: std('#D38B7A', 0.5),
      clipboard: std('#F2953E', 0.5),
      paper: new THREE.MeshStandardMaterial({ map: jobSheetTexture(), roughness: 0.85 }),
      wood: std('#C07F45', 0.65),
      pencil: std('#F2C14E', 0.45),
      watchFace: new THREE.MeshStandardMaterial({ color: '#F7F4EC', roughness: 0.2 }),
    }
}
let materials: ReturnType<typeof makeMaterials> | undefined
/** every Bob on the page shares one set, so their shaders are built once */
const sharedMaterials = () => (materials ??= makeMaterials())
type M = ReturnType<typeof makeMaterials>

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
  /** a one-off action is playing (opens his mouth for the moment) */
  action: Anim | null
  /** seconds since it began */
  since: number
  speaking: boolean
  /** his notes are put away (he is at his desk) */
  handsFree: boolean
}

/**
 * There is one Bob for the whole page. He is re-posed for each section right
 * before it is drawn, so everything that carries over from frame to frame
 * (springs, blinks, glances) is kept per section, under a key.
 */
export type BobHandle = {
  pose: (key: string, mo: BobMotion, t: number, dt: number, camera: THREE.Camera) => void
  /** where a hand is, in the scene */
  hand: (side: 1 | -1, out: THREE.Vector3) => THREE.Vector3
}

const HIP_Y = 1.22

/** suspender path (y, z at x = 0): front bib, over the shoulder, down the back */
const STRAP: [number, number, number][] = [
  [0, 0.78, 0.445], [0, 0.93, 0.365], [0, 1.045, 0.245], [0, 1.13, 0.08],
  [0, 1.13, -0.08], [0, 1.045, -0.225], [0, 0.9, -0.34], [0, 0.7, -0.385], [0, 0.42, -0.39],
]

const newState = () => ({
  cur: { current: idle(0) },
  vel: { current: {} as Record<string, number> },
  lookSm: { current: { x: 0, y: 0 } },
  /** 0..1: how much Bob is reading his clipboard (vs. looking at the visitor) */
  read: { current: 1 },
  talk: { current: { v: 0, next: 0 } },
  act: { current: { anim: null as Anim | null, start: 0 } },
  blink: { current: { next: 1.5, t: 0, double: false } },
  sacc: { current: { x: 0, y: 0, tx: 0, ty: 0, next: 0.5 } },
  /** smoothed mouth opening: closed at rest, opens to talk or for big moments */
  mouthSm: { current: 0 },
})

export function Bob({ handle }: { handle: React.RefObject<BobHandle | null> }) {
  const m = sharedMaterials()
  const strap = useMemo(() => sweep(STRAP, () => 0.016, 40, 8), [])
  const states = useRef(new Map<string, ReturnType<typeof newState>>())
  const camLocal = useMemo(() => new THREE.Vector3(), [])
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
    board: useRef<THREE.Group>(null!),
    fingerA: useRef<THREE.Group>(null!),
    fingerB: useRef<THREE.Group>(null!),
    thumbA: useRef<THREE.Group>(null!),
    slipA: useRef<THREE.Group>(null!),
    slipB: useRef<THREE.Group>(null!),
    openA: useRef<THREE.Group>(null!),
    openB: useRef<THREE.Group>(null!),
    aWrist: useRef<THREE.Group>(null!),
    bWrist: useRef<THREE.Group>(null!),
    aNubs: useRef<THREE.Group>(null!),
    bNubs: useRef<THREE.Group>(null!),
    aGripF: useRef<THREE.Group>(null!),
    bGripF: useRef<THREE.Group>(null!),
  }
  const faceRig = useRef<FaceRig>(null!)

  // every part of Bob casts a shadow (small details on the face don't)
  useEffect(() => {
    root.current.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh && !mesh.userData.noShadow) mesh.castShadow = true
    })
  }, [])

  useImperativeHandle(handle, () => ({ hand: (side, out) => (side === 1 ? r.aWrist : r.bWrist).current.getWorldPosition(out), pose: (key, mo, t, dt, camera) => {
    let st = states.current.get(key)
    if (!st) states.current.set(key, (st = newState()))
    const { cur, vel, lookSm, read, talk, act, blink, sacc, mouthSm } = st
    let target = POSES[mo.anim](t, mo.phase, mo.since)
    if (mo.handsFree) {
      // no clipboard: arms that would hold it hang relaxed (or swing, walking)
      const swing = mo.anim === 'walk' ? Math.sin(mo.phase) * 0.6 : 0
      if (target.aGrip) Object.assign(target, { aShX: -0.08 - swing, aShZ: 0.14, aElX: -0.3, aElZ: 0, aGrip: 0 })
      if (target.bGrip) Object.assign(target, { bShX: -0.08 + swing, bShZ: -0.14, bElX: -0.3, bElZ: 0, bGrip: 0 })
      target.board = 0
    }
    if (mo.side === -1 && mo.anim !== 'walk') target = mirror(target)
    const c = cur.current
    const fast = mo.anim === 'walk' || mo.anim === 'jump' || mo.anim === 'celebrate' || mo.anim === 'type' || mo.anim === 'wave' || mo.anim === 'give'
    // critically damped springs: joints ease in and out of every pose instead of
    // jumping off at full speed (which is what made the motion look robotic)
    const w = mo.anim === 'slice' ? 17 : fast ? 12 : 7.5
    const v = vel.current
    for (const k of KEYS) {
      if (k === 'slip') {
        c[k] = target[k]
        continue
      }
      if (k === 'gazeX' || k === 'gazeY') {
        c[k] = THREE.MathUtils.damp(c[k], target[k], 10, dt)
        continue
      }
      if (k === 'aGrip' || k === 'bGrip') {
        // the fingers let go of the clipboard at once, and only close on it
        // again when the hand is really back at its edge
        const a = k === 'aGrip'
        const off = Math.abs((a ? c.aShX : c.bShX) - HOLD.shX) + Math.abs((a ? c.aShZ : -c.bShZ) - HOLD.shZ) + Math.abs((a ? c.aElZ : -c.bElZ) - HOLD.elZ)
        const close = target[k] > 0.5 && off < 0.3
        c[k] = THREE.MathUtils.damp(c[k], close ? 1 : 0, close ? 14 : 40, dt)
        continue
      }
      const vk = v[k] ?? 0
      const a = w * w * (target[k] - c[k]) - 2 * w * vk
      v[k] = vk + a * dt
      c[k] += v[k] * dt
    }
    // pointer-look is smoothed here too, so it never snaps (e.g. when a walk starts)
    lookSm.current.x = THREE.MathUtils.damp(lookSm.current.x, mo.look.x, 4, dt)
    lookSm.current.y = THREE.MathUtils.damp(lookSm.current.y, mo.look.y, 4, dt)
    const look = lookSm.current

    /* --- additive layers ------------------------------------------------- */
    const s = sacc.current
    s.next -= dt
    if (s.next <= 0) {
      // small, calm glances that keep coming back to the visitor
      const home = Math.random() < 0.6
      s.tx = home ? 0 : (Math.random() - 0.5) * 0.24
      s.ty = home ? 0 : (Math.random() - 0.5) * 0.12
      s.next = 1.4 + Math.random() * 3
    }
    s.x = THREE.MathUtils.damp(s.x, s.tx, 30, dt)
    s.y = THREE.MathUtils.damp(s.y, s.ty, 30, dt)

    // Bob reads his job sheet by default. He looks up at the visitor to wave
    // hello and while he walks or jogs between sections; a few actions keep
    // their own target (his watch, the blueprint he points at, his laptop).
    const atCamera = mo.anim === 'wave' || mo.anim === 'walk' || mo.anim === 'jump'
    const own = mo.anim === 'checkWatch' || mo.anim === 'point' || mo.anim === 'type' || mo.anim === 'slice' || mo.anim === 'give'
    const readT = atCamera || own || mo.handsFree ? 0 : 1
    // looking up is immediate (it has to land with the wave); settling back
    // down to the sheet is unhurried
    read.current = THREE.MathUtils.damp(read.current, readT, readT > read.current ? 2.5 : 14, dt)
    const rd = read.current
    // when looking up, eyes meet the camera (no idle glances away)
    const eye = atCamera ? 0.15 : 1
    // eyes run along the lines of the sheet, then hop back to the next line
    const line = (t * 0.55) % 1
    const scanX = (line < 0.82 ? -0.35 + (line / 0.82) * 0.7 : 0.35 - ((line - 0.82) / 0.18) * 0.7) * 0.6
    const scanY = -0.85 + Math.sin(t * 0.21) * 0.08

    // where the camera is, seen from Bob (he may be side-on while walking):
    // turn the head toward it within a natural neck range, eyes do the rest
    root.current.worldToLocal(camLocal.copy(camera.position))
    const camYaw = Math.atan2(camLocal.x, camLocal.z)
    const neckYaw = THREE.MathUtils.clamp(camYaw, -0.8, 0.8)
    const toCam = atCamera ? 1 - rd : 0
    const lookAmt = (mo.anim === 'walk' || mo.anim === 'type' ? 0.25 : 1) * (1 - rd)
    const nod = Math.sin(t * 7) * 0.05 * mo.nod
    const hx = c.headX - look.y * 0.24 * lookAmt + nod + rd * 0.4
    const hy = c.headY + look.x * 0.42 * lookAmt + (neckYaw - c.headY) * toCam

    r.body.current.position.set(c.shiftX, HIP_Y + c.rootY, 0)
    r.body.current.rotation.set(c.tilt, 0, c.lean)
    r.torso.current.rotation.y = c.twist
    const sq = c.squash || 1
    r.torso.current.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
    r.head.current.rotation.set(hx, hy - c.twist * 0.6, c.headZ)
    r.hat.current.position.y = 0.27 + c.hatY
    r.hat.current.rotation.z = c.hatX

    r.aSh.current.rotation.set(c.aShX, 0, c.aShZ)
    r.aEl.current.rotation.set(c.aElX, 0, c.aElZ)
    r.bSh.current.rotation.set(c.bShX, 0, c.bShZ)
    r.bEl.current.rotation.set(c.bElX, 0, c.bElZ)
    r.aHip.current.rotation.x = c.aHipX
    r.bHip.current.rotation.x = c.bHipX
    r.aKnee.current.rotation.x = c.aKnee
    r.bKnee.current.rotation.x = c.bKnee
    // legs travel with the hips (jumps, bobbing) and stay under the body
    r.aHip.current.position.set(0.24 + c.shiftX, HIP_Y + c.rootY, 0)
    r.bHip.current.position.set(-0.24 + c.shiftX, HIP_Y + c.rootY, 0)

    const vis = (g: THREE.Group, v: number) => g.scale.setScalar(Math.max(0.0001, v))
    vis(r.board.current, THREE.MathUtils.smoothstep(c.board, 0.3, 0.8))
    vis(r.fingerA.current, mo.side === 1 ? c.finger : 0)
    vis(r.fingerB.current, mo.side === -1 ? c.finger : 0)
    vis(r.thumbA.current, c.thumb)
    vis(r.slipA.current, mo.side === 1 ? c.slip : 0)
    vis(r.slipB.current, mo.side === -1 ? c.slip : 0)
    if (c.slip) {
      // however the arm turns, the slip stays upright and towards the camera
      const slip = mo.side === 1 ? r.slipA.current : r.slipB.current
      slip.parent!.getWorldQuaternion(slip.quaternion).invert()
    }
    const open = THREE.MathUtils.clamp(c.open, 0, 1)
    vis(r.openA.current, mo.side === 1 ? open : 0)
    vis(r.openB.current, mo.side === -1 ? open : 0)
    // clipboard grip: bend the wrist onto the board edge and swap the mitten
    // nubs for fingers wrapped round the edge (they retract as the hand leaves)
    const ga = THREE.MathUtils.clamp(c.aGrip, 0, 1)
    const gb = THREE.MathUtils.clamp(c.bGrip, 0, 1)
    r.aWrist.current.rotation.set(GRIP_WRIST[0] * ga, GRIP_WRIST[1] * ga, GRIP_WRIST[2] * ga)
    r.bWrist.current.rotation.set(GRIP_WRIST[0] * gb, -GRIP_WRIST[1] * gb, -GRIP_WRIST[2] * gb)
    const grow = (g: number) => THREE.MathUtils.smoothstep(g, 0.55, 0.95)
    vis(r.aNubs.current, Math.min(1 - grow(ga), mo.side === 1 ? 1 - open : 1))
    vis(r.bNubs.current, Math.min(1 - grow(gb), mo.side === -1 ? 1 - open : 1))
    vis(r.aGripF.current, grow(ga))
    vis(r.bGripF.current, grow(gb))

    /* --- face ------------------------------------------------------------ */
    const b = blink.current
    b.t += dt
    let close = 0
    if (b.t > b.next) {
      const k = (b.t - b.next) / 0.2
      close = k < 1 ? (k < 0.35 ? k / 0.35 : 1 - smooth(0.35, 1, k)) : 0
      if (k >= 1) {
        b.t = 0
        b.double = !b.double && Math.random() < 0.2
        b.next = b.double ? 0.12 : 1.8 + Math.random() * 3.4
      }
    }
    const surprise = mo.surprise
    const delight = mo.delight
    // mouth stays closed in a smile at rest; it opens while Bob is talking
    // (chattering), during an action, or when startled, then closes again
    let mouthT = 0
    // talking: a new "syllable" every ~0.1-0.18 s, with real closures between words
    const tk = talk.current
    if (mo.speaking) {
      tk.next -= dt
      if (tk.next <= 0) {
        tk.v = Math.random() < 0.22 ? 0 : 0.2 + Math.random() * 0.5
        tk.next = 0.1 + Math.random() * 0.08
      }
      mouthT = tk.v
    } else tk.v = 0
    // actions: open for the moment itself, then settle back to a closed smile
    // (a cheer keeps it open)
    const actNow = mo.action
    if (actNow !== act.current.anim) act.current = { anim: actNow, start: t }
    if (actNow) {
      const since = t - act.current.start
      const env = actNow === 'celebrate' ? 1 : 1 - smooth(0.5, 1.1, since)
      mouthT = Math.max(mouthT, target.mouth * env)
    }
    if (surprise > 0.4) mouthT = Math.max(mouthT, (surprise - 0.4) * 0.6)
    mouthSm.current = THREE.MathUtils.damp(mouthSm.current, mouthT, mouthT > mouthSm.current ? 24 : 14, dt)
    faceRig.current?.update({
      blink: close,
      squint: Math.min(1, c.squint + delight * 0.25) * (1 - surprise * 0.8),
      wink: c.wink,
      brow: c.brow + surprise * 0.35 + delight * 0.15,
      mouth: Math.min(1.1, mouthSm.current),
      gazeX: THREE.MathUtils.clamp(THREE.MathUtils.lerp((atCamera ? THREE.MathUtils.clamp((camYaw - neckYaw) * 1.6, -0.8, 0.8) : c.gazeX) + (s.x + look.x * 0.3) * eye, scanX, rd), -1, 1),
      gazeY: THREE.MathUtils.clamp(THREE.MathUtils.lerp((atCamera ? 0.05 : c.gazeY) + (s.y + look.y * 0.25) * eye, scanY, rd), -1, 1),
    })
  } }))

  return (
    <group
      ref={root}
      name="bob"
    >
      <Leg m={m} side={1} hip={r.aHip} knee={r.aKnee} />
      <Leg m={m} side={-1} hip={r.bHip} knee={r.bKnee} />

      <group ref={r.body} position={[0, HIP_Y, 0]}>
        {/* seat of the overalls */}
        <mesh material={m.overalls} position={[0, 0.0, -0.02]} scale={[0.5, 0.3, 0.42]}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>

        <group ref={r.torso}>
          {/* mustard work shirt over a round tummy */}
          <mesh material={m.shirt} position={[0, 0.55, 0]} scale={[1, 1, 0.86]}>
            <capsuleGeometry args={[0.5, 0.28, 14, 36]} />
          </mesh>
          {/* collar points either side of the beard */}
          {[1, -1].map((s) => (
            <mesh key={s} material={m.shirt} position={[s * 0.16, 1.0, 0.24]} rotation={[0.5, 0, s * 0.55]} scale={[1, 1, 0.3]}>
              <coneGeometry args={[0.12, 0.2, 3]} />
            </mesh>
          ))}

          {/* charcoal overalls: trousers, bib, stitching */}
          <mesh material={m.overalls} position={[0, 0.13, 0]} scale={[1, 1, 0.86]}>
            <cylinderGeometry args={[0.515, 0.505, 0.44, 36]} />
          </mesh>
          <RoundedBox args={[0.68, 0.52, 0.1]} radius={0.045} smoothness={4} position={[0, 0.56, 0.38]} rotation={[-0.08, 0, 0]} material={m.overalls} />
          <mesh material={m.stitch} position={[0, 0.13, 0.44]}>
            <boxGeometry args={[0.012, 0.42, 0.012]} />
          </mesh>
          {/* bib pocket peeking out beside the clipboard */}
          <RoundedBox args={[0.2, 0.2, 0.03]} radius={0.012} position={[0.21, 0.58, 0.44]} rotation={[-0.08, 0, 0]} material={m.overallsDark} />

          {/* brown suspender straps with metal clips */}
          {[1, -1].map((s) => (
            <group key={s}>
              <mesh material={m.strap} geometry={strap} position={[s * 0.27, 0, 0]} scale={[3, 1, 1]} />
              {/* stitched edge and the metal slider on the strap */}
              <RoundedBox args={[0.11, 0.09, 0.03]} radius={0.012} position={[s * 0.27, 0.8, 0.45]} rotation={[-0.08, 0, 0]} material={m.metal} />
              <mesh material={m.metal} position={[s * 0.27, 0.8, 0.468]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 0.01, 12]} />
              </mesh>
              <RoundedBox args={[0.1, 0.045, 0.025]} radius={0.008} position={[s * 0.27, 0.99, 0.335]} rotation={[0.85, 0, 0]} material={m.metal} />
              {/* brass side button on the waistband */}
              <mesh material={m.brass} position={[s * 0.42, 0.3, 0.25]} rotation={[Math.PI / 2, 0, s * -0.6]} scale={[1, 0.5, 1]}>
                <cylinderGeometry args={[0.035, 0.035, 0.04, 16]} />
              </mesh>
            </group>
          ))}

          {/* leather tool pouch on the hip */}
          <group position={[0.5, 0.06, 0.16]} rotation={[0, 0.6, 0.05]}>
            <RoundedBox args={[0.2, 0.28, 0.12]} radius={0.035} smoothness={4} material={m.leather} />
            <RoundedBox args={[0.21, 0.08, 0.13]} radius={0.02} position={[0, 0.11, 0.005]} material={m.leatherDark} />
            <mesh material={m.pencil} position={[-0.04, 0.2, 0]} rotation={[0, 0, 0.12]}>
              <cylinderGeometry args={[0.014, 0.014, 0.18, 6]} />
            </mesh>
            <mesh material={m.wood} position={[0.02, 0.21, 0.01]} rotation={[0, 0, -0.08]}>
              <cylinderGeometry args={[0.018, 0.018, 0.2, 8]} />
            </mesh>
            <mesh material={m.metal} position={[0.06, 0.19, -0.01]} rotation={[0, 0, -0.2]}>
              <cylinderGeometry args={[0.01, 0.01, 0.16, 6]} />
            </mesh>
          </group>

          {/* the clipboard: the job sheet faces Bob (visitors see the orange back),
              top tipped away from him as if he's reading it */}
          <group ref={r.board} position={[0, 0.43, 0.62]} rotation={[0.22, 0, 0]}>
          <group rotation={[0, Math.PI, 0]}>
            <RoundedBox args={[0.64, 0.84, 0.035]} radius={0.025} smoothness={4} material={m.clipboard} />
            <mesh material={m.paper} position={[0, -0.03, 0.019]} userData={{ noShadow: true }}>
              <planeGeometry args={[0.54, 0.72]} />
            </mesh>
            <group position={[0, 0.39, 0.03]}>
              <RoundedBox args={[0.26, 0.1, 0.035]} radius={0.02} material={m.metal} />
              <mesh material={m.metal} position={[0, -0.02, 0.025]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.018, 0.018, 0.2, 10]} />
              </mesh>
              <mesh material={m.metal} position={[0, 0.06, 0]} rotation={[0, 0, 0]}>
                <torusGeometry args={[0.03, 0.009, 6, 16]} />
              </mesh>
            </group>
          </group>
            <GripFingers m={m} side={1} innerRef={r.aGripF} />
            <GripFingers m={m} side={-1} innerRef={r.bGripF} />
          </group>

          <Arm m={m} side={1} sh={r.aSh} el={r.aEl} wrist={r.aWrist} nubs={r.aNubs} finger={r.fingerA} open={r.openA} thumb={r.thumbA} watch><Slip m={m} innerRef={r.slipA} /></Arm>
          <Arm m={m} side={-1} sh={r.bSh} el={r.bEl} wrist={r.bWrist} nubs={r.bNubs} finger={r.fingerB} open={r.openB}><Slip m={m} innerRef={r.slipB} /></Arm>

          {/* neck */}
          <mesh material={m.skin} position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.15, 0.17, 0.16, 16]} />
          </mesh>

          <group ref={r.head} position={[0, 1.41, 0.02]}>
            <Head m={m} rigRef={faceRig} />
            <group ref={r.hat} position={[0, 0.27, -0.02]}>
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
    <group ref={hip} position={[side * 0.24, HIP_Y, 0]}>
      <mesh material={m.overalls} position={[0, -0.22, 0]}>
        <capsuleGeometry args={[0.2, 0.26, 8, 22]} />
      </mesh>
      <group ref={knee} position={[0, -0.5, 0]}>
        <mesh material={m.overalls} position={[0, -0.13, 0]}>
          <capsuleGeometry args={[0.185, 0.14, 8, 22]} />
        </mesh>
        {/* knee patch */}
        <RoundedBox args={[0.24, 0.2, 0.06]} radius={0.03} position={[0, -0.03, 0.16]} material={m.overallsDark} />
        {/* rolled cuff */}
        <mesh material={m.pantCuff} position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 24]} />
        </mesh>
        <mesh material={m.pantCuff} position={[0, -0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.02, 8, 24]} />
        </mesh>
        {/* chunky work boot */}
        <group position={[0, -0.58, 0.07]}>
          <RoundedBox args={[0.38, 0.24, 0.52]} radius={0.1} smoothness={5} material={m.boot} />
          <mesh material={m.boot} position={[0, -0.01, 0.17]} scale={[1, 0.7, 1]}>
            <sphereGeometry args={[0.19, 22, 16]} />
          </mesh>
          <RoundedBox args={[0.42, 0.08, 0.62]} radius={0.03} position={[0, -0.11, 0.04]} material={m.sole} />
          {[-0.2, -0.08, 0.04, 0.16, 0.28].map((z) => (
            <mesh key={z} material={m.sole} position={[0, -0.155, z]}>
              <boxGeometry args={[0.38, 0.03, 0.05]} />
            </mesh>
          ))}
          {[0.0, 0.07].map((z) => (
            <mesh key={z} material={m.lace} position={[0, 0.12, z]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.016, 0.14, 4, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}

/** the coupon, fresh off the clipboard: held up, always facing the visitor (see pose) */
function Slip({ m, innerRef }: { m: M; innerRef: R }) {
  return (
    <group ref={innerRef} scale={0.0001}>
      <group position={[0, 0.27, 0.13]} rotation={[0, 0, 0.12]}>
        <mesh material={m.watchFace}>
          <boxGeometry args={[0.6, 0.36, 0.014]} />
        </mesh>
        <mesh material={m.overallsDark} position={[-0.07, -0.01, 0]} userData={{ noShadow: true }}>
          <boxGeometry args={[0.32, 0.09, 0.02]} />
        </mesh>
        {[-0.12, -0.04, 0.04, 0.12].map((y) => (
          <mesh key={y} material={m.overallsDark} position={[0.18, y, 0]} userData={{ noShadow: true }}>
            <boxGeometry args={[0.012, 0.045, 0.02]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Arm({ m, side, sh, el, wrist, nubs, finger, open, thumb, watch, children }: { m: M; side: 1 | -1; sh: R; el: R; wrist: R; nubs: R; finger: R; open: R; thumb?: R; watch?: boolean; children?: React.ReactNode }) {
  return (
    <group ref={sh} position={[side * 0.56, 0.86, 0]}>
      {/* short sleeve */}
      <mesh material={m.shirt}>
        <sphereGeometry args={[0.2, 22, 16]} />
      </mesh>
      <mesh material={m.shirt} position={[0, -0.13, 0]}>
        <capsuleGeometry args={[0.17, 0.14, 8, 20]} />
      </mesh>
      <mesh material={m.cuff} position={[0, -0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.045, 10, 24]} />
      </mesh>
      <mesh material={m.skin} position={[0, -0.32, 0]}>
        <capsuleGeometry args={[0.125, 0.1, 8, 18]} />
      </mesh>
      <group ref={el} position={[0, -0.4, 0]}>
        <mesh material={m.skin} position={[0, -0.15, 0]}>
          <capsuleGeometry args={[0.12, 0.16, 8, 18]} />
        </mesh>
        {watch && (
          <group position={[0, -0.27, 0]}>
            <mesh material={m.leatherDark} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.11, 0.025, 8, 20]} />
            </mesh>
            <mesh material={m.metal} position={[0.125, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 0.025, 18]} />
            </mesh>
            <mesh material={m.watchFace} position={[0.139, 0, 0]} rotation={[0, Math.PI / 2, 0]} userData={{ noShadow: true }}>
              <circleGeometry args={[0.036, 18]} />
            </mesh>
          </group>
        )}
        {/* big, friendly hand: palm, curled fingers, thumb */}
        <group ref={wrist} position={[0, -0.39, 0]}>
          <mesh material={m.skin} scale={[1, 1.05, 0.8]}>
            <sphereGeometry args={[0.135, 22, 16]} />
          </mesh>
          <group ref={nubs}>
          {[-0.066, -0.022, 0.022, 0.066].map((x, i) => (
            <mesh key={x} material={m.skin} position={[x * side, -0.11 + Math.abs(x) * 0.25, 0.045]} rotation={[0.75, 0, -x * side * 1.2]}>
              <capsuleGeometry args={[0.034, 0.06 + (i === 1 || i === 2 ? 0.015 : 0), 6, 10]} />
            </mesh>
          ))}
          <mesh material={m.skin} position={[-side * 0.11, 0.0, 0.06]} rotation={[0.3, 0, side * 0.6]}>
            <capsuleGeometry args={[0.045, 0.08, 6, 10]} />
          </mesh>
          </group>
          <group ref={finger} scale={0.0001}>
            <mesh material={m.skin} position={[0, -0.19, 0.02]}>
              <capsuleGeometry args={[0.042, 0.13, 6, 10]} />
            </mesh>
          </group>
          {/* open hand for a proper wave: four spread fingers and a thumb */}
          <group ref={open} scale={0.0001}>
            {[-0.084, -0.029, 0.029, 0.084].map((x, i) => (
              <mesh key={x} material={m.skin} position={[x * 1.18 * side, i === 0 || i === 3 ? -0.17 : -0.195, 0.01]} rotation={[0, 0, x * side * 2.6]}>
                <capsuleGeometry args={[0.034, i === 0 || i === 3 ? 0.1 : 0.13, 6, 12]} />
              </mesh>
            ))}
            <mesh material={m.skin} position={[-side * 0.15, -0.05, 0.02]} rotation={[0, 0, -side * 0.95]}>
              <capsuleGeometry args={[0.04, 0.09, 6, 12]} />
            </mesh>
          </group>
          {thumb && (
            <group ref={thumb} scale={0.0001}>
              <mesh material={m.skin} position={[0, 0.0, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.052, 0.1, 6, 10]} />
              </mesh>
            </group>
          )}
          {children}
        </group>
      </group>
    </group>
  )
}

/** a capsule running from a to b (for fingers laid along a path) */
function Segment({ a, b, r, material }: { a: readonly number[]; b: readonly number[]; r: number; material: THREE.Material }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a)
    const B = new THREE.Vector3(...b)
    const d = B.clone().sub(A)
    return {
      pos: A.clone().add(B).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    }
  }, [a, b])
  return (
    <mesh material={material} position={pos} quaternion={quat}>
      <capsuleGeometry args={[r, len, 6, 12]} />
    </mesh>
  )
}

/* Fingers that wrap round the clipboard's side edge, in the board's own frame
   (board: 0.64 x 0.84 x 0.035; +z faces the camera). They grow out of the palm,
   which the arm rests flat on the edge, so from the front you see four fingers
   curled over the edge and the thumb tucked behind the board. */
const GRIP_PALM_Y = -0.063
const GRIP_FINGERS = [0.074, 0.026, -0.022, -0.07].map((dy, i) => {
  const y = GRIP_PALM_Y + dy
  const reach = i === 1 || i === 2 ? 0.275 : 0.29 // middle fingers a touch longer
  return { a: [0.4, y, 0.07], b: [reach, y - 0.004, 0.0525] } as const
})
const GRIP_THUMB = { a: [0.4, GRIP_PALM_Y - 0.01, -0.07], b: [0.305, GRIP_PALM_Y + 0.01, -0.0605] } as const

function GripFingers({ m, side, innerRef }: { m: M; side: 1 | -1; innerRef: R }) {
  const flip = (v: readonly number[]) => [v[0] * side, v[1], v[2]] as const
  return (
    // scaled from the palm, so the fingers retract into it when Bob lets go
    <group position={[side * 0.43, GRIP_PALM_Y, 0]}>
      <group ref={innerRef} scale={0.0001}>
        <group position={[-side * 0.43, -GRIP_PALM_Y, 0]}>
          {GRIP_FINGERS.map((f, i) => (
            <Segment key={i} a={flip(f.a)} b={flip(f.b)} r={0.033} material={m.skin} />
          ))}
          <Segment a={flip(GRIP_THUMB.a)} b={flip(GRIP_THUMB.b)} r={0.04} material={m.skin} />
        </group>
      </group>
    </group>
  )
}

/* -------------------------------- face ------------------------------------ */

type FaceState = { blink: number; squint: number; wink: number; brow: number; mouth: number; gazeX: number; gazeY: number }
type FaceRig = { update: (f: FaceState) => void }

const MOUSTACHE: [number, number, number][] = [
  [0.0, -0.085, 0.425],
  [0.08, -0.095, 0.415],
  [0.165, -0.12, 0.38],
  [0.245, -0.125, 0.33],
  [0.3, -0.09, 0.29],
  [0.315, -0.05, 0.27],
  [0.29, -0.036, 0.275],
]
const BROW: [number, number, number][] = [
  [0.045, 0.21, 0.37],
  [0.12, 0.238, 0.36],
  [0.2, 0.24, 0.32],
  [0.265, 0.215, 0.26],
]

function Head({ m, rigRef }: { m: M; rigRef: React.RefObject<FaceRig> }) {
  const eyeA = useRef<EyeHandles>(null!)
  const eyeB = useRef<EyeHandles>(null!)
  const browA = useRef<THREE.Group>(null!)
  const browB = useRef<THREE.Group>(null!)
  const mouth = useRef<THREE.Group>(null!)
  const teeth = useRef<THREE.Mesh>(null!)
  const tongue = useRef<THREE.Mesh>(null!)
  const lip = useRef<THREE.Group>(null!)

  const geo = useMemo(
    () => ({
      beard: beardGeometry(),
      // handlebar: full in the middle, tapering into upturned curls
      moustache: sweep(MOUSTACHE, (u) => 0.02 + 0.046 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.12)) * (1 - u * 0.3)),
      brow: sweep(BROW, (u) => 0.016 + 0.026 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12)), 28, 10),
      hair: new THREE.SphereGeometry(1, 40, 24, Math.PI * 0.95, Math.PI * 1.1, Math.PI * 0.3, Math.PI * 0.42),
    }),
    [],
  )
  const nose = useMemo(() => onSkull(0, 0.0, 0.035), [])
  const cheeks = useMemo(() => [onSkull(0.2, 0.0, 0.0), onSkull(-0.2, 0.0, 0.0)], [])
  const eyeAt = useMemo(() => [onSkull(0.135, 0.1, -0.03), onSkull(-0.135, 0.1, -0.03)], [])

  useEffect(() => {
    rigRef.current = {
      update(f) {
        eyeA.current?.set(Math.max(f.blink, f.squint * 0.4, f.wink), f.squint, f.gazeX, f.gazeY)
        eyeB.current?.set(Math.max(f.blink, f.squint * 0.4), f.squint, f.gazeX, f.gazeY)
        // bushy brows: lift when happy/surprised, knit and lower when focused
        ;[browA.current, browB.current].forEach((g, i) => {
          if (!g) return
          const s = i === 0 ? 1 : -1
          const b = Math.max(-0.5, Math.min(1.2, f.brow))
          g.position.y = b * 0.03
          // lifting keeps the brows level (a tilt reads as worried); only a frown knits them
          g.rotation.z = s * -0.18 * Math.max(-b, 0)
        })
        // closed = nothing drawn: the moustache sits on plain beard
        const o = Math.min(1, Math.max(0, f.mouth))
        const shown = o > 0.06
        mouth.current.visible = shown
        lip.current.visible = shown
        if (!shown) return
        const open = Math.min(1, o * 1.1)
        mouth.current.scale.set(0.8 + o * 0.3, open, 1)
        // the jaw drops a little as it opens, so speech shows below the moustache
        mouth.current.position.y = -o * 0.022
        lip.current.position.y = -o * 0.022
        teeth.current.visible = open > 0.25
        teeth.current.scale.y = 1 / Math.max(open, 0.4)
        tongue.current.visible = open > 0.5
        lip.current.scale.set(0.8 + o * 0.3, open, 1)
      },
    }
  }, [rigRef])

  return (
    <group>
      {/* head */}
      <mesh material={m.skin} scale={[SKULL.a, SKULL.b, SKULL.c]}>
        <sphereGeometry args={[1, 48, 36]} />
      </mesh>
      {/* grey hair at the back and sides, under the hat */}
      <mesh material={m.hair} geometry={geo.hair} scale={[SKULL.a + 0.025, SKULL.b + 0.02, SKULL.c + 0.025]} />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* sideburns flowing into the beard */}
          <mesh material={m.beard} position={[s * 0.3, 0.06, 0.08]} rotation={[0, 0, s * 0.12]} scale={[0.07, 0.2, 0.12]}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          {/* tufts of hair above the ears */}
          <mesh material={m.hair} position={[s * 0.32, 0.17, -0.06]} rotation={[0, 0, s * -0.4]} scale={[0.07, 0.11, 0.16]}>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
          {/* big, round ears */}
          <group position={[s * 0.34, 0.03, -0.01]} rotation={[0, s * 0.35, 0]}>
            <mesh material={m.skin} scale={[0.42, 1, 0.75]}>
              <sphereGeometry args={[0.13, 20, 14]} />
            </mesh>
            <mesh material={m.skinDark} position={[s * 0.02, 0, 0.03]} scale={[0.25, 0.65, 0.45]}>
              <sphereGeometry args={[0.13, 14, 10]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* rosy cheeks */}
      {cheeks.map((c, i) => (
        <mesh key={i} material={m.blush} position={c.pos} rotation={c.rot} scale={[1, 0.7, 0.25]} userData={{ noShadow: true }}>
          <sphereGeometry args={[0.075, 18, 12]} />
        </mesh>
      ))}

      {/* eyes behind round glasses */}
      <Eye m={m} handles={eyeA} at={eyeAt[0]} />
      <Eye m={m} handles={eyeB} at={eyeAt[1]} />
      <Glasses m={m} />

      {/* bushy grey brows */}
      {[1, -1].map((s, i) => (
        <group key={s} ref={i === 0 ? browA : browB}>
          <mesh material={m.beardLight} geometry={geo.brow} scale={[s, 1, 1]} userData={{ noShadow: true }} />
        </group>
      ))}

      {/* round nose */}
      <mesh material={m.nose} position={nose.pos} rotation={nose.rot} scale={[1.05, 0.95, 0.9]}>
        <sphereGeometry args={[0.085, 24, 18]} />
      </mesh>

      {/* full beard */}
      <mesh material={m.beard} geometry={geo.beard} />

      {/* mouth sits in the beard, just under the moustache */}
      <group position={[0, -0.135, 0.37]} rotation={[-0.32, 0, 0]}>
        <group ref={mouth}>
          <mesh material={m.mouth} scale={[0.1, 0.075, 0.03]} userData={{ noShadow: true }}>
            <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          </mesh>
          <mesh ref={teeth} material={m.teeth} position={[0, -0.012, 0.012]} userData={{ noShadow: true }}>
            <boxGeometry args={[0.14, 0.03, 0.012]} />
          </mesh>
          <mesh ref={tongue} material={m.tongue} position={[0, -0.055, 0.01]} scale={[0.055, 0.022, 0.016]} userData={{ noShadow: true }}>
            <sphereGeometry args={[1, 16, 10]} />
          </mesh>
        </group>
        {/* lower lip keeps its smile curve whether the mouth is open or closed */}
        <group ref={lip}>
          <mesh material={m.lip} position={[0, -0.005, 0.006]} rotation={[0, 0, Math.PI]} scale={[1, 0.5, 0.6]} userData={{ noShadow: true }}>
            <torusGeometry args={[0.096, 0.012, 8, 24, Math.PI]} />
          </mesh>
        </group>
      </group>

      {/* handlebar moustache, two mirrored halves */}
      {[1, -1].map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <mesh material={m.beardLight} geometry={geo.moustache} />
          <mesh material={m.beardLight} position={MOUSTACHE[MOUSTACHE.length - 1]}>
            <sphereGeometry args={[0.021, 12, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Glasses({ m }: { m: M }) {
  const z = 0.395
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh material={m.frame} position={[s * 0.14, 0.1, z]}>
            <torusGeometry args={[0.105, 0.014, 10, 40]} />
          </mesh>
          <mesh material={m.lens} position={[s * 0.14, 0.1, z - 0.004]} userData={{ noShadow: true }}>
            <circleGeometry args={[0.1, 32]} />
          </mesh>
          {/* hinge on the rim, arm back to the ear */}
          <RoundedBox args={[0.04, 0.03, 0.03]} radius={0.008} position={[s * 0.245, 0.11, z - 0.01]} material={m.frame} />
          <mesh material={m.frame} position={[s * 0.293, 0.11, 0.19]} rotation={[0, -s * 0.25, 0]}>
            <boxGeometry args={[0.016, 0.02, 0.38]} />
          </mesh>
        </group>
      ))}
      {/* bridge over the nose */}
      <mesh material={m.frame} position={[0, 0.115, z + 0.01]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.035, 0.011, 8, 16, Math.PI]} />
      </mesh>
    </group>
  )
}

type EyeHandles = { set: (close: number, squint: number, gx: number, gy: number) => void }

const LID_OPEN = -1.28
const LID_CLOSED = 1.45

function Eye({ m, handles, at }: { m: M; handles: React.RefObject<EyeHandles>; at: { pos: THREE.Vector3; rot: THREE.Euler } }) {
  const upper = useRef<THREE.Group>(null!)
  const lower = useRef<THREE.Group>(null!)
  const iris = useRef<THREE.Group>(null!)
  useEffect(() => {
    handles.current = {
      set(close, squint, gx, gy) {
        upper.current.rotation.x = THREE.MathUtils.lerp(LID_OPEN, LID_CLOSED, Math.min(1, close))
        lower.current.rotation.x = THREE.MathUtils.lerp(0.95, -0.1, Math.min(1, squint))
        iris.current.position.set(gx * 0.02, gy * 0.016, 0)
      },
    }
  }, [handles])
  const R = 0.07
  const S = 0.82 // overall eye size (iris, pupil and lids scale together)
  return (
    <group position={at.pos} rotation={at.rot}>
      <group scale={[1.05 * S, S, 0.85 * S]}>
        <mesh material={m.eyeWhite} userData={{ noShadow: true }}>
          <sphereGeometry args={[R, 28, 20]} />
        </mesh>
        <group ref={iris}>
          <mesh material={m.iris} position={[0, 0, R * 0.82]} scale={[1, 1, 0.45]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.036, 24, 16]} />
          </mesh>
          <mesh material={m.pupil} position={[0, 0, R * 0.92]} scale={[1, 1, 0.4]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.02, 20, 14]} />
          </mesh>
          <mesh material={m.glint} position={[0.013, 0.015, R * 0.99]} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.0075, 10, 8]} />
          </mesh>
        </group>
        <group ref={upper} rotation={[LID_OPEN, 0, 0]}>
          <mesh material={m.skin} userData={{ noShadow: true }}>
            <sphereGeometry args={[R * 1.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh material={m.lash} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.6]} userData={{ noShadow: true }}>
            <torusGeometry args={[R * 1.1, 0.008, 6, 28]} />
          </mesh>
        </group>
        <group ref={lower} rotation={[0.95, 0, 0]}>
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
    <group rotation={[-0.1, 0, 0]}>
      {/* dome */}
      <mesh material={m.hat} scale={[1, 0.95, 1.08]}>
        <sphereGeometry args={[0.4, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* twin ridges, front to back, leaving the front clear for the label */}
      {[1, -1].map((s) => (
        <mesh key={s} material={m.hat} position={[s * 0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.08, 0.95, 1]}>
          <torusGeometry args={[0.377, 0.026, 10, 40, Math.PI]} />
        </mesh>
      ))}
      {/* brim with a longer peak at the front */}
      <mesh material={m.hat} position={[0, 0.0, 0.05]} scale={[1, 1, 1.16]}>
        <cylinderGeometry args={[0.46, 0.48, 0.045, 48]} />
      </mesh>
      <mesh material={m.hatDark} position={[0, -0.022, 0.05]} scale={[1, 1, 1.16]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.47, 0.016, 8, 48]} />
      </mesh>
      {/* front label */}
      <mesh material={m.hatLabel} position={[0, 0.17, 0.388]} rotation={[-0.5, 0, 0]} userData={{ noShadow: true }}>
        <planeGeometry args={[0.17, 0.075]} />
      </mesh>
      {/* side clips */}
      {[1, -1].map((s) => (
        <RoundedBox key={s} args={[0.04, 0.06, 0.09]} radius={0.012} position={[s * 0.42, 0.03, 0.02]} material={m.hatClip} />
      ))}
    </group>
  )
}
