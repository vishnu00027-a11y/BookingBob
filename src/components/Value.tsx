import BobMark from './BobMark'
import Clip from './Clip'
import { Line } from './Visuals'

const LINE = 'Your work might be exceptional. Your online presence needs to show it.'

export default function Value() {
  return (
    <section id="value" className="value">
      <div className="wrap head" data-in>
        <h2 className="h2">First impressions win customers.</h2>
        <p className="lead">
          Customers judge businesses by what they see online. An outdated website, poor presentation, or a frustrating
          experience can make potential customers walk away before they ever contact you.
        </p>
      </div>
      <div className="wrap value__pair">
        <div className="framed" data-in>
          <Clip name="soldout" />
        </div>
        <Line>{LINE}</Line>
        <BobMark id="value" place="pair" point={-1} />
      </div>
    </section>
  )
}
