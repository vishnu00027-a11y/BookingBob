import { useSteps } from '../lib/fx'
import BobMark from './BobMark'
import { HardHat, IconCheck } from './Icons'

/** both phones ring, only one gets answered: the moment from the reels */
const CALL_BEATS = [2200, 1100, 2600, 5600]
export function TwoPhones() {
  const [ref, step] = useSteps<HTMLDivElement>(CALL_BEATS)
  const screen = (kind: string, on: boolean) => `ring__screen ring__screen--${kind} ${on ? 'is-on' : ''}`
  const incoming = (on: boolean) => (
    <div className={screen('in', on)}>
      <small>Incoming call</small>
      <b>New customer</b>
      <p className="ring__keys">
        <i />
        <i />
      </p>
    </div>
  )
  return (
    <div className="rings" ref={ref} aria-hidden>
      <div className={`ring ${step < 2 ? 'is-ringing' : ''}`}>
        <span>Without Bob</span>
        <div>
          {incoming(step < 2)}
          <div className={screen('missed', step >= 2)}>
            <small>Missed call</small>
            <b>New customer</b>
            <p>They called someone else.</p>
          </div>
        </div>
      </div>
      <div className={`ring ring--bob ${step < 1 ? 'is-ringing' : ''} ${step >= 1 ? 'has-bob' : ''}`}>
        <span>With Bob</span>
        <HardHat size={104} className="ring__hat" />
        <div>
          {incoming(step < 1)}
          <div className={screen('bob', step === 1 || step === 2)}>
            <small>11:47 pm</small>
            <b>Bob is answering</b>
            <p className="ring__voice">
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} />
              ))}
            </p>
          </div>
          <div className={screen('job', step === 3)}>
            <small>New job</small>
            <b>Tomorrow at 7</b>
            <p>Burst pipe</p>
            <p>12 Maple Street</p>
            <em>
              <IconCheck size={14} /> Booked by Bob
            </em>
          </div>
        </div>
      </div>
    </div>
  )
}

/** what the customer hears */
const LINES: [who: 'bob' | 'mia', line: string][] = [
  ['bob', 'Joe’s Plumbing, this is the virtual assistant. What’s going on?'],
  ['mia', 'My pipe just burst!'],
  ['bob', 'Turn off the valve under the sink. Joe can be there at seven. What’s the address?'],
  ['mia', 'It stopped! I’m at 12 Maple Street.'],
  ['bob', 'You’re booked. Joe will see you at seven.'],
]
const TALK_BEATS = [600, 2300, 1600, 2700, 1900, 1700, 4600]
export function Talk() {
  const [ref, step] = useSteps<HTMLDivElement>(TALK_BEATS)
  return (
    <div className="chat glass" ref={ref} aria-hidden>
      {LINES.map(([who, line], i) => (
        <p key={line} className={`msg ${who === 'bob' ? 'msg--me' : ''} ${step > i ? 'is-on' : ''}`}>
          {line}
        </p>
      ))}
      <p className={`chat__lead ${step > LINES.length ? 'is-on' : ''}`}>
        <span>
          <IconCheck size={16} />
        </span>
        New job booked
      </p>
    </div>
  )
}

const NIGHTS: { title: string; list: [time: string, what: string][] }[] = [
  {
    title: 'Without Bob',
    list: [
      ['11:47 pm', 'Mia’s pipe bursts. She calls Joe.'],
      ['11:48 pm', 'Joe is asleep. Nobody answers.'],
      ['11:49 pm', 'Mia calls the next plumber.'],
      ['6:15 am', 'Joe wakes up to a missed call.'],
    ],
  },
  {
    title: 'With Bob',
    list: [
      ['11:47 pm', 'Mia’s pipe bursts. She calls Joe.'],
      ['11:47 pm', 'Joe is asleep. Bob answers.'],
      ['11:49 pm', 'Mia is booked for seven.'],
      ['6:15 am', 'Joe wakes up to a new job.'],
    ],
  },
]
/** the same night twice, with Bob standing between them */
export function Twice() {
  return (
    <div className="twice wrap">
      {NIGHTS.map(({ title, list }) => (
        <div key={title} data-in>
          <h3>{title}</h3>
          <ol>
            {list.map(([time, what]) => (
              <li key={what}>
                <span>{time}</span>
                <p>{what}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <BobMark id="twice" job="point" place="twice" />
      <p className="twice__note">An example. Joe and Mia are made up.</p>
    </div>
  )
}
