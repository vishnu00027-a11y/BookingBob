import type { ReactNode } from 'react'
import BobMark from './BobMark'
import { ADDRESS_LINES, CONTACT_EMAIL, OPERATOR, PHONE, PHONE_LINK, REGISTERED_ADDRESS } from '../company'
import { to } from '../lib/route'

export type Section = { title: string; body: ReactNode }

export const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
)

/** who we are and how to reach us, the same at the end of every policy */
export const Reach = () => (
  <>
    <p>
      BookingBob
      <br />A brand owned and operated by {OPERATOR}
    </p>
    <p>
      Website: <a {...to('/')}>https://getbookingbob.com</a>
      <br />
      Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      <br />
      Phone: <a href={PHONE_LINK}>{PHONE}</a>
      <br />
      Office: {ADDRESS_LINES.join(', ')}, United States
      <br />
      Registered address: {OPERATOR}, {REGISTERED_ADDRESS}
    </p>
  </>
)

/** a policy page: privacy, terms, refunds */
export default function Legal({ title, effective, updated, hello, sections }: { title: string; effective: string; updated: string; hello: string; sections: Section[] }) {
  return (
    <>
      <section id="top" className="hero hero--page hero--short">
        <div className="hero__copy wrap">
          <h1 className="hero__title">{title}</h1>
          <p className="hero__price">
            Effective Date: {effective}
            <br />
            Last Updated: {updated}
          </p>
        </div>
        <BobMark id="page-hero" job="hero" place="hero" hello={hello} />
      </section>
      <div className="legal wrap">
        {sections.map((s, i) => (
          <section key={s.title}>
            <h2>
              {i + 1}. {s.title}
            </h2>
            <div>{s.body}</div>
          </section>
        ))}
        <BobMark id="legal" job="value" place="legal" />
      </div>
    </>
  )
}
