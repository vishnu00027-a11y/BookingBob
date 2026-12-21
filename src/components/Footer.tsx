import { anchor } from '../lib/scroll'
import { CONTACT_EMAIL } from '../config'
import { HardHat, IconMail } from './Icons'
import { Marquee } from './magic'
import BobZone from './BobZone'

const TRADES = ['Barbershops', 'Med spas', 'Dental clinics', 'Salons', 'Aesthetics studios', 'Plumbers', 'Cosmetic clinics', 'Nail bars', 'HVAC crews', 'Lash & brow studios', 'Electricians', 'Landscapers']

export default function Footer() {
  return (
    <footer className="footer">
      {/* the closing shot: Bob steps aside to present the finished shop */}
      <BobZone stage="cta" className="bob-zone--footer" fill={0.32} x={0.28} dx={-1.4} face={0.5} />
      <Marquee className="footer__trades" duration={42}>
        {TRADES.map((t) => (
          <span className="trade" key={t}>
            {t}
          </span>
        ))}
      </Marquee>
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
          <a {...anchor('faq')}>FAQ</a>
          <a {...anchor('contact')}>Free Mockup</a>
        </nav>
        <p className="footer__fine">
          <span>© 2026 BookingBob · Custom booking &amp; automation for US service businesses</span>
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
