import type { SpotId } from '../lib/store'

/**
 * A spot on the page where Bob stops. It draws nothing: the element's bottom
 * centre is where his boots go, and its height is how tall he is there. Place
 * and size it in CSS (.mark--<id>). `point` is the side he works towards.
 */
export default function BobMark({ id, point = 1 }: { id: SpotId; point?: 1 | -1 }) {
  return <i className={`mark mark--${id}`} data-bob={id} data-point={point} aria-hidden />
}
