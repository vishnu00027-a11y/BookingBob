import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import BobZone from './BobZone'

const STEPS = [
  {
    title: 'Free Custom Mockup',
    body: 'Before you spend a dollar, we build a clickable mockup of your new booking site using your real services and pricing.',
  },
  {
    title: 'Rapid Build',
    body: 'You see live progress every few days—never a black box. Most sites and booking flows launch in 7–14 days.',
  },
  {
    title: 'Launch & Care',
    body: 'We connect your domain, payments, and calendar, train your team, and stay on call for updates as you grow.',
  },
]

/**
 * A blueprint of a Main Street storefront that draws itself as you scroll.
 * Phase 1 (structure) → phase 2 (details) → phase 3 (annotations + OPEN sign).
 */
export default function Process() {
  const root = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)

  useGSAP(
    () => {
      const prep = (sel: string) => {
        const els = gsap.utils.toArray<SVGGeometryElement>(sel, root.current)
        els.forEach((el) => {
          const len = el.getTotalLength ? el.getTotalLength() : 400
          el.style.strokeDasharray = `${len}`
          el.style.strokeDashoffset = `${len}`
        })
        return els
      }
      const p1 = prep('.bp-1')
      const p2 = prep('.bp-2')
      const p3 = prep('.bp-3')

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3.05))),
        },
      })
      tl.to(p1, { strokeDashoffset: 0, duration: 1, stagger: 0.06 })
        .to('.bp-label-1', { opacity: 1, duration: 0.2, stagger: 0.05 }, '<0.5')
        .to(p2, { strokeDashoffset: 0, duration: 1, stagger: 0.04 })
        .to('.bp-label-2', { opacity: 1, duration: 0.2, stagger: 0.05 }, '<0.5')
        .to(p3, { strokeDashoffset: 0, duration: 0.8, stagger: 0.05 })
        .to('.bp-label-3', { opacity: 1, duration: 0.25, stagger: 0.06 }, '<0.3')
        .to('.bp-open', { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' })
        .to({}, { duration: 0.3 })
    },
    { scope: root },
  )

  return (
    <section id="process" className="process" data-stage="process" ref={root}>
      <div className="process__sticky">
        <div className="process__inner">
          <div className="process__head">
            <p className="kicker"><span className="shiny">How we build</span></p>
            <h2 className="h2">
              From napkin sketch <br />
              to <span className="hl">grand opening.</span>
            </h2>
          </div>

          {/* the wrapper is a size container: the sheet scales to fit both its width and height */}
          <div className="blueprint-wrap">
          <div className="blueprint">
            <div className="blueprint__meta">
              <span>SHEET A-01</span>
              <span>PROJECT: YOUR BUSINESS, USA</span>
              <span>DRAWN BY: BOB</span>
            </div>
            <svg viewBox="-80 0 760 410" className="blueprint__svg" role="img" aria-label="Blueprint of a storefront being drawn">
              {/* Phase 1 — structure */}
              <g className="ink">
                <path className="bp-1" d="M20 350H580" />
                <path className="bp-1" d="M110 350V120H490V350" />
                <path className="bp-1" d="M95 120H505V96H95Z" />
                <path className="bp-1" d="M130 96V70H470V96" />
                <path className="bp-1" d="M255 350V230H345V350" />
                <path className="bp-1" d="M140 220H230V310H140ZM370 220H460V310H370Z" />
              </g>
              {/* dimension line */}
              <g className="ink ink--thin">
                <path className="bp-1" d="M110 378H490M110 370V386M490 370V386M110 378l10-5M110 378l10 5M490 378l-10-5M490 378l-10 5" />
              </g>
              <text className="bp-label bp-label-1" x="300" y="396" textAnchor="middle">32′-0″</text>

              {/* Phase 2 — details: awning, sign, door handle, window mullions */}
              <g className="ink">
                <path className="bp-2" d="M120 150H480L470 178Q455 192 440 178Q425 192 410 178Q395 192 380 178Q365 192 350 178Q335 192 320 178Q305 192 290 178Q275 192 260 178Q245 192 230 178Q215 192 200 178Q185 192 170 178Q155 192 140 178Q125 192 120 178Z" />
                <path className="bp-2" d="M185 220V310M140 265H230M415 220V310M370 265H460" />
                <path className="bp-2" d="M330 290V300" />
                <path className="bp-2" d="M200 132H400" />
              </g>
              <text className="bp-label bp-label-2 bp-sign" x="300" y="89" textAnchor="middle">YOUR SHOP</text>

              {/* Phase 3 — the tech Bob adds, as hand annotations */}
              <g className="ink ink--accent">
                <path className="bp-3" d="M460 236C520 222 556 200 566 168" />
                <path className="bp-3" d="M140 236C80 222 44 200 34 168" />
                <path className="bp-3" d="M462 296C496 296 516 308 526 322" />
                <path className="bp-3" d="M300 60C300 40 340 30 360 22" />
              </g>
              <text className="bp-label bp-label-3 note" x="672" y="150" textAnchor="end">online booking</text>
              <text className="bp-label bp-label-3 note" x="-72" y="150">AI chat, 24/7</text>
              <text className="bp-label bp-label-3 note" x="372" y="26">fast website</text>
              <text className="bp-label bp-label-3 note" x="512" y="348">auto follow-ups</text>
              <g className="bp-open" transform="translate(300 268)">
                <rect x="-34" y="-14" width="68" height="28" rx="6" />
                <text x="0" y="6" textAnchor="middle">OPEN</text>
              </g>
            </svg>
          </div>
          </div>

          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`step ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}>
                <span className="step__num">0{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  {/* only the active step opens its description */}
                  <div className="step__body">
                    <p>{s.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <BobZone stage="process" />
        </div>
      </div>
    </section>
  )
}
