import { Cta, Dark, Faq, PageHero, Points, Row, Steps } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Campaign, Search } from '../components/Visuals'
import { useProgress } from '../lib/fx'
import { to } from '../lib/route'

/** the way from stranger to customer, each step filling as it scrolls in */
function Way() {
  const ref = useProgress<HTMLDivElement>()
  return (
    <div className="way wrap" ref={ref}>
      <ol>
        {[
          ['Seen', 'You show up where they’re looking.'],
          ['Trusted', 'What they find looks right and answers their question.'],
          ['Contacted', 'One clear step, and they’re talking to you.'],
        ].map(([w, b], i) => (
          <li key={w} style={{ '--i': i } as React.CSSProperties}>
            <b>{w}</b>
            <p>{b}</p>
          </li>
        ))}
      </ol>
      <BobMark id="way" job="point" place="night" point={-1} />
    </div>
  )
}

export default function Marketing() {
  return (
    <>
      <PageHero
        title="Be the business people find first."
        sub="Search, social and advertising that work together, so the right customers see you, remember you and get in touch."
        hello="Let’s get you noticed!"
        actions={
          <>
            <Cta service="marketing">Get Your Quote</Cta>
            <a className="btn btn--line" {...to('/pricing')}>
              See Pricing
            </a>
          </>
        }
      >
        <Campaign />
      </PageHero>
      <Row
        id="search"
        job="point"
        title="There when they’re looking."
        body="Someone nearby is searching for what you do right now. We improve your website and your business listing so your name comes up, and gives them a reason to click."
      >
        <Search site="hifire-menu-hd" />
      </Row>
      <Points
        title="The right mix for your business."
        lead="You don’t need to be everywhere. You need to be where your customers are."
        items={[
          { title: 'Search.', body: 'Pages built around the words your customers type, and a website Google can read.' },
          { title: 'Local listings.', body: 'Your Google Business Profile complete and up to date, with photos, hours and services.' },
          { title: 'Social content.', body: 'Posts that show your real work, in one consistent look, planned ahead.' },
          { title: 'Advertising.', body: 'Campaigns with a clear goal and a budget you set, aimed at people likely to buy.' },
          { title: 'Email.', body: 'A good reason to come back for the customers you already have.' },
          { title: 'Reports you can read.', body: 'What we did, what it brought in and what we’d do next. In plain words.' },
        ]}
      />
      <Dark title="Likes don’t pay the bills." lead="So we don’t plan around them. Everything we do has one job: to move someone closer to becoming your customer.">
        <Way />
      </Dark>
      <Steps
        title="Small steps. Honest numbers."
        lead="We start with what matters most, then follow what works."
        items={[
          { title: 'We look at where you stand.', body: 'How you appear in search, on maps and on social media today, and who you’re up against.' },
          { title: 'We choose the channels.', body: 'Based on your customers and your budget. Often that means fewer channels, done properly.' },
          { title: 'We make and publish.', body: 'Pages, posts and ads in your look, with your approval before anything goes out.' },
          { title: 'We measure and adjust.', body: 'More of what brings enquiries, less of what doesn’t.' },
        ]}
      />
      <Faq
        items={[
          { q: 'Can you get me to the top of Google?', a: 'Nobody can promise that, and be careful with anyone who does. What we can do is make your website and listing the clearest, most useful answer to what people search for.' },
          { q: 'How soon will I see results?', a: 'Ads can bring visitors within days. Search takes longer, usually months, but keeps working after you stop paying for clicks.' },
          { q: 'How much should I spend on ads?', a: 'Start with an amount you’re comfortable testing. You set the limit, you pay the platform directly, and we only suggest raising it when it’s working.' },
          { q: 'Do I need a new website first?', a: 'Not always. But if visitors leave your current site without contacting you, fixing that first makes every ad and post worth more.' },
          { q: 'Can I start with just one thing?', a: 'Yes. For many local businesses the best start is a complete Google Business Profile and one good page.' },
        ]}
      />
      <Contact title="Your next customer is already searching." lead="Tell us about your business. We’ll tell you where we’d start." />
    </>
  )
}
