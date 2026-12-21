import { useStage } from '../lib/store'

/**
 * The world itself is rendered in 3D (sky, clouds, birds, site). This layer only
 * provides:
 *  - a matching gradient while the 3D chunk streams in, and
 *  - a soft, chapter-aware shade over the scene so copy stays legible without
 *    boxing it in cards.
 */
export default function Sky() {
  const stage = useStage()
  return (
    <>
      <div className="sky" aria-hidden="true">
        <div className="sky__grad" />
      </div>
      <div className={`shade shade--${stage}`} aria-hidden="true">
        <div className="shade__blur" />
        <div className="shade__side" />
        <div className="shade__top" />
        <div className="shade__grain" />
      </div>
    </>
  )
}
