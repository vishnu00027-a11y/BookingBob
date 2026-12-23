export const SITE = 'https://bookingbob.store'

/** Every page of the site: its address, and what search engines and link previews show. */
export const PAGES = {
  '/': {
    title: 'BookingBob: Websites, AI Automation & Digital Marketing',
    description:
      'Websites, AI customer service and digital marketing for small businesses that want to look as good online as they are. Websites start at $1,399, or $699 for new customers.',
  },
  '/websites': {
    title: 'Small Business Website Design | BookingBob',
    description:
      'Websites designed around your business, written to be understood and built to work on every phone. From $1,399, or $699 for new customers.',
  },
  '/app-development': {
    title: 'App Development for Small Business | BookingBob',
    description:
      'iPhone and Android apps designed and built for small businesses: easy to understand, enjoyable to use and ready for the app stores.',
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
      'Websites start at $1,399, or $699 for new customers. Apps, AI automation and digital marketing are quoted around your business. See what’s included and what shapes the price.',
  },
  '/why-bookingbob': {
    title: 'Why BookingBob: One Team for Web, AI & Marketing',
    description:
      'Your website, your customer service and your marketing from one team, so your business looks as good online as it is in person.',
  },
  '/about': {
    title: 'About Us | BookingBob',
    description:
      'BookingBob is a US-based team building websites and apps, AI customer service and digital marketing for small and growing businesses.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | BookingBob',
    description: 'What BookingBob collects when you visit the site or contact us, why, who helps us handle it, and what you can ask of us.',
  },
} as const

export type Path = keyof typeof PAGES
