const WORDS = ['Websites', 'Online Booking', 'AI Assistants', 'Automation', 'Built for Main Street', 'Hard Hat Zone']

/** Caution-tape marquee strip — two crossing tapes. */
export default function Tape() {
  const row = (
    <span className="tape__row">
      {WORDS.map((w) => (
        <span key={w}>
          {w} <i aria-hidden>◆</i>
        </span>
      ))}
    </span>
  )
  return (
    <div className="tapes" aria-hidden="true">
      <div className="tape tape--back">
        <div className="tape__track">{row}{row}{row}</div>
      </div>
      <div className="tape tape--front">
        <div className="tape__track">{row}{row}{row}</div>
      </div>
    </div>
  )
}
