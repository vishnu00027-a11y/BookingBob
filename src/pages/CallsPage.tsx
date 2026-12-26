import { Cta, Dark, Faq, Points, Row, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import { Talk, Twice, TwoPhones } from '../components/Calls'
import { ContactFrame } from '../components/Contact'
import QuickForm from '../components/QuickForm'
import { anchor } from '../lib/scroll'

/** Where the "with Bob, without Bob" reels land: the missed call first, then the same call with Bob */
export default function CallsPage() {
  return (
    <>
      <section id="top" className="hero inspect calls">
        <div className="inspect__grid wrap">
          <div className="inspect__copy">
            <h1 className="hero__title">When you can’t answer, Bob does.</h1>
            <p className="hero__sub">
              Bob is a virtual assistant for your business. He answers your calls and messages and books the job, while you’re working, asleep or with a customer.
            </p>
            <div className="hero__ctas">
              <Cta>Get Bob</Cta>
              <a className="btn btn--line" {...anchor('how')}>
                See How It Works
              </a>
            </div>
            <BobMark id="calls-hero" job="hero" place="inspect" hello="I’ll get that!" />
          </div>
          <div className="inspect__form">
            <TwoPhones />
            <BobMark id="calls-phones" job="hero" place="rings" />
          </div>
        </div>
      </section>
      <Dark title="Same call. Two endings." lead="The customer doesn’t wait for you to wake up, finish the job or put down the wrench.">
        <Twice />
      </Dark>
      <Points
        title="What Bob does for you."
        job="ai"
        items={[
          { title: 'Answers your calls.', body: 'When your hands are full, your doors are closed or you’re already on the phone.' },
          { title: 'Replies to messages.', body: 'The customer gets an answer while they’re still thinking about you.' },
          { title: 'Books the job.', body: 'He asks what’s needed, offers a time and leaves the details on your phone.' },
          { title: 'Follows up on quotes.', body: 'He calls to ask if there are any questions, so a good quote isn’t forgotten.' },
          { title: 'Offers cancelled slots.', body: 'Somebody cancels? He can call another customer who’d like the time.' },
          { title: 'Knows when to stop.', body: 'If he isn’t sure, he says so, takes a name and number, and passes it to you.' },
        ]}
      />
      <div id="how">
        <Row
          id="talk"
          job="point"
          title="Your customer gets a conversation, not a beep."
          body="Bob says straight away that he’s a virtual assistant. Then he helps: he asks the right questions, answers with what you’ve told him, and finds a time."
        >
          <Talk />
        </Row>
        <Steps
          title="How you get Bob."
          lead="No software to learn. We set him up, you try him out."
          items={[
            { title: 'Tell us about your business.', body: 'What you do, when you work and what people ask when they call.' },
            { title: 'We teach Bob.', body: 'Your services, your answers, and what he must always leave to you.' },
            { title: 'You call him yourself.', body: 'Ask him anything a real customer would. We adjust him until you’re happy.' },
            { title: 'He starts answering.', body: 'You get the bookings. We check on him at first and improve what isn’t clear.' },
          ]}
        />
      </div>
      <Faq
        items={[
          { q: 'Will customers know Bob isn’t a person?', a: 'Yes. He introduces himself as a virtual assistant at the start of the call. Most people just want to know if you can help, and when.' },
          { q: 'What if he gets something wrong?', a: 'AI can make mistakes. That’s why he only uses information you’ve approved, and passes on anything he isn’t sure about.' },
          { q: 'Can Bob call my customers?', a: 'Yes, for example about a quote you sent or a time that opened up. He only calls people who have asked you for something and agreed to be called.' },
          { q: 'Can I still answer myself?', a: 'Of course. Bob is there for the calls you can’t take.' },
          { q: 'What does it cost?', a: 'You get a quote made for your business. It depends on how many calls you get and what Bob should do. AI has a running cost too, and we list that separately, so you see everything before you decide.' },
        ]}
      />
      <ContactFrame title="Let Bob get the next one." lead="Tell us where to reach you. We’ll show you how Bob would answer for your business, and what it would cost.">
        <QuickForm
          service="Bob answering calls"
          button="Get Bob"
          bobSays="Talk soon!"
          done={({ business, email }) => ({
            title: 'Bob has your message!',
            body: (
              <>
                Thanks, {business}. We’ll reply to <strong>{email}</strong>.
              </>
            ),
          })}
        />
      </ContactFrame>
    </>
  )
}
