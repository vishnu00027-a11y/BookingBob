/* ==========================================================================
   Site configuration: drop your own links and endpoints in here.
   Everything degrades safely while a value is empty, so nothing broken or
   made-up ever ships to the live site.
   ========================================================================== */

/**
 * The address shown in the footer and used as the form's mailto fallback.
 * Empty → the footer link is hidden.
 */
export const CONTACT_EMAIL = 'vishnu00027@gmail.com'

/**
 * Where the contact form posts its JSON (Formspree, Basin, Getform, a
 * Zapier/Make webhook, your own API…). It receives:
 *   { business, link, email, services, source: 'website', page }
 * Empty → the form opens a pre-filled email to CONTACT_EMAIL instead.
 * Both empty → the form shows an error instead of a fake "received".
 */
export const FORM_ENDPOINT = ''

export type ContactRequest = { business: string; link: string; email: string; services: string[] }
/** how the request left: posted to the endpoint, or handed to the email app */
export type SendResult = 'sent' | 'email'

/** Sends the contact form. Throw to show the error state. */
export async function submitRequest(req: ContactRequest): Promise<SendResult> {
  if (FORM_ENDPOINT) {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...req, source: 'website', page: window.location.href }),
    })
    if (!res.ok) throw new Error(`Form endpoint answered ${res.status}`)
    return 'sent'
  }
  if (CONTACT_EMAIL) {
    const subject = `Website enquiry: ${req.business}`
    const body = [
      `Business: ${req.business}`,
      `Current website: ${req.link || 'none given'}`,
      `Interested in: ${req.services.join(', ') || 'not specified'}`,
      `Email: ${req.email}`,
    ].join('\n')
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    return 'email'
  }
  // Nothing configured: never pretend a lead was captured. The form shows an
  // error until FORM_ENDPOINT or CONTACT_EMAIL above is set.
  throw new Error('No form endpoint or contact email configured (src/config.ts)')
}
