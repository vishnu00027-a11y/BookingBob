import { to } from '../lib/route'
import { Cta, Dark, Faq, PageHero, Points, Row, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Line, Phone, Phones } from '../components/Visuals'

export default function Apps() {
  return (
    <>
      <PageHero
        title="Your business, one tap away."
        sub="We design and build apps your customers understand the first time they open them. For iPhone, Android or both."
        job="point"
        hello="Go on, tap something!"
        actions={
          <>
            <Cta service="app">Get Your Quote</Cta>
            <a className="btn btn--line" {...to('/pricing')}>
              See Pricing
            </a>
          </>
        }
      >
        <Phones />
      </PageHero>
      <Points
        title="What makes people keep an app."
        items={[
          { title: 'It does one job well.', body: 'Book, order, track, learn. We find the reason people open it and build around that.' },
          { title: 'It feels obvious.', body: 'Nobody reads instructions. Every screen shows what to do next.' },
          { title: 'It has character.', body: 'Your colors, your voice, small moments that make someone smile.' },
          { title: 'It’s quick.', body: 'Screens react the moment they’re touched, even on an older phone.' },
          { title: 'It remembers.', body: 'Favorites, past orders and progress are right where people left them.' },
          { title: 'It stays in touch.', body: 'Helpful notifications, sent only when there’s something worth saying.' },
        ]}
      />
      <Row
        id="character"
        job="desk"
        title="Made to be opened again tomorrow."
        body="Most apps are tried once and forgotten. So we design the second visit as carefully as the first: something to finish, something to look forward to, and nothing in the way."
      >
        <div className="phones phones--one">
          <Phone name="pip" />
        </div>
      </Row>
      <Dark title="Do you even need an app?" lead="Sometimes a good website does the job for less. An app makes sense when customers come back often, when you want to reach them on their phone, or when it needs the camera, location or to work offline.">
        <div className="wrap value__end">
          <BobMark id="line" job="think" place="value" />
          <Line>If a website would serve you better, we’ll tell you before you spend a dollar on an app.</Line>
        </div>
      </Dark>
      <Steps
        title="From idea to app store."
        lead="You don’t need a finished plan. A problem worth solving is enough."
        job="robot"
        items={[
          { title: 'We find the core.', body: 'Who it’s for, what they want to get done, and what can wait for version two.' },
          { title: 'You tap through it.', body: 'A clickable version on your own phone, before we build anything for real.' },
          { title: 'We build in stages.', body: 'You try each part as it’s ready, so there are no surprises at the end.' },
          { title: 'We test it.', body: 'On different phones, with slow connections, and with people who’ve never seen it.' },
          { title: 'It goes live.', body: 'We prepare the store pages and take it through Apple’s and Google’s review with you.' },
        ]}
      />
      <Faq
        items={[
          { q: 'What does an app cost?', a: 'It depends on the number of screens, whether you need iPhone, Android or both, and what it connects to. Tell us the idea and you’ll get a written quote before any work starts.' },
          { q: 'iPhone or Android first?', a: 'Often both, because much of the work can be shared. If your budget only allows one, we look at what your customers use and start there.' },
          { q: 'Can the app work with my website?', a: 'Yes. Bookings, products and customer accounts can be shared, so you only update things in one place.' },
          { q: 'What happens after launch?', a: 'Phones and app stores change every year, so an app needs updates now and then. We can look after it for you, and your quote lists what that costs.' },
          { q: 'Are there ongoing costs?', a: 'Apple and Google charge for a developer account, and an app that stores data needs hosting. We list both in your quote.' },
        ]}
      />
      <Contact title="Tell us your app idea." lead="One sentence is enough to start. We’ll come back with questions, a price and a plan." />
    </>
  )
}
