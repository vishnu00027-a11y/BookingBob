import { anchor } from '../lib/scroll'
import { to } from '../lib/route'
import { ADDRESS_LINES, CONTACT_EMAIL, PHONE, PHONE_LINK, SOCIALS } from '../company'
import { HardHat, IconFacebook, IconInstagram } from './Icons'

const LOGOS = { Instagram: IconInstagram, Facebook: IconFacebook }

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner wrap">
        <div>
          <a className="logo" {...to('/')}>
            <HardHat size={26} />
            <span>BookingBob</span>
          </a>
          <p className="footer__tag">BookingBob builds websites and apps, sets up AI customer service and runs digital marketing for small businesses.</p>
        </div>
        <ul className="socials" aria-label="Follow BookingBob">
          {SOCIALS.map(({ name, url }) => {
            const Logo = LOGOS[name]
            return (
              <li key={name}>
                <a className={`social social--${name.toLowerCase()}`} href={url} target="_blank" rel="noopener">
                  <i>
                    <Logo size={24} />
                  </i>
                  <span>{name}</span>
                </a>
              </li>
            )
          })}
        </ul>
        <nav className="footer__links" aria-label="Footer">
          <a {...to('/websites')}>Websites</a>
          <a {...to('/app-development')}>App Development</a>
          <a {...to('/ai-automation')}>AI Automation</a>
          <a {...to('/digital-marketing')}>Digital Marketing</a>
          <a {...to('/live-projects')}>Live Projects</a>
          <a {...to('/free-inspection')}>Free Inspection</a>
          <a {...to('/missed-calls')}>Missed Calls</a>
          <a {...to('/pricing')}>Pricing</a>
          <a {...to('/about')}>About Us</a>
          <a {...to('/why-bookingbob')}>Why BookingBob</a>
          <a {...anchor('contact')}>Let’s Talk</a>
        </nav>
        <address className="footer__contact">
          <a href={PHONE_LINK}>{PHONE}</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span>{ADDRESS_LINES.join(', ')}</span>
        </address>
        <p className="footer__fine">
          <span>
            © 2026 BookingBob. All rights reserved. · <a {...to('/privacy-policy')}>Privacy Policy</a> · <a {...to('/terms')}>Terms</a> ·{' '}
            <a {...to('/refund-policy')}>Refunds</a>
          </span>
        </p>
      </div>
    </footer>
  )
}
