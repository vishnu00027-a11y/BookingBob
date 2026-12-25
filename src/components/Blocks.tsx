import type { ReactNode } from 'react'
import { anchor } from '../lib/scroll'
import { addInterest, type JobId, type ServiceId } from '../lib/store'
import { to } from '../lib/route'
import type { Path } from '../pages/meta'
import BobMark from './BobMark'
import { IconArrow } from './Icons'

/* The building blocks every inner page is made of, in the landing page's style. */

/** The orange button: opens the form, with this page's service already ticked */
export function Cta({ service, children }: { service?: ServiceId; children: ReactNode }) {
  const a = anchor('contact')
  return (
    <a
      className="btn btn--main"
      href={a.href}
      onClick={(e) => {
        if (service) addInterest(service)
        a.onClick(e)
      }}
    >
      {children}
    </a>
  )
}

export function PageLink({ page, children }: { page: Path; children: ReactNode }) {
  return (
    <a className="link" {...to(page)}>
      {children} <IconArrow size={17} />
    </a>
  )
}

export function PageHero({
  title,
  sub,
  note,
  actions,
  job = 'hero',
  hello,
  children,
}: {
  title: string
  sub: string
  note?: string
  actions: ReactNode
  job?: JobId
  hello: string
  children: ReactNode
}) {
  return (
    <section id="top" className="hero hero--page">
      <div className="hero__copy wrap">
        <h1 className="hero__title">{title}</h1>
        <p className="hero__sub">{sub}</p>
        {note && <p className="hero__price">{note}</p>}
        <div className="hero__ctas">{actions}</div>
      </div>
      {children}
      <BobMark id="page-hero" job={job} place="hero" hello={hello} />
    </section>
  )
}

export type Item = { title: string; body: string }

/** Short facts in open columns */
export function Points({ title, lead, items, job = 'value' }: { title: string; lead?: string; items: Item[]; job?: JobId }) {
  return (
    <section className="block">
      <div className="wrap head" data-in>
        <h2 className="h2">{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      <div className="floor">
        <ul className="points wrap">
          {items.map((r) => (
            <li key={r.title} data-in>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </li>
          ))}
        </ul>
        <BobMark id="points" job={job} place="floor" point={-1} />
      </div>
    </section>
  )
}

/** Words on one side, something moving on the other, Bob on the floor between them */
export function Row({
  id,
  title,
  body,
  job,
  flip,
  link,
  children,
}: {
  id: string
  title: string
  body: string
  job: JobId
  flip?: boolean
  link?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="block">
      <div className={`service ${flip ? 'service--flip' : ''} wrap`}>
        <div className="service__copy" data-in>
          <h2 className="h3">{title}</h2>
          <p className="lead">{body}</p>
          {link}
        </div>
        <div className="service__visual">{children}</div>
        <BobMark id={id} job={job} place="row" point={flip ? -1 : 1} />
      </div>
    </section>
  )
}

/** The one black section of a page */
export function Dark({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="why">
      <div className="wrap head" data-in>
        <h2 className="h2">{title}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children}
    </section>
  )
}

/** Bob beside a list: used for how it works (numbered) */
export function Steps({ title, lead, items, job = 'desk' }: { title: string; lead?: string; items: Item[]; job?: JobId }) {
  return (
    <section className="block">
      <div className="split wrap">
        <div className="split__side" data-in>
          <h2 className="h3">{title}</h2>
          {lead && <p className="lead">{lead}</p>}
        </div>
        <ol className="steps">
          {items.map((s) => (
            <li key={s.title} data-in>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <BobMark id="steps" job={job} place="split" />
      </div>
    </section>
  )
}

/** Questions that open; Bob thinks along on the other side */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="block">
      <div className="split split--flip wrap">
        <div className="split__side" data-in>
          <h2 className="h3">Good questions.</h2>
        </div>
        <div className="faq" data-in>
          {items.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <BobMark id="faq" job="think" place="split" point={-1} />
      </div>
    </section>
  )
}
