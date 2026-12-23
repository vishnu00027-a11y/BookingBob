/**
 * The contact form posts here. The enquiry is emailed first (Resend), then a
 * copy is kept in Supabase with a note of whether the email went out. It counts
 * as received when at least one of the two worked.
 *
 * Set RESEND_API_KEY in the Vercel project's environment variables. The Supabase
 * key below is the public kind: it can add enquiries, but not read them
 * (supabase/enquiries.sql).
 */
const TO = 'vishnu00027@gmail.com'
// Resend's own sender: it delivers only to the address the Resend account belongs to
const FROM = 'BookingBob website <onboarding@resend.dev>'
const SUPABASE_URL = 'https://rqozsbdxsaynnfxlkkpi.supabase.co'
const SUPABASE_KEY = 'sb_publishable_QVxILfgnP9uVsFFQGN_KwQ_Yf4wG9rh'

type Enquiry = { business: string; email: string; website: string; services: string; page: string }
type Coupon = { ok: boolean; note: string }

const reply = (status: number, body: object) => Response.json(body, { status })

/** the new customer offer: keep in step with src/offer.ts */
const CODE = 'NEWBOB50'
const LASTS = 24 * 60 * 60 * 1000

/**
 * Whether the coupon came in time. The ages are what the visitor's browser
 * remembers, so this is a guide: somebody could have cleared it and begun again.
 */
function coupon(code: string, offer: unknown): Coupon | null {
  if (!code) return null
  if (code.toUpperCase() !== CODE) return { ok: false, note: `Unknown code "${code}": no discount` }
  const { began, claimed } = Object(offer) as { began?: unknown; claimed?: unknown }
  const age = (v: unknown) => (typeof v === 'number' && v >= 0 && v < 1e12 ? v : null)
  const time = (ms: number) => `${new Date(Date.now() - ms).toISOString().slice(0, 16).replace('T', ' ')} UTC`
  const [b, c] = [age(began), age(claimed)]
  if (b === null) return { ok: false, note: `${CODE}, but without a start time: check before honouring it` }
  const when = `first visit ${time(b)}, ${c === null ? 'typed in without claiming' : `claimed ${time(c)}`}`
  return b <= LASTS
    ? { ok: true, note: `${CODE} IN TIME: website from $699 instead of $1,399 (${when})` }
    : { ok: false, note: `${CODE} TOO LATE: the regular $1,399 applies (${when})` }
}

async function sendEmail(e: Enquiry, c: Coupon | null) {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('RESEND_API_KEY is not set')
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from: FROM,
      to: TO,
      reply_to: e.email,
      subject: `Website enquiry: ${e.business}`,
      text: [
        `Business: ${e.business}`,
        `Email: ${e.email}`,
        `Current website: ${e.website || 'none given'}`,
        `Interested in: ${e.services || 'not specified'}`,
        ...(c ? [`Coupon: ${c.note}`] : []),
        `Sent from: ${e.page}`,
        '',
        'Reply to this email to answer them.',
      ].join('\n'),
    }),
  })
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text()}`)
}

async function keepCopy(e: Enquiry, emailed: boolean) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/enquiries`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    signal: AbortSignal.timeout(6000),
    body: JSON.stringify({ ...e, emailed }),
  })
  if (!res.ok) throw new Error(`Supabase answered ${res.status}: ${await res.text()}`)
}

const worked = (what: string, job: Promise<void>) =>
  job.then(
    () => true,
    (err: unknown) => {
      console.error(`${what} failed:`, err)
      return false
    },
  )

export async function POST(request: Request) {
  let data: Record<string, unknown>
  try {
    data = Object(await request.json())
  } catch {
    return reply(400, { error: 'Not a valid enquiry' })
  }
  // one line of text, no longer than the table allows
  const text = (name: string, max: number) =>
    typeof data[name] === 'string' ? data[name].replace(/\s+/g, ' ').trim().slice(0, max) : ''
  const enquiry: Enquiry = {
    business: text('business', 200),
    email: text('email', 254),
    website: text('website', 300),
    services: text('services', 200),
    page: text('page', 500),
  }
  if (!enquiry.business || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(enquiry.email))
    return reply(400, { error: 'A business name and email address are needed' })

  const c = coupon(text('code', 40), data.offer)
  const emailed = await worked('Email', sendEmail(enquiry, c))
  // the table has no column for it, so the copy carries it with the services
  if (c) enquiry.services = `${enquiry.services} [${CODE}: ${c.ok ? 'in time' : 'not valid'}]`.trim().slice(0, 200)
  const saved = await worked('Saving', keepCopy(enquiry, emailed))
  return emailed || saved ? reply(200, { ok: true }) : reply(502, { error: 'Not delivered' })
}
