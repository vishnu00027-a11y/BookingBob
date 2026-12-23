import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { actionActive, addInterest, play, say, world } from '../lib/store'
import { anchor } from '../lib/scroll'
import { claimOffer, CODE, DEAL, REGULAR, useOffer, useSecondsLeft } from '../offer'
import Clip from './Clip'

/** whole: the regular price. cut: Bob is cutting it. done: the offer. */
export type Stage = 'whole' | 'cut' | 'done'

/**
 * Plays the cut once, when the number is in view and Bob stands at `spot`. If he
 * is late or could not load, it goes ahead without him.
 */
export function useCut(spot: string) {
  const { live, claimed } = useOffer()
  const ref = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage>('whole')
  useEffect(() => {
    if (!live || claimed) return
    const timers: number[] = []
    const after = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))
    if (world.reducedMotion) {
      after(0, () => setStage('done'))
      return () => timers.forEach(clearTimeout)
    }
    let waited = 0
    const start = () => {
      const ready = world.at === spot && !actionActive(spot)
      if (!ready && (waited += 150) < 4500) return after(150, start)
      play(spot, 'slice', 1.7)
      setStage('cut')
      after(1500, () => say('There. Half off.', 2600))
      after(2500, () => setStage('done'))
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        start()
      },
      { threshold: 0.6 },
    )
    io.observe(ref.current!)
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [live, claimed, spot])
  // with the coupon in hand, the price is simply the new one
  return { ref, stage: !live ? ('whole' as Stage) : claimed ? ('done' as Stage) : stage, live }
}

/** The price is a window onto moving websites, until Bob cuts it in two */
export function Price({ cut, from }: { cut: ReturnType<typeof useCut>; from: 'left' | 'right' }) {
  const { ref, stage, live } = cut
  return (
    <>
      <p className={`deal__was ${stage === 'done' ? 'is-on' : ''}`} aria-hidden={!live}>
        Regular price <s>{REGULAR}</s>
      </p>
      <div className="price" ref={ref} data-stage={stage} data-from={from} role="img" aria-label={live ? `${DEAL} for new customers` : REGULAR}>
        <Clip name="price" />
        <span>
          {REGULAR}
          <b className="price__top">{REGULAR}</b>
          <b className="price__low">{REGULAR}</b>
          <b className="price__new">{DEAL}</b>
        </span>
        <svg className="price__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path d={from === 'left' ? 'M0 62 100 38' : 'M100 62 0 38'} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </>
  )
}

/** Hours, minutes and seconds left, rolling over like a station clock */
function Ticker() {
  const s = useSecondsLeft()
  const part = (n: number) => String(n).padStart(2, '0')
  const [h, m] = [Math.floor(s / 3600), Math.floor(s / 60) % 60]
  return (
    <p className="ticker" role="timer" aria-label={`Offer ends in ${h} hours and ${m} minutes`}>
      Ends in
      <span aria-hidden>
        {[h, m, s % 60].map((n, i) => (
          <span key={i}>
            {[...part(n)].map((d, j) => (
              <i key={j}>
                <b key={d}>{d}</b>
              </i>
            ))}
          </span>
        ))}
      </span>
    </p>
  )
}

/** The offer, and once claimed the coupon Bob hands over. `spot` is where he stands for it. */
export function Claim({ spot, stage, children }: { spot: string; stage: Stage; children?: ReactNode }) {
  const { live, claimed } = useOffer()
  const [handing, setHanding] = useState(false)
  const [copied, setCopied] = useState(false)
  const ticket = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  if (!live) return null

  const after = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms))

  const arrive = (byBob: boolean) => {
    flushSync(() => setHanding(false)) // visible first: hidden things can't take the focus
    const el = ticket.current
    if (!el) return
    el.focus({ preventScroll: true })
    if (world.reducedMotion) return
    // out of Bob's hand, growing into place
    const b = el.getBoundingClientRect()
    const from =
      byBob && world.hand
        ? `translate(${world.hand.x - window.scrollX - b.left - b.width / 2}px, ${world.hand.y - window.scrollY - b.top - b.height / 2}px) scale(0.1) rotate(-14deg)`
        : 'translateY(30px) scale(0.9)'
    el.animate(
      [
        { transform: from, opacity: byBob ? 1 : 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 850, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    after(byBob ? 650 : 0, () => {
      play(spot, 'celebrate', 1.9)
      say('It’s yours!', 2600)
    })
  }

  const claim = () => {
    claimOffer()
    setHanding(true)
    const byBob = !world.reducedMotion && world.near === spot
    world.hand = null
    if (byBob) play(spot, 'give', 1.6)
    after(byBob ? 1150 : 0, () => arrive(byBob))
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE)
      setCopied(true)
      after(2200, () => setCopied(false))
    } catch {
      // not allowed here: select it, so it can be copied by hand
      const code = ticket.current?.querySelector('strong')
      if (code) window.getSelection()?.selectAllChildren(code)
    }
  }
  const form = anchor('contact')

  return (
    <div className={`claim ${stage === 'done' || claimed ? 'is-on' : ''}`} inert={stage !== 'done' && !claimed}>
      {claimed ? (
        <div className={handing ? 'claim__got is-coming' : 'claim__got'}>
          <div className="ticket" ref={ticket} tabIndex={-1} role="group" aria-label="Your coupon">
            <div>
              <p>Your coupon</p>
              <strong>{CODE}</strong>
            </div>
            <div>
              <s>{REGULAR}</s>
              <b>{DEAL}</b>
            </div>
          </div>
          <div className="claim__btns">
            <a
              className="btn btn--main"
              href={form.href}
              onClick={(e) => {
                addInterest('website')
                form.onClick(e)
              }}
            >
              Use It Now
            </a>
            <button className="btn btn--line" onClick={copy}>
              <span aria-live="polite">{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="claim__line">New customer offer: 50% off your website.</p>
          <button className="btn btn--main" onClick={claim}>
            Claim {DEAL}
          </button>
        </>
      )}
      <Ticker />
      <p className="claim__fine">Send your request before the time is up. Extra pages and features are quoted on top.</p>
      {children}
    </div>
  )
}
