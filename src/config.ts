/* ==========================================================================
   Site configuration: drop your own links and endpoints in here.
   Everything degrades safely while a value is empty, so nothing broken or
   made-up ever ships to the live site.
   ========================================================================== */

/**
 * Shown in the footer and when the form fails. Empty → the footer link is hidden.
 * Where enquiries are sent is set in api/contact.ts.
 */
export const CONTACT_EMAIL = 'hello@bookingbob.store'

export type ContactRequest = {
  business: string
  link: string
  email: string
  services: string[]
  /** coupon code, or '' */
  code: string
  /** milliseconds since this visitor's offer began and was claimed */
  offer?: { began: number; claimed: number | null }
}

/** Sends the contact form to api/contact.ts. Throws unless it was received, so a lost enquiry never looks sent. */
export async function submitRequest(req: ContactRequest) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      business: req.business,
      email: req.email,
      website: req.link,
      services: req.services.join(', '),
      page: window.location.href,
      code: req.code,
      offer: req.offer,
    }),
  })
  if (!res.ok) throw new Error(`The form answered ${res.status}`)
}
