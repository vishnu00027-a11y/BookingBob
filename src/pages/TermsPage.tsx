import Legal, { List, Reach, type Section } from '../components/Legal'
import { OPERATOR } from '../company'
import { to } from '../lib/route'

const SECTIONS: Section[] = [
  {
    title: 'About These Terms',
    body: (
      <>
        <p>
          BookingBob is a brand owned and operated by {OPERATOR}, a sole proprietorship registered in India (“we”, “our”,
          or “us”).
        </p>
        <p>
          These terms apply when you use getbookingbob.com or buy a service from us. Your written quote says what we’ll do
          for you and what it costs. If the quote and these terms disagree, the quote applies.
        </p>
      </>
    ),
  },
  {
    title: 'Our Services',
    body: (
      <>
        <p>We provide the following services to businesses:</p>
        <List items={['Website design and development.', 'App development.', 'AI customer service and automation.', 'Digital marketing.']} />
      </>
    ),
  },
  {
    title: 'Quotes and Orders',
    body: (
      <>
        <p>
          Prices on this website are starting prices. Before any work starts, you get a written quote with what’s included,
          what isn’t, the total price and any running costs.
        </p>
        <p>Your order begins when you accept the quote in writing and pay the deposit.</p>
      </>
    ),
  },
  {
    title: 'Payment',
    body: (
      <>
        <p>Unless your quote says otherwise, you pay for a project in two parts:</p>
        <List items={['50% as a deposit, before we start.', '50% when the work is finished, before it goes live or is handed over.']} />
        <p>
          Prices are in US dollars. Any tax we have to charge is shown on your quote or invoice. Payments are handled by
          payment companies, and we don’t receive or store your full card number.
        </p>
      </>
    ),
  },
  {
    title: 'New Customer Offer',
    body: (
      <p>
        Our new customer offer applies once per business, to the starting price of a website, when you claim it and send your
        request within the time shown on this website. Extra pages and features are quoted on top.
      </p>
    ),
  },
  {
    title: 'What We Need From You',
    body: (
      <>
        <p>To keep your project on schedule, we ask you to:</p>
        <List
          items={[
            'Send us the text, photos, logins and details we ask for.',
            'Give feedback and approvals in good time.',
            'Only send us material you have the right to use.',
          ]}
        />
        <p>Any dates we give depend on this. If something reaches us late, the schedule moves with it.</p>
      </>
    ),
  },
  {
    title: 'Changes to a Project',
    body: (
      <p>
        If you need something that isn’t in your quote, tell us. We’ll say what it adds to the price and the schedule, and you
        decide before we build it.
      </p>
    ),
  },
  {
    title: 'Who Owns the Work',
    body: (
      <>
        <p>Once your website is finished and paid for in full, it’s yours. Your text, photos and logo are always yours.</p>
        <p>
          Some projects use things made by others, such as fonts, stock photos and software. Those stay under their owners’
          licenses.
        </p>
      </>
    ),
  },
  {
    title: 'Services From Other Companies',
    body: (
      <>
        <p>
          Web addresses, hosting, app stores, AI tools and advertising are provided by other companies. They have their own
          prices and terms, and we list the running costs we know of in your quote.
        </p>
        <p>We can’t control these services, and aren’t responsible when they change, go offline or end.</p>
      </>
    ),
  },
  {
    title: 'AI and Marketing Results',
    body: (
      <>
        <p>
          AI assistants can make mistakes. Please check the information you give yours, and review what it does from time to
          time. You’re responsible for following the laws that apply to your business, such as those on calls, messages and
          customer data.
        </p>
        <p>We do our best work for you, but we can’t promise a certain search ranking, number of customers or amount of sales.</p>
      </>
    ),
  },
  {
    title: 'Cancellations and Refunds',
    body: (
      <p>
        You can cancel a project at any time. What you get back is explained in our{' '}
        <a {...to('/refund-policy')}>Cancellation and Refund Policy</a>, which is part of these terms.
      </p>
    ),
  },
  {
    title: 'Using This Website',
    body: (
      <p>
        Please don’t misuse this website, try to break into it, or copy its content without our permission. How we handle
        personal information is explained in our <a {...to('/privacy-policy')}>Privacy Policy</a>.
      </p>
    ),
  },
  {
    title: 'Our Responsibility',
    body: (
      <>
        <p>
          As far as the law allows, we aren’t responsible for lost profits, lost data or other indirect losses, and the most we
          can owe you for a project is the amount you paid us for it.
        </p>
        <p>Nothing in these terms takes away rights that the law says can’t be taken away.</p>
      </>
    ),
  },
  {
    title: 'Law and Disputes',
    body: (
      <>
        <p>If something goes wrong, please contact us first. Most problems can be solved by talking.</p>
        <p>These terms are governed by the laws of India. You keep any consumer rights that apply where you live.</p>
      </>
    ),
  },
  {
    title: 'Changes to These Terms',
    body: (
      <p>
        We may update these terms, and will change the Last Updated date when we do. The terms in place when you accepted your
        quote apply to that project.
      </p>
    ),
  },
  {
    title: 'Contact Us',
    body: (
      <>
        <p>For questions about these terms, contact:</p>
        <Reach />
      </>
    ),
  },
]

export default function TermsPage() {
  return <Legal title="Terms and Conditions" effective="December 30, 2026" updated="December 30, 2026" hello="All in plain words!" sections={SECTIONS} />
}
