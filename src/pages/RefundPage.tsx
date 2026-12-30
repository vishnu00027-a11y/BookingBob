import Legal, { List, Reach, type Section } from '../components/Legal'
import { CONTACT_EMAIL } from '../company'
import { to } from '../lib/route'

const SECTIONS: Section[] = [
  {
    title: 'In Short',
    body: (
      <List
        items={[
          'You pay 50% to start, and 50% before your project goes live.',
          'Cancel before design work starts, and you get your whole deposit back.',
          'Cancel later, and you pay only for the work already done. We refund the rest.',
          'We send approved refunds within 7 working days.',
        ]}
      />
    ),
  },
  {
    title: 'How to Cancel',
    body: (
      <p>
        Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your business name and tell us you’d like to cancel.
        We stop work when we get your message, and we’ll confirm it in writing.
      </p>
    ),
  },
  {
    title: 'Before Design Work Starts',
    body: <p>Your deposit is fully refundable until design work starts. We’ll tell you in writing when that is.</p>,
  },
  {
    title: 'After Design Work Starts',
    body: (
      <>
        <p>
          We work out how much of your project is done, based on your quote, and send you a written summary. We keep payment for
          that part and refund the rest of what you’ve paid.
        </p>
        <p>
          Costs we’ve already paid to other companies for you, with your approval, such as a web address, can’t be refunded
          unless that company refunds us.
        </p>
      </>
    ),
  },
  {
    title: 'After Your Project Is Finished',
    body: (
      <p>
        You see the finished work before you make the final payment. Once you’ve approved it and it’s live or handed over, the
        payment can’t be refunded. If something doesn’t match your quote, tell us and we’ll put it right.
      </p>
    ),
  },
  {
    title: 'Ongoing Services',
    body: (
      <p>
        You can cancel ongoing work, such as marketing or AI support, at any time. If you’ve paid ahead, we refund the part we
        haven’t delivered. Money already spent on advertising can’t be refunded.
      </p>
    ),
  },
  {
    title: 'If We Can’t Finish',
    body: <p>If we have to cancel your project, we refund everything you’ve paid for work we haven’t delivered.</p>,
  },
  {
    title: 'How Refunds Are Paid',
    body: (
      <>
        <p>
          We send approved refunds within 7 working days, to the payment method you used. Your bank or card company may take
          longer to show the money.
        </p>
        <p>If you were charged twice or the wrong amount, tell us and we’ll refund the difference in full.</p>
      </>
    ),
  },
  {
    title: 'Contact Us',
    body: (
      <>
        <p>
          This policy is part of our <a {...to('/terms')}>Terms and Conditions</a>. For questions about a cancellation or refund,
          contact:
        </p>
        <Reach />
      </>
    ),
  },
]

export default function RefundPage() {
  return <Legal title="Cancellation and Refund Policy" effective="December 30, 2026" updated="December 30, 2026" hello="Fair is fair!" sections={SECTIONS} />
}
