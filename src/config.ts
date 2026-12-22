/* ==========================================================================
   Site configuration: drop your own links and endpoints in here.
   Everything degrades safely while a value is empty, so nothing broken or
   made-up ever ships to the live site.
   ========================================================================== */

/**
 * Shown in the footer, and where the contact form's enquiries arrive.
 * Empty → the footer link is hidden and the form shows an error.
 */
export const CONTACT_EMAIL = 'vishnu00027@gmail.com'

/**
 * Delivers the form as an email to CONTACT_EMAIL, without the visitor's own
 * email app. FormSubmit needs no account, but sends an activation link to a new
 * address the first time; until it is clicked, the form shows an error.
 */
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`

export type ContactRequest = { business: string; link: string; email: string; services: string[] }

/** Sends the contact form. Throws unless the service confirms it, so a lost enquiry never looks received. */
export async function submitRequest(req: ContactRequest) {
  if (!CONTACT_EMAIL) throw new Error('No contact email configured (src/config.ts)')
  const res = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      _subject: `Website enquiry: ${req.business}`,
      _template: 'table',
      business: req.business,
      email: req.email, // also the reply-to address
      website: req.link || 'none given',
      services: req.services.join(', ') || 'not specified',
      page: window.location.href,
    }),
  })
  // it answers 200 even when it refuses, with success: "false"
  const answer = (await res.json()) as { success?: string | boolean; message?: string }
  if (!res.ok || String(answer.success) !== 'true') throw new Error(`Form not delivered: ${answer.message ?? res.status}`)
}
