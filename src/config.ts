/* ==========================================================================
   Site configuration: drop your own links and endpoints in here.
   Everything degrades safely while a value is empty, so nothing broken or
   made-up ever ships to the live site.
   ========================================================================== */

/**
 * Your booking page for the "Book a 15-Min Call" button
 * (e.g. a Cal.com, Calendly or Google Calendar appointment link).
 * Empty → the button scrolls to the free mockup form instead.
 */
export const CAL_LINK = ''

/**
 * The address shown in the footer and used as the form's mailto fallback.
 * Empty → the footer link is hidden.
 */
export const CONTACT_EMAIL = ''

/**
 * Where the free mockup form posts its JSON (Formspree, Basin, Getform, a
 * Zapier/Make webhook, your own API…). It receives:
 *   { business, link, email, source: 'free-mockup', page }
 * Empty → the form opens a pre-filled email to CONTACT_EMAIL instead.
 * Both empty → the form shows an error instead of a fake "received".
 */
export const MOCKUP_ENDPOINT = ''

export type MockupRequest = { business: string; link: string; email: string }
/** how the request left: posted to the endpoint, or handed to the email app */
export type MockupResult = 'sent' | 'email'

/**
 * Sends a free mockup request. Swap this out entirely if you need custom
 * handling (CRM API, analytics event, etc.). Throw to show the error state.
 */
export async function submitMockupRequest(req: MockupRequest): Promise<MockupResult> {
  if (MOCKUP_ENDPOINT) {
    const res = await fetch(MOCKUP_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...req, source: 'free-mockup', page: window.location.href }),
    })
    if (!res.ok) throw new Error(`Form endpoint answered ${res.status}`)
    return 'sent'
  }
  if (CONTACT_EMAIL) {
    const subject = `Free mockup request: ${req.business}`
    const body = `Business: ${req.business}\nCurrent website or booking link: ${req.link}\nEmail: ${req.email}`
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    return 'email'
  }
  // Nothing configured: never pretend a lead was captured. The form shows an
  // error until MOCKUP_ENDPOINT or CONTACT_EMAIL above is set.
  throw new Error('No form endpoint or contact email configured (src/config.ts)')
}
