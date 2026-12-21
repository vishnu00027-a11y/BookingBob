import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { badgeTexture, blueprintSheetTexture, hazardTexture, screenTexture } from './textures'

type G = ThreeElements['group']

/* ========================================================================== */
/*  Instancing helpers                                                         */
/* ========================================================================== */

export type Seg = { a: [number, number, number]; b: [number, number, number]; t: number }
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _up = new THREE.Vector3(0, 1, 0)
const _v = new THREE.Vector3()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()

/** Many thin beams (lattices, scaffolds, rebar) in one draw call */
export function Struts({ segs, material, cast = true }: { segs: Seg[]; material: THREE.Material; cast?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    segs.forEach((s, i) => {
      _v.set(s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2])
      const len = _v.length()
      _q.setFromUnitVectors(_up, _v.normalize())
      _p.set((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, (s.a[2] + s.b[2]) / 2)
      _s.set(s.t, len, s.t)
      ref.current.setMatrixAt(i, _m.compose(_p, _q, _s))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [segs])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, segs.length]} material={material} castShadow={cast} receiveShadow>
      <boxGeometry />
    </instancedMesh>
  )
}

export type BoxItem = { p: [number, number, number]; s: [number, number, number]; r?: number; c?: string }
/** Many boxes (bricks, houses, windows) in one draw call, optional per-instance colour */
export function Boxes({ items, material, cast = true, receive = true }: { items: BoxItem[]; material: THREE.Material; cast?: boolean; receive?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const col = new THREE.Color()
    items.forEach((it, i) => {
      _q.setFromAxisAngle(_up, it.r ?? 0)
      ref.current.setMatrixAt(i, _m.compose(_p.set(...it.p), _q, _s.set(...it.s)))
      if (it.c) ref.current.setColorAt(i, col.set(it.c))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [items])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={material} castShadow={cast} receiveShadow={receive}>
      <boxGeometry />
    </instancedMesh>
  )
}

/* ========================================================================== */
/*  Shared materials                                                           */
/* ========================================================================== */
export const MAT = {
  steelYellow: new THREE.MeshStandardMaterial({ color: '#E3A62A', roughness: 0.5, metalness: 0.4 }),
  steel: new THREE.MeshStandardMaterial({ color: '#7E8796', roughness: 0.45, metalness: 0.7 }),
  steelDark: new THREE.MeshStandardMaterial({ color: '#3B4252', roughness: 0.5, metalness: 0.6 }),
  wood: new THREE.MeshStandardMaterial({ color: '#B98352', roughness: 0.8 }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#8A5A33', roughness: 0.85 }),
  brick: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }),
  concrete: new THREE.MeshStandardMaterial({ color: '#B7B0A7', roughness: 0.95 }),
  cream: new THREE.MeshStandardMaterial({ color: '#F4EBDC', roughness: 0.7 }),
  orange: new THREE.MeshStandardMaterial({ color: '#FF6A1F', roughness: 0.45 }),
  white: new THREE.MeshStandardMaterial({ color: '#F7F4EE', roughness: 0.4 }),
  navy: new THREE.MeshStandardMaterial({ color: '#1a1614', roughness: 0.5 }),
  red: new THREE.MeshStandardMaterial({ color: '#D8312F', roughness: 0.35, metalness: 0.2 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#1E1E24', roughness: 0.9 }),
  // glows go through tone mapping like everything else: an untonemapped
  // material is a separate GPU shader, which costs load time on slower GPUs
  glowWarm: new THREE.MeshStandardMaterial({ color: '#FFD9A0', emissive: '#FFB65C', emissiveIntensity: 3.4 }),
  glowCyan: new THREE.MeshStandardMaterial({ color: '#7CF4FF', emissive: '#36D8FF', emissiveIntensity: 3.6 }),
}

/* ========================================================================== */
/*  Site props                                                                 */
/* ========================================================================== */

export function Cone(props: G) {
  return (
    <group {...props}>
      <RoundedBox args={[0.62, 0.07, 0.62]} radius={0.02} position={[0, 0.035, 0]} castShadow receiveShadow material={MAT.orange} />
      <mesh position={[0, 0.5, 0]} castShadow material={MAT.orange}>
        <coneGeometry args={[0.26, 0.88, 32]} />
      </mesh>
      {[0.36, 0.62].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={MAT.white}>
          <cylinderGeometry args={[0.26 - (y - 0.06) * 0.3 + 0.006, 0.26 - (y - 0.14) * 0.3 + 0.006, 0.1, 32, 1, true]} />
        </mesh>
      ))}
    </group>
  )
}

export function Barrier(props: G) {
  const tex = useMemo(() => hazardTexture('#FF6A1F', '#ffffff'), [])
  return (
    <group {...props}>
      {[0.95, 0.55].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.26, 0.06]} />
          <meshStandardMaterial map={tex} roughness={0.5} />
        </mesh>
      ))}
      {[-1.15, 1.15].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.6, 0.12]} rotation={[0.18, 0, 0]} castShadow material={MAT.white}>
            <boxGeometry args={[0.08, 1.25, 0.06]} />
          </mesh>
          <mesh position={[0, 0.6, -0.12]} rotation={[-0.18, 0, 0]} castShadow material={MAT.white}>
            <boxGeometry args={[0.08, 1.25, 0.06]} />
          </mesh>
          <mesh position={[0, 1.18, 0]} material={MAT.orange}>
            <sphereGeometry args={[0.07, 12, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Toolbox(props: G) {
  return (
    <group {...props}>
      <RoundedBox args={[1.0, 0.46, 0.5]} radius={0.05} position={[0, 0.23, 0]} castShadow receiveShadow material={MAT.red} />
      <RoundedBox args={[1.04, 0.07, 0.54]} radius={0.02} position={[0, 0.4, 0]} castShadow material={MAT.red} />
      <mesh position={[0, 0.55, 0]} castShadow material={MAT.steelDark}>
        <torusGeometry args={[0.18, 0.028, 8, 20, Math.PI]} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, 0.32, 0.26]} material={MAT.steel}>
          <boxGeometry args={[0.12, 0.07, 0.02]} />
        </mesh>
      ))}
    </group>
  )
}

export function Crate(props: G & { size?: number }) {
  const { size = 1, ...rest } = props
  return (
    <group {...rest}>
      <RoundedBox args={[size, size, size]} radius={0.03} position={[0, size / 2, 0]} castShadow receiveShadow material={MAT.wood} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, size / 2 + (s * size) / 2.6, size / 2 + 0.01]} material={MAT.woodDark}>
          <boxGeometry args={[size * 1.01, size * 0.1, 0.03]} />
        </mesh>
      ))}
      <mesh position={[0, size / 2, size / 2 + 0.012]} rotation={[0, 0, 0.78]} material={MAT.woodDark}>
        <boxGeometry args={[size * 1.3, size * 0.1, 0.03]} />
      </mesh>
    </group>
  )
}

export function Mug(props: G) {
  const badge = useMemo(() => badgeTexture('#FF7A2F', '#FFFFFF', '#FFFFFF'), [])
  const steam = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    steam.current.children.forEach((c, i) => {
      const k = (t * 0.45 + i / 3) % 1
      c.position.set(Math.sin(t * 2 + i * 2) * 0.05, 0.34 + k * 0.6, 0)
      c.scale.setScalar(0.05 + k * 0.09)
      ;((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(k * Math.PI) * 0.3
    })
  })
  return (
    <group {...props}>
      <mesh position={[0, 0.16, 0]} castShadow material={MAT.white}>
        <cylinderGeometry args={[0.15, 0.14, 0.32, 28]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.135, 24]} />
        <meshStandardMaterial color="#3B2113" roughness={0.15} />
      </mesh>
      <mesh position={[0.16, 0.17, 0]} rotation={[0, 0, -Math.PI / 2]} material={MAT.white}>
        <torusGeometry args={[0.07, 0.022, 8, 16, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.17, 0.151]}>
        <circleGeometry args={[0.085, 24]} />
        <meshStandardMaterial map={badge} roughness={0.4} />
      </mesh>
      <group ref={steam}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Pallet(props: G) {
  const slats = useMemo<BoxItem[]>(() => {
    const out: BoxItem[] = []
    for (let i = 0; i < 6; i++) out.push({ p: [-0.6 + i * 0.24, 0.2, 0], s: [0.18, 0.04, 1.4] })
    for (let i = 0; i < 3; i++) out.push({ p: [0, 0.1, -0.6 + i * 0.6], s: [1.4, 0.16, 0.14] })
    return out
  }, [])
  return (
    <group {...props}>
      <Boxes items={slats} material={MAT.wood} />
    </group>
  )
}

export function BrickStack(props: G) {
  const bricks = useMemo<BoxItem[]>(() => {
    const out: BoxItem[] = []
    const cols = ['#B5533C', '#A84A35', '#C25E45', '#9E4431']
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++)
        for (let z = 0; z < 2; z++)
          out.push({ p: [-0.48 + x * 0.32 + (y % 2) * 0.06, 0.29 + y * 0.15, -0.3 + z * 0.6], s: [0.3, 0.13, 0.55], c: cols[(x + y + z) % 4] })
    return out
  }, [])
  return (
    <group {...props}>
      <Pallet />
      <Boxes items={bricks} material={MAT.brick} />
    </group>
  )
}

export function SandPile(props: G) {
  return (
    <group {...props}>
      <mesh scale={[1.6, 0.7, 1.3]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#D7A86E" roughness={1} />
      </mesh>
      <mesh position={[0.5, 0.55, 0.1]} rotation={[0.3, 0, -0.6]} castShadow material={MAT.woodDark}>
        <cylinderGeometry args={[0.035, 0.035, 1.6, 8]} />
      </mesh>
      <mesh position={[0.05, 0.2, 0.35]} rotation={[0.6, 0, -0.6]} castShadow material={MAT.steel}>
        <boxGeometry args={[0.28, 0.4, 0.04]} />
      </mesh>
    </group>
  )
}

export function Sawhorse(props: G & { length?: number }) {
  const { length = 2.4, ...rest } = props
  return (
    <group {...rest}>
      {[-length / 2 + 0.25, length / 2 - 0.25].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.48, 0.18]} rotation={[0.35, 0, 0]} castShadow material={MAT.wood}>
            <boxGeometry args={[0.08, 1.0, 0.08]} />
          </mesh>
          <mesh position={[0, 0.48, -0.18]} rotation={[-0.35, 0, 0]} castShadow material={MAT.wood}>
            <boxGeometry args={[0.08, 1.0, 0.08]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.96, 0]} castShadow receiveShadow material={MAT.woodDark}>
        <boxGeometry args={[length, 0.08, 1.0]} />
      </mesh>
    </group>
  )
}

export function BlueprintTable(props: G) {
  const sheet = useMemo(() => blueprintSheetTexture(), [])
  return (
    <group {...props}>
      <Sawhorse length={2.4} />
      <mesh position={[0, 1.005, 0]} rotation={[-Math.PI / 2, 0, 0.06]} receiveShadow>
        <planeGeometry args={[1.9, 0.85]} />
        <meshStandardMaterial map={sheet} roughness={0.9} />
      </mesh>
      <mesh position={[-0.95, 1.08, 0.2]} rotation={[0, 0.2, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.9, 16]} />
        <meshStandardMaterial color="#DCE8FF" roughness={0.8} />
      </mesh>
      <Mug position={[0.85, 1.0, -0.2]} scale={0.8} />
    </group>
  )
}

/** Tripod work light that actually lights the scene */
export function WorkLamp({ intensity = 14, ...props }: G & { intensity?: number }) {
  return (
    <group {...props}>
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.sin(a) * 0.3, 0.75, Math.cos(a) * 0.3]} rotation={[Math.cos(a) * 0.38, 0, -Math.sin(a) * 0.38]} castShadow material={MAT.steelDark}>
          <cylinderGeometry args={[0.025, 0.025, 1.6, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 1.8, 0]} castShadow material={MAT.steelDark}>
        <cylinderGeometry args={[0.03, 0.03, 0.8, 6]} />
      </mesh>
      <group position={[0, 2.25, 0]} rotation={[0.35, 0, 0]}>
        <RoundedBox args={[0.6, 0.42, 0.18]} radius={0.04} castShadow material={MAT.steelYellow} />
        <mesh position={[0, 0, 0.095]} material={MAT.glowWarm}>
          <planeGeometry args={[0.5, 0.32]} />
        </mesh>
        <pointLight position={[0, 0, 0.6]} intensity={intensity} distance={10} decay={1.6} color="#FFC17A" />
      </group>
    </group>
  )
}

export function StreetLamp(props: G) {
  return (
    <group {...props}>
      <mesh position={[0, 2.2, 0]} castShadow material={MAT.steelDark}>
        <cylinderGeometry args={[0.06, 0.09, 4.4, 8]} />
      </mesh>
      <mesh position={[0.35, 4.35, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.steelDark}>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 6]} />
      </mesh>
      <mesh position={[0.72, 4.25, 0]} material={MAT.glowWarm}>
        <sphereGeometry args={[0.14, 12, 10]} />
      </mesh>
    </group>
  )
}

/* ========================================================================== */
/*  Buildable service modules — each stands on its own physical support        */
/* ========================================================================== */

/** Website: a big billboard screen on steel posts */
export function WebsiteModule() {
  const screen = useMemo(() => screenTexture(), [])
  return (
    <group>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 0.9, -0.05]} castShadow material={MAT.steelDark}>
          <boxGeometry args={[0.12, 1.8, 0.12]} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, -0.05]} rotation={[0, 0, 0]} castShadow material={MAT.steelDark}>
        <boxGeometry args={[1.8, 0.08, 0.08]} />
      </mesh>
      <group position={[0, 2.05, 0]}>
        <RoundedBox args={[2.5, 1.65, 0.14]} radius={0.06} castShadow receiveShadow material={MAT.navy} />
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[2.34, 1.5]} />
          <meshStandardMaterial map={screen} emissiveMap={screen} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.25} />
        </mesh>
        {[-0.8, 0.8].map((x) => (
          <group key={x} position={[x, 0.92, 0.18]} rotation={[0.7, 0, 0]}>
            <mesh material={MAT.steelDark}>
              <boxGeometry args={[0.22, 0.1, 0.14]} />
            </mesh>
            <mesh position={[0, -0.052, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.glowWarm}>
              <planeGeometry args={[0.18, 0.1]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/** Booking: a chunky desk calendar on a pallet */
export function BookingModule() {
  const cells = useMemo(() => {
    const out: [number, number, boolean][] = []
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) out.push([c, r, r === 1 && c === 2])
    return out
  }, [])
  return (
    <group>
      <Pallet scale={0.95} />
      <group position={[0, 0.98, 0]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[1.45, 1.4, 0.36]} radius={0.09} castShadow receiveShadow material={MAT.white} />
        <RoundedBox args={[1.45, 0.34, 0.38]} radius={0.09} position={[0, 0.53, 0.005]} castShadow>
          <meshStandardMaterial color="#FF5A3C" roughness={0.4} />
        </RoundedBox>
        {[-0.38, 0.38].map((x) => (
          <mesh key={x} position={[x, 0.73, 0]} material={MAT.steel}>
            <torusGeometry args={[0.08, 0.025, 8, 16]} />
          </mesh>
        ))}
        {cells.map(([c, r, hit]) => (
          <RoundedBox key={`${c}${r}`} args={[0.24, 0.21, 0.05]} radius={0.035} position={[-0.48 + c * 0.32, 0.13 - r * 0.29, 0.19]}>
            <meshStandardMaterial color={hit ? '#3CCF86' : '#E6E9F3'} roughness={0.4} />
          </RoundedBox>
        ))}
        <group position={[0.16, -0.16, 0.24]} scale={0.75}>
          <mesh position={[-0.06, -0.02, 0]} rotation={[0, 0, 0.8]} material={MAT.navy}>
            <boxGeometry args={[0.06, 0.15, 0.04]} />
          </mesh>
          <mesh position={[0.05, 0.05, 0]} rotation={[0, 0, -0.65]} material={MAT.navy}>
            <boxGeometry args={[0.06, 0.28, 0.04]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/** AI assistant: a friendly robot buddy who waves back at Bob */
export function AIModule() {
  const eyes = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const arm = useRef<THREE.Group>(null!)
  const ball = useRef<THREE.Mesh>(null!)
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#EEF1F8', roughness: 0.25, clearcoat: 1 }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    eyes.current.scale.y = t % 3.1 < 0.12 ? 0.12 : 1
    head.current.rotation.z = Math.sin(t * 1.4) * 0.1
    head.current.rotation.y = Math.sin(t * 0.7) * 0.25
    const waving = t % 6 < 2
    arm.current.rotation.z = waving ? 2.3 + Math.sin(t * 10) * 0.35 : 0.25 + Math.sin(t * 2) * 0.05
    ;(ball.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 + Math.sin(t * 4) * 1.4
  })
  return (
    <group>
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.25, 0]} castShadow material={MAT.steel}>
            <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
          </mesh>
          <RoundedBox args={[0.26, 0.12, 0.36]} radius={0.05} position={[0, 0.06, 0.04]} castShadow material={MAT.navy} />
        </group>
      ))}
      <RoundedBox args={[0.86, 0.72, 0.6]} radius={0.2} smoothness={5} position={[0, 0.86, 0]} castShadow material={body} />
      <mesh position={[0, 0.88, 0.305]} material={MAT.glowCyan}>
        <circleGeometry args={[0.09, 24]} />
      </mesh>
      <mesh position={[-0.5, 0.9, 0]} rotation={[0, 0, -0.25]} castShadow material={body}>
        <capsuleGeometry args={[0.09, 0.4, 6, 12]} />
      </mesh>
      <group ref={arm} position={[0.44, 1.08, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow material={body}>
          <capsuleGeometry args={[0.09, 0.4, 6, 12]} />
        </mesh>
      </group>
      <group ref={head} position={[0, 1.62, 0]}>
        <RoundedBox args={[0.98, 0.78, 0.78]} radius={0.22} smoothness={5} castShadow material={body} />
        <RoundedBox args={[0.8, 0.44, 0.1]} radius={0.13} position={[0, 0.02, 0.37]} material={MAT.navy} />
        <group ref={eyes} position={[0, 0.03, 0.43]}>
          {[-0.17, 0.17].map((x) => (
            <mesh key={x} position={[x, 0, 0]} material={MAT.glowCyan}>
              <capsuleGeometry args={[0.055, 0.09, 6, 12]} />
            </mesh>
          ))}
        </group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.51, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.08, 20]} />
            <meshStandardMaterial color="#FF7A2F" roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 0.5, 0]} material={MAT.steel}>
          <cylinderGeometry args={[0.02, 0.02, 0.24, 8]} />
        </mesh>
        <mesh ref={ball} position={[0, 0.65, 0]}>
          <sphereGeometry args={[0.075, 16, 12]} />
          <meshStandardMaterial color="#FF7A2F" emissive="#FF5A1F" emissiveIntensity={2.8} />
        </mesh>
      </group>
    </group>
  )
}

function gearGeometry(teeth: number, rOuter: number, rInner: number, hole: number, depth = 0.18) {
  const s = new THREE.Shape()
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const pts: [number, number][] = [
      [rInner, a],
      [rOuter, a + step * 0.18],
      [rOuter, a + step * 0.5],
      [rInner, a + step * 0.68],
    ]
    pts.forEach(([r, ang], j) => {
      const x = Math.cos(ang) * r
      const y = Math.sin(ang) * r
      if (i === 0 && j === 0) s.moveTo(x, y)
      else s.lineTo(x, y)
    })
  }
  s.closePath()
  const h = new THREE.Path()
  h.absarc(0, 0, hole, 0, Math.PI * 2, true)
  s.holes.push(h)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 6 })
  g.center()
  return g
}

/** Automation: a little machine with meshing gears and a status light */
export function AutomationModule() {
  const big = useMemo(() => gearGeometry(12, 0.58, 0.48, 0.14), [])
  const small = useMemo(() => gearGeometry(8, 0.4, 0.31, 0.1), [])
  const stripes = useMemo(() => hazardTexture(), [])
  const a = useRef<THREE.Mesh>(null!)
  const b = useRef<THREE.Mesh>(null!)
  const lamp = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }, dt) => {
    a.current.rotation.z += dt * 0.9
    b.current.rotation.z -= dt * 0.9 * (12 / 8)
    lamp.current.emissiveIntensity = Math.sin(clock.elapsedTime * 5) > 0 ? 4.2 : 0.5
  })
  return (
    <group>
      <RoundedBox args={[1.6, 0.6, 0.8]} radius={0.06} position={[0, 0.3, 0]} castShadow receiveShadow material={MAT.steelDark} />
      <mesh position={[0, 0.3, 0.405]}>
        <planeGeometry args={[1.5, 0.16]} />
        <meshStandardMaterial map={stripes} roughness={0.5} />
      </mesh>
      {[-0.32, 0.42].map((x, i) => (
        <mesh key={x} position={[x, 0.85, -0.05]} castShadow material={MAT.steel}>
          <boxGeometry args={[0.1, i ? 0.6 : 1.0, 0.1]} />
        </mesh>
      ))}
      <mesh ref={a} geometry={big} position={[-0.32, 1.3, 0.08]} castShadow>
        <meshStandardMaterial color="#FF8A3A" roughness={0.32} metalness={0.4} />
      </mesh>
      <mesh ref={b} geometry={small} position={[0.42, 1.02, 0.12]} rotation={[0, 0, 0.2]} castShadow>
        <meshStandardMaterial color="#FF7A2F" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0.65, 0.68, 0.2]}>
        <sphereGeometry args={[0.08, 14, 12]} />
        <meshStandardMaterial ref={lamp} color="#7CFFB0" emissive="#3DD68C" emissiveIntensity={2.8} />
      </mesh>
    </group>
  )
}
