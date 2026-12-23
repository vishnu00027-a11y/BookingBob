import { anchor } from '../lib/scroll'
import { DEAL, REGULAR } from '../offer'
import { PageLink } from './Blocks'
import BobMark from './BobMark'
import { Claim, Price, useCut } from './Deal'

export default function Pricing() {
  const cut = useCut('cut')
  const { live, stage } = cut
  return (
    <section id="pricing" className="pricing">
      <div className="wrap head" data-in>
        <h2 className="h2">A better website starts at {live && stage === 'done' ? DEAL : REGULAR}.</h2>
        <p className="lead">Professional website solutions without the unnecessary agency overhead.</p>
      </div>
      <div className="deal">
        <Price cut={cut} from="right" />
        {/* he makes the cut up here, then hops down to hand out the coupon */}
        {live && stage !== 'done' && <BobMark id="cut" job="pricing" place="cut" point={-1} />}
      </div>
      <div className="wrap price__foot">
        <Claim spot="pricing" stage={stage}>
          {stage === 'done' && <BobMark id="pricing" point={-1} />}
        </Claim>
        <p className="lead">Custom pricing based on your business and project requirements.</p>
        <PageLink page="/pricing">See how pricing works</PageLink>
        {!live && (
          <a className="btn btn--main" {...anchor('contact')}>
            Get Your Quote
          </a>
        )}
      </div>
      {!live && <BobMark id="pricing" point={-1} />}
    </section>
  )
}
