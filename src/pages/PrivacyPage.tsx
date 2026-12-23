import type { ReactNode } from 'react'
import BobMark from '../components/BobMark'
import { CONTACT_EMAIL } from '../config'

const Mail = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

/** Describes what the site really does (api/contact.ts, vercel.json, index.html): change it when they change */
const SECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: 'What we collect',
    body: (
      <>
        <p>When you send the contact form, we receive what you typed and chose:</p>
        <ul>
          <li>your business name and email address</li>
          <li>your current website, if you give it</li>
          <li>the services you’re interested in</li>
          <li>the page of our site you sent the form from</li>
          <li>your coupon code, if you use one, and when your offer began and was claimed</li>
        </ul>
        <p>If you email us, we receive your address and your message.</p>
        <p>
          Like almost every website, ours is delivered by servers that see technical details of each visit: your IP
          address, the page requested, the time and your type of browser.
        </p>
      </>
    ),
  },
  {
    title: 'Why we use it',
    body: (
      <>
        <p>
          We use your enquiry to reply to you, prepare a quote and, if you hire us, do the work. Technical details are
          used to deliver the site and keep it secure.
        </p>
        <p>We don’t sell your information, and we don’t share it with others for their advertising.</p>
      </>
    ),
  },
  {
    title: 'Cookies and tracking',
    body: (
      <>
        <p>
          This website doesn’t set cookies and doesn’t use analytics or advertising trackers. If that ever changes, we’ll
          update this page first.
        </p>
        <p>
          It does save one note in your browser: when your 24-hour new customer offer began, and when you claimed the
          coupon. It stays on your device unless you send us the code with the contact form, and you can remove it by
          clearing this site’s data in your browser.
        </p>
      </>
    ),
  },
  {
    title: 'Who helps us run the site',
    body: (
      <>
        <p>These companies handle information for us, only to provide their service:</p>
        <ul>
          <li>Vercel hosts the website and receives the contact form</li>
          <li>Resend delivers your enquiry to our inbox</li>
          <li>Supabase stores a copy, so no enquiry gets lost</li>
          <li>Google supplies the font shown on many devices, so your browser may connect to Google Fonts, and provides email</li>
        </ul>
        <p>We may also share information when the law requires it.</p>
        <p>
          Links to other websites, such as Trustpilot, take you to services with their own privacy policies.
        </p>
      </>
    ),
  },
  {
    title: 'How long we keep it',
    body: (
      <p>
        For as long as we need it to answer you, work with you and meet legal duties such as bookkeeping. You can ask us
        to delete your enquiry at any time.
      </p>
    ),
  },
  {
    title: 'Your choices',
    body: (
      <>
        <p>
          You can ask to see, correct or delete the information we hold about you, or tell us to stop contacting you.
          Write to <Mail /> from the address you used, so we know it’s you. Depending on where you live, the law may give
          you further rights, and we’ll respect them.
        </p>
      </>
    ),
  },
  {
    title: 'Security',
    body: (
      <p>
        The site and its form use an encrypted connection, and access to enquiries is limited. No system is perfectly
        secure, so please don’t send passwords or payment details through the form.
      </p>
    ),
  },
  {
    title: 'Children',
    body: <p>Our services are for businesses. We don’t knowingly collect information from children under 13.</p>,
  },
  {
    title: 'Changes and contact',
    body: (
      <p>
        When something changes, we update this page and the date at the top. BookingBob is based in the United States.
        For any question about privacy, write to <Mail />.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <>
      <section id="top" className="hero hero--page hero--short">
        <div className="hero__copy wrap">
          <h1 className="hero__title">Your information stays yours.</h1>
          <p className="hero__sub">This is our privacy policy: what we collect, why, and what you can ask of us. In plain words.</p>
          <p className="hero__price">Last updated December 23, 2026</p>
        </div>
        <BobMark id="page-hero" job="hero" place="hero" hello="I keep secrets." />
      </section>
      <div className="legal wrap">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <div>{s.body}</div>
          </section>
        ))}
        <BobMark id="legal" job="value" place="legal" />
      </div>
    </>
  )
}
