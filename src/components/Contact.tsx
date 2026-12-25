import { useState, type ReactNode } from 'react'
import { play, say, SERVICES, setInterest, useInterest, world } from '../lib/store'
import { EMAIL_ERROR, LINK_ERROR, looksLikeEmail, looksLikeLink } from '../lib/form'
import { to } from '../lib/route'
import { CODE, DEAL, offerAges, REGULAR, useOffer } from '../offer'
import BobMark from './BobMark'
import Field from './Field'
import { IconCheck } from './Icons'
import { ADDRESS_LINES, CONTACT_EMAIL, PHONE, PHONE_LINK } from '../company'
import { submitRequest, type ContactRequest } from '../config'

type Values = Pick<ContactRequest, 'business' | 'link' | 'email' | 'code'>
type FieldName = keyof Values
const EMPTY: Values = { business: '', link: '', email: '', code: '' }

function validate(v: Values): Partial<Record<FieldName, string>> {
  const e: Partial<Record<FieldName, string>> = {}
  if (!v.business.trim()) e.business = 'Tell us your business name.'
  // optional: plenty of businesses don't have one yet
  if (v.link.trim() && !looksLikeLink(v.link.trim())) e.link = LINK_ERROR
  if (!v.email.trim()) e.email = 'Where should we reply?'
  else if (!looksLikeEmail(v.email.trim())) e.email = EMAIL_ERROR
  if (v.code.trim() && v.code.trim().toUpperCase() !== CODE) e.code = 'We don’t know that code. Check it, or leave this empty.'
  return e
}

export default function Contact({
  title = 'Your business has grown. Has your website?',
  lead = 'Let’s bring your online presence up to the standard your business deserves.',
  more,
}: {
  title?: string
  lead?: string
  /** a second line under the lead */
  more?: ReactNode
}) {
  const { live, claimed } = useOffer()
  const [typed, setValues] = useState<Omit<Values, 'code'> & { code?: string }>({ business: '', link: '', email: '' })
  // a claimed coupon fills itself in; none counts once the offer has ended
  const values: Values = { ...typed, code: live ? (typed.code ?? (claimed ? CODE : '')) : '' }
  const [used, setUsed] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')
  const [sent, setSent] = useState(false)
  const interest = useInterest()

  const onChange = (field: FieldName) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    // once a field has been left (or the form submitted), re-check it as they type
    if (touched[field]) setErrors((er) => ({ ...er, [field]: validate(next)[field] }))
  }
  const onLeave = (field: FieldName) => () => {
    setTouched((t) => ({ ...t, [field]: true }))
    const name = values.business.trim()
    if (field === 'business' && name && name.length < 24) say(`Nice to meet you, ${name}!`)
    if (values[field].trim()) setErrors((er) => ({ ...er, [field]: validate(values)[field] }))
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const found = validate(values)
    setErrors(found)
    setTouched({ business: true, link: true, email: true, code: true })
    const first = (Object.keys(EMPTY) as FieldName[]).find((f) => found[f])
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      await submitRequest({
        business: values.business.trim(),
        link: values.link.trim(),
        email: values.email.trim(),
        code: values.code.trim().toUpperCase(),
        offer: values.code.trim() ? offerAges() : undefined,
        services: SERVICES.filter((s) => interest.includes(s.id)).map((s) => s.name),
      })
    } catch (err) {
      console.error(err)
      setStatus('failed')
      return
    }
    setStatus('idle')
    setSent(true)
    setUsed(!!values.code.trim())
    world.formFocus = false
    play('contact', 'celebrate', 2.6)
  }

  const field = (name: FieldName, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <Field
      name={name}
      label={label}
      error={touched[name] ? errors[name] : undefined}
      value={values[name]}
      onChange={onChange(name)}
      onBlur={onLeave(name)}
      {...props}
    />
  )

  return (
    <section id="contact" className="contact">
      <div className="wrap head" data-in>
        <h2 className="h2">{title}</h2>
        <p className="lead">{lead}</p>
        {more && <p className="lead contact__more">{more}</p>}
      </div>
      <div className="wrap contact__grid">
        <div className="contact__bob">
          <address className="contact__direct">
            <a href={PHONE_LINK}>{PHONE}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <span>
              {ADDRESS_LINES[0]}
              <br />
              {ADDRESS_LINES[1]}
            </span>
          </address>
          <BobMark id="contact" />
        </div>

        <div>
          {sent ? (
            <div className="form form--sent" role="status">
              <span className="form__badge"><IconCheck size={24} /></span>
              <h3>Message received!</h3>
              <p>
                Thanks{values.business ? `, ${values.business.trim()}` : ''}. We’ll reply to{' '}
                <strong>{values.email.trim()}</strong>.{used && ` Your code ${CODE} is on the request.`}
              </p>
              <button
                className="btn btn--line"
                onClick={() => {
                  setSent(false)
                  setValues({ business: '', link: '', email: '' })
                  setTouched({})
                  setErrors({})
                }}
              >
                Send another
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
              {field('business', 'Business Name', {
                autoComplete: 'organization',
                placeholder: 'Harbor Joinery',
                required: true,
              })}
              {field('link', 'Current Website (optional)', {
                type: 'text',
                inputMode: 'url',
                autoComplete: 'url',
                autoCapitalize: 'none',
                spellCheck: false,
                placeholder: 'yourbusiness.com',
              })}
              {field('email', 'Email Address', {
                type: 'email',
                autoComplete: 'email',
                placeholder: 'you@yourbusiness.com',
                required: true,
              })}
              {live
                ? field('code', 'Coupon Code (optional)', {
                    type: 'text',
                    autoComplete: 'off',
                    autoCapitalize: 'characters',
                    spellCheck: false,
                  })
                : claimed && <p className="form__fine">The offer has ended, so {CODE} no longer applies.</p>}
              <fieldset className="picks">
                <legend>What do you need help with? (optional)</legend>
                {SERVICES.map((s) => (
                  <label key={s.id}>
                    <input
                      type="checkbox"
                      checked={interest.includes(s.id)}
                      onChange={(e) =>
                        setInterest(e.target.checked ? [...interest, s.id] : interest.filter((i) => i !== s.id))
                      }
                    />
                    <span>{s.short}</span>
                  </label>
                ))}
              </fieldset>
              <button className="btn btn--main form__submit" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Let’s Talk'}
              </button>
              {status === 'failed' ? (
                <p className="form__fine form__fine--err" role="alert">
                  That didn’t go through. Please try again, or write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>
              ) : (
                <p className="form__fine">
                  Websites starting at {live ? `${DEAL} for new customers` : REGULAR}. We only use your details to reply: see our{' '}
                  <a {...to('/privacy-policy')}>Privacy Policy</a>.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
