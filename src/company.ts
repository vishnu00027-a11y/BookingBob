/**
 * How to reach BookingBob, as shown in the footer, beside the form, in the
 * privacy policy and to search engines (seo.ts). Where enquiries are sent is
 * set in api/contact.ts.
 */
export const CONTACT_EMAIL = 'hello@bookingbob.store'
export const PHONE = '+1 773 541 4445'
export const PHONE_LINK = `tel:${PHONE.replaceAll(' ', '')}`
export const ADDRESS = {
  street: 'River Point, 17th Floor, 444 W Lake St',
  city: 'Chicago',
  state: 'IL',
  zip: '60606',
}
/** as written on an envelope */
export const ADDRESS_LINES = [ADDRESS.street, `${ADDRESS.city}, ${ADDRESS.state} ${ADDRESS.zip}`]

/** who owns and runs BookingBob, as the About page says */
export const OPERATOR = 'Shivank Tech Solutions'
/** where that business is registered, as on its GST certificate */
export const REGISTERED_ADDRESS = 'Ground Floor, Shivank Tech, Bus Stand, SH 67, Chausa Main Road, Chausa, Madhepura, Bihar 852213, India'

/** our own social pages, linked in the footer */
export const SOCIALS = [
  { name: 'Instagram', url: 'https://www.instagram.com/bookingbob/' },
  { name: 'Facebook', url: 'https://www.facebook.com/Bookingbob/' },
] as const
/** official profiles elsewhere: search engines and AI use them to tell us from others with the same name. Real, public pages only */
export const PROFILES = [...SOCIALS.map((s) => s.url), 'https://www.trustpilot.com/review/bookingbob.store']
/** said to search engines and AI (seo.ts), and answered in full on the About page */
export const NOT_TO_CONFUSE =
  'BookingBob (getbookingbob.com) is a web design, AI customer service and digital marketing agency. It is not a travel or hotel booking company, and is not connected to the hotel-savings startup founded in 2016 or the travel website that use the same name.'
