import { anchor } from '../lib/scroll'
import { HardHat } from './Icons'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <a className="logo" {...anchor('top')}>
          <HardHat size={34} />
          <span>
            Booking<b>Bob</b>
          </span>
        </a>
        <p className="footer__tag">You run the business. Bob builds the tech.</p>
        <nav className="footer__links" aria-label="Footer">
          <a {...anchor('services')}>Services</a>
          <a {...anchor('process')}>How We Build</a>
          <a {...anchor('builder')}>Build Yours</a>
          <a {...anchor('contact')}>Contact</a>
        </nav>
        <p className="footer__fine">
          © {new Date().getFullYear()} BookingBob · Proudly building for small businesses across the USA
        </p>
      </div>
    </footer>
  )
}
