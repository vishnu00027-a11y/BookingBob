import type { ReactNode } from 'react'
import BobMark from '../components/BobMark'
import { ADDRESS_LINES, CONTACT_EMAIL, PHONE, PHONE_LINK } from '../company'
import { to } from '../lib/route'

const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
)

/** The owner's own wording: change it only when they send new text, and move the Last Updated date with it */
const SECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: 'Introduction',
    body: (
      <>
        <p>Welcome to BookingBob.</p>
        <p>BookingBob is a brand and trademark owned and operated by Shivank Tech (“we”, “our”, or “us”).</p>
        <p>
          We respect your privacy and are committed to protecting the personal information you share with us when visiting
          our website, using our services, or communicating with our team.
        </p>
        <p>
          This Privacy Policy explains what information we collect, how we use it, when we may share it, and the choices
          available to you regarding your personal information.
        </p>
        <p>By using getbookingbob.com, you acknowledge that you have read this Privacy Policy.</p>
      </>
    ),
  },
  {
    title: 'Information We Collect',
    body: (
      <>
        <p>
          We may collect the following categories of information depending on how you interact with our website and
          services.
        </p>
        <h3>Information You Provide</h3>
        <p>When you submit an enquiry, request a quote, or contact us, we may collect:</p>
        <List
          items={[
            'Your name or business name.',
            'Email address and contact information.',
            'Your business website or online presence.',
            'Information about the services you are interested in.',
            'Project requirements, messages, and other information you voluntarily provide.',
          ]}
        />
        <h3>Technical and Usage Information</h3>
        <p>
          When you visit our website, certain technical information may be collected automatically, depending on the
          technologies and services enabled on the website. This may include:
        </p>
        <List
          items={[
            'IP address.',
            'Browser type and version.',
            'Device and operating system information.',
            'Pages visited and interactions with the website.',
            'Referring websites and general usage information.',
          ]}
        />
        <h3>Cookies and Similar Technologies</h3>
        <p>
          Our website may use cookies and similar technologies to support essential website functionality, understand
          website usage, improve performance, and, where enabled, support marketing activities.
        </p>
        <p>
          You can manage cookies through your browser settings. Disabling certain cookies may affect some website
          functionality.
        </p>
      </>
    ),
  },
  {
    title: 'How We Use Your Information',
    body: (
      <>
        <p>We may use collected information for the following purposes:</p>
        <List
          items={[
            'To respond to enquiries and requests for information.',
            'To prepare project proposals and service quotations.',
            'To provide website development, AI automation, and digital marketing services.',
            'To communicate about projects, deliverables, and customer support.',
            'To improve our website, products, and services.',
            'To maintain website security and prevent misuse.',
            'To comply with applicable legal and regulatory obligations.',
            'To send relevant business communications where legally permitted.',
          ]}
        />
        <p>
          We do not use personal information for purposes unrelated to the reason it was collected without an appropriate
          legal basis or your consent where required.
        </p>
      </>
    ),
  },
  {
    title: 'How We Share Information',
    body: (
      <>
        <p>We do not sell your personal information.</p>
        <p>
          We may share relevant information with trusted third-party service providers who help us operate our website and
          deliver our services. These may include:
        </p>
        <List
          items={[
            'Website hosting and infrastructure providers.',
            'Email and communication service providers.',
            'Analytics and website performance providers.',
            'Customer relationship management and project management platforms.',
            'Payment processing providers.',
            'AI and automation service providers, where required to deliver requested services.',
            'Professional advisers and legal authorities where necessary.',
          ]}
        />
        <p>
          These providers may process information on our behalf or independently under their own applicable privacy terms.
        </p>
        <p>
          We only share information where reasonably necessary for the relevant business purpose, service delivery, or
          legal obligation.
        </p>
      </>
    ),
  },
  {
    title: 'AI-Powered Services',
    body: (
      <>
        <p>BookingBob offers AI-powered customer service and automation solutions to businesses.</p>
        <p>
          Depending on the services a customer chooses to implement, information provided through automated interactions
          may be processed by AI platforms and other technology providers to generate responses, manage enquiries, or
          capture leads.
        </p>
        <p>
          The information processed through these systems depends on each customer’s configuration and use of the service.
        </p>
        <p>
          Customers are responsible for ensuring that their use of these solutions, including any personal information
          they collect from their own customers, complies with applicable privacy and data protection laws.
        </p>
      </>
    ),
  },
  {
    title: 'Data Retention',
    body: (
      <>
        <p>
          We retain personal information only for as long as reasonably necessary to fulfil the purposes described in this
          policy, provide requested services, maintain business records, resolve disputes, and meet legal obligations.
        </p>
        <p>
          When information is no longer required, we take reasonable steps to delete it or anonymise it, subject to
          applicable legal requirements.
        </p>
      </>
    ),
  },
  {
    title: 'Data Security',
    body: (
      <>
        <p>
          We take reasonable technical and organisational measures to protect personal information against unauthorised
          access, disclosure, alteration, loss, or misuse.
        </p>
        <p>However, no website, online service, or electronic transmission can be guaranteed to be completely secure.</p>
        <p>
          We encourage users to avoid sharing sensitive personal or financial information through ordinary website enquiry
          forms.
        </p>
      </>
    ),
  },
  {
    title: 'Your Privacy Rights',
    body: (
      <>
        <p>Depending on your location and applicable law, you may have the right to:</p>
        <List
          items={[
            'Request access to personal information we hold about you.',
            'Request correction of inaccurate or incomplete information.',
            'Request deletion of your personal information.',
            'Withdraw consent where processing is based on consent.',
            'Object to certain types of processing.',
            'Request information about how your personal information is used or shared.',
            'Raise a complaint with the appropriate data protection authority.',
          ]}
        />
        <p>To exercise any applicable privacy rights, contact us using the details provided below.</p>
        <p>We may need to verify your identity before processing certain requests.</p>
      </>
    ),
  },
  {
    title: 'Third-Party Websites and Services',
    body: (
      <>
        <p>Our website or services may contain links to third-party websites, platforms, or applications.</p>
        <p>
          We are not responsible for the privacy practices, content, or security of third-party services. We recommend
          reviewing their respective privacy policies before sharing personal information with them.
        </p>
      </>
    ),
  },
  {
    title: 'International Data Transfers',
    body: (
      <>
        <p>
          Some of our technology and service providers may process or store information on servers located outside your
          country of residence.
        </p>
        <p>
          Where personal information is transferred internationally, we will take reasonable steps to ensure that such
          transfers are handled in accordance with applicable data protection requirements.
        </p>
      </>
    ),
  },
  {
    title: 'Children’s Privacy',
    body: (
      <>
        <p>
          Our website and services are intended for businesses and adults. We do not knowingly collect personal
          information directly from children.
        </p>
        <p>
          If you believe a child has provided personal information to us, please contact us so that we can review and take
          appropriate action.
        </p>
      </>
    ),
  },
  {
    title: 'Changes to This Privacy Policy',
    body: (
      <>
        <p>
          We may update this Privacy Policy periodically to reflect changes in our services, business operations,
          technology, or legal requirements.
        </p>
        <p>Any updates will be published on this page with a revised Last Updated date.</p>
        <p>We encourage visitors to review this page periodically.</p>
      </>
    ),
  },
  {
    title: 'Contact Us',
    body: (
      <>
        <p>For questions, privacy requests, or concerns regarding this Privacy Policy, contact:</p>
        <p>
          BookingBob
          <br />A brand owned and operated by Shivank Tech
        </p>
        <p>
          Website: <a {...to('/')}>https://getbookingbob.com</a>
          <br />
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <br />
          Phone: <a href={PHONE_LINK}>{PHONE}</a>
          <br />
          Address: {ADDRESS_LINES.join(', ')}
          <br />
          Parent Company: Shivank Tech
        </p>
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <>
      <section id="top" className="hero hero--page hero--short">
        <div className="hero__copy wrap">
          <h1 className="hero__title">Privacy Policy</h1>
          <p className="hero__price">
            Effective Date: December 23, 2026
            <br />
            Last Updated: December 23, 2026
          </p>
        </div>
        <BobMark id="page-hero" job="hero" place="hero" hello="I keep secrets." />
      </section>
      <div className="legal wrap">
        {SECTIONS.map((s, i) => (
          <section key={s.title}>
            <h2>
              {i + 1}. {s.title}
            </h2>
            <div>{s.body}</div>
          </section>
        ))}
        <BobMark id="legal" job="value" place="legal" />
      </div>
    </>
  )
}
