import BobMark from './BobMark'
import { Film, Line } from './Visuals'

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
      <Film name="soldout" />
      <div className="wrap value__end">
        <BobMark id="value" />
        <Line>{LINE}</Line>
      </div>
    </section>
  )
}
