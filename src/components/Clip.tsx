import { useEffect, useRef, useState } from 'react'
import { useInView } from '../lib/fx'
import { videosMayLoad } from '../lib/loading'
import { world } from '../lib/store'

/** phones show the clips small, so they get lighter files */
const PHONE = '(max-width: 699px)'

/**
 * In Low Power Mode Safari (Mac and iPhone) refuses to start any video until
 * the visitor clicks or taps. It does show the same file as a moving picture,
 * in an <img>, so a clip that is refused becomes one. After the first click,
 * tap or key it is a video again, which is lighter to play.
 */
const waiting = new Map<HTMLVideoElement, (refused: boolean) => void>()
const start = (v: HTMLVideoElement, tell: (refused: boolean) => void) => {
  if (world.reducedMotion) return
  v.muted = true
  v.play().then(
    () => {
      waiting.delete(v)
      tell(false)
    },
    (e: DOMException) => {
      if (e.name !== 'NotAllowedError') return
      waiting.set(v, tell)
      tell(true)
    },
  )
}
if (typeof window !== 'undefined')
  for (const type of ['pointerup', 'touchend', 'click', 'keydown'])
    window.addEventListener(type, () => waiting.forEach((tell, v) => start(v, tell)), { passive: true, capture: true })

/**
 * A silent looping recording from /public/work. The still is part of the page
 * and shows at once; the video is laid over it when it is about to be seen, and
 * only plays while it is. Each comes in a newer, much smaller format (AVIF,
 * HEVC) with the older one for browsers that need it.
 */
export default function Clip({ name, className = '', eager, light }: { name: string; className?: string; eager?: boolean; light?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const seen = useRef(false)
  /** the folder to play from, once it is time to fetch the video */
  const [from, setFrom] = useState('')
  /** the newer format failed halfway: browsers only try the next one if it fails at the start */
  const [older, setOlder] = useState(false)
  /** the lighter files (960 wide) do for a moving picture, unless it is shown very large;
   *  `light` keeps to them anyway, for the walls: they are sharp enough there and share the screen with others */
  const [size, setSize] = useState('/work/small')
  /** shown as a moving picture instead, and from which file ('' when neither works) */
  const [asPicture, setAsPicture] = useState(false)
  const [picture, setPicture] = useState<'hevc.mp4' | 'mp4' | ''>('hevc.mp4')
  const box = useInView<HTMLDivElement>((inView) => {
    const v = video.current
    seen.current = inView
    if (inView && !light && box.current!.clientWidth > 640) setSize('/work')
    if (inView) {
      if (from && v) start(v, setAsPicture)
      else if (!world.reducedMotion)
        void videosMayLoad().then(() => {
          if (seen.current) setFrom(window.matchMedia(PHONE).matches ? '/work/small' : '/work')
        })
    } else if (v) {
      waiting.delete(v)
      v.pause()
      // moving pictures can't be paused, so out of sight they are taken away
      setAsPicture(false)
    }
  }, '150px')
  // the first start has to wait until the video has its address
  useEffect(() => {
    const v = video.current
    if (!from || !v) return
    if (older) v.load()
    if (seen.current) start(v, setAsPicture)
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
      {asPicture && picture && (
        <img
          key={picture}
          className="clip__moving"
          // several full-size moving pictures at once are too much for a Mac that is saving power
          src={`${size}/${name}.${picture}`}
          alt=""
          decoding="async"
          onError={() => setPicture(picture === 'mp4' ? '' : 'mp4')}
        />
      )}
    </div>
  )
}
