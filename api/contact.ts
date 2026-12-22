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

const reply = (status: number, body: object) => Response.json(body, { status })

async function sendEmail(e: Enquiry) {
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

  const emailed = await worked('Email', sendEmail(enquiry))
  const saved = await worked('Saving', keepCopy(enquiry, emailed))
  return emailed || saved ? reply(200, { ok: true }) : reply(502, { error: 'Not delivered' })
}
