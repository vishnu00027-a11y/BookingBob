import { Cta, Faq, Points, Row, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import { InspectForm, Report } from '../components/Inspect'

/** Where the "Bob inspected this website" ad lands: the form comes first */
export default function InspectionPage() {
  return (
    <>
      <section id="top" className="hero inspect">
        <div className="inspect__grid wrap">
          <div className="inspect__copy">
            <h1 className="hero__title">Get your free website inspection.</h1>
            <p className="hero__sub">Send Bob your link. He’ll look it over and tell you what to fix first.</p>
            <BobMark id="contact" job="hero" place="inspect" hello="Send me your link!" />
          </div>
          <div id="contact" className="inspect__form">
            <InspectForm />
          </div>
        </div>
      </section>
      <Points
        title="What Bob checks."
        lead="The things your customers notice before they decide."
        items={[
          { title: 'Does it open fast?', body: 'People leave a page that keeps them waiting, and you paid for some of those visits.' },
          { title: 'Is it easy to call you?', body: 'Your number, your address and your hours should never take a search.' },
          { title: 'Does it look like you?', body: 'If your name could be swapped for a competitor’s, the site isn’t doing its job.' },
          { title: 'Do the buttons work?', body: 'Every link, every form, every “Book Now”. We press them all.' },
          { title: 'Does it work on a phone?', body: 'Text you can read, buttons you can hit and nothing hanging off the edge.' },
          { title: 'Can Google understand it?', body: 'Clear titles and real words about what you do and where you do it.' },
        ]}
      />
      <Row
        id="report"
        job="point"
        title="You’ll know what to fix first."
        body="Not a forty-page audit. A short list in plain words: what works, what doesn’t, and the one thing we’d fix before anything else."
      >
        <Report />
      </Row>
      <Steps
        title="How it works."
        items={[
          { title: 'Send your link.', body: 'Your website, your business name and an email address. That’s all we need.' },
          { title: 'We look it over.', body: 'On a phone and on a computer, the way a new customer would.' },
          { title: 'You get the list.', body: 'By email. Fix it yourself, pass it to whoever looks after your site, or ask us.' },
        ]}
      />
      <Faq
        items={[
          { q: 'Is it really free?', a: 'Yes. We don’t ask for payment details, and you don’t have to buy anything.' },
          { q: 'What’s in it for you?', a: 'Some people read the list and ask us to do the work. If you don’t, the list is still yours.' },
          { q: 'Do you need my password?', a: 'No. We only look at what your customers can see, and we never change anything on your website.' },
          { q: 'What if I don’t have a website yet?', a: 'Then there’s nothing to inspect, and we can start fresh. Websites start at $1,399, or $699 with our new customer offer.' },
        ]}
      />
      <section className="contact inspect__end">
        <div className="wrap head" data-in>
          <h2 className="h2">How would yours do?</h2>
          <p className="lead">There’s one way to find out.</p>
          <Cta>Send Your Link</Cta>
        </div>
        <BobMark id="end" job="value" place="end" />
      </section>
    </>
  )
}
