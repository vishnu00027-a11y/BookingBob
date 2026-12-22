import type { JobId } from '../lib/store'

/**
 * A spot on the page where Bob stops. It draws nothing: the element's bottom
 * centre is where his boots go, and its height is how tall he is there. Place
 * and size it in CSS (.mark--<place>). `point` is the side he works towards.
 */
export default function BobMark({
  id,
  job = id as JobId,
  place = job,
  point = 1,
  hello,
}: {
  /** unique on the page */
  id: string
  /** what he does here (JOBS in three/BobStage.tsx) */
  job?: JobId
  place?: string
  point?: 1 | -1
  /** he waves and says this the first time he gets here */
  hello?: string
}) {
  return (
    <i className={`mark mark--${place}`} data-bob={id} data-job={job} data-point={point} data-hello={hello} aria-hidden />
  )
}
