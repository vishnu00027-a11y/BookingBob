import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/**
 * The things Bob works with: his desk and laptop, and the robot. Plain standard materials only: they share the
 * shaders Bob already needs, so they add nothing to the load.
 */
const std = (color: string, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra })
const MAT = {
  ink: std('#222935', 0.45),
  steel: std('#A3ACBA', 0.4, { metalness: 0.25 }),
  white: std('#F6F8FB', 0.32),
  desk: std('#F1EEE9', 0.55),
  alu: std('#C9CFD8', 0.32, { metalness: 0.5 }),
  trim: std('#FFFFFF', 0.6),
  orange: std('#FF7A2F', 0.4),
  glow: std('#BFEFFF', 0.4, { emissive: new THREE.Color('#8FDFFF'), emissiveIntensity: 0.9 }),
}

/** height of the desk top, where Bob's hands land */
const DESK_Y = 1.36
/** Bob's standing desk and laptop. He stands on its -z side, looking along +z. */
export function Desk() {
  return (
    <group>
      <RoundedBox args={[1.75, 0.07, 0.86]} radius={0.03} position={[0, DESK_Y, 0]} castShadow receiveShadow material={MAT.desk} />
      {[-0.68, 0.68].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, DESK_Y / 2, 0]} castShadow material={MAT.ink}>
            <boxGeometry args={[0.09, DESK_Y - 0.06, 0.13]} />
          </mesh>
          <RoundedBox args={[0.11, 0.05, 0.74]} radius={0.02} position={[0, 0.03, 0]} castShadow material={MAT.ink} />
        </group>
      ))}
      <group position={[0, DESK_Y + 0.05, -0.18]}>
        <RoundedBox args={[0.78, 0.03, 0.5]} radius={0.012} castShadow material={MAT.alu} />
        <mesh position={[0, 0.017, -0.03]} rotation={[-Math.PI / 2, 0, 0]} material={MAT.ink}>
          <planeGeometry args={[0.68, 0.26]} />
        </mesh>
        {/* the lid opens away from him */}
        <group position={[0, 0.01, 0.25]} rotation={[0.28, 0, 0]}>
          <RoundedBox args={[0.78, 0.52, 0.025]} radius={0.012} position={[0, 0.26, 0]} castShadow material={MAT.alu} />
          <mesh position={[0, 0.27, -0.014]} rotation={[0, Math.PI, 0]} material={MAT.glow}>
            <planeGeometry args={[0.71, 0.44]} />
          </mesh>
          {/* hard-hat mark on the back */}
          <mesh position={[0, 0.25, 0.014]} material={MAT.orange}>
            <circleGeometry args={[0.06, 24, 0, Math.PI]} />
          </mesh>
          <mesh position={[0, 0.244, 0.014]} material={MAT.orange}>
            <planeGeometry args={[0.16, 0.014]} />
          </mesh>
        </group>
      </group>
      <group position={[-0.62, DESK_Y + 0.13, 0.12]}>
        <mesh castShadow material={MAT.trim}>
          <cylinderGeometry args={[0.075, 0.068, 0.18, 24]} />
        </mesh>
        <mesh position={[-0.085, 0, 0]} material={MAT.trim}>
          <torusGeometry args={[0.045, 0.014, 8, 20]} />
        </mesh>
      </group>
    </group>
  )
}

/** AI assistant: a friendly robot buddy who waves back at Bob */
export function AIModule() {
  const eyes = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const arm = useRef<THREE.Group>(null!)
  const body = MAT.white
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    eyes.current.scale.y = t % 3.1 < 0.12 ? 0.12 : 1
    head.current.rotation.z = Math.sin(t * 1.4) * 0.1
    head.current.rotation.y = Math.sin(t * 0.7) * 0.25
    const waving = t % 6 < 2
    arm.current.rotation.z = waving ? 2.3 + Math.sin(t * 10) * 0.35 : 0.25 + Math.sin(t * 2) * 0.05
  })
  return (
    <group>
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.25, 0]} castShadow material={MAT.steel}>
            <cylinderGeometry args={[0.08, 0.08, 0.5, 12]} />
          </mesh>
          <RoundedBox args={[0.26, 0.12, 0.36]} radius={0.05} position={[0, 0.06, 0.04]} castShadow material={MAT.ink} />
        </group>
      ))}
      <RoundedBox args={[0.86, 0.72, 0.6]} radius={0.2} smoothness={5} position={[0, 0.86, 0]} castShadow material={body} />
      <mesh position={[0, 0.88, 0.305]} material={MAT.glow}>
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
        <RoundedBox args={[0.8, 0.44, 0.1]} radius={0.13} position={[0, 0.02, 0.37]} material={MAT.ink} />
        <group ref={eyes} position={[0, 0.03, 0.43]}>
          {[-0.17, 0.17].map((x) => (
            <mesh key={x} position={[x, 0, 0]} material={MAT.glow}>
              <capsuleGeometry args={[0.055, 0.09, 6, 12]} />
            </mesh>
          ))}
        </group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.51, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.steel}>
            <cylinderGeometry args={[0.13, 0.13, 0.08, 20]} />
          </mesh>
        ))}
        <mesh position={[0, 0.5, 0]} material={MAT.steel}>
          <cylinderGeometry args={[0.02, 0.02, 0.24, 8]} />
        </mesh>
        <mesh position={[0, 0.65, 0]} material={MAT.orange}>
          <sphereGeometry args={[0.075, 16, 12]} />
        </mesh>
      </group>
    </group>
  )
}
