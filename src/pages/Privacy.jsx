import LegalPage from '../components/LegalPage'

// SL's privacy policy. The wording is the company's own and was moved here unchanged (headings
// in sentence case) when the page was restyled on 2026-12-19.

const sections = [
  {
    title: '1. Information we collect',
    content: [
      'Personal information such as name, email address, and phone number when you contact us or subscribe to our newsletter.',
      'Company information including company name, job title, and industry.',
      'Usage data and analytics about how you interact with our website.',
      'Technical data such as IP address, browser type, and operating system.',
    ],
  },
  {
    title: '2. How we use your information',
    content: [
      'To provide and improve our services to you.',
      'To communicate with you about our products, services, and events.',
      'To process your job applications and evaluate your candidacy.',
      'To comply with legal obligations and protect our rights.',
    ],
  },
  {
    title: '3. Data sharing and disclosure',
    content: [
      'We do not sell your personal information to third parties.',
      'We may share information with service providers who assist in our operations.',
      'We may disclose information if required by law or to protect our rights.',
      'In the event of a merger or acquisition, your information may be transferred.',
    ],
  },
  {
    title: '4. Data security',
    content: [
      'We implement industry-standard security measures to protect your data.',
      'All data is encrypted in transit and at rest where applicable.',
      'We regularly audit our security practices and update them as needed.',
      'We limit access to your personal information to authorized personnel only.',
    ],
  },
  {
    title: '5. Cookies and tracking',
    content: [
      'We use cookies to enhance your browsing experience and analyze site traffic.',
      'You can control cookies through your browser settings.',
      'We may use third-party analytics services like Google Analytics.',
      'Marketing cookies require your explicit consent.',
    ],
  },
  {
    title: '6. Your rights',
    content: [
      'You have the right to access, correct, or delete your personal information.',
      'You can opt out of marketing communications at any time.',
      'You have the right to request a copy of your data in a portable format.',
      'You can lodge a complaint with a supervisory authority.',
    ],
  },
  {
    title: '7. Data retention',
    content: [
      'We retain your personal information for as long as necessary.',
      'Data related to active business relationships is retained indefinitely.',
      'Job application data is retained for 2 years after submission.',
      'Analytics data is anonymized and retained for reporting purposes.',
    ],
  },
  {
    title: '8. International data transfers',
    content: [
      'Your information may be transferred to and processed in countries other than your own.',
      'We ensure appropriate safeguards are in place for international transfers.',
      'We comply with applicable data protection regulations.',
      'Standard contractual clauses are used for EU data transfers.',
    ],
  },
  {
    title: '9. Changes to this policy',
    content: [
      'We may update this policy from time to time.',
      'We will notify you of any material changes via email or website notice.',
      'The updated policy will be effective upon posting.',
      'We encourage you to review this policy periodically.',
    ],
  },
  {
    title: '10. Contact us',
    content: [
      'If you have questions about this privacy policy, please contact us.',
      'Our Data Protection Officer can be reached at joetibuah@gmail.com.',
      'We will respond to your inquiry within 30 days.',
    ],
  },
]

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="Last updated: February 1, 2024"
      intro={'At SL, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our services. Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the site.'}
      sections={sections}
      question="Questions about your data?"
      email="joetibuah@gmail.com"
    />
  )
}
