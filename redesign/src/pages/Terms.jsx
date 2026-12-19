import LegalPage from '../components/LegalPage'

// SL's terms of service. The wording is the company's own and was moved here unchanged (headings
// in sentence case) when the page was restyled on 2026-12-19.

const sections = [
  {
    title: '1. Acceptance of terms',
    content: [
      'By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement.',
      'If you do not agree to abide by these terms, please do not use this website.',
      'SL reserves the right to change these terms at any time. Continued use of the site constitutes acceptance of changes.',
      'These terms apply to all visitors, users, and others who access or use the service.',
    ],
  },
  {
    title: '2. Use of services',
    content: [
      'Our services are intended for business purposes. By using our services, you represent that you are at least 18 years old.',
      'You agree not to use our services for any illegal or unauthorized purpose.',
      'You agree not to interfere with or disrupt our services or servers.',
      'You agree to provide accurate and complete information when using our services.',
    ],
  },
  {
    title: '3. Intellectual property',
    content: [
      'All content, features, and functionality on this website are owned by SL and are protected by international copyright laws.',
      'The trademarks, logos, and service marks displayed on this site are the property of SL or third parties.',
      'You may not modify, copy, reproduce, publish, transmit, or distribute any material from this site without written consent.',
      'Our product names, logos, and designs are trademarks of SL in the United States and other countries.',
    ],
  },
  {
    title: '4. User content',
    content: [
      'By submitting content to our website (such as comments or contact form submissions), you grant SL a worldwide, royalty-free license.',
      'You retain ownership of your content but grant us the right to use, modify, and display it.',
      'You are responsible for the content you submit and its legality.',
      'We reserve the right to remove any user content that violates these terms.',
    ],
  },
  {
    title: '5. Disclaimers',
    content: [
      'Our services are provided "as is" and "as available" without any warranties of any kind.',
      'SL does not warrant that the service will be uninterrupted, timely, or error-free.',
      'We make no representations about the accuracy or completeness of content on this site.',
      'Any reliance on material on this site is at your own risk.',
    ],
  },
  {
    title: '6. Limitation of liability',
    content: [
      'In no event shall SL be liable for any indirect, incidental, special, consequential, or punitive damages.',
      'Our total liability to you for any claims arising from your use of services shall not exceed the amount paid by you.',
      'We shall not be liable for any loss of profits, business, or data arising out of your use of our services.',
      'This limitation applies even if we have been advised of the possibility of such damages.',
    ],
  },
  {
    title: '7. Indemnification',
    content: [
      'You agree to defend, indemnify, and hold harmless SL from any claims, damages, or expenses arising from your use of services.',
      'This includes reasonable attorneys fees and costs.',
      'You agree to cooperate with us in the defense of any such claims.',
      'This indemnification obligation survives termination of these terms.',
    ],
  },
  {
    title: '8. Termination',
    content: [
      'We may terminate or suspend your access to our services immediately, without prior notice, for conduct we believe violates these terms.',
      'Upon termination, your right to use the services will immediately cease.',
      'All provisions of these terms that should survive termination will survive, including ownership provisions.',
      'We may discontinue or modify our services at any time with reasonable notice.',
    ],
  },
  {
    title: '9. Governing law',
    content: [
      'These terms shall be governed by and construed in accordance with the laws of California, United States.',
      'Any disputes arising under these terms shall be subject to the exclusive jurisdiction of the courts in California.',
      'If any provision of these terms is found to be unenforceable, the remaining provisions remain in effect.',
      'Our failure to enforce any right or provision of these terms shall not constitute a waiver of such right.',
    ],
  },
  {
    title: '10. Contact information',
    content: [
      'If you have questions about these terms, please contact us.',
      'Our legal team can be reached at techsl9181@gmail.com.',
      'We will respond to your inquiry within 30 business days.',
    ],
  },
]

export default function Terms() {
  return (
    <LegalPage
      title="Terms of service"
      updated="Last updated: February 1, 2024"
      intro={'These Terms of Service ("Terms") govern your access to and use of SL\'s website and services. Please read these terms carefully before using our website or services. By accessing or using our services, you agree to be bound by these Terms and our Privacy Policy.'}
      sections={sections}
      question="Questions about these terms?"
      email="techsl9181@gmail.com"
    />
  )
}
