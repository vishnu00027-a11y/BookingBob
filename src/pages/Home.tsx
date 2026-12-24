import Hero from '../components/Hero'
import Value from '../components/Value'
import Services from '../components/Services'
import Projects from '../components/Projects'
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
      <Projects />
      <Why />
      <Pricing />
      {TESTIMONIALS.length > 0 && <Testimonials />}
      <Contact />
    </>
  )
}
