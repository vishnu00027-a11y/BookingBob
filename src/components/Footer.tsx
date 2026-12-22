import { anchor } from '../lib/scroll'
import { CONTACT_EMAIL } from '../config'
import { HardHat, IconMail } from './Icons'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner wrap">
        <div>
          <a className="logo" {...anchor('top')}>
            <HardHat size={26} />
            <span>BookingBob</span>
          </a>
          <p className="footer__tag">Websites, AI customer service and digital marketing.</p>
        </div>
        <nav className="footer__links" aria-label="Footer">
          <a {...anchor('services')}>Services</a>
          <a {...anchor('why')}>Why BookingBob</a>
          <a {...anchor('pricing')}>Pricing</a>
          <a {...anchor('contact')}>Let’s Talk</a>
        </nav>
        <p className="footer__fine">
          <span>© 2026 BookingBob</span>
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
