import { Cta, Faq, PageHero, PageLink, Points, Row } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Fan, Line, Spread } from '../components/Visuals'
import { anchor } from '../lib/scroll'

const ASK = [
  'Can I see websites you’ve made?',
  'What exactly is included in the price?',
  'Who writes the words?',
  'What will I pay every month after launch?',
  'What happens if I want to change something later?',
]

export default function WhyPage() {
  return (
    <>
      <PageHero
        title="Good businesses deserve to look it."
        sub="Plenty of great businesses lose customers to worse ones with better websites. BookingBob exists to fix that."
        hello="Nice to see you here!"
        actions={
          <>
            <Cta>Get Started</Cta>
            <a className="btn btn--line" {...anchor('ask')}>
              What to Ask Us
            </a>
          </>
        }
      >
        <Spread clips={['dentist', 'odaline', 'valmora', 'dough', 'climate']} />
      </PageHero>
      <section className="block">
        <div className="wrap value__end">
          <BobMark id="line" job="value" />
          <Line>You’re great at what you do. Our job is to make that obvious to someone who has never met you.</Line>
        </div>
      </section>
      <Points
        title="What working with us is like."
        items={[
          { title: 'Plain language.', body: 'No jargon and no forty-page proposals. If something needs explaining, we explain it.' },
          { title: 'One team.', body: 'Your website, your customer service and your marketing fit together, because the same people plan them.' },
          { title: 'Your business first.', body: 'We start with what you sell and who buys it. Colors come later.' },
          { title: 'Honest advice.', body: 'If you don’t need something, we’ll say so. Even if we sell it.' },
          { title: 'You see it early.', body: 'You look at real pages while there’s still time to change them.' },
          { title: 'Less overhead.', body: 'You pay for the work, not for account managers and meeting rooms.' },
        ]}
      />
      <section className="why" id="ask">
        <div className="wrap head" data-in>
          <h2 className="h2">Ask these before you hire anyone.</h2>
          <p className="lead">Including us. A good answer to all five is worth more than any sales pitch.</p>
        </div>
        <div className="night night--ask wrap">
          <ol>
            {ASK.map((q) => (
              <li key={q} data-in>
                <p>{q}</p>
              </li>
            ))}
          </ol>
          <BobMark id="ask" job="think" place="night" />
        </div>
      </section>
      <Row
        id="together"
        job="desk"
        title="Four services. One goal."
        body="Marketing brings people in. Your website convinces them. An app keeps them close. AI makes sure nobody waits for an answer. Start with any one of them."
      >
        <Fan clips={['morello', 'butterly', 'agrumi']} />
      </Row>
      <div className="wrap links" data-in>
        <PageLink page="/websites">Websites</PageLink>
        <PageLink page="/app-development">Apps</PageLink>
        <PageLink page="/ai-automation">AI Automation</PageLink>
        <PageLink page="/digital-marketing">Digital Marketing</PageLink>
      </div>
      <Faq
        items={[
          { q: 'What is BookingBob?', a: 'BookingBob is a team that builds websites and apps, sets up AI customer service assistants and runs digital marketing for small and growing businesses. Websites start at $1,399, or $699 with our new customer offer. Apps, AI and marketing are quoted around your business.' },
          { q: 'What kind of businesses do you work with?', a: 'Small and growing ones: shops, restaurants, trades, studios, clinics, online stores. If customers look you up before they buy, we can help.' },
          { q: 'Do I have to take every service?', a: 'No. Most people start with one. The others are there when they make sense.' },
          { q: 'I’m not good with technology. Is that a problem?', a: 'Not at all. You explain your business, we handle the technical part and tell you in plain words what you need to know.' },
          { q: 'Who is Bob?', a: 'Our builder. He has been walking next to you this whole time. Click him, he waves.' },
        ]}
      />
      <Contact title="Let’s make it obvious." lead="Tell us what you do. We’ll show you how it could look." />
    </>
  )
}
