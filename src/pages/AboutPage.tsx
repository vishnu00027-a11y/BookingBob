import type { ReactNode } from 'react'
import { Cta, Faq, PageHero, PageLink } from '../components/Blocks'
import BobMark from '../components/BobMark'
import Contact from '../components/Contact'
import { Chat, Fan, Line, Reel, Search, Spread } from '../components/Visuals'
import { CONTACT_EMAIL, PHONE } from '../company'
import { to } from '../lib/route'
import type { ServiceId } from '../lib/store'
import type { Path } from './meta'

const WHAT: { id: ServiceId; name: string; body: string; cta: string; page: Path; visual: ReactNode }[] = [
  {
    id: 'website',
    name: 'Website Design & Development',
    body: 'We design and develop professional websites that reflect the quality of your business. From your first impression to the moment a potential customer gets in touch, every part of the experience should build confidence and make taking the next step easier.',
    cta: 'Explore Website Services',
    page: '/websites',
    visual: <Fan clips={['morello', 'gold', 'kyne']} />,
  },
  {
    id: 'ai',
    name: 'AI Customer Service Automation',
    body: 'Interested customers shouldn’t have to wait hours for a response. We help businesses automate customer enquiries, capture leads, handle repetitive questions, and improve customer interactions using AI-powered solutions.',
    cta: 'Explore AI Automation',
    page: '/ai-automation',
    visual: <Chat />,
  },
  {
    id: 'marketing',
    name: 'Digital Marketing',
    body: 'A good website is only part of the equation. We help businesses improve their online visibility, reach relevant audiences, and create better opportunities to attract and convert customers through digital marketing.',
    cta: 'Explore Marketing',
    page: '/digital-marketing',
    visual: <Search site="hifire-menu-hd" />,
  },
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Better digital experiences. Better business outcomes."
        sub="BookingBob helps businesses build a stronger online presence, connect with customers, and grow without the complexity of managing multiple digital service providers."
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
        <Spread clips={['gelato', 'gold', 'last-train', 'village', 'aera-hd']} />
      </PageHero>
      <section className="block">
        <div className="wrap value__end">
          <BobMark id="line" job="value" />
          <div>
            <Line>We believe a business should be judged by the quality of its work, not held back by an outdated website, poor online presentation, or missed customer enquiries.</Line>
            <p className="lead about__after" data-in>
              That’s why we bring website design and development, AI-powered customer service automation, and digital
              marketing together under one roof.
            </p>
          </div>
        </div>
      </section>
      <section className="services">
        <div className="wrap head" data-in>
          <h2 className="h2">What We Do</h2>
        </div>
        {WHAT.map(({ id, name, body, cta, page, visual }, i) => (
          <article className={`service about__row service--${id} ${i % 2 ? 'service--flip' : ''} wrap`} key={id}>
            <div className="service__copy" data-in>
              <h3 className="h3">{name}</h3>
              <p className="lead">{body}</p>
              <PageLink page={page}>{cta}</PageLink>
            </div>
            <div className="service__visual">{visual}</div>
            <BobMark id={id} place="row" point={i % 2 ? -1 : 1} />
          </article>
        ))}
      </section>
      <section className="why">
        <div className="wrap head" data-in>
          <h2 className="h2">Why BookingBob Exists</h2>
          <p className="lead">
            Too many businesses deliver excellent services but struggle to communicate that quality online.
          </p>
          <p className="lead">
            A potential customer might never discover how good your work is if your website doesn’t inspire confidence or
            if their enquiry goes unanswered.
          </p>
        </div>
        <Reel clips={['hifire-hd', 'splash', 'valmora', 'agrumi', 'soft-cycle', 'odaline', 'dough', 'aera-hd', 'dentist']}>
          <BobMark id="why" />
        </Reel>
        <div className="wrap head about__change" data-in>
          <p className="h3">We want to change that.</p>
          <p className="lead">
            BookingBob exists to make professional digital services more accessible to growing businesses, without
            unnecessary agency overhead or complicated processes.
          </p>
        </div>
      </section>
      <section className="block">
        <div className="service about__who wrap">
          <div className="service__copy" data-in>
            <h2 className="h3">Who We Work With</h2>
            <p className="lead">
              We work with small and growing businesses, independent professionals, service providers, and established
              companies that want to improve how they present themselves and interact with customers online.
            </p>
            <p className="lead">
              Whether you need a completely new website, smarter customer service, or a more effective digital marketing
              strategy, we aim to provide practical solutions built around your business.
            </p>
          </div>
          <div className="service__visual">
            <Fan clips={['dentist', 'climate', 'brww']} />
          </div>
          <BobMark id="who" job="desk" place="row" />
        </div>
      </section>
      <section className="block">
        <div className="wrap head" data-in>
          <h2 className="h2">Operated by Shivank Tech</h2>
          <p className="lead">
            BookingBob is a brand and registered trademark owned and operated by Shivank Tech, a technology company
            focused on building digital products and delivering technology-driven solutions.
          </p>
          <p className="lead">
            All services, business operations, and customer engagements under the BookingBob brand are managed by Shivank
            Tech.
          </p>
          <p className="lead">BookingBob is a trademark of Shivank Tech.</p>
        </div>
      </section>
      <Faq
        items={[
          { q: 'What is BookingBob?', a: 'BookingBob is an agency for small and growing businesses. We build websites and apps, set up AI customer service assistants and run digital marketing. Our website is getbookingbob.com.' },
          { q: 'Is BookingBob a hotel or travel booking company?', a: 'No. We don’t sell hotel rooms or trips. A hotel-savings startup founded in 2016 and a travel website also use the name BookingBob, and we’re not connected to either of them.' },
          { q: 'Who runs BookingBob?', a: 'BookingBob is owned and operated by Shivank Tech.' },
          { q: 'How do I contact BookingBob?', a: `Email ${CONTACT_EMAIL}, call ${PHONE} or use the form on this page.` },
        ]}
      />
      <Contact
        title="Let’s Build Something Better"
        lead="Your business has worked hard to earn its reputation. Your digital presence should reflect that. Let’s make sure it does."
        more={
          <>
            Visit <a {...to('/')}>getbookingbob.com</a> or contact us at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </>
        }
      />
    </>
  )
}
