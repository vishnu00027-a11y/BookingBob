import QuickForm from './QuickForm'

/** Asks for a website to inspect */
export function InspectForm() {
  return (
    <QuickForm
      service="Free website inspection"
      button="Inspect It Free"
      needsLink="Bob needs a website to inspect."
      bobSays="I’m on it!"
      done={({ business, link, email }) => ({
        title: 'Bob has your link!',
        body: (
          <>
            Thanks, {business}. We’ll look over {link} and send what we find to <strong>{email}</strong>.
          </>
        ),
      })}
    />
  )
}

const FOUND: [string, boolean][] = [
  ['Does it open fast?', true],
  ['Is it easy to call you?', false],
  ['Does it look like you?', true],
  ['Do the buttons work?', true],
]

/** What comes back: the report from the ad, clearly marked as an example */
export function Report() {
  return (
    <figure className="report" data-in>
      <div>
        <h3>Website inspection</h3>
        <p>yourbusiness.com</p>
        <ul>
          {FOUND.map(([check, ok]) => (
            <li key={check}>
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" role="img" aria-label={ok ? 'Passed' : 'Failed'}>
                <rect x="1.25" y="1.25" width="23.5" height="23.5" rx="6.5" stroke="var(--ink)" strokeWidth="2" />
                <path d={ok ? 'M7 13.5l4.2 4.3L19.5 8' : 'M8 8l10 10M18 8L8 18'} stroke={ok ? '#1a8f4c' : 'var(--error)'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {check}
            </li>
          ))}
        </ul>
        <p className="report__first">
          <strong>Fix first:</strong> put your phone number at the top, where a thumb can reach it.
        </p>
      </div>
      <figcaption>An example. Yours will be about your website.</figcaption>
    </figure>
  )
}
