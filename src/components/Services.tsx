import type { ReactNode } from 'react'
import { SERVICES, setInterest, type ServiceId } from '../lib/store'
import { anchor } from '../lib/scroll'
import { useProgress, useSteps } from '../lib/fx'
import BobMark from './BobMark'
import Clip from './Clip'
import { IconArrow, IconCheck, IconSearch } from './Icons'

const COPY: Record<ServiceId, { body: string; cta: string; visual: ReactNode }> = {
  website: {
    body: 'Websites that make your business look credible, communicate your value, and give customers a reason to choose you.',
    cta: 'Explore Website Services',
    visual: <Fan />,
  },
  ai: {
    body: 'Respond faster, handle repetitive enquiries, capture leads, and give your customers a better experience with intelligent automation.',
    cta: 'Explore AI Automation',
    visual: <Chat />,
  },
  marketing: {
    body: 'Reach the right audience, improve your visibility, and turn your online presence into a consistent source of business opportunities.',
    cta: 'Explore Marketing',
    visual: <Search />,
  },
}

export default function Services() {
  return (
    <section id="services" className="services">
      <div className="wrap head" data-in>
        <h2 className="h2">Everything you need to grow online.</h2>
      </div>
      {SERVICES.map(({ id, name }, i) => {
        const { body, cta, visual } = COPY[id]
        const go = anchor('contact')
        return (
          <article className={`service service--${id} ${i % 2 ? 'service--flip' : ''} wrap`} key={id}>
            <div className="service__copy" data-in>
              <h3 className="h3">{name}</h3>
              <p className="lead">{body}</p>
              {/* no service pages yet: opens the form with this service ticked */}
              <a
                className="link"
                href={go.href}
                onClick={(e) => {
                  setInterest([id])
                  go.onClick(e)
                }}
              >
                {cta} <IconArrow size={17} />
              </a>
            </div>
            <div className="service__visual">{visual}</div>
            <BobMark id={id} point={i % 2 ? -1 : 1} />
          </article>
        )
      })}
    </section>
  )
}

/** three real sites that fan out like cards as they scroll in */
function Fan() {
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
function Chat() {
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
function Search() {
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
