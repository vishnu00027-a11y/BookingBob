const WORDS = [
  'Direct Booking',
  'Zero Marketplace Fees',
  'Custom Websites',
  'Automated Deposits & Reminders',
  'AI Front Desk',
  'Built for US Service Pros',
]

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
