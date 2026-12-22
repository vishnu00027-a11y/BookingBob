import { anchor } from '../lib/scroll'
import { useProgress } from '../lib/fx'
import BobMark from './BobMark'
import Clip from './Clip'

export default function Hero() {
  const wall = useProgress<HTMLDivElement>()
  return (
    <section id="top" className="hero">
      <div className="hero__copy wrap">
        <h1 className="hero__title">Your business is better than your website makes it look.</h1>
        <p className="hero__sub">
          Make sure your online presence reflects the quality of your work. We build modern websites, automate customer
          interactions with AI, and help businesses grow through digital marketing.
        </p>
        <p className="hero__price">Websites starting at $699.</p>
        <div className="hero__ctas">
          <a className="btn btn--main" {...anchor('contact')}>
            Get Started
          </a>
          <a className="btn btn--line" {...anchor('services')}>
            Explore Services
          </a>
        </div>
      </div>
      {/* a wall of finished websites, all moving; the rows slide apart as you scroll */}
      <div className="wall" ref={wall}>
        <div className="wall__tilt">
          <Clip name="row-1" className="wall__row" eager />
          <Clip name="row-2" className="wall__row wall__row--back" eager />
        </div>
      </div>
      <BobMark id="hero" hello="Hi, I’m Bob!" />
    </section>
  )
}
