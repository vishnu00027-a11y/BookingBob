/* ==========================================================================
   What customers say. Only real words from real customers, with their OK.
   While the list is empty, the section sends visitors to Trustpilot instead.
   ========================================================================== */

export type Testimonial = {
  /** exactly what they wrote */
  quote: string
  name: string
  /** their business, and their role if it helps: "Owner, Harbor Joinery" */
  business: string
}

export const TESTIMONIALS: Testimonial[] = []

export const TRUSTPILOT_URL = 'https://www.trustpilot.com/review/bookingbob.store'
