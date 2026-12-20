// Real projects built by SL, shared by the Home and Products pages.
// Moved here unchanged from the Products page so both pages show the same work.

export const featuredProject = {
  id: 'lodgenest',
  name: 'LodgeNest',
  category: 'Mobile App',
  description:
    'Student housing for Ghana: students find hostels near campus, message managers and apply for a room, and managers run their hostels from the same app. Photos upload straight from the phone through signed Edge Functions.',
  tech: ['React Native', 'Expo', 'Supabase', 'Cloudinary'],
  pillar: 'web',
  image: '/images/projects/lodgenest-app.webp',
  // The Products page shows these as small labelled tiles (the key is the label).
  stats: { users: 'Students + managers', platform: 'iOS + Android', messaging: 'In-app' },
  // Not in the app stores yet; point this at the store listing when live.
  liveUrl: '#',
  caseStudyUrl: '#',
}

export const showcaseProjects = [
  {
    id: 'lodgenest-web',
    name: 'LodgeNest Website',
    category: 'Website',
    description:
      'The website for the LodgeNest app: how it works for students and hostel managers, privacy and support pages, and the admin portal for approving hostels and handling reports.',
    tech: ['Next.js', 'Supabase', 'Vercel'],
    image: '/images/projects/lodgenest-web.webp',
    liveUrl: 'https://lodge-nest-portfolio.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'miuzicly',
    name: 'Miuzicly',
    category: 'SaaS',
    description: 'A web app engineered for keeping musical scripts.',
    tech: ['React', 'TypeScript', 'Framer Motion'],
    image: '/images/projects/miuzicly.webp',
    liveUrl: 'https://miuzicly.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'tutorly',
    name: 'Tutorly',
    category: 'SaaS',
    description: 'A Q&A web platform connecting developers with tutors for real-time help and mentorship.',
    tech: ['React', 'Supabase', 'TailwindCSS'],
    image: '/images/projects/tutorly.webp',
    liveUrl: 'https://tutorly-frontend-blue.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'rabi',
    name: 'Rabi Reigns',
    category: 'Website',
    description: 'Official website for Ghanaian recording artist Rabi Reigns: music, videos, tour dates and a newsletter, run from a private dashboard without code.',
    tech: ['Next.js', 'MongoDB', 'Cloudinary', 'GSAP'],
    image: '/images/projects/rabi.webp',
    liveUrl: 'https://rabireigns.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'uni-cam',
    name: 'Uni-cam',
    category: 'SaaS',
    description: 'Random video, voice and text chats for university students, matched on their own campus or worldwide.',
    tech: ['React', 'Supabase', 'TailwindCSS'],
    image: '/images/projects/Uni-cam.webp',
    liveUrl: 'https://uni-cam.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    category: 'SaaS',
    description: 'A web platform for real-time buying of products.',
    tech: ['React', 'Supabase', 'TailwindCSS'],
    image: '/images/projects/e-commerce.webp',
    liveUrl: 'https://e-commerce-bice-one-71.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'olympus',
    name: 'Olympus',
    category: 'SaaS',
    description: 'A web platform for real-time buying of products.',
    tech: ['React', 'Supabase', 'TailwindCSS'],
    image: '/images/projects/olympus.webp',
    liveUrl: 'https://olympus-black.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'restaurant',
    name: 'Restaurant',
    category: 'Dashboard',
    description: 'A modular knowledge management app with a full light/dark theme system built on CSS custom properties.',
    tech: ['React', 'TypeScript', 'Framer Motion'],
    image: '/images/projects/restaurant.webp',
    // The old URL (restaurant-three-steel.vercel.app) now serves someone else's site; link removed 2026-12-20.
    caseStudyUrl: '#',
  },
  {
    id: 'skillmap',
    name: 'SkillMap',
    category: 'Dashboard',
    description: 'A department and role-matching tool used to onboard and organize new team members automatically.',
    tech: ['React', 'Groq API', 'Netlify Functions'],
    image: '/images/projects/sl-info.webp',
    // The Netlify site (sl-info-666c.netlify.app) is gone; link removed 2026-12-20.
    caseStudyUrl: '#',
  },
  {
    // The LodgeNest phone app, next to the other mobile apps. The featured LodgeNest entry above shows the website.
    // Screens come from the LodgeNest marketing folder (2026-12-15/app: home, hostel page, chat).
    id: 'lodgenest-app',
    name: 'LodgeNest app',
    category: 'Mobile App',
    description:
      'The LodgeNest app for Android and iPhone: students search hostels near campus, compare room types and prices, message the hostel manager and apply for a room.',
    tech: ['React Native', 'Expo', 'Supabase'],
    image: '/images/projects/lodgenest-app.webp',
    // Not in the app stores yet; point this at the store listing when it is live.
    liveUrl: '#',
    caseStudyUrl: '#',
  },
  {
    id: 'tamak',
    name: 'Tamak',
    category: 'Mobile App',
    description: 'A study app for Ghana JHS students: BECE practice and mock exams, a revision notebook, and parent controls for study time.',
    tech: ['React Native', 'Expo', 'TypeScript', 'Supabase'],
    image: '/images/projects/tamak.webp',
    // Android app, not yet in the Play Store.
    liveUrl: '#',
    caseStudyUrl: '#',
  },
  {
    id: 'sl-hub',
    name: 'SL Hub',
    category: 'Mobile App',
    description:
      'A community platform for tech builders, built with a custom dark-themed UI system. Live stats, push notification infrastructure, notification/email digests, and a restricted admin panel keep the community informed and organized.',
    tech: ['React Native', 'Expo Router', 'Supabase', 'Zustand'],
    image: '/images/projects/sl-hub.webp',
    // No public web URL yet since this is a mobile app; point this at the store listing when live.
    liveUrl: '#',
    caseStudyUrl: '#',
  },
  {
    id: 'orb',
    name: 'Orb+',
    category: 'Dashboard',
    description: 'Health monitoring for astronauts on a simulated Mars transit, with a Mission Control view for the flight surgeon. NASA Space Apps 2026 entry.',
    tech: ['React', 'TypeScript', 'Zustand', 'D3'],
    image: '/images/projects/orb.webp',
    liveUrl: 'https://orbplus.vercel.app/welcome',
    caseStudyUrl: '#',
  },
]
