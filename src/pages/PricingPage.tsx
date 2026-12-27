import { Cta, Faq, PageHero, Points, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Costs, Offers } from '../components/Offers'
import { Claim, Price, useCut } from '../components/Deal'
import { Line } from '../components/Visuals'
import { anchor } from '../lib/scroll'

export default function PricingPage() {
  const cut = useCut('page-hero')
  return (
    <>
      <PageHero
        title="A price that fits the job."
        sub="A small site shouldn’t cost what a big one does. Tell us what you need, and you’ll get a quote for exactly that."
        job="think"
        hello="Let me do the math!"
        actions={
          <>
            <Cta>Get Your Quote</Cta>
            <a className="btn btn--line" {...anchor('offers')}>
              What’s Included
            </a>
          </>
        }
      >
        <div className="hero__price-window">
          <Price cut={cut} from="left" />
          <Claim spot="page-hero" stage={cut.stage} />
        </div>
      </PageHero>
      <section className="block" id="offers">
        <div className="wrap head" data-in>
          <h2 className="h2">Take one. Or let them work together.</h2>
        </div>
        <Offers />
      </section>
      <section className="block">
        <div className="wrap head" data-in>
          <h2 className="h2">The whole cost, not half of it.</h2>
          <p className="lead">Some things are paid to other companies for as long as you use them. You should know about those before you start.</p>
        </div>
        <Costs />
      </section>
      <Points
        title="What moves the price."
        lead="No mystery. These are the things that make a project bigger or smaller."
        items={[
          { title: 'Pages or screens.', body: 'One strong page can be enough. Ten need more design, more writing and more testing. The same goes for screens in an app.' },
          { title: 'Your content.', body: 'If you have good text and photos, there’s less for us to create.' },
          { title: 'Extra features.', body: 'Online booking, a shop, member areas or several languages take more time to build.' },
          { title: 'Connections.', body: 'Linking a calendar, a payment service or the tools you already use.' },
          { title: 'Your deadline.', body: 'A relaxed schedule is easier to plan than a launch next week.' },
          { title: 'Ongoing work.', body: 'Marketing and AI improve with attention. How much of it is up to you.' },
        ]}
      />
      <section className="why why--line">
        <div className="wrap value__end">
          <BobMark id="line" job="value" />
          <Line>The most expensive website is the one that sends customers away.</Line>
        </div>
      </section>
      <Steps
        title="How your quote works."
        lead="Asking costs nothing."
        items={[
          { title: 'Tell us the basics.', body: 'Your business name, your email and what you need. The form takes about a minute.' },
          { title: 'We ask a few questions.', body: 'So the quote covers your project, and not somebody else’s.' },
          { title: 'You get a clear price.', body: 'What’s included, what isn’t, and any running costs, all in writing.' },
          { title: 'You decide.', body: 'Go ahead, change something, or think it over.' },
        ]}
      />
      <Faq
        items={[
          { q: 'How does the $699 offer work?', a: 'It’s for new customers, on the starting price of a website: $699 instead of our regular $1,399. Claim the coupon and send your request with the code NEWBOB50 within 24 hours of your first visit to this site. After that, the regular price applies.' },
          { q: 'Why “starting at”?', a: 'Because businesses are different. The starting price is where a website with straightforward needs begins. More pages or features add to it, and we agree on the total before any work starts.' },
          { q: 'Who owns the website when it’s done?', a: 'You do. Once it’s finished and paid for, the website is yours.' },
          { q: 'Are there ongoing costs?', a: 'Every website needs a web address and hosting, and those are paid monthly or yearly. Apps, AI tools and advertising have their own running costs too. We list them in your quote.' },
          { q: 'What does an app cost?', a: 'That depends on the number of screens, whether it’s for iPhone, Android or both, and what it connects to. Describe the idea in a sentence or two and we’ll quote it.' },
          { q: 'What if I need something halfway through?', a: 'Tell us. We’ll say what it adds to the price and the schedule, and you decide before we build it.' },
          { q: 'Is it cheaper to take several services together?', a: 'It can be, because we only have to get to know your business once. Tick everything you’re interested in and we’ll quote both ways.' },
        ]}
      />
      <Contact title="Find out what yours would cost." lead="A minute of your time now. A clear answer from us." />
    </>
  )
}
