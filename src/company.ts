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
