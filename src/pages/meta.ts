/** Every page of the site: its address, and what search engines and link previews show. */
export const PAGES = {
  '/': {
    title: 'BookingBob — Websites, AI Automation & Digital Marketing',
    description:
      'Modern websites, AI customer service automation and digital marketing that make your online presence match the quality of your work. Websites starting at $699.',
  },
  '/websites': {
    title: 'Website Design & Development — BookingBob',
    description:
      'Websites designed around your business, written to be understood and built to work on every phone. Starting at $699.',
  },
  '/ai-automation': {
    title: 'AI Customer Service Automation — BookingBob',
    description:
      'An assistant that answers common questions, captures leads and offers appointment times, day and night, and passes the rest to you.',
  },
  '/digital-marketing': {
    title: 'Digital Marketing — BookingBob',
    description:
      'Search, local listings, social content and advertising that help the right customers find you and get in touch.',
  },
  '/pricing': {
    title: 'Pricing — BookingBob',
    description:
      'Websites start at $699. AI automation and digital marketing are quoted around your business. See what shapes the price.',
  },
  '/why-bookingbob': {
    title: 'Why BookingBob',
    description:
      'Your website, your customer service and your marketing from one team, so your business looks as good online as it is in person.',
  },
} as const

export type Path = keyof typeof PAGES
