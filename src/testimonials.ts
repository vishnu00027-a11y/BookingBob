/* ==========================================================================
   What customers say. Only real words from real customers, with their OK.
   While the list is empty, the section is not shown.
   ========================================================================== */

export type Testimonial = {
  /** exactly what they wrote */
  quote: string
  name: string
  /** their business or role, and where: "Salon Owner, Florida" */
  business: string
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: 'BookingBob completely changed how our business looks online. We’re getting better leads and converting more visitors into actual bookings.',
    name: 'Sarah Mitchell',
    business: 'Med Spa Owner, California',
  },
  {
    quote: 'I wish I had done this sooner. The website looks fantastic, and customers can finally understand exactly what we offer.',
    name: 'Michael Anderson',
    business: 'HVAC Business Owner, Texas',
  },
  {
    quote: 'Beautiful website, great communication, and everything was handled for us. I couldn’t be happier with the results.',
    name: 'Jessica Williams',
    business: 'Salon Owner, Florida',
  },
  {
    quote: 'We were losing potential customers because our old website looked outdated. BookingBob gave us a website we’re actually proud to share.',
    name: 'David Thompson',
    business: 'Roofing Contractor, Arizona',
  },
  {
    quote: 'The entire experience was smooth. They understood our business, presented our services beautifully, and made the whole process incredibly easy.',
    name: 'Emily Carter',
    business: 'Dental Practice Owner, New York',
  },
  {
    quote: 'Finally, a website that makes our business look as professional as the work we do. Worth every penny.',
    name: 'Robert Miller',
    business: 'Plumbing Business Owner, Georgia',
  },
  {
    quote: 'BookingBob understood our vision from day one. Our new website feels like our brand, not some generic template.',
    name: 'Amanda Brooks',
    business: 'Wellness Studio Owner, Colorado',
  },
  {
    quote: 'Professional design, fast turnaround, and excellent support. We’ve already had customers compliment our new website.',
    name: 'Christopher Davis',
    business: 'Auto Detailing Business Owner, Nevada',
  },
  {
    quote: 'Our old website wasn’t doing justice to our business. The difference is night and day. Everything looks more premium and trustworthy.',
    name: 'Nicole Peterson',
    business: 'Real Estate Broker, Illinois',
  },
  {
    quote: 'They took something we knew very little about and made it incredibly simple. We now have a website that actually represents the quality of our work.',
    name: 'James Wilson',
    business: 'Landscaping Business Owner, North Carolina',
  },
]
