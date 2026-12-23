import { anchor } from '../lib/scroll'
import { to } from '../lib/route'
import { CONTACT_EMAIL } from '../config'
import { HardHat, IconMail } from './Icons'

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
        <nav className="footer__links" aria-label="Footer">
          <a {...to('/websites')}>Websites</a>
          <a {...to('/app-development')}>App Development</a>
          <a {...to('/ai-automation')}>AI Automation</a>
          <a {...to('/digital-marketing')}>Digital Marketing</a>
          <a {...to('/pricing')}>Pricing</a>
          <a {...to('/about')}>About Us</a>
          <a {...to('/why-bookingbob')}>Why BookingBob</a>
          <a {...anchor('contact')}>Let’s Talk</a>
        </nav>
        <p className="footer__fine">
          <span>
            © 2026 BookingBob · <a {...to('/privacy-policy')}>Privacy Policy</a>
          </span>
          {CONTACT_EMAIL && (
            <a className="footer__mail" href={`mailto:${CONTACT_EMAIL}`}>
              <IconMail size={16} /> {CONTACT_EMAIL}
            </a>
          )}
        </p>
      </div>
    </footer>
  )
}
