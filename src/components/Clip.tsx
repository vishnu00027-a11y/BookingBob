import { useEffect, useRef, useState } from 'react'
import { useInView } from '../lib/fx'
import { videosMayLoad } from '../lib/loading'
import { world } from '../lib/store'

/** phones show the clips small, so they get lighter files */
const PHONE = '(max-width: 699px)'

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
if (typeof window !== 'undefined')
  for (const type of ['pointerup', 'touchend', 'click', 'keydown'])
    window.addEventListener(type, () => waiting.forEach(start), { passive: true, capture: true })

/**
 * A silent looping recording from /public/work. The still is part of the page
 * and shows at once; the video is laid over it when it is about to be seen, and
 * only plays while it is. Each comes in a newer, much smaller format (AVIF,
 * HEVC) with the older one for browsers that need it.
 */
export default function Clip({ name, className = '', eager }: { name: string; className?: string; eager?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const seen = useRef(false)
  /** the folder to play from, once it is time to fetch the video */
  const [from, setFrom] = useState('')
  /** the newer format failed halfway: browsers only try the next one if it fails at the start */
  const [older, setOlder] = useState(false)
  const box = useInView<HTMLDivElement>((inView) => {
    const v = video.current
    seen.current = inView
    if (inView) {
      if (from && v) start(v)
      else if (!world.reducedMotion)
        void videosMayLoad().then(() => {
          if (seen.current) setFrom(window.matchMedia(PHONE).matches ? '/work/small' : '/work')
        })
    } else if (v) {
      waiting.delete(v)
      v.pause()
    }
  }, '150px')
  // the first start has to wait until the video has its address
  useEffect(() => {
    const v = video.current
    if (!from || !v) return
    if (older) v.load()
    if (seen.current) start(v)
  }, [from, older])
  return (
    <div ref={box} className={`clip ${className}`} aria-hidden>
      <picture>
        <source media={PHONE} type="image/avif" srcSet={`/work/small/${name}.avif`} />
        <source type="image/avif" srcSet={`/work/${name}.avif`} />
        <source media={PHONE} srcSet={`/work/small/${name}.jpg`} />
        <img src={`/work/${name}.jpg`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      </picture>
      <video ref={video} muted loop playsInline disablePictureInPicture preload="none" tabIndex={-1} onError={() => setOlder(true)}>
        {from && (
          <>
            {!older && <source src={`${from}/${name}.hevc.mp4`} type='video/mp4; codecs="hvc1.1.6.L150.B0"' />}
            <source src={`${from}/${name}.mp4`} type="video/mp4" />
          </>
        )}
      </video>
    </div>
  )
}
