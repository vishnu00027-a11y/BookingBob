import { Cta, Dark, Faq, PageHero, PageLink, Points, Row, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import { Talk } from '../components/Calls'
import Contact from '../components/Contact'
import { Asks, Chat } from '../components/Visuals'
import { useProgress } from '../lib/fx'
import { to } from '../lib/route'

const NIGHT = [
  { t: '11:42 pm', b: 'A customer asks if you’re free on Friday.' },
  { t: '11:42 pm', b: 'They get an answer, and two times to choose from.' },
  { t: '11:44 pm', b: 'They pick one. Their name and number are saved.' },
  { t: '7:30 am', b: 'You wake up to a new customer.' },
]

/** one evening, lighting up line by line */
function Night() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="night wrap" ref={ref}>
      <ol>
        {NIGHT.map(({ t, b }, i) => (
          <li key={b} style={{ '--i': i } as React.CSSProperties}>
            <span>{t}</span>
            <p>{b}</p>
          </li>
        ))}
      </ol>
      <BobMark id="night" job="robot" place="night" />
    </div>
  )
}

export default function Ai() {
  return (
    <>
      <PageHero
        title="Every customer gets an answer. Right away."
        sub="An AI assistant for your calls, website and messages. It answers everyday questions, saves the details of interested customers, and hands over to you when a person is needed."
        job="robot"
        hello="Meet my new helper!"
        actions={
          <>
            <Cta service="ai">Get Your Quote</Cta>
            <a className="btn btn--line" {...to('/pricing')}>
              See Pricing
            </a>
          </>
        }
      >
        <Asks />
      </PageHero>
      <Points
        title="Less repeating yourself. More doing the work."
        items={[
          { title: 'Answers the usual questions.', body: 'Opening hours, prices, parking, delivery. The same ten questions, handled every time.' },
          { title: 'Saves every lead.', body: 'Name, contact details and what they need, collected in the conversation and sent to you.' },
          { title: 'Offers appointment times.', body: 'Connected to your calendar, it can suggest free slots and note the one they choose.' },
          { title: 'Knows when to stop.', body: 'Unusual request or unhappy customer? It says so honestly and passes the conversation to you.' },
          { title: 'Follows up.', body: 'A friendly message or call to people who asked but never replied, so good leads don’t go quiet.' },
          { title: 'Works where they are.', body: 'On the phone, on your website and in the message channels your customers already use.' },
        ]}
      />
      <Row
        id="chat"
        job="point"
        flip
        title="It sounds like you, because it learns from you."
        body="We teach the assistant with your services, your prices and the way you talk to customers. It answers from what you’ve told it, in your tone, and leaves the rest to you."
      >
        <Chat />
      </Row>
      <Row
        id="calls"
        job="ai"
        title="It answers the phone, too."
        body="When you can’t pick up, Bob does. He finds out what’s needed, books the job and leaves the details for you. He can also call back about a quote."
        link={<PageLink page="/missed-calls">See how Bob answers calls</PageLink>}
      >
        <Talk />
      </Row>
      <Dark title="You’re closed. Your customers aren’t." lead="People look for businesses in the evening, on Sundays and during your busiest hour. The first one to reply often gets the job.">
        <Night />
      </Dark>
      <Steps
        title="Set up around your business."
        lead="No software to learn. We build it, you check it."
        items={[
          { title: 'We collect the questions.', body: 'What customers ask, what you answer, and where conversations usually get stuck.' },
          { title: 'We write the rules.', body: 'What the assistant may answer, what it must never promise, and when it calls you in.' },
          { title: 'You try to break it.', body: 'Ask it anything a real customer would. We adjust it until you’re happy with the answers.' },
          { title: 'It starts work.', body: 'It goes live where your customers reach you. We check on it at first and improve what isn’t clear.' },
        ]}
      />
      <Faq
        items={[
          { q: 'Will customers know they’re talking to AI?', a: 'Yes, and they should. The assistant introduces itself as one. People don’t mind, as long as the answer is quick and useful and they can reach a person.' },
          { q: 'What if it gets something wrong?', a: 'AI can make mistakes, so we limit it to information you’ve approved and have it pass on anything it isn’t sure about. You can read the conversations and correct it at any time.' },
          { q: 'Does it replace my staff?', a: 'No. It takes the repetitive part, so the people on your team have time for the conversations that need them.' },
          { q: 'Do I need a new website for it?', a: 'Usually not. An assistant can be added to most existing websites. Send us your address and we’ll check.' },
          { q: 'What does it cost?', a: 'It depends on how many calls, channels and connections you need. AI services also have a running cost, which we list separately in your quote.' },
        ]}
      />
      <Contact title="Stop missing the customers who write first." lead="Tell us what people ask you most. We’ll show you what an assistant could take off your hands." />
    </>
  )
}
