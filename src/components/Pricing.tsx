import { anchor } from '../lib/scroll'
import BobMark from './BobMark'
import { PriceWindow } from './Visuals'

export default function Pricing() {
  return (
    <section id="pricing" className="pricing">
      <div className="wrap head" data-in>
        <h2 className="h2">A better website starts at $699.</h2>
        <p className="lead">Professional website solutions without the unnecessary agency overhead.</p>
      </div>
      <PriceWindow />
      <div className="wrap price__foot" data-in>
        <p className="lead">Custom pricing based on your business and project requirements.</p>
        <a className="btn btn--main" {...anchor('contact')}>
          Get Your Quote
        </a>
      </div>
      <BobMark id="pricing" point={-1} />
    </section>
  )
}
