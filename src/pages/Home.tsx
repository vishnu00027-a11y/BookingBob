import Hero from '../components/Hero'
import Value from '../components/Value'
import Services from '../components/Services'
import Why from '../components/Why'
import Pricing from '../components/Pricing'
import Testimonials from '../components/Testimonials'
import Contact from '../components/Contact'
import { TESTIMONIALS } from '../testimonials'

export default function Home() {
  return (
    <>
      <Hero />
      <Value />
      <Services />
      <Why />
      <Pricing />
      {TESTIMONIALS.length > 0 && <Testimonials />}
      <Contact />
    </>
  )
}
