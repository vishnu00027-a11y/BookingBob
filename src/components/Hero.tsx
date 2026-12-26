import { anchor } from '../lib/scroll'
import { DEAL, REGULAR, useOffer } from '../offer'
import BobMark from './BobMark'
import { Wall } from './Visuals'

export default function Hero() {
  const { live } = useOffer()
  return (
    <section id="top" className="hero">
      <div className="hero__copy wrap">
        <h1 className="hero__title">Your business is better than your website makes it look.</h1>
        <p className="hero__sub">
          Make sure your online presence reflects the quality of your work. We build modern websites, automate customer
          interactions with AI, and help businesses grow through digital marketing.
        </p>
        <p className="hero__price">Websites starting at {live ? `${DEAL} for new customers` : REGULAR}.</p>
        <div className="hero__ctas">
          <a className="btn btn--main" {...anchor('contact')}>
            Get Started
          </a>
          <a className="btn btn--line" {...anchor('services')}>
            Explore Services
          </a>
        </div>
      </div>
      <Wall rows={['wall-3', 'wall-4']} eager />
      <BobMark id="hero" hello="Hi, I’m Bob!" />
    </section>
  )
}
