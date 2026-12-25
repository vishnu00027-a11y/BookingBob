import type { ServiceId } from '../lib/store'
import type { Path } from '../pages/meta'
import { DEAL, REGULAR, useOffer } from '../offer'
import { PageLink } from './Blocks'
import BobMark from './BobMark'

export type Offer = {
  id: ServiceId
  name: string
  price: string
  /** part of every project */
  list: string[]
  /** quoted on top, only if wanted */
  extras: string[]
  /** paid to others, for as long as it runs */
  running: string
  /** what makes the price go up or down */
  depends: string
  page: Path
  link: string
}

/** What each service includes and costs: the one place to change it (/pricing) */
export const OFFERS: Offer[] = [
  {
    id: 'website',
    name: 'Website',
    price: `From ${REGULAR}`,
    list: ['Design made for your business', 'Copy that explains what you do', 'Phone, tablet and desktop', 'Contact form and search basics'],
    extras: ['More pages', 'Online booking', 'A shop with payments', 'Several languages'],
    running: 'Web address and hosting',
    depends: 'Pages, content and features',
    page: '/websites',
    link: 'About our websites',
  },
  {
    id: 'app',
    name: 'App',
    price: 'Custom quote',
    list: ['Screens made for your customers', 'iPhone, Android or both', 'Tested on real phones', 'App Store and Google Play launch'],
    extras: ['Customer accounts', 'Bookings and payments', 'Push notifications', 'A dashboard for your team'],
    running: 'Apple and Google developer accounts, and hosting',
    depends: 'Screens, platforms and connections',
    page: '/app-development',
    link: 'About our apps',
  },
  {
    id: 'ai',
    name: 'AI automation',
    price: 'Custom quote',
    list: ['Assistant for your website', 'Trained on your own answers', 'Leads saved and sent to you', 'Handover to a person'],
    extras: ['Phone calls answered', 'Your calendar connected', 'More message channels', 'Follow-ups by message or phone'],
    running: 'AI usage, based on how many calls and conversations you have',
    depends: 'Calls, channels and connections',
    page: '/ai-automation',
    link: 'About AI automation',
  },
  {
    id: 'marketing',
    name: 'Digital marketing',
    price: 'Custom quote',
    list: ['Search and local listings', 'Social content', 'Ad campaigns, budget set by you', 'Reports in plain words'],
    extras: ['Email to past customers', 'Extra pages for campaigns', 'More channels'],
    running: 'Your ad budget, paid directly to the platform',
    depends: 'Channels, content and how often',
    page: '/digital-marketing',
    link: 'About marketing',
  },
]

/** The four services side by side: what is in the price and what can be added */
export function Offers() {
  const { live } = useOffer()
  return (
    <div className="floor">
      <ul className="offers wrap">
        {OFFERS.map((o) => (
          <li key={o.id} data-in>
            <h3>{o.name}</h3>
            <p className={o.price.includes('$') ? 'offers__price' : 'offers__quote'}>
              {live && o.id === 'website' ? (
                <>
                  From {DEAL} <s>{REGULAR}</s>
                </>
              ) : (
                o.price
              )}
            </p>
            <h4>Included</h4>
            <ul>
              {o.list.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <h4>Can be added</h4>
            <ul>
              {o.extras.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <PageLink page={o.page}>{o.link}</PageLink>
          </li>
        ))}
      </ul>
      <BobMark id="offers" job="point" place="floor" point={-1} />
    </div>
  )
}

/** Once, ongoing, and why: the whole cost at a glance */
export function Costs() {
  const { live } = useOffer()
  return (
    <div className="wrap" data-in>
      <table className="costs">
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Our price</th>
            <th scope="col">What it depends on</th>
            <th scope="col">Running costs</th>
          </tr>
        </thead>
        <tbody>
          {OFFERS.map((o) => (
            <tr key={o.id}>
              <th scope="row">{o.name}</th>
              <td data-label="Our price">{live && o.id === 'website' ? `From ${DEAL} for new customers (regular price ${REGULAR})` : o.price}</td>
              <td data-label="Depends on">{o.depends}</td>
              <td data-label="Running costs">{o.running}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
