import { Cta, Faq, PageHero, PageLink, Points, Row } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Line, Phones, Spread } from '../components/Visuals'
import { to } from '../lib/route'

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="We build what your business looks like online."
        sub="BookingBob is a US-based team that makes websites and apps, sets up AI customer service and runs digital marketing for small and growing businesses."
        hello="Welcome to the team!"
        actions={
          <>
            <Cta>Get Started</Cta>
            <a className="btn btn--line" {...to('/why-bookingbob')}>
              Why BookingBob
            </a>
          </>
        }
      >
        <Spread clips={['gelato', 'gold', 'aera', 'village', 'blendy']} />
      </PageHero>
      <section className="block">
        <div className="wrap value__end">
          <BobMark id="line" job="value" />
          <Line>Big companies have whole departments to look good online. We think a bakery should look just as good.</Line>
        </div>
      </section>
      <Points
        title="What we believe."
        items={[
          { title: 'Good work should show.', body: 'If you’re excellent at what you do, people should be able to tell before they call.' },
          { title: 'Clear beats clever.', body: 'A visitor should know what you do in seconds. Everything else comes after that.' },
          { title: 'Details are the design.', body: 'The way a button feels, how a photo is cropped, what an error says. People notice, even when they can’t say why.' },
          { title: 'Prices belong in writing.', body: 'You see what’s included and what isn’t before any work starts.' },
          { title: 'AI should help people.', body: 'It takes the repetitive questions, says that it’s AI, and hands over when a person is needed.' },
          { title: 'You stay in charge.', body: 'Nothing goes live and nothing goes out without your OK.' },
        ]}
      />
      <Row
        id="make"
        job="desk"
        title="One team, from first idea to first customer."
        body="Your website, your app, your customer service and your marketing are planned together, so they look alike, sound alike and work together. Start with one. Add the rest when it makes sense."
      >
        <Phones />
      </Row>
      <div className="wrap links" data-in>
        <PageLink page="/websites">Websites</PageLink>
        <PageLink page="/app-development">Apps</PageLink>
        <PageLink page="/ai-automation">AI Automation</PageLink>
        <PageLink page="/digital-marketing">Digital Marketing</PageLink>
      </div>
      <Faq
        items={[
          { q: 'Where are you based?', a: 'In the United States. We work online, so it doesn’t matter which town your business is in.' },
          { q: 'Who do you work with?', a: 'Small and growing businesses: shops, restaurants, trades, studios, clinics and online stores.' },
          { q: 'How do we work together?', a: 'By email and calls, whichever suits you. You see real pages and screens early, and you approve them before anything goes live.' },
          { q: 'And who is Bob?', a: 'Our builder, and the one member of the team who never leaves the site. Click him, he waves.' },
        ]}
      />
      <Contact title="Now tell us about you." lead="What you do, who you do it for, and what you’d like to change." />
    </>
  )
}
