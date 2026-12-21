import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import {
  AIModule, AutomationModule, Barrier, BlueprintTable, BookingModule, Boxes, BrickStack, Cone, Crate, MAT, Mug, Pallet,
  SandPile, Sawhorse, StreetLamp, Struts, Toolbox, WebsiteModule, WorkLamp, type BoxItem, type Seg,
} from './Props'
import { concreteTexture, dirtTexture, fenceTexture, hazardTexture, nettingTexture, padTexture, puffTexture, rng, signTexture } from './textures'
import { MODULES, SERVICE_ORDER, world, type ModuleId } from '../lib/store'

/* -------------------------------------------------------------------------- */
/*  Story locations along the site (world x).                                   */
/* -------------------------------------------------------------------------- */
export const SPOTS = { hero: 0, services: 22, process: 40, builder: 58, cta: 58 } as const

export const SUN_DIR = new THREE.Vector3(0.62, 0.11, -1).normalize()
export const FOG_COLOR = '#F2A87C'

/* ========================================================================== */
/*  Sky: gradient + sun + procedural, sun-lit cumulus + a few stars            */
/* ========================================================================== */
const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`

const skyFrag = /* glsl */ `
uniform vec3 uSun;
uniform float uTime;
uniform vec3 uFog;
varying vec3 vDir;

vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
float clouds(vec2 uv) {
  vec2 w = vec2(fbm(uv * 0.6 + 3.1), fbm(uv * 0.6 + 7.7));
  return fbm(uv * 1.05 + w * 1.6);
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float hh = max(h, 0.0);
  float sd = max(dot(d, uSun), 0.0);

  vec3 zenith  = lin(vec3(0.2, 0.15, 0.14));
  vec3 upper   = lin(vec3(0.5, 0.31, 0.24));
  vec3 band    = lin(vec3(0.93, 0.56, 0.38));
  vec3 horizon = uFog;
  vec3 col = mix(horizon, band, smoothstep(0.0, 0.09, hh));
  col = mix(col, upper, smoothstep(0.07, 0.32, hh));
  col = mix(col, zenith, smoothstep(0.3, 0.9, hh));

  // sun + glow
  col += lin(vec3(1.0, 0.72, 0.42)) * (pow(sd, 6.0) * 0.35 + pow(sd, 48.0) * 0.6);
  col += lin(vec3(1.0, 0.93, 0.78)) * smoothstep(0.9993, 0.9997, sd) * 4.0;

  if (h > 0.0) {
    vec2 uv = d.xz / (h + 0.1) * 0.85 + vec2(uTime * 0.005, uTime * 0.0018);
    float n = clouds(uv);
    float cov = 0.47 - 0.05 * smoothstep(0.0, 0.25, h);
    float dens = smoothstep(cov, cov + 0.07, n);
    float core = smoothstep(cov + 0.05, cov + 0.25, n);
    // self-shadowing: march a step toward the sun
    vec2 toSun = normalize(uSun.xz + 1e-4) * 0.09;
    float n2 = clouds(uv + toSun);
    float lit = clamp((n - n2) * 7.0 + 0.5, 0.0, 1.0);
    vec3 cShade = lin(vec3(0.62, 0.43, 0.37));
    vec3 cLit   = lin(vec3(1.0, 0.74, 0.56));
    vec3 cRim   = lin(vec3(1.0, 0.88, 0.62));
    vec3 cc = mix(cShade, cLit, lit * (1.0 - core * 0.45));
    cc = mix(cc, cShade * 0.85, core * 0.35);
    cc = mix(cc, cRim, pow(sd, 5.0) * lit * 0.8);
    cc = mix(cc, cc * lin(vec3(0.8, 0.72, 0.68)), smoothstep(0.25, 0.75, h)); // dimmer higher up
    float fade = smoothstep(0.0, 0.1, h);
    col = mix(col, cc, dens * fade * 0.97);

    // a few early stars high up, hidden behind clouds
    vec2 sp = d.xz / (h + 0.25) * 140.0;
    float st = step(0.996, hash(floor(sp))) * smoothstep(0.45, 0.85, h) * (1.0 - dens);
    col += st * 0.6;
  } else {
    col = mix(horizon, horizon * 0.85, smoothstep(0.0, -0.2, h));
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function Sky() {
  const ref = useRef<THREE.Mesh>(null!)
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uSun: { value: SUN_DIR },
          uTime: { value: 0 },
          uFog: { value: new THREE.Color(FOG_COLOR) }, // Color is stored linear
        },
      }),
    [],
  )
  useFrame(({ camera, clock }) => {
    ref.current.position.copy(camera.position)
    mat.uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <mesh ref={ref} material={mat} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[500, 48, 24]} />
    </mesh>
  )
}

/* ========================================================================== */
/*  Birds — a loose flock with individual wing beats                            */
/* ========================================================================== */
function Bird({ seed }: { seed: number }) {
  const l = useRef<THREE.Mesh>(null!)
  const r = useRef<THREE.Mesh>(null!)
  const g = useRef<THREE.Group>(null!)
  const wing = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.18, 0, 0, 0.16, 1.0, 0, 0.02, 0, 0, 0.16, 0.95, 0, -0.08, 1.0, 0, 0.02], 3))
    geo.computeVertexNormals()
    return geo
  }, [])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#2a1f1a', side: THREE.DoubleSide, fog: false }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 3.1
    // flap, with the odd glide
    const glide = Math.sin(t * 0.7 + seed) > 0.6
    const f = glide ? 0.12 : Math.sin(t * (9 + seed)) * 0.75
    l.current.rotation.z = f
    r.current.rotation.z = -f
    g.current.position.y = Math.sin(t * 1.3) * 0.4 + (glide ? 0 : Math.sin(t * (9 + seed)) * 0.05)
  })
  return (
    <group ref={g}>
      <mesh material={mat}>
        <capsuleGeometry args={[0.07, 0.35, 4, 6]} />
      </mesh>
      <mesh ref={l} geometry={wing} material={mat} />
      <mesh ref={r} geometry={wing} material={mat} scale={[-1, 1, 1]} />
    </group>
  )
}

function Flock({ count = 9, y = 20, z = -48, speed = 3.2, offset = 0 }) {
  const ref = useRef<THREE.Group>(null!)
  const members = useMemo(() => {
    const r = rng(11 + offset)
    return Array.from({ length: count }, (_, i) => {
      const row = Math.ceil(i / 2)
      const side = i % 2 ? 1 : -1
      return { pos: [-row * 1.6 + r() * 0.6, row * 0.45 * side * 0.4 + r() * 0.8, row * 1.2 * side] as [number, number, number], seed: r() * 10 }
    })
  }, [count, offset])
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    // fly across the sky relative to the camera so the flock is always around
    const span = 140
    const x = ((t * speed + offset * 40) % span) - span / 2
    ref.current.position.set(camera.position.x * 0.85 + x, y + Math.sin(t * 0.2 + offset) * 2, z)
  })
  return (
    <group ref={ref}>
      {members.map((m, i) => (
        <group key={i} position={m.pos} rotation={[0, Math.PI / 2, 0]}>
          <Bird seed={m.seed} />
        </group>
      ))}
    </group>
  )
}

/* ========================================================================== */
/*  Ground, walkway, fence                                                     */
/* ========================================================================== */
function Ground() {
  const dirt = useMemo(() => dirtTexture(), [])
  const conc = useMemo(() => concreteTexture(), [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0, -60]} receiveShadow>
        <planeGeometry args={[700, 360]} />
        <meshStandardMaterial map={dirt} color="#c9a88f" roughness={1} />
      </mesh>
      {/* poured slab the story walks along */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, 0.012, 2.4]} receiveShadow>
        <planeGeometry args={[180, 16]} />
        <meshStandardMaterial map={conc} color="#d9d2cb" roughness={0.92} />
      </mesh>
    </group>
  )
}

function Fence() {
  const tex = useMemo(() => fenceTexture(), [])
  const posts = useMemo<BoxItem[]>(() => Array.from({ length: 46 }, (_, i) => ({ p: [-40 + i * 4, 1.1, -12], s: [0.09, 2.2, 0.09] })), [])
  return (
    <group>
      <mesh position={[50, 1.1, -12]}>
        <planeGeometry args={[180, 2.2]} />
        <meshStandardMaterial map={tex} alphaMap={tex} color="#9aa3b5" transparent alphaTest={0.4} metalness={0.6} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <Boxes items={posts} material={MAT.steel} />
    </group>
  )
}

/* ========================================================================== */
/*  Tower crane — lattice built from instanced struts                          */
/* ========================================================================== */
function lattice(x0: number, y0: number, z0: number, w: number, h: number, step: number, axis: 'y' | 'x', t = 0.07): Seg[] {
  const segs: Seg[] = []
  const n = Math.round(h / step)
  const P = (u: number, a: number, b: number): [number, number, number] =>
    axis === 'y' ? [x0 + a, y0 + u, z0 + b] : [x0 + u, y0 + a, z0 + b]
  const corners: [number, number][] = [[0, 0], [w, 0], [w, w], [0, w]]
  corners.forEach(([a, b]) => segs.push({ a: P(0, a, b), b: P(h, a, b), t: t * 1.4 }))
  for (let i = 0; i < n; i++) {
    const u0 = i * step
    const u1 = (i + 1) * step
    for (let c = 0; c < 4; c++) {
      const [a0, b0] = corners[c]
      const [a1, b1] = corners[(c + 1) % 4]
      segs.push({ a: P(u1, a0, b0), b: P(u1, a1, b1), t })
      segs.push(i % 2 ? { a: P(u0, a0, b0), b: P(u1, a1, b1), t } : { a: P(u0, a1, b1), b: P(u1, a0, b0), t })
    }
  }
  return segs
}

function Crane({ position, height = 24, jib = 22, speed = 0.12, phase = 0, base = 0 }: { position: [number, number, number]; height?: number; jib?: number; speed?: number; phase?: number; base?: number }) {
  const top = useRef<THREE.Group>(null!)
  const hook = useRef<THREE.Group>(null!)
  const mast = useMemo(() => lattice(-0.7, 0, -0.7, 1.4, height, 1.4, 'y'), [height])
  const arm = useMemo(() => [...lattice(-6, 0, -0.55, 1.1, jib + 6, 1.5, 'x', 0.06)], [jib])
  const stripes = useMemo(() => hazardTexture('#F2B21C', '#1a1614'), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    top.current.rotation.y = Math.sin(t * speed + phase) * 0.4 + base
    hook.current.rotation.z = Math.sin(t * 0.9 + phase) * 0.04
    hook.current.rotation.x = Math.sin(t * 0.7 + phase) * 0.03
  })
  return (
    <group position={position}>
      <RoundedBox args={[3, 0.8, 3]} radius={0.05} position={[0, 0.4, 0]} castShadow receiveShadow material={MAT.concrete} />
      <Struts segs={mast} material={MAT.steelYellow} />
      <group ref={top} position={[0, height, 0]}>
        <Struts segs={arm} material={MAT.steelYellow} />
        {/* cab */}
        <RoundedBox args={[1.6, 1.4, 1.5]} radius={0.08} position={[0.4, -0.6, 1.3]} castShadow material={MAT.steelYellow} />
        <mesh position={[0.4, -0.5, 2.06]}>
          <planeGeometry args={[1.3, 0.8]} />
          <meshStandardMaterial color="#9fc4ff" emissive="#ffcf8a" emissiveIntensity={0.6} metalness={0.6} roughness={0.15} />
        </mesh>
        {/* apex + ties */}
        <Struts
          segs={[
            { a: [0, 1.1, 0], b: [0, 5, 0], t: 0.18 },
            { a: [0, 5, 0], b: [jib * 0.75, 1.1, 0], t: 0.05 },
            { a: [0, 5, 0], b: [-5.5, 1.1, 0], t: 0.05 },
          ]}
          material={MAT.steelYellow}
        />
        {/* counterweights */}
        <mesh position={[-5, 0.4, 0]} castShadow>
          <boxGeometry args={[1.8, 1.8, 1.6]} />
          <meshStandardMaterial map={stripes} roughness={0.7} />
        </mesh>
        {/* trolley, cable and hook carrying a load */}
        <group position={[jib * 0.62, 0, 0]}>
          <mesh position={[0, -0.1, 0]} material={MAT.steelDark}>
            <boxGeometry args={[1.0, 0.3, 1.2]} />
          </mesh>
          <group ref={hook}>
            <mesh position={[0, -height * 0.32, 0]} material={MAT.steelDark}>
              <cylinderGeometry args={[0.03, 0.03, height * 0.64, 4]} />
            </mesh>
            <group position={[0, -height * 0.64, 0]}>
              <RoundedBox args={[0.6, 0.7, 0.4]} radius={0.06} castShadow material={MAT.steelYellow} />
              <group position={[0, -1.4, 0]}>
                <Struts
                  segs={[
                    { a: [0, 1.1, 0], b: [-1.2, -0.2, -0.8], t: 0.03 },
                    { a: [0, 1.1, 0], b: [1.2, -0.2, -0.8], t: 0.03 },
                    { a: [0, 1.1, 0], b: [-1.2, -0.2, 0.8], t: 0.03 },
                    { a: [0, 1.1, 0], b: [1.2, -0.2, 0.8], t: 0.03 },
                  ]}
                  material={MAT.steelDark}
                  cast={false}
                />
                <group position={[0, -0.6, 0]}>
                  <Pallet scale={1.6} />
                  <Crate position={[-0.5, 0.36, 0]} size={0.9} />
                  <Crate position={[0.55, 0.36, 0.2]} size={0.7} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}

/* ========================================================================== */
/*  Building under construction (steel frame, slabs, glass, scaffold, netting) */
/* ========================================================================== */
function ConstructionBuilding({ position }: { position: [number, number, number] }) {
  const F = 4.2
  const floors = 5
  const { frame, scaffold } = useMemo(() => {
    const frame: Seg[] = []
    const xs = [0, 4, 8, 12, 16]
    const zs = [0, -4.5, -9]
    const levels = (x: number) => (x > 12 ? 3 : floors) // the right bay is still going up
    xs.forEach((x) => zs.forEach((z) => frame.push({ a: [x, 0, z], b: [x, levels(x) * F, z], t: 0.32 })))
    for (let f = 1; f <= floors; f++) {
      const y = f * F
      xs.slice(0, -1).forEach((x, i) =>
        zs.forEach((z) => {
          if (f <= levels(xs[i + 1])) frame.push({ a: [x, y, z], b: [xs[i + 1], y, z], t: 0.28 })
        }),
      )
      xs.forEach((x) => {
        if (f <= levels(x)) frame.push({ a: [x, y, 0], b: [x, y, -9], t: 0.28 })
      })
    }
    // diagonal bracing on the side
    for (let f = 0; f < 3; f++) frame.push({ a: [16, f * F, 0], b: [16, (f + 1) * F, -4.5], t: 0.16 })
    const scaffold: Seg[] = []
    for (let f = 0; f <= 3; f++) {
      const y = f * F
      for (let x = -2; x <= 0; x += 2) {
        scaffold.push({ a: [x - 1.4, y, 1.4], b: [x - 1.4, y + F, 1.4], t: 0.07 })
        scaffold.push({ a: [x - 1.4, y, 0.4], b: [x - 1.4, y + F, 0.4], t: 0.07 })
      }
      scaffold.push({ a: [-3.4, y + F, 1.4], b: [0.6, y + F, 1.4], t: 0.07 })
      scaffold.push({ a: [-3.4, y + F, 0.4], b: [0.6, y + F, 0.4], t: 0.07 })
      scaffold.push({ a: [-3.4, y, 1.4], b: [0.6, y + F, 1.4], t: 0.05 })
    }
    return { frame, scaffold }
  }, [])
  const slabs = useMemo<BoxItem[]>(
    () =>
      Array.from({ length: floors }, (_, i) => ({
        p: [i < 3 ? 8 : 6, (i + 1) * F - 0.15, -4.5] as [number, number, number],
        s: [i < 3 ? 16.6 : 12.6, 0.3, 9.4] as [number, number, number],
      })),
    [],
  )
  // lit windows on the finished lower floors
  const windows = useMemo<BoxItem[]>(() => {
    const r = rng(5)
    const out: BoxItem[] = []
    for (let f = 0; f < 2; f++)
      for (let i = 0; i < 8; i++)
        if (r() > 0.35) out.push({ p: [1 + i * 1.75, f * F + 2, -0.4], s: [1.3, 2.4, 0.05] })
    return out
  }, [])
  const net = useMemo(() => nettingTexture(), [])
  const banner = useMemo(() => signTexture('BOB BUILDS IT', '#FF7A2F', '#1a1614', 1024, 200), [])
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b49a86', metalness: 0.9, roughness: 0.12 }), [])
  return (
    <group position={position}>
      <Struts segs={frame} material={MAT.steel} />
      <Boxes items={slabs} material={MAT.concrete} />
      <mesh position={[8, F, -0.3]} castShadow material={glass}>
        <boxGeometry args={[16, F * 2, 0.1]} />
      </mesh>
      <Boxes items={windows} material={MAT.glowWarm} cast={false} receive={false} />
      <Struts segs={scaffold} material={MAT.steelYellow} />
      <mesh position={[-1.4, F * 2, 1.45]}>
        <planeGeometry args={[4.2, F * 4]} />
        {/* map + alphaMap: the same shader as the chain-link fence (the mask is white where solid) */}
        <meshStandardMaterial color="#FF6A1F" map={net} alphaMap={net} transparent opacity={0.85} side={THREE.DoubleSide} alphaTest={0.2} />
      </mesh>
      <mesh position={[8, F * 2 + 0.6, 0.05]}>
        <planeGeometry args={[8, 1.4]} />
        <meshStandardMaterial map={banner} roughness={0.6} />
      </mesh>
    </group>
  )
}

/* ========================================================================== */
/*  Distant small town: houses, trees, water tower, hills                       */
/* ========================================================================== */
function Town() {
  const { houses, roofs, wins, trees, trunks } = useMemo(() => {
    const r = rng(42)
    const houses: BoxItem[] = []
    const roofs: BoxItem[] = []
    const wins: BoxItem[] = []
    const trees: BoxItem[] = []
    const trunks: BoxItem[] = []
    const cols = ['#C9B8A6', '#C2A592', '#D8C3A0', '#B9AE98', '#C7A48E', '#E0D3C0']
    for (let x = -70; x < 150; x += 5 + r() * 4) {
      const z = -62 - r() * 30
      const w = 4 + r() * 3
      const h = 3 + r() * (r() > 0.85 ? 7 : 3)
      const d = 4 + r() * 3
      houses.push({ p: [x, h / 2, z], s: [w, h, d], c: cols[Math.floor(r() * cols.length)] })
      if (h < 7) roofs.push({ p: [x, h + 0.7, z], s: [w * 1.05, 1.4, d * 0.72], r: 0, c: r() > 0.5 ? '#6E4A3C' : '#5C4636' })
      for (let k = 0; k < 3; k++)
        if (r() > 0.45) wins.push({ p: [x - w / 3 + k * (w / 3), 1.4 + (h > 6 ? r() * (h - 3) : 0), z + d / 2 + 0.05], s: [0.7, 0.8, 0.05] })
    }
    for (let i = 0; i < 70; i++) {
      const x = -60 + r() * 200
      const z = -44 - r() * 40
      const s = 1.5 + r() * 2.2
      trees.push({ p: [x, s * 1.6, z], s: [s, s * 2.4, s], c: r() > 0.5 ? '#3D4636' : '#4A4A3A' })
      trunks.push({ p: [x, s * 0.25, z], s: [0.3, s * 0.5, 0.3] })
    }
    return { houses, roofs, wins, trees, trunks }
  }, [])
  const house = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.9 }), [])
  return (
    <group>
      <Boxes items={houses} material={house} cast={false} />
      <Boxes items={roofs} material={house} cast={false} />
      <Boxes items={wins} material={MAT.glowWarm} cast={false} receive={false} />
      {/* trees as instanced cones */}
      <InstancedCones items={trees} />
      <Boxes items={trunks} material={MAT.woodDark} cast={false} />
      <WaterTower position={[28, 0, -48]} />
      {/* hills far away, softened by haze */}
      {[
        [-80, -190, 70, 26],
        [10, -210, 90, 34],
        [110, -200, 80, 30],
        [190, -190, 70, 24],
      ].map(([x, z, s, h], i) => (
        <mesh key={i} position={[x, -2, z]} scale={[s, h, s * 0.5]}>
          <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#5a4a7a" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function InstancedCones({ items }: { items: BoxItem[] }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 1 }), [])
  useLayoutEffect(() => {
    {
      const m = new THREE.Matrix4()
      const c = new THREE.Color()
      items.forEach((it, i) => {
        m.compose(new THREE.Vector3(...it.p), new THREE.Quaternion(), new THREE.Vector3(...it.s))
        ref.current.setMatrixAt(i, m)
        ref.current.setColorAt(i, c.set(it.c ?? '#3D4636'))
      })
      ref.current.instanceMatrix.needsUpdate = true
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
      ref.current.computeBoundingSphere()
    }
  }, [items])
  return (
    <instancedMesh ref={ref} args={[undefined, mat, items.length]} castShadow>
      <coneGeometry args={[0.5, 1, 7]} />
    </instancedMesh>
  )
}

function WaterTower({ position }: { position: [number, number, number] }) {
  const legs = useMemo<Seg[]>(() => {
    const out: Seg[] = []
    const pts: [number, number][] = [[-2, -2], [2, -2], [2, 2], [-2, 2]]
    pts.forEach(([x, z]) => out.push({ a: [x, 0, z], b: [x * 0.8, 12, z * 0.8], t: 0.3 }))
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = pts[i]
      const [x1, z1] = pts[(i + 1) % 4]
      out.push({ a: [x0, 1, z0], b: [x1 * 0.9, 7, z1 * 0.9], t: 0.12 })
      out.push({ a: [x0 * 0.9, 6, z0 * 0.9], b: [x1 * 0.9, 6, z1 * 0.9], t: 0.14 })
    }
    return out
  }, [])
  const logo = useMemo(() => signTexture('MAIN ST', '#E9E1D3', '#3a2e28', 512, 160), [])
  return (
    <group position={position}>
      <Struts segs={legs} material={MAT.steelDark} cast={false} />
      <mesh position={[0, 14.2, 0]}>
        <cylinderGeometry args={[3.2, 3.2, 4.6, 32]} />
        <meshStandardMaterial color="#E9E1D3" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0, 14.2, 3.21]}>
        <planeGeometry args={[4, 1.2]} />
        <meshStandardMaterial map={logo} roughness={0.6} />
      </mesh>
      <mesh position={[0, 17.4, 0]}>
        <coneGeometry args={[3.5, 1.9, 32]} />
        <meshStandardMaterial color="#B9AFC2" roughness={0.6} />
      </mesh>
    </group>
  )
}

/* ========================================================================== */
/*  The finished shop — the payoff of the story                                */
/* ========================================================================== */
function Shop({ position }: { position: [number, number, number] }) {
  const sign = useMemo(() => signTexture('YOUR SHOP', '#1a1614', '#FFF1DE', 1024, 200), [])
  const open = useMemo(() => signTexture('OPEN', '#00000000', '#FF4D5E', 512, 200), [])
  const awning = useMemo(() => {
    const t = hazardTexture('#E8463C', '#FFF4E0').clone()
    t.repeat.set(8, 1)
    t.needsUpdate = true
    return t
  }, [])
  const neon = useRef<THREE.MeshStandardMaterial>(null!)
  const glowLight = useRef<THREE.PointLight>(null!)
  useFrame(({ clock }) => {
    const on = world.opened || world.stage === 'cta'
    const flicker = on ? (Math.sin(clock.elapsedTime * 30) > -0.9 ? 1 : 0.6) : 0.08
    neon.current.emissiveIntensity = THREE.MathUtils.lerp(neon.current.emissiveIntensity, 3.2 * flicker, 0.1)
    glowLight.current.intensity = THREE.MathUtils.lerp(glowLight.current.intensity, on ? 6 : 0, 0.05)
  })
  return (
    <group position={position}>
      <RoundedBox args={[9, 5.4, 5]} radius={0.08} position={[0, 2.7, 0]} castShadow receiveShadow material={MAT.cream} />
      <mesh position={[0, 5.55, 0]} castShadow material={MAT.navy}>
        <boxGeometry args={[9.4, 0.35, 5.4]} />
      </mesh>
      <mesh position={[0, 4.55, 2.53]}>
        <planeGeometry args={[6.6, 1.25]} />
        <meshStandardMaterial map={sign} roughness={0.5} />
      </mesh>
      {/* awning */}
      <mesh position={[0, 3.55, 3.05]} rotation={[0.55, 0, 0]} castShadow>
        <boxGeometry args={[8.2, 0.06, 1.3]} />
        <meshStandardMaterial map={awning} roughness={0.7} />
      </mesh>
      {/* glowing shop windows */}
      {[-2.6, 2.6].map((x) => (
        <group key={x} position={[x, 1.9, 2.52]}>
          <mesh>
            <planeGeometry args={[2.8, 2.2]} />
            <meshStandardMaterial color="#FFD9A6" emissive="#FFB566" emissiveIntensity={1.1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={MAT.navy}>
            <boxGeometry args={[2.95, 0.08, 0.04]} />
          </mesh>
        </group>
      ))}
      {/* door */}
      <mesh position={[0, 1.25, 2.52]} material={MAT.navy}>
        <planeGeometry args={[1.4, 2.5]} />
      </mesh>
      <mesh position={[0, 1.3, 2.53]}>
        <planeGeometry args={[1.1, 1.8]} />
        <meshStandardMaterial color="#FFD9A6" emissive="#FFB566" emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[2.6, 2.45, 2.56]}>
        <planeGeometry args={[1.7, 0.66]} />
        <meshStandardMaterial ref={neon} map={open} color="#4a2630" transparent emissive="#FF3B4E" emissiveMap={open} emissiveIntensity={0.1} toneMapped={false} />
      </mesh>
      <pointLight ref={glowLight} position={[2.6, 2.4, 3.4]} intensity={0} distance={7} color="#FF5A6A" />
      {/* planters */}
      {[-4.1, 4.1].map((x) => (
        <group key={x} position={[x, 0, 3]}>
          <RoundedBox args={[0.8, 0.6, 0.8]} radius={0.05} position={[0, 0.3, 0]} castShadow material={MAT.woodDark} />
          <mesh position={[0, 0.85, 0]} castShadow>
            <sphereGeometry args={[0.5, 16, 12]} />
            <meshStandardMaterial color="#4F7A4A" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ========================================================================== */
/*  Build yard: four pads where Bob's modules land                             */
/* ========================================================================== */
const MODULE_COMPONENTS: Record<ModuleId, () => React.JSX.Element> = {
  website: WebsiteModule,
  booking: BookingModule,
  ai: AIModule,
  automation: AutomationModule,
}
const LABELS: Record<ModuleId, string> = { website: 'Website', booking: 'Booking', ai: 'AI Assistant', automation: 'Automation' }
/** pad positions relative to Bob's spot (x, z, rotY) */
export const PADS: Record<ModuleId, [number, number, number]> = {
  website: [-2.9, -2.6, 0.22],
  booking: [2.7, -2.5, -0.25],
  ai: [3.4, 0.7, -0.45],
  automation: [-3.5, 0.5, 0.4],
}

type Drop = { y: number; vy: number; s: number; impact: number; landed: boolean; puff: number }

/** the services workshop is framed with copy on the right, so its pads sit behind Bob */
const WORKSHOP_PADS: Record<ModuleId, [number, number, number]> = {
  website: [-2.5, -2.3, 0.25],
  booking: [2.5, -2.5, -0.25],
  ai: [-3.6, -6.4, 0.2],
  automation: [4.2, -6.2, -0.3],
}

function Yard({ x, target, pads = PADS }: { x: number; target: (id: ModuleId, i: number) => boolean; pads?: Record<ModuleId, [number, number, number]> }) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const markers = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const puffs = useRef<(THREE.Group | null)[]>([])
  const state = useRef<Drop[]>(MODULES.map(() => ({ y: 8, vy: 0, s: 0, impact: 0, landed: false, puff: 1 })))
  const puffTex = useMemo(() => puffTexture(), [])

  useFrame((_, dt) => {
    dt = Math.min(dt, 1 / 30)
    MODULES.forEach((id, i) => {
      const g = groups.current[i]
      const st = state.current[i]
      if (!g) return
      const on = target(id, i)
      if (on) {
        if (st.s < 0.02) {
          // start a fresh drop from above
          st.y = 7
          st.vy = 0
          st.landed = false
        }
        st.s = Math.min(1, st.s + dt * 3)
        if (!st.landed || st.y > 0 || st.vy !== 0) {
          st.vy -= 32 * dt
          st.y += st.vy * dt
          if (st.y <= 0) {
            st.y = 0
            if (Math.abs(st.vy) > 2.5) {
              st.impact = Math.min(1, Math.abs(st.vy) / 14)
              if (!st.landed) st.puff = 0
              st.vy = -st.vy * 0.28
            } else st.vy = 0
            st.landed = true
          }
        }
      } else {
        st.s = Math.max(0, st.s - dt * 4)
        st.landed = false
      }
      st.impact = Math.max(0, st.impact - dt * 4)
      const squash = 1 - st.impact * 0.22
      g.visible = st.s > 0.01
      g.position.y = st.y
      g.scale.set(st.s * (1 + st.impact * 0.12), Math.max(0.001, st.s * squash), st.s * (1 + st.impact * 0.12))
      const mk = markers.current[i]
      if (mk) mk.opacity = THREE.MathUtils.lerp(mk.opacity, on ? 0 : 0.75, 0.1)

      // dust puff on landing
      st.puff = Math.min(1, st.puff + dt * 1.4)
      const pg = puffs.current[i]
      if (pg) {
        pg.visible = st.puff < 1
        pg.children.forEach((c, k) => {
          const a = (k / pg.children.length) * Math.PI * 2
          const rr = 0.6 + st.puff * 1.6
          c.position.set(Math.cos(a) * rr, 0.25 + st.puff * 0.5, Math.sin(a) * rr)
          c.scale.setScalar(0.6 + st.puff * 1.2)
          ;((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = (1 - st.puff) * 0.55
        })
      }
    })
  })

  return (
    <group position={[x, 0, 0]}>
      {MODULES.map((id, i) => {
        const [px, pz, ry] = pads[id]
        const C = MODULE_COMPONENTS[id]
        return (
          <group key={id} position={[px, 0, pz]} rotation={[0, ry, 0]}>
            <RoundedBox args={[2.2, 0.14, 2.0]} radius={0.04} position={[0, 0.07, 0]} receiveShadow castShadow material={MAT.concrete} />
            <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9, 1.75]} />
              <meshStandardMaterial
                ref={(m) => void (markers.current[i] = m)}
                map={padTexture(LABELS[id], i + 1)}
                transparent
                opacity={0.75}
                depthWrite={false}
                color="#BFF2D6"
              />
            </mesh>
            <group position={[0, 0.14, 0]}>
              <group ref={(g) => void (groups.current[i] = g)} visible={false}>
                <C />
              </group>
              <group ref={(g) => void (puffs.current[i] = g)} visible={false}>
                {Array.from({ length: 10 }, (_, k) => (
                  <sprite key={k}>
                    <spriteMaterial map={puffTex} color="#E9D7C2" transparent depthWrite={false} opacity={0} />
                  </sprite>
                ))}
              </group>
            </group>
          </group>
        )
      })}
    </group>
  )
}

/* ========================================================================== */
/*  World                                                                      */
/* ========================================================================== */
export default function World({ mobile }: { mobile: boolean }) {
  const lamps = useMemo(() => Array.from({ length: 10 }, (_, i) => -16 + i * 11), [])
  return (
    <group>
      <Sky />
      <Ground />
      <Fence />
      <Town />
      <Flock count={mobile ? 6 : 9} />
      <Flock count={5} y={26} z={-70} speed={2.4} offset={3} />

      <Crane position={[-15, 0, -34]} height={28} jib={22} phase={0} base={Math.PI - 0.35} />
      <Crane position={[47, 0, -36]} height={32} jib={26} speed={0.09} phase={2} base={Math.PI / 2 + 0.2} />
      <ConstructionBuilding position={[13, 0, -30]} />

      {lamps.map((x) => (
        <StreetLamp key={x} position={[x, 0, -7.5]} />
      ))}

      {/* ---- hero: Bob's corner of the site ---- */}
      <group position={[SPOTS.hero, 0, 0]}>
        <Crate position={[-2.4, 0, -0.6]} size={1.0} rotation={[0, 0.3, 0]} />
        <Crate position={[-2.25, 1.0, -0.55]} size={0.7} rotation={[0, -0.2, 0]} />
        <Mug position={[-2.2, 1.7, -0.4]} rotation={[0, -0.6, 0]} />
        <Cone position={[-3.6, 0, 1.6]} />
        <Cone position={[3.4, 0, 2.2]} rotation={[0, 0.5, 0]} />
        <Cone position={[4.3, 0, 1.4]} rotation={[0.0, 0.2, 0]} scale={0.9} />
        <Toolbox position={[2.3, 0, 1.0]} rotation={[0, -0.45, 0]} />
        <Barrier position={[-5.2, 0, -2.6]} rotation={[0, 0.35, 0]} />
        <BrickStack position={[4.6, 0, -2.6]} rotation={[0, -0.3, 0]} />
        <SandPile position={[7.6, 0, -4.2]} />
        <WorkLamp position={[-4.2, 0, 0.9]} rotation={[0, 0.9, 0]} intensity={mobile ? 0 : 12} />
        <Sawhorse position={[1.0, 0, -4.2]} rotation={[0, 0.1, 0]} />
      </group>

      {/* ---- services: workshop yard ---- */}
      <Yard x={SPOTS.services} pads={WORKSHOP_PADS} target={(id) => world.build > SERVICE_ORDER.indexOf(id) + 0.25} />
      <group position={[SPOTS.services, 0, 0]}>
        <Sawhorse position={[0.2, 0, -5.2]} length={3} />
        <Toolbox position={[0.9, 0.99, -5.2]} scale={0.7} />
        <Cone position={[5.4, 0, 2]} />
        <Barrier position={[-6.2, 0, -1.4]} rotation={[0, 0.6, 0]} />
        <WorkLamp position={[5.6, 0, -2.2]} rotation={[0, -0.9, 0]} intensity={mobile ? 0 : 10} />
      </group>

      {/* ---- process: site office & blueprint table ---- */}
      <group position={[SPOTS.process, 0, 0]}>
        <BlueprintTable position={[2.4, 0, -2.6]} rotation={[0, -0.5, 0]} />
        <SiteOffice position={[4.2, 0, -5.5]} rotation={[0, -0.25, 0]} />
        <Pallet position={[-4.6, 0, -2.6]} rotation={[0, 0.4, 0]} />
        <Crate position={[-4.6, 0.2, -2.6]} size={0.8} />
        <Cone position={[2.6, 0, 1.8]} />
      </group>

      {/* ---- builder + finale: the build yard in front of the finished shop ---- */}
      <Yard
        x={SPOTS.builder}
        target={(id) => (world.stage === 'cta' ? true : world.stage === 'builder' ? world.modules[id] : false)}
      />
      <Shop position={[SPOTS.builder + 0.5, 0, -8.6]} />
      <group position={[SPOTS.builder, 0, 0]}>
        <Cone position={[-5.4, 0, 2.2]} />
        <Cone position={[5.6, 0, 2.4]} rotation={[0, 0.4, 0]} />
        <WorkLamp position={[6.4, 0, -1.2]} rotation={[0, -1.0, 0]} intensity={mobile ? 0 : 10} />
      </group>
    </group>
  )
}

function SiteOffice(props: { position: [number, number, number]; rotation?: [number, number, number] }) {
  const sign = useMemo(() => signTexture('SITE OFFICE', '#2FA86B', '#FFFFFF', 1024, 220), [])
  return (
    <group {...props}>
      <RoundedBox args={[6.4, 2.8, 2.8]} radius={0.06} position={[0, 1.75, 0]} castShadow receiveShadow material={MAT.white} />
      <mesh position={[0, 0.25, 0]} material={MAT.steelDark}>
        <boxGeometry args={[6.2, 0.5, 2.6]} />
      </mesh>
      {[-1.8, 0.4].map((x) => (
        <mesh key={x} position={[x, 2.0, 1.41]}>
          <planeGeometry args={[1.4, 0.9]} />
          <meshStandardMaterial color="#FFD9A6" emissive="#FFB566" emissiveIntensity={1.2} />
        </mesh>
      ))}
      <mesh position={[2.3, 1.55, 1.41]} material={MAT.navy}>
        <planeGeometry args={[0.9, 1.9]} />
      </mesh>
      <mesh position={[-0.7, 2.95, 1.42]}>
        <planeGeometry args={[3.2, 0.55]} />
        <meshStandardMaterial map={sign} roughness={0.6} />
      </mesh>
      {[0, 0.25, 0.5].map((y) => (
        <mesh key={y} position={[2.3, 0.1 + y * 0.6, 1.75 + y * 0.3]} castShadow receiveShadow material={MAT.steel}>
          <boxGeometry args={[1.1, 0.08, 0.36]} />
        </mesh>
      ))}
    </group>
  )
}
