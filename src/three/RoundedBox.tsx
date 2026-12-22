import type { ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * A box with rounded edges. Drei's version cuts the shape out and then works
 * its shading out point by point, which for all of Bob's parts together held the
 * page up for a fifth of a second (much longer on phones). This one is worked
 * out directly, and parts of the same size share it.
 */
const made = new Map<string, THREE.BufferGeometry>()
function shape(w: number, h: number, d: number, radius: number, smoothness: number) {
  const key = [w, h, d, radius, smoothness].join()
  let g = made.get(key)
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, smoothness, radius)
    // texture sizes are in world units, so cloth has the same weave on every part
    const { position: p, normal: n, uv } = g.attributes
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
      if (z >= x && z >= y) uv.setXY(i, p.getX(i), p.getY(i))
      else if (x >= y) uv.setXY(i, p.getY(i), 1 - p.getZ(i))
      else uv.setXY(i, p.getX(i), 1 - p.getZ(i))
    }
    made.set(key, g)
  }
  return g
}

type Props = Omit<ThreeElements['mesh'], 'args'> & { args: [number, number, number]; radius?: number; smoothness?: number }
export function RoundedBox({ args: [w, h, d], radius = 0.05, smoothness = 4, children, ...mesh }: Props) {
  return (
    // shared, so it is never thrown away with one of its parts
    <mesh geometry={shape(w, h, d, radius, smoothness)} dispose={null} {...mesh}>
      {children}
    </mesh>
  )
}
