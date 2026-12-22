export const SITE = 'https://bookingbob.store'

/** Every page of the site: its address, and what search engines and link previews show. */
export const PAGES = {
  '/': {
    title: 'BookingBob: Websites, AI Automation & Digital Marketing',
    description:
      'Websites, AI customer service and digital marketing for small businesses that want to look as good online as they are. Websites start at $699.',
  },
  '/websites': {
    title: 'Small Business Website Design From $699 | BookingBob',
    description:
      'Websites designed around your business, written to be understood and built to work on every phone. Starting at $699.',
  },
  '/ai-automation': {
    title: 'AI Customer Service for Small Business | BookingBob',
    description:
      'An assistant that answers common questions, captures leads and offers appointment times, day and night, and passes the rest to you.',
  },
  '/digital-marketing': {
    title: 'Digital Marketing for Small Business | BookingBob',
    description:
      'Search, local listings, social content and advertising that help the right customers find you and get in touch.',
  },
  '/pricing': {
    title: 'Website, AI & Marketing Pricing | BookingBob',
    description:
      'Websites start at $699. AI automation and digital marketing are quoted around your business. See what shapes the price.',
  },
  '/why-bookingbob': {
    title: 'Why BookingBob: One Team for Web, AI & Marketing',
    description:
      'Your website, your customer service and your marketing from one team, so your business looks as good online as it is in person.',
  },
} as const

export type Path = keyof typeof PAGES
