import type { StageId } from '../lib/store'

type Props = {
  stage: StageId
  className?: string
  /** share of the slot's height Bob fills (default: nearly all of it) */
  fill?: number
  /** where Bob's centre sits across the slot, 0 = left edge, 1 = right edge */
  x?: number
  /** world units Bob walks off his chapter spot (e.g. to stand beside the shop) */
  dx?: number
  /** which way Bob turns (radians; + faces screen right) */
  face?: number
}

/**
 * An empty, invisible slot in the layout that says "Bob stands here" on small
 * screens. The 3D director measures it every frame and frames Bob into it, so
 * each mobile section composes Bob deliberately instead of hoping he lands in
 * a gap. Hidden (and ignored) on desktop, where the per-chapter frames apply.
 */
export default function BobZone({ stage, className = '', fill, x, dx, face }: Props) {
  return (
    <div
      className={`bob-zone bob-zone--${stage} ${className}`}
      data-zone={stage}
      data-fill={fill}
      data-x={x}
      data-dx={dx}
      data-face={face}
      aria-hidden
    />
  )
}
