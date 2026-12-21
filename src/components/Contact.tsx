import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { play, say, world } from '../lib/store'
import { IconArrow, IconTools } from './Icons'
import { BorderBeam, HoverLabel, Shimmer } from './magic'
import BobZone from './BobZone'
import { scrollToEl } from '../lib/scroll'
import { submitMockupRequest, type MockupRequest, type MockupResult } from '../config'

type Field = keyof MockupRequest
const EMPTY: MockupRequest = { business: '', link: '', email: '' }

/** a site, marketplace profile or booking link, with or without https:// */
const looksLikeLink = (v: string) => /^(https?:\/\/)?[^\s/$.?#]+\.[^\s]{2,}$/i.test(v)
const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

function validate(v: MockupRequest): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {}
  if (!v.business.trim()) e.business = 'Tell us your business name.'
  if (!v.link.trim()) e.link = 'Paste your website or Fresha / Vagaro / Square booking link.'
  else if (!looksLikeLink(v.link.trim())) e.link = 'That doesn’t look like a link. Try something like yourshop.com.'
  if (!v.email.trim()) e.email = 'Where should we send your mockup?'
  else if (!looksLikeEmail(v.email.trim())) e.email = 'That email looks off. Mind checking it?'
  return e
}

const COLORS = ['#FF7A2F', '#3CCF86', '#FFA66B', '#FFFFFF', '#8EE8B8', '#FFC629']

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const burst = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<MockupRequest>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')
  const [sent, setSent] = useState<MockupResult | null>(null)

  useGSAP(
    () => {
      gsap.from('.contact__title .hero__line > span', {
        yPercent: 130,
        duration: 1.1,
        stagger: 0.1,
        ease: 'power4.out',
        scrollTrigger: { trigger: root.current, start: 'top 65%' },
      })
      gsap.from('.form', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.form', start: 'top 90%' },
      })
    },
    { scope: root },
  )

  const confetti = () => {
    const host = burst.current
    if (!host) return
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i')
      p.style.background = COLORS[i % COLORS.length]
      host.appendChild(p)
      gsap.fromTo(
        p,
        { x: 0, y: 0, rotate: 0, opacity: 1 },
        {
          x: gsap.utils.random(-260, 260),
          y: gsap.utils.random(-320, -80),
          rotate: gsap.utils.random(-540, 540),
          duration: gsap.utils.random(0.9, 1.5),
          ease: 'power3.out',
          onComplete: () => {
            gsap.to(p, { y: '+=260', opacity: 0, duration: 1, ease: 'power1.in', onComplete: () => p.remove() })
          },
        },
      )
    }
  }

  const onChange = (field: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    // once a field has been left (or the form submitted), re-check it as they type
    if (touched[field]) setErrors((er) => ({ ...er, [field]: validate(next)[field] }))
  }
  const onLeave = (field: Field) => () => {
    setTouched((t) => ({ ...t, [field]: true }))
    if (values[field].trim()) setErrors((er) => ({ ...er, [field]: validate(values)[field] }))
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const found = validate(values)
    setErrors(found)
    setTouched({ business: true, link: true, email: true })
    const first = (Object.keys(EMPTY) as Field[]).find((f) => found[f])
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      play('think', 1.2)
      return
    }
    setStatus('sending')
    let result: MockupResult
    try {
      result = await submitMockupRequest({
        business: values.business.trim(),
        link: values.link.trim(),
        email: values.email.trim(),
      })
    } catch (err) {
      console.error(err)
      setStatus('failed')
      return
    }
    setStatus('idle')
    setSent(result)
    world.opened = true
    world.formFocus = false
    // on phones Bob stands above the form: bring him back into view to celebrate
    const zone = root.current?.querySelector('.bob-zone')
    if (zone && zone.getBoundingClientRect().height && zone.getBoundingClientRect().top < 60) scrollToEl(zone)
    confetti()
    play('celebrate', 2.6)
    say(result === 'sent' ? 'Mockup order received! I’ll sharpen my pencil. 🎉' : 'Just hit send and I’ll get drawing! ✏️', 4200)
  }

  const field = (name: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => {
    const err = touched[name] ? errors[name] : undefined
    return (
      <label className={err ? 'has-error' : undefined}>
        <span>{label}</span>
        <input
          name={name}
          value={values[name]}
          onChange={onChange(name)}
          onBlur={onLeave(name)}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${name}-err` : undefined}
          {...props}
        />
        {err && (
          <small className="form__err" id={`${name}-err`}>
            {err}
          </small>
        )}
      </label>
    )
  }

  return (
    <section id="contact" className="contact" data-stage="cta" ref={root}>
      <div className="contact__inner">
        <BobZone stage="cta" />
        <p className="kicker"><span className="shiny">Free custom mockup</span></p>
        <h2 className="h2 contact__title">
          <span className="hero__line"><span>Want to see what your</span></span>
          <span className="hero__line"><span className="hl">own booking site</span></span>
          <span className="hero__line"><span>would look like?</span></span>
        </h2>
        <p className="lead">
          Drop your business name and current booking link (Fresha, Vagaro, Square, or website) and we’ll send a free
          custom mockup—no obligation.
        </p>

        <div className="form-wrap">
          <div className="burst" ref={burst} aria-hidden />
          {sent ? (
            <div className="form form--sent" role="status">
              <span className="form__badge">✓</span>
              {sent === 'sent' ? (
                <>
                  <h3>Mockup request received!</h3>
                  <p>
                    Thanks{values.business ? `, ${values.business.trim()}` : ''}. We’ll build your free custom mockup and
                    send it to <strong>{values.email.trim()}</strong>.
                  </p>
                </>
              ) : (
                <>
                  <h3>Almost there: hit send</h3>
                  <p>Your email app just opened with the request filled in. Send it and we’ll start on your mockup.</p>
                </>
              )}
              <button
                className="btn btn--ghost"
                onClick={() => {
                  setSent(null)
                  setValues(EMPTY)
                  setTouched({})
                  setErrors({})
                }}
              >
                <HoverLabel>Request another</HoverLabel>
              </button>
            </div>
          ) : (
            <form
              className="form"
              noValidate
              onSubmit={onSubmit}
              onFocus={() => (world.formFocus = true)}
              onBlur={() => (world.formFocus = false)}
              onInput={() => (world.nod = 1)}
            >
              <BorderBeam size={180} duration={10} />
              <BorderBeam size={180} duration={10} delay={5} from="var(--green)" to="var(--orange-soft)" />
              {field('business', 'Business Name', {
                autoComplete: 'organization',
                placeholder: 'Rivera’s Barbershop',
                required: true,
              })}
              {field('link', 'Current Website or Booking Link', {
                type: 'text',
                inputMode: 'url',
                autoComplete: 'url',
                autoCapitalize: 'none',
                spellCheck: false,
                placeholder: 'fresha.com/your-shop',
                required: true,
              })}
              {field('email', 'Email Address', {
                type: 'email',
                autoComplete: 'email',
                placeholder: 'you@yourbusiness.com',
                required: true,
              })}
              <button className="btn btn--hat btn--lg form__submit" type="submit" disabled={status === 'sending'}>
                <Shimmer />
                <IconTools size={20} /> {status === 'sending' ? 'Sending…' : 'Request My Free Mockup'}{' '}
                <IconArrow size={18} />
              </button>
              {status === 'failed' ? (
                <p className="form__fine form__fine--err" role="alert">
                  That didn’t go through. Please try again in a moment.
                </p>
              ) : (
                <p className="form__fine">Free and no obligation. Built for US service businesses.</p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
