import type { ReactNode } from 'react'
import { createRoot, extend, type ReconcilerRoot } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * The canvas Bob is drawn on. R3F's own <Canvas> brings all of three.js along,
 * so this lists only the parts used in JSX here: a new kind of <somethingGeometry>
 * has to be added to it.
 */
extend({
  Group: THREE.Group,
  Mesh: THREE.Mesh,
  HemisphereLight: THREE.HemisphereLight,
  DirectionalLight: THREE.DirectionalLight,
  ShadowMaterial: THREE.ShadowMaterial,
  BoxGeometry: THREE.BoxGeometry,
  CapsuleGeometry: THREE.CapsuleGeometry,
  CircleGeometry: THREE.CircleGeometry,
  ConeGeometry: THREE.ConeGeometry,
  CylinderGeometry: THREE.CylinderGeometry,
  PlaneGeometry: THREE.PlaneGeometry,
  SphereGeometry: THREE.SphereGeometry,
  TorusGeometry: THREE.TorusGeometry,
})

/** how much he shows (world units), and how far his boots are above the bottom edge */
export const VIEW = 4.6
export const FLOOR = 0.42
const FOV = 24

let root: ReconcilerRoot<HTMLCanvasElement> | undefined
/** Bob is there for as long as the site is open, so the canvas is never taken down */
export async function stageFor(canvas: HTMLCanvasElement, size: number, running: boolean, scene: ReactNode) {
  const first = !root
  root ??= createRoot(canvas)
  await root.configure({
    frameloop: running ? 'always' : 'never',
    size: { width: size, height: size, top: 0, left: 0 },
    // PCF, not R3F's default: see three r18x, which would otherwise swap the
    // shadow type at the first render and recompile every shader
    shadows: 'percentage',
    dpr: [1, 2],
    camera: {
      fov: FOV,
      near: 1,
      far: 40,
      position: [0, VIEW / 2 - FLOOR, VIEW / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)))],
    },
    gl: { antialias: true, alpha: true },
    onCreated: ({ gl, camera }) => {
      camera.rotation.set(0, 0, 0)
      gl.debug.checkShaderErrors = import.meta.env.DEV
      gl.toneMapping = THREE.NeutralToneMapping // keeps the hat and shirt true to colour
      gl.toneMappingExposure = 0.95
    },
  })
  if (first) root.render(scene)
}
