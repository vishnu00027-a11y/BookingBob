import { useProgress } from '../lib/fx'
import BobMark from './BobMark'
import Clip from './Clip'

const LINE = 'Your work might be exceptional. Your online presence needs to show it.'

export default function Value() {
  const film = useProgress<HTMLDivElement>()
  const line = useProgress<HTMLParagraphElement>()
  const words = LINE.split(' ')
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
        {/* lights up word by word */}
        <p className="value__line" ref={line} aria-label={LINE}>
          {words.map((w, i) => (
            <span key={i} style={{ '--i': i / words.length } as React.CSSProperties} aria-hidden>
              {w}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
