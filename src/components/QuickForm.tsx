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

/**
 * The short form of the pages our ads lead to. It arrives like any other
 * enquiry (api/contact.ts), marked with what was asked for.
 */
export default function QuickForm({
  service,
  button,
  needsLink,
  bobSays,
  done,
}: {
  /** what the enquiry email says they are interested in */
  service: string
  button: string
  /** the website comes first and can't be left out */
  needsLink?: string
  bobSays: string
  done: (sent: Values) => { title: string; body: React.ReactNode }
}) {
  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed' | 'sent'>('idle')
  const order: Name[] = needsLink ? ['link', 'business', 'email'] : ['business', 'link', 'email']

  const v = { link: values.link.trim(), business: values.business.trim(), email: values.email.trim() }
  const errors: Errors = {}
  if (v.link ? !looksLikeLink(v.link) : needsLink) errors.link = v.link ? LINK_ERROR : needsLink
  if (!v.business) errors.business = 'Tell us your business name.'
  if (!looksLikeEmail(v.email)) errors.email = v.email ? EMAIL_ERROR : needsLink ? 'Where should we send it?' : 'Where should we reply?'

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    setTouched({ link: true, business: true, email: true })
    const first = order.find((n) => errors[n])
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      await submitRequest({ ...v, services: [service], code: '' })
    } catch (err) {
      console.error(err)
      setStatus('failed')
      return
    }
    setStatus('sent')
    world.formFocus = false
    play('contact', 'celebrate', 2.6)
    say(bobSays)
  }

  if (status === 'sent') {
    const { title, body } = done(v)
    return (
      <div className="form form--sent" role="status">
        <span className="form__badge"><IconCheck size={24} /></span>
        <h3>{title}</h3>
        <p>{body}</p>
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
  }

  const props: Record<Name, { label: string } & React.InputHTMLAttributes<HTMLInputElement>> = {
    link: {
      label: needsLink ? 'Your Website' : 'Current Website (optional)',
      type: 'text',
      inputMode: 'url',
      autoComplete: 'url',
      autoCapitalize: 'none',
      spellCheck: false,
      placeholder: 'yourbusiness.com',
      required: !!needsLink,
    },
    business: { label: 'Business Name', autoComplete: 'organization', placeholder: 'Harbor Joinery', required: true },
    email: { label: 'Email Address', type: 'email', autoComplete: 'email', placeholder: 'you@yourbusiness.com', required: true },
  }
  return (
    <form
      className="form"
      noValidate
      onSubmit={onSubmit}
      onFocus={() => (world.formFocus = true)}
      onBlur={() => (world.formFocus = false)}
      onInput={() => (world.nod = 1)}
    >
      {order.map((name) => (
        <Field
          key={name}
          name={name}
          {...props[name]}
          value={values[name]}
          error={touched[name] ? errors[name] : undefined}
          onChange={(e) => setValues({ ...values, [name]: e.target.value })}
          // leaving an empty line is not a mistake yet
          onBlur={() => v[name] && setTouched((t) => ({ ...t, [name]: true }))}
        />
      ))}
      <button className="btn btn--main form__submit" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : button}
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
