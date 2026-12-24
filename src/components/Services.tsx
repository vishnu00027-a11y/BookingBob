import type { ReactNode } from 'react'
import { SERVICES, type ServiceId } from '../lib/store'
import type { Path } from '../pages/meta'
import { PageLink } from './Blocks'
import BobMark from './BobMark'
import { Chat, Fan, Phones, Search } from './Visuals'

const COPY: Record<ServiceId, { body: string; cta: string; page: Path; visual: ReactNode }> = {
  website: {
    body: 'Websites that make your business look credible, communicate your value, and give customers a reason to choose you.',
    cta: 'Explore Website Services',
    page: '/websites',
    visual: <Fan clips={['deepfrost', 'chocolate', 'aera']} />,
  },
  app: {
    body: 'Apps for iPhone and Android that your customers understand the first time they open them, and enjoy opening again.',
    cta: 'Explore App Development',
    page: '/app-development',
    visual: <Phones />,
  },
  ai: {
    body: 'Respond faster, handle repetitive enquiries, capture leads, and give your customers a better experience with intelligent automation.',
    cta: 'Explore AI Automation',
    page: '/ai-automation',
    visual: <Chat />,
  },
  marketing: {
    body: 'Reach the right audience, improve your visibility, and turn your online presence into a consistent source of business opportunities.',
    cta: 'Explore Marketing',
    page: '/digital-marketing',
    visual: <Search site="florist" />,
  },
}

export default function Services() {
  return (
    <section id="services" className="services">
      <div className="wrap head" data-in>
        <h2 className="h2">Everything you need to grow online.</h2>
      </div>
      {SERVICES.map(({ id, name }, i) => {
        const { body, cta, page, visual } = COPY[id]
        return (
          <article className={`service service--${id} ${i % 2 ? 'service--flip' : ''} ${id === 'ai' ? 'service--bob' : ''} wrap`} key={id}>
            <div className="service__copy" data-in>
              <h3 className="h3">{name}</h3>
              <p className="lead">{body}</p>
              <PageLink page={page}>{cta}</PageLink>
            </div>
            <div className="service__visual">{visual}</div>
            {id === 'ai' && <BobMark id="ai" place="row" />}
          </article>
        )
      })}
    </section>
  )
}
