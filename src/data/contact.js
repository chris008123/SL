// SL's contact details, shared by every page that shows them.
// Hours were listed as "PST" on the old site; Ghana runs on GMT, as the old office list said.

export const contact = {
  email: 'techsl9181@gmail.com',
  phones: [
    { label: '+233 53 455 5395', href: 'tel:+233534555395' },
    { label: '+233 54 764 5984', href: 'tel:+233547645984' },
  ],
  office: 'Unity Hall Street, Kumasi',
  country: 'Ghana',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Unity+Hall+Street%2C+Kumasi%2C+Ghana',
  hours: 'Monday to Friday, 9am to 6pm GMT',
  social: [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/tech-sl-954995405/' },
    { name: 'X', href: 'https://x.com/TechSl72541/' },
    { name: 'GitHub', href: 'https://github.com/techsl9181-hue/' },
    { name: 'Instagram', href: 'https://www.instagram.com/techsl9181/' },
  ],
}

// The services people can pick on the contact form. The values go to the backend as written.
export const formServices = [
  'Web Development',
  'Mobile Development',
  'AI & Machine Learning',
  'Cloud Solutions',
  'Cybersecurity',
  'Data Analytics',
  'UI/UX Design',
  'API & Backend',
  'Hardware & Embedded Systems',
  'Other',
]

// Budget bands from the old form, sent as written.
export const formBudgets = ['₵2K - ₵5K', '₵5K - ₵10K', '₵10K - ₵50K', '₵50k - ₵100K']
