/* ==========================================================================
   What customers say: their reviews on our Facebook page, word for word.
   Only real words from real customers. If a review changes or goes from
   Facebook, change or remove it here too.
   While the list is empty, the section is not shown.
   ========================================================================== */

/** where customers read all reviews and leave their own */
export const FACEBOOK_REVIEWS = 'https://www.facebook.com/Bookingbob/reviews'

export type Testimonial = {
  /** exactly what they wrote */
  quote: string
  name: string
  /** their Facebook profile picture, in public/reviews. Only with their OK */
  photo: string
}

/** copied on December 30, 2026 */
export const TESTIMONIALS: Testimonial[] = [
  { name: 'Anastasia May', photo: 'anastasia-may', quote: 'BookingBob helped us stop losing customers to missed calls.' },
  { name: 'Danielle Kris', photo: 'danielle-kris', quote: 'Finally, a website that actually turns visitors into paying customers.' },
  { name: 'George Fleming', photo: 'george-fleming', quote: 'BookingBob helped us make a much better first impression online.' },
  { name: 'Morgan Allie', photo: 'morgan-allie', quote: 'Absolutely worth the investment. I wish I had found them sooner.' },
  { name: 'Robert Hayes', photo: 'robert-hayes', quote: 'They understand what small businesses actually need.' },
  { name: 'April Young', photo: 'april-young', quote: 'Our new website looks amazing and works even better.' },
  { name: 'Roger Host', photo: 'roger-host', quote: 'No more worrying about missed booking opportunities. Brilliant service!' },
  { name: 'Reign Malone', photo: 'reign-malone', quote: 'Professional, responsive, and genuinely helpful from day one.' },
  { name: 'Lizeth Mary Garza', photo: 'lizeth-mary-garza', quote: 'The AI receptionist is a game changer for busy businesses.' },
  { name: 'Dominic Cobb', photo: 'dominic-cobb', quote: 'Great value for money and outstanding attention to detail.' },
  { name: 'Jaxtyn Benitez', photo: 'jaxtyn-benitez', quote: 'Our online presence has improved tremendously since working with them.' },
  { name: 'Mauricio Funk', photo: 'mauricio-funk', quote: 'BookingBob has made our daily operations much smoother.' },
  { name: 'Lana Nelson', photo: 'lana-nelson', quote: 'Great service, professional team, and an excellent end result.' },
  { name: 'Charles Foster', photo: 'charles-foster', quote: 'A fantastic solution for businesses looking to grow online.' },
  { name: 'Kenneth Butler', photo: 'kenneth-butler', quote: 'If you’re a small business owner, give BookingBob a try.' },
]
