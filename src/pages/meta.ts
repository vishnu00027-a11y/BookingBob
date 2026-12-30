export const SITE = 'https://getbookingbob.com'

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
      'An assistant that answers calls and messages, captures leads and offers appointment times, day and night, and passes the rest to you.',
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
  '/live-projects': {
    title: 'Live Projects: What We’re Building Now | BookingBob',
    description:
      'What we’re working on right now: a job community, a document app, a 3D browser game and a 3D Los Angeles you can walk through. See the ideas and the technology inside, and try them as they grow.',
  },
  '/free-inspection': {
    title: 'Free Website Inspection | BookingBob',
    description:
      'Send us your link. We’ll look over your website the way a new customer would, and tell you in plain words what works, what doesn’t and what to fix first. Free.',
  },
  '/missed-calls': {
    title: 'Missed Calls? Bob Answers for You | BookingBob',
    description:
      'Bob is a virtual assistant that answers your calls and messages, books the job and follows up on quotes while you’re busy, asleep or with a customer.',
  },
  '/about': {
    title: 'About BookingBob: Web, AI Automation & Marketing',
    description:
      'BookingBob brings website design and development, AI customer service automation and digital marketing together under one roof. Operated by Shivank Tech Solutions.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | BookingBob',
    description: 'What information BookingBob collects, how we use it, when we may share it, and the choices available to you. BookingBob is operated by Shivank Tech Solutions.',
  },
  '/terms': {
    title: 'Terms and Conditions | BookingBob',
    description: 'How quotes, payments, changes and ownership work when you hire BookingBob for a website, an app, AI customer service or digital marketing.',
  },
  '/refund-policy': {
    title: 'Cancellation and Refund Policy | BookingBob',
    description: 'How to cancel a BookingBob project and what you get back: the whole deposit before design work starts, and the unused part after that.',
  },
} as const

export type Path = keyof typeof PAGES
