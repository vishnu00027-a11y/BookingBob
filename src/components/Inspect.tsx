import { useState } from 'react'
import { CONTACT_EMAIL } from '../company'
import { submitRequest } from '../config'
import { EMAIL_ERROR, LINK_ERROR, looksLikeEmail, looksLikeLink } from '../lib/form'
import { to } from '../lib/route'
import { play, say, world } from '../lib/store'
import Field from './Field'
import { IconCheck } from './Icons'

const EMPTY = { link: '', business: '', email: '' }
type Values = typeof EMPTY
type Name = keyof Values
type Errors = Partial<Record<Name, string>>

function validate(v: Values): Errors {
  const e: Errors = {}
  if (!v.link.trim()) e.link = 'Bob needs a website to inspect.'
  else if (!looksLikeLink(v.link.trim())) e.link = LINK_ERROR
  if (!v.business.trim()) e.business = 'Tell us your business name.'
  if (!v.email.trim()) e.email = 'Where should we send it?'
  else if (!looksLikeEmail(v.email.trim())) e.email = EMAIL_ERROR
  return e
}

/** Asks for a website to inspect. It arrives like any other enquiry (api/contact.ts), marked as an inspection. */
export function InspectForm() {
  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed' | 'sent'>('idle')
  const errors = validate(values)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    setTouched({ link: true, business: true, email: true })
    const first = (Object.keys(EMPTY) as Name[]).find((n) => errors[n])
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
        services: ['Free website inspection'],
        code: '',
      })
    } catch (err) {
      console.error(err)
      setStatus('failed')
      return
    }
    setStatus('sent')
    world.formFocus = false
    play('contact', 'celebrate', 2.6)
    say('I’m on it!')
  }

  if (status === 'sent')
    return (
      <div className="form form--sent" role="status">
        <span className="form__badge"><IconCheck size={24} /></span>
        <h3>Bob has your link!</h3>
        <p>
          Thanks, {values.business.trim()}. We’ll look over {values.link.trim()} and send what we find to{' '}
          <strong>{values.email.trim()}</strong>.
        </p>
        <button
          className="btn btn--line"
          onClick={() => {
            setValues(EMPTY)
            setTouched({})
            setStatus('idle')
          }}
        >
          Send another
        </button>
      </div>
    )

  const field = (name: Name) => ({
    name,
    value: values[name],
    error: touched[name] ? errors[name] : undefined,
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues({ ...values, [name]: e.target.value }),
    // leaving an empty line is not a mistake yet
    onBlur: () => values[name].trim() && setTouched((t) => ({ ...t, [name]: true })),
  })
  return (
    <form
      className="form"
      noValidate
      onSubmit={onSubmit}
      onFocus={() => (world.formFocus = true)}
      onBlur={() => (world.formFocus = false)}
      onInput={() => (world.nod = 1)}
    >
      <Field
        {...field('link')}
        label="Your Website"
        type="text"
        inputMode="url"
        autoComplete="url"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="yourbusiness.com"
      />
      <Field {...field('business')} label="Business Name" autoComplete="organization" placeholder="Harbor Joinery" />
      <Field {...field('email')} label="Email Address" type="email" autoComplete="email" placeholder="you@yourbusiness.com" />
      <button className="btn btn--main form__submit" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Inspect It Free'}
      </button>
      {status === 'failed' ? (
        <p className="form__fine form__fine--err" role="alert">
          That didn’t go through. Please try again, or write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      ) : (
        <p className="form__fine">
          We only use your details to reply: see our <a {...to('/privacy-policy')}>Privacy Policy</a>.
        </p>
      )}
    </form>
  )
}

const FOUND: [string, boolean][] = [
  ['Does it open fast?', true],
  ['Is it easy to call you?', false],
  ['Does it look like you?', true],
  ['Do the buttons work?', true],
]

/** What comes back: the report from the ad, clearly marked as an example */
export function Report() {
  return (
    <figure className="report" data-in>
      <div>
        <h3>Website inspection</h3>
        <p>yourbusiness.com</p>
        <ul>
          {FOUND.map(([check, ok]) => (
            <li key={check}>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" role="img" aria-label={ok ? 'Passed' : 'Failed'}>
                <rect x="1.25" y="1.25" width="23.5" height="23.5" rx="6.5" stroke="var(--ink)" strokeWidth="2" />
                <path d={ok ? 'M7 13.5l4.2 4.3L19.5 8' : 'M8 8l10 10M18 8L8 18'} stroke={ok ? '#1a8f4c' : 'var(--error)'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {check}
            </li>
          ))}
        </ul>
        <p className="report__first">
          <strong>Fix first:</strong> put your phone number at the top, where a thumb can reach it.
        </p>
      </div>
      <figcaption>An example. Yours will be about your website.</figcaption>
    </figure>
  )
}
