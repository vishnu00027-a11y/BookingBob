import { Cta, Faq, PageHero, PageLink, Points, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Line, PriceWindow } from '../components/Visuals'
import { anchor } from '../lib/scroll'
import type { Path } from './meta'

const OFFERS: { name: string; price: string; list: string[]; page: Path; link: string }[] = [
  {
    name: 'Website',
    price: 'From $699',
    list: ['Design made for your business', 'Copy that explains what you do', 'Phone, tablet and desktop', 'Contact form and search basics'],
    page: '/websites',
    link: 'About our websites',
  },
  {
    name: 'AI automation',
    price: 'Custom quote',
    list: ['Assistant for your website', 'Trained on your own answers', 'Leads saved and sent to you', 'Handover to a person'],
    page: '/ai-automation',
    link: 'About AI automation',
  },
  {
    name: 'Digital marketing',
    price: 'Custom quote',
    list: ['Search and local listings', 'Social content', 'Ad campaigns, budget set by you', 'Reports in plain words'],
    page: '/digital-marketing',
    link: 'About marketing',
  },
]

export default function PricingPage() {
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
          <PriceWindow />
        </div>
      </PageHero>
      <section className="block" id="offers">
        <div className="wrap head" data-in>
          <h2 className="h2">Take one. Or let them work together.</h2>
        </div>
        <div className="floor">
          <ul className="offers wrap">
            {OFFERS.map((o) => (
              <li key={o.name} data-in>
                <h3>{o.name}</h3>
                <p className="offers__price">{o.price}</p>
                <ul>
                  {o.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
                <PageLink page={o.page}>{o.link}</PageLink>
              </li>
            ))}
          </ul>
          <BobMark id="offers" job="point" place="floor" point={-1} />
        </div>
      </section>
      <Points
        title="What moves the price."
        lead="No mystery. These are the things that make a project bigger or smaller."
        items={[
          { title: 'Number of pages.', body: 'One strong page can be enough. Ten need more design, more writing and more testing.' },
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
          { q: 'Why “starting at” $699?', a: 'Because businesses are different. $699 is where a website with straightforward needs begins. More pages or features add to it, and we agree on the total before any work starts.' },
          { q: 'Are there ongoing costs?', a: 'Every website needs a web address and hosting, and those are paid monthly or yearly. AI tools and advertising have their own running costs too. We list them in your quote.' },
          { q: 'What if I need something halfway through?', a: 'Tell us. We’ll say what it adds to the price and the schedule, and you decide before we build it.' },
          { q: 'Is it cheaper to take several services together?', a: 'It can be, because we only have to get to know your business once. Tick everything you’re interested in and we’ll quote both ways.' },
        ]}
      />
      <Contact title="Find out what yours would cost." lead="A minute of your time now. A clear answer from us." />
    </>
  )
}
