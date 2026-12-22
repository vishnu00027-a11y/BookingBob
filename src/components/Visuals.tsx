import { useProgress, useSteps } from '../lib/fx'
import Clip from './Clip'
import { IconCheck, IconSearch } from './Icons'

type Vars = React.CSSProperties & Record<`--${string}`, number | string>

/** three real sites that fan out like cards as they scroll in */
export function Fan() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="fan" ref={ref}>
      <Clip name="climate" />
      <Clip name="chocolate" />
      <Clip name="morello" />
    </div>
  )
}

/** a customer writes, the assistant answers, the lead is saved */
const CHAT_BEATS = [700, 1500, 1100, 1900, 1300, 1100, 4200]
export function Chat() {
  const [ref, step] = useSteps<HTMLDivElement>(CHAT_BEATS)
  const show = (n: number) => (step >= n ? 'is-on' : '')
  return (
    <div className="chat glass" ref={ref} aria-hidden>
      <p className={`msg ${show(1)}`}>Hi! Are you open on Saturday?</p>
      <p className={`msg msg--me msg--dots ${step === 2 ? 'is-on' : step > 2 ? 'is-gone' : ''}`}>
        <i />
        <i />
        <i />
      </p>
      <p className={`msg msg--me ${show(3)}`}>Yes, 9 to 4. Want me to save you a time?</p>
      <p className={`msg ${show(4)}`}>9:30 please</p>
      <p className={`msg msg--me ${show(5)}`}>Done. See you Saturday at 9:30!</p>
      <p className={`chat__lead ${show(6)}`}>
        <span>
          <IconCheck size={16} />
        </span>
        New lead saved
      </p>
    </div>
  )
}

/** someone searches, and the business with the better presence rises to the top */
const QUERY = 'florist near me'
const SEARCH_BEATS = [500, ...QUERY.split('').map(() => 85), 500, 900, 5200]
export function Search() {
  const [ref, step] = useSteps<HTMLDivElement>(SEARCH_BEATS)
  const typed = QUERY.slice(0, step)
  const results = step > QUERY.length
  const risen = step > QUERY.length + 1
  return (
    <div className="search" ref={ref} aria-hidden>
      <p className="search__bar glass">
        <IconSearch size={24} />
        <span className={results ? '' : 'is-typing'}>{typed}</span>
      </p>
      <ol className={`search__list ${results ? 'is-on' : ''} ${risen ? 'is-risen' : ''}`}>
        <li className="is-you">
          <Clip name="florist" />
          <b>Your business</b>
        </li>
        <li />
        <li />
      </ol>
    </div>
  )
}

/** finished sites side by side, sliding apart as you scroll */
export function Spread({ clips }: { clips: string[] }) {
  const ref = useProgress<HTMLDivElement>()
  const mid = (clips.length - 1) / 2
  return (
    <div className="spread" ref={ref} aria-hidden>
      {clips.map((name, i) => {
        const o = i - mid
        return (
          <div key={name} style={{ '--o': o, '--a': Math.abs(o), zIndex: 9 - Math.abs(o) } as Vars}>
            <Clip name={name} eager />
          </div>
        )
      })}
    </div>
  )
}

/** one site on a laptop and in a hand */
export function Screens() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="screens" ref={ref} aria-hidden>
      <div className="screens__laptop">
        <Clip name="seoul" />
      </div>
      <div className="screens__phone">
        <Clip name="seoul" />
      </div>
    </div>
  )
}

/** the questions a business gets all day, drifting past */
const ASKS = [
  ['Are you open today?', 'How much is a haircut?', 'Do you deliver?', 'Can I move my appointment?', 'Is there parking?', 'Do you take cards?'],
  ['Can someone call me back?', 'Do you have this in blue?', 'What time do you close?', 'Can I bring my dog?', 'How long does it take?', 'Any tables for four?'],
  ['Do you cover my area?', 'Can I get a quote?', 'Is it ready to collect?', 'Do you have gift cards?', 'Are you hiring?', 'Can I pay online?'],
]
export function Asks() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="wall asks" ref={ref} aria-hidden>
      <div className="wall__tilt">
        {ASKS.map((row, r) => (
          <p className="asks__row" key={r} style={{ '--dir': r % 2 ? 1 : -1 } as Vars}>
            {row.map((q, i) => (
              <span className={(i + r) % 3 === 1 ? 'is-dark' : 'glass'} key={q}>
                {q}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  )
}

/** one brand, cut for every place a customer might see it */
export function Campaign() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="campaign" ref={ref} aria-hidden>
      {['Story', 'Website', 'Post', 'Ad'].map((label) => (
        <div key={label} className={`campaign__${label.toLowerCase()}`}>
          <Clip name="blendy" eager />
          <b>{label}</b>
        </div>
      ))}
    </div>
  )
}

/** the price is a window onto moving websites */
export function PriceWindow() {
  return (
    <div className="price">
      <Clip name="price" />
      <span>$699+</span>
    </div>
  )
}

/** a sentence that lights up word by word */
export function Line({ children }: { children: string }) {
  const ref = useProgress<HTMLParagraphElement>()
  const words = children.split(' ')
  return (
    <p className="value__line" ref={ref} aria-label={children}>
      {words.map((w, i) => (
        <span key={i} style={{ '--i': i / words.length } as Vars} aria-hidden>
          {w}{' '}
        </span>
      ))}
    </p>
  )
}

/** grey look-alikes slide past, one site holds the eye */
export function Reel({ star, children }: { star: string; children?: React.ReactNode }) {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="reel" ref={ref}>
      <div className="reel__past" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <div className="dull" key={i}>
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
      <Clip name={star} className="reel__star" />
      {children}
    </div>
  )
}
