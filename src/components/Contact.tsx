import { useState } from 'react'
import { play, say, SERVICES, setInterest, useInterest, world } from '../lib/store'
import BobMark from './BobMark'
import { IconCheck } from './Icons'
import { submitRequest, type ContactRequest, type SendResult } from '../config'

type Values = Pick<ContactRequest, 'business' | 'link' | 'email'>
type Field = keyof Values
const EMPTY: Values = { business: '', link: '', email: '' }

/** a web address, with or without https:// */
const looksLikeLink = (v: string) => /^(https?:\/\/)?[^\s/$.?#]+\.[^\s]{2,}$/i.test(v)
const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

function validate(v: Values): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {}
  if (!v.business.trim()) e.business = 'Tell us your business name.'
  // optional: plenty of businesses don't have one yet
  if (v.link.trim() && !looksLikeLink(v.link.trim())) e.link = 'That doesn’t look like a web address. Try something like yourbusiness.com.'
  if (!v.email.trim()) e.email = 'Where should we reply?'
  else if (!looksLikeEmail(v.email.trim())) e.email = 'That email looks off. Mind checking it?'
  return e
}

export default function Contact({
  title = 'Your business has grown. Has your website?',
  lead = 'Let’s bring your online presence up to the standard your business deserves.',
}: {
  title?: string
  lead?: string
}) {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')
  const [sent, setSent] = useState<SendResult | null>(null)
  const interest = useInterest()

  const onChange = (field: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    // once a field has been left (or the form submitted), re-check it as they type
    if (touched[field]) setErrors((er) => ({ ...er, [field]: validate(next)[field] }))
  }
  const onLeave = (field: Field) => () => {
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
    setTouched({ business: true, link: true, email: true })
    const first = (Object.keys(EMPTY) as Field[]).find((f) => found[f])
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('sending')
    let result: SendResult
    try {
      result = await submitRequest({
        business: values.business.trim(),
        link: values.link.trim(),
        email: values.email.trim(),
        services: SERVICES.filter((s) => interest.includes(s.id)).map((s) => s.name),
      })
    } catch (err) {
      console.error(err)
      setStatus('failed')
      return
    }
    setStatus('idle')
    setSent(result)
    world.formFocus = false
    play('contact', 'celebrate', 2.6)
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
    <section id="contact" className="contact">
      <div className="wrap head" data-in>
        <h2 className="h2">{title}</h2>
        <p className="lead">{lead}</p>
      </div>
      <div className="wrap contact__grid">
        <div className="contact__bob">
          <BobMark id="contact" />
        </div>

        <div>
          {sent ? (
            <div className="form form--sent" role="status">
              <span className="form__badge"><IconCheck size={24} /></span>
              {sent === 'sent' ? (
                <>
                  <h3>Message received!</h3>
                  <p>
                    Thanks{values.business ? `, ${values.business.trim()}` : ''}. We’ll reply to{' '}
                    <strong>{values.email.trim()}</strong>.
                  </p>
                </>
              ) : (
                <>
                  <h3>Almost there: hit send</h3>
                  <p>Your email app just opened with your details filled in. Send it and we’ll reply.</p>
                </>
              )}
              <button
                className="btn btn--line"
                onClick={() => {
                  setSent(null)
                  setValues(EMPTY)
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
                  That didn’t go through. Please try again in a moment.
                </p>
              ) : (
                <p className="form__fine">Websites starting at $699.</p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
