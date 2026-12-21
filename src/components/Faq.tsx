import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { IconPlus } from './Icons'
import BobZone from './BobZone'

const FAQS = [
  {
    q: 'Do I have to leave Fresha, Vagaro, or Square?',
    a: 'No. Keep marketplaces for new-client discovery (or keep Square behind the scenes for payments) while your regulars book directly on your own site.',
  },
  {
    q: 'How fast can we launch?',
    a: 'You’ll see a custom mockup within 48 hours of our call, and most full builds go live in 1–2 weeks.',
  },
  {
    q: 'Who owns the site and client list?',
    a: 'You do—100%. Your domain, your customer data, and easy self-edits whenever your services or prices change.',
  },
]

/** Quick FAQ: the three objections every cold-outreach reply asks about. */
export default function Faq() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(0)

  useGSAP(
    () => {
      gsap.from('.faq__inner > :not(.bob-zone)', {
        y: 30,
        opacity: 0,
        stagger: 0.08,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 72%' },
      })
    },
    { scope: root },
  )

  const toggle = (i: number) => {
    setOpen((o) => (o === i ? -1 : i))
    // the sections below move when an answer opens or closes: re-measure the
    // scroll triggers once the height transition has settled
    window.setTimeout(() => ScrollTrigger.refresh(), 420)
  }

  return (
    <section id="faq" className="faq" ref={root}>
      <div className="faq__inner">
        <BobZone stage="builder" className="bob-zone--faq" />
        <p className="kicker"><span className="shiny">Quick FAQ</span></p>
        <h2 className="h2">
          Fair questions, <span className="hl">straight answers.</span>
        </h2>
        <div className="faq__list">
          {FAQS.map((f, i) => {
            const isOpen = open === i
            return (
              <div className={`faq__item ${isOpen ? 'is-open' : ''}`} key={f.q}>
                <h3>
                  <button
                    id={`faq-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a${i}`}
                    onClick={() => toggle(i)}
                  >
                    <span>{f.q}</span>
                    <IconPlus size={18} className="faq__icon" />
                  </button>
                </h3>
                <div className="faq__a" id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} inert={!isOpen}>
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
