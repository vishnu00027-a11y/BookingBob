import { useEffect, useRef, useState } from 'react'
import { useInView } from '../lib/fx'
import { world } from '../lib/store'

/** phones show the clips small, so they get lighter files */
const DIR = window.innerWidth < 700 ? '/work/small' : '/work'

/**
 * Safari refuses to start videos by itself in Low Power Mode, but allows it
 * once the visitor has clicked, tapped or pressed a key. Clips that were
 * refused wait here for that moment.
 */
const waiting = new Set<HTMLVideoElement>()
const start = (v: HTMLVideoElement) => {
  if (world.reducedMotion) return
  v.muted = true
  v.play().then(
    () => waiting.delete(v),
    (e: DOMException) => {
      if (e.name === 'NotAllowedError') waiting.add(v)
    },
  )
}
for (const type of ['pointerup', 'touchend', 'click', 'keydown'])
  window.addEventListener(type, () => waiting.forEach(start), { passive: true, capture: true })

/**
 * A silent looping recording from /public/work. The still shows at once; the
 * video is fetched when it is about to be seen and only plays while it is.
 */
export default function Clip({ name, className = '', eager }: { name: string; className?: string; eager?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const seen = useRef(false)
  const [near, setNear] = useState(false)
  const box = useInView<HTMLDivElement>((inView) => {
    const v = video.current
    seen.current = inView
    if (inView) {
      setNear(true)
      if (v?.src) start(v)
    } else if (v) {
      waiting.delete(v)
      v.pause()
    }
  }, '150px')
  // the first start has to wait until the video has its address
  useEffect(() => {
    if (near && seen.current && video.current) start(video.current)
  }, [near])
  return (
    <div ref={box} className={`clip ${className}`} aria-hidden>
      <video
        ref={video}
        muted
        loop
        playsInline
        disablePictureInPicture
        preload="none"
        tabIndex={-1}
        poster={eager || near ? `${DIR}/${name}.jpg` : undefined}
        src={near ? `${DIR}/${name}.mp4` : undefined}
      />
    </div>
  )
}
