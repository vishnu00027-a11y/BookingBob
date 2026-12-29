import { to } from '../lib/route'
import { Cta, Dark, Faq, PageHero, Points, Row, Steps } from '../components/Blocks'
import { DEAL, REGULAR, useOffer } from '../offer'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Film, Reel, Screens, Shots, Spread, Wall } from '../components/Visuals'

export default function Websites() {
  const { live } = useOffer()
  return (
    <>
      <PageHero
        title="A website as good as the work you do."
        sub="We design and build websites that explain what you offer in seconds, look right on every screen, and make getting in touch the easy next step."
        note={live ? `Starting at ${DEAL} for new customers.` : `Starting at ${REGULAR}.`}
        hello="Have a look around!"
        actions={
          <>
            <Cta service="website">Get Your Quote</Cta>
            <a className="btn btn--line" {...to('/pricing')}>
              See Pricing
            </a>
          </>
        }
      >
        <Spread clips={['odaline', 'hifire-hd', 'splash', 'valmora', 'deepfrost']} />
      </PageHero>
      <Film name="aera-film" />
      <Points
        title="Everything a good website has to get right."
        items={[
          { title: 'A design that is yours.', body: 'Your colors, your photos, your character. Not a theme that three competitors also use.' },
          { title: 'Words that do the selling.', body: 'What you do, who it’s for and why you: clear before anyone starts to scroll.' },
          { title: 'Quick to load.', body: 'People leave slow pages. We keep yours light, on office Wi‑Fi and on one bar of signal.' },
          { title: 'Easy to act on.', body: 'Call, book, ask or buy. The next step is always in sight, and it always works.' },
          { title: 'Ready for search.', body: 'Clean structure, page titles and descriptions that help Google understand your business.' },
          { title: 'Room to grow.', body: 'Start with what you need today. Add pages, bookings or a shop when you’re ready.' },
        ]}
      />
      <section className="block">
        <div className="wrap head" data-in>
          <h2 className="h2">No two look alike.</h2>
          <p className="lead">A restaurant, a jeweler and a fashion label shouldn’t share a layout. Each site takes its look from the business behind it.</p>
        </div>
        <Shots clips={['brww', 'mire-hd', 'gold', 'tabiji-hd', 'maison', 'hushfall-hd']} />
        <Wall rows={['hero-3', 'hero-4']} />
      </section>
      <Row
        id="screens"
        job="desk"
        title="Made for the phone in their hand."
        body="Many customers will only ever see your website on a phone. So we don’t shrink a desktop page to fit. We design the small screen with the same care as the big one."
      >
        <Screens />
      </Row>
      <Dark
        title="Nobody remembers a template."
        lead="When every business in town uses the same layout, customers compare prices. When yours stands out, they compare everyone else to you."
      >
        <Reel clips={['agrumi', 'plumb', 'last-train', 'soft-cycle', 'dentist', 'butterly', 'village', 'aera-hd', 'gelato', 'morello']}>
          <BobMark id="reel" job="why" />
        </Reel>
      </Dark>
      <Steps
        title="From first call to live website."
        lead="You know your business. We know websites. Here’s how the two meet."
        job="robot"
        items={[
          { title: 'We listen.', body: 'You tell us what you do, who your customers are, and what should happen when they visit.' },
          { title: 'We plan and write.', body: 'We decide what each page has to achieve, then draft the words and the structure.' },
          { title: 'You see the design.', body: 'Real pages, not sketches. You tell us what feels right and what doesn’t, and we refine it.' },
          { title: 'We build and test.', body: 'On phones, tablets and computers. Every form, every button, every link.' },
          { title: 'You go live.', body: 'You give the final OK. We connect your address and put the site online.' },
        ]}
      />
      <Faq
        items={[
          { q: 'What does a website cost?', a: 'Websites start at $1,399, or $699 with our new customer offer. That’s a professionally designed website for a business with straightforward needs. The final price depends on the number of pages, the content and any extra features. You’ll know it before we start.' },
          { q: 'I already have a website. Can you improve it?', a: 'Yes. Send us the address in the form below. Sometimes a redesign is right, and sometimes a few focused changes do more. We’ll tell you which we’d choose.' },
          { q: 'Do I need to write the text and find photos?', a: 'No, but your knowledge helps. We ask the right questions and turn your answers into copy. If you have good photos of your work, use them: nothing is more convincing.' },
          { q: 'How long does it take?', a: 'It depends on the size of the site and how quickly we get your details and feedback. Your quote comes with a timeline, so you can plan around it.' },
          { q: 'Can you add online booking or a shop?', a: 'Yes. Both can be part of the first version or added later. Mention it in the form, so your quote includes it.' },
        ]}
      />
      <Contact title="Let’s build the website your work deserves." lead="Tell us about your business. We’ll come back with ideas, a price and a timeline." />
    </>
  )
}
