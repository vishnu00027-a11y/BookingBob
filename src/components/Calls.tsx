import { useSteps } from '../lib/fx'
import BobMark from './BobMark'
import { HardHat, IconCheck, IconPhone } from './Icons'

/** A still from Joe and Mia's night, drawn with the same 3D parts as Bob (public/work/calls) */
const Still = ({ name, className = '' }: { name: string; className?: string }) => (
  <picture className={`still ${className}`}>
    <source type="image/avif" srcSet={`/work/calls/${name}.avif`} />
    <img src={`/work/calls/${name}.jpg`} alt="" loading="lazy" decoding="async" />
  </picture>
)

/** the row at the top of every phone: the time, then signal and battery */
const Status = ({ time }: { time: string }) => (
  <p className="ring__status">
    <span>{time}</span>
    <svg viewBox="0 0 46 12" fill="currentColor">
      <rect y="8" width="3" height="4" rx="1" />
      <rect x="4.5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="9" y="3" width="3" height="9" rx="1" />
      <rect x="13.5" y="0.5" width="3" height="11.5" rx="1" />
      <rect x="22.5" y="0.5" width="20" height="11" rx="3.5" fill="none" stroke="currentColor" opacity="0.5" />
      <rect x="24" y="2" width="15" height="8" rx="2" />
      <rect x="43.5" y="4" width="1.6" height="4" rx="0.8" opacity="0.5" />
    </svg>
  </p>
)

const Voice = ({ bars }: { bars: number }) => (
  <p className="voice">
    {Array.from({ length: bars }, (_, i) => (
      <i key={i} />
    ))}
  </p>
)

/** both phones ring, only one gets answered: the moment from the reels */
const CALL_BEATS = [2400, 1900, 2800, 5600]
export function TwoPhones() {
  const [ref, step] = useSteps<HTMLDivElement>(CALL_BEATS)
  const screen = (kind: string, on: boolean) => `ring__screen ring__screen--${kind} ${on ? 'is-on' : ''}`
  const incoming = (on: boolean) => (
    <div className={screen('in', on)}>
      <Still name="screen-call" />
      <Status time="11:47" />
      <p className="ring__who">
        <small>Incoming call</small>
        <b>New customer</b>
      </p>
      <p className="ring__keys">
        <i>
          <IconPhone />
        </i>
        <i>
          <IconPhone />
        </i>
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
            <Still name="screen-night" />
            <Status time="11:49" />
            <p className="ring__clock">11:49</p>
            <div className="note">
              <i className="note__icon note__icon--missed">
                <IconPhone />
              </i>
              <p>
                <b>Missed call</b>
                New customer
              </p>
              <p className="note__more">They called someone else.</p>
            </div>
          </div>
        </div>
      </div>
      <div className={`ring ${step < 1 ? 'is-ringing' : ''}`}>
        <span>
          <HardHat size={26} /> With Bob
        </span>
        <div>
          {incoming(step < 1)}
          <div className={screen('bob', step === 1 || step === 2)}>
            <Still name="screen-bob" />
            <Status time="11:47" />
            <p className="ring__who">
              <small>Joe’s Plumbing</small>
              <b>Bob is answering</b>
            </p>
            <div className="ring__talk">
              <p className={step === 1 || step === 2 ? 'is-on' : ''}>What’s going on?</p>
              <p className={step === 2 ? 'is-on' : ''}>My pipe just burst!</p>
              <Voice bars={15} />
            </div>
          </div>
          <div className={screen('job', step === 3)}>
            <Still name="screen-day" />
            <Status time="6:15" />
            <p className="ring__clock">6:15</p>
            <div className="note">
              <i className="note__icon">
                <HardHat />
              </i>
              <p>
                <b>New job at 7</b>
                Burst pipe
              </p>
              <p className="note__more">12 Maple Street</p>
              <em>
                <IconCheck /> Booked by Bob
              </em>
            </div>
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
    <div className="chat chat--call glass" ref={ref} aria-hidden>
      <div className="chat__top">
        <Still name="face-mia" />
        <p>
          <b>Mia</b>
          On the phone with Bob
        </p>
        <Voice bars={7} />
      </div>
      {LINES.map(([who, line], i) => (
        <div key={line} className={`said said--${who} ${step > i ? 'is-on' : ''}`}>
          <Still name={`face-${who}`} />
          <p className={`msg ${who === 'bob' ? 'msg--me' : ''} ${step > i ? 'is-on' : ''}`}>{line}</p>
        </div>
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

const NIGHTS: { title: string; list: [time: string, what: string, still: string][] }[] = [
  {
    title: 'Without Bob',
    list: [
      ['11:47 pm', 'Mia’s pipe bursts. She calls Joe.', 'pipe'],
      ['11:48 pm', 'Joe is asleep. Nobody answers.', 'asleep'],
      ['11:49 pm', 'Mia calls the next plumber.', 'other'],
      ['6:15 am', 'Joe wakes up to a missed call.', 'missed'],
    ],
  },
  {
    title: 'With Bob',
    list: [
      ['11:47 pm', 'Mia’s pipe bursts. She calls Joe.', 'pipe'],
      ['11:47 pm', 'Joe is asleep. Bob answers.', 'bob'],
      ['11:49 pm', 'Mia is booked for seven.', 'booked'],
      ['6:15 am', 'Joe wakes up to a new job.', 'job'],
    ],
  },
]
/** the same night twice, side by side in step, with Bob standing between them */
const NIGHT_BEATS = [2600, 3000, 3000, 4600]
export function Twice() {
  const [ref, step] = useSteps<HTMLDivElement>(NIGHT_BEATS)
  return (
    <div className="twice wrap" ref={ref}>
      {NIGHTS.map(({ title, list }) => (
        <div key={title} data-in>
          <h3>{title}</h3>
          <div className="twice__film" aria-hidden>
            {list.map(([time, , still], i) => (
              <div key={still} className={i === step ? 'is-on' : ''}>
                <Still name={still} />
                <span>{time}</span>
              </div>
            ))}
          </div>
          <ol>
            {list.map(([time, what], i) => (
              <li key={what} className={i === step ? 'is-on' : ''}>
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
