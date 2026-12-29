import { useEffect, useState } from 'react'
import { useProgress, useSteps } from '../lib/fx'
import Clip from './Clip'
import { IconCheck, IconSearch } from './Icons'

type Vars = React.CSSProperties & Record<`--${string}`, number | string>

/** three sites that fan out like cards as they scroll in */
export function Fan({ clips }: { clips: string[] }) {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="fan" ref={ref}>
      {clips.map((name) => (
        <Clip name={name} key={name} />
      ))}
    </div>
  )
}

/** one recording that grows to the full width of the window as it scrolls in */
export function Film({ name }: { name: string }) {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="film" ref={ref} aria-hidden>
      <Clip name={name} />
    </div>
  )
}

/** a wall of finished websites, all moving; the rows slide apart as you scroll */
export function Wall({ rows, eager }: { rows: [string, string]; eager?: boolean }) {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="wall" ref={ref} aria-hidden>
      <div className="wall__tilt">
        <Clip name={rows[0]} className="wall__row" eager={eager} light />
        <Clip name={rows[1]} className="wall__row wall__row--back" eager={eager} light />
      </div>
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

/** how long each recording runs, in seconds: a scene that shows one at a time waits until it has played to its end */
const RUNS: Record<string, number> = {
  splash: 9.5,
  valmora: 10.6,
  agrumi: 12.3,
  odaline: 10.2,
  dough: 9,
  'last-train': 12.1,
  envoi: 12.5,
  'soft-cycle': 13.4,
  butterly: 5.2,
  village: 5.2,
  plumb: 9,
}
const runs = (name: string) => (RUNS[name] ?? 8) * 1000
const rewind = (v?: HTMLVideoElement | null) => {
  if (v) v.currentTime = 0
}

/** someone searches, and the business with the better presence rises to the top */
const FOUND = {
  envoi: 'florist near me',
  'hifire-menu-hd': 'pizza near me',
}
const beats = (q: string, site: string) => [500, ...q.split('').map(() => 85), 500, 900, runs(site) - 900]
const SEARCH_BEATS = { envoi: beats(FOUND.envoi, 'envoi'), 'hifire-menu-hd': beats(FOUND['hifire-menu-hd'], 'hifire-menu-hd') }
export function Search({ site }: { site: keyof typeof FOUND }) {
  const [ref, step] = useSteps<HTMLDivElement>(SEARCH_BEATS[site])
  const query = FOUND[site]
  const typed = query.slice(0, step)
  const results = step > query.length
  const risen = step > query.length + 1
  useEffect(() => {
    if (results) rewind(ref.current?.querySelector('video'))
  }, [results, ref])
  return (
    <div className="search" ref={ref} aria-hidden>
      <p className="search__bar glass">
        <IconSearch size={24} />
        <span className={results ? '' : 'is-typing'}>{typed}</span>
      </p>
      <ol className={`search__list ${results ? 'is-on' : ''} ${risen ? 'is-risen' : ''}`}>
        <li className="is-you">
          <Clip name={site} />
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
        <Clip name="dough" />
      </div>
      <div className="screens__phone">
        <Clip name="dough-phone" />
      </div>
    </div>
  )
}

/** an app on a phone */
export const Phone = ({ name }: { name: string }) => (
  <div className="phone">
    <Clip name={name} eager />
  </div>
)

/** two apps on three phones; the outer ones drift as you scroll */
export function Phones() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="phones" ref={ref} aria-hidden>
      <Phone name="run-1" />
      <Phone name="pip" />
      <Phone name="run-2" />
    </div>
  )
}

/** a grid of sites, all moving */
export function Shots({ clips }: { clips: string[] }) {
  return (
    <div className="shots wrap" aria-hidden>
      {clips.map((name) => (
        <Clip name={name} key={name} />
      ))}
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

/** every place a customer might see a business, each with its own recording */
const PLACES = [
  { label: 'Story', clip: 'pip' },
  { label: 'Website', clip: 'aera-hd' },
  { label: 'Post', clip: 'hifire-post' },
  { label: 'Ad', clip: 'soldout' },
]
export function Campaign() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="campaign" ref={ref} aria-hidden>
      {PLACES.map(({ label, clip }) => (
        <div key={label} className={`campaign__${label.toLowerCase()}`}>
          <Clip name={clip} eager />
          <b>{label}</b>
        </div>
      ))}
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

/** a row of finished sites; each plays from start to end in the light, then the next one. Nine, so the row never runs out on wide screens */
export function Reel({ clips, children }: { clips: string[]; children?: React.ReactNode }) {
  // a new list only when the clips change: a new one on every render would restart the wait
  const [beats] = useState(() => clips.map(runs))
  const [ref, lit] = useSteps<HTMLDivElement>(beats)
  useEffect(() => rewind(ref.current?.querySelector<HTMLVideoElement>('.is-lit video')), [lit, ref])
  const n = clips.length
  const half = Math.floor(n / 2)
  /** from here on out of sight, on both sides, so nobody sees a site go round */
  const edge = Math.floor((n - 1) / 2)
  return (
    <div className="reel" ref={ref}>
      <div className="reel__row" aria-hidden>
        {clips.map((name, i) => {
          // places from the middle, going round: whoever leaves on the left comes back on the right
          const o = ((i - lit + n + half) % n) - half
          const a = Math.abs(o)
          return (
            <div
              key={name}
              className={o ? (a >= edge ? 'is-out' : '') : 'is-lit'}
              style={{ '--x': Math.sign(o) * (a && 0.83 + (a - 1) * 0.62), zIndex: 9 - a } as Vars}
            >
              <Clip name={name} />
            </div>
          )
        })}
      </div>
      {children}
    </div>
  )
}
