import { useProgress } from '../lib/fx'
import BobMark from './BobMark'
import Clip from './Clip'
import { Line } from './Visuals'

const LINE = 'Your work might be exceptional. Your online presence needs to show it.'

export default function Value() {
  const film = useProgress<HTMLDivElement>()
  return (
    <section id="value" className="value">
      <div className="wrap head" data-in>
        <h2 className="h2">First impressions win customers.</h2>
        <p className="lead">
          Customers judge businesses by what they see online. An outdated website, poor presentation, or a frustrating
          experience can make potential customers walk away before they ever contact you.
        </p>
      </div>
      {/* grows to the full width of the window as it scrolls in */}
      <div className="film" ref={film}>
        <Clip name="soldout" />
      </div>
      <div className="wrap value__end">
        <BobMark id="value" />
        <Line>{LINE}</Line>
      </div>
    </section>
  )
}
