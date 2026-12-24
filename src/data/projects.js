// Real projects built by SL, shared by the Home and Products pages.
// Moved here unchanged from the Products page so both pages show the same work.

export const featuredProject = {
  id: 'lodgenest',
  // Named apart from the 'LodgeNest Website' card below, so each says which it is.
  name: 'LodgeNest App',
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
    description: 'An online script archive: search scripts by title or description, browse by category and tag, and download or share them.',
    tech: ['React', 'TypeScript', 'Supabase'],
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
    id: 'richies-bank',
    name: "Richie's Bank",
    category: 'Website',
    description:
      'A personal script bank: search, save, rate and download scripts by category or tag, with no sign-in. New scripts upload as PDFs, with optional audio, and AI can draft the description from the PDF.',
    tech: ['React', 'TypeScript', 'Supabase', 'Socket.IO'],
    image: '/images/projects/richies-bank.webp',
    liveUrl: 'https://richies-bank.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'resq',
    name: 'ResQ',
    category: 'SaaS',
    description:
      'Reporting for galamsey and water pollution in Ghana: citizens send geotagged reports with photos, and regulators track them on a live map alongside satellite detections, assigning teams and updating each case.',
    tech: ['React', 'TypeScript', 'Supabase', 'Leaflet'],
    image: '/images/projects/resq.webp',
    liveUrl: 'https://resqgh.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'sl-website',
    name: 'SL Website',
    category: 'Website',
    description:
      'The site you are on now: our services, work and blog, with a 3D particle scene on the home page that changes shape as you scroll.',
    tech: ['React', 'Three.js', 'GSAP', 'TailwindCSS'],
    image: '/images/projects/sl-website.webp',
    liveUrl: 'https://www.sl-gh.com',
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
    category: 'Website',
    description: 'A demo online shop: browse products by category, preview an item, fill a cart and step through checkout.',
    tech: ['React', 'TypeScript', 'TailwindCSS'],
    image: '/images/projects/e-commerce.webp',
    liveUrl: 'https://e-commerce-bice-one-71.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'olympus',
    name: 'Olympus',
    category: 'SaaS',
    description: 'A gym, spa and wellness finder for Ghana: search places by city, type and budget.',
    tech: ['React', 'Vite', 'Framer Motion'],
    image: '/images/projects/olympus.webp',
    liveUrl: 'https://olympus-black.vercel.app',
    caseStudyUrl: '#',
  },
  {
    id: 'restaurant',
    name: 'Restaurant',
    category: 'Website',
    description: 'A food ordering website for a restaurant, with a menu, promotions, a cart and order pages.',
    tech: ['React', 'TypeScript', 'TailwindCSS'],
    image: '/images/projects/restaurant.webp',
    // The old URL (restaurant-three-steel.vercel.app) serves someone else's site; this one is from chris008123/Restaurant.
    liveUrl: 'https://delicio-blond.vercel.app',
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
    id: 'tellosign',
    name: 'Tellosign',
    category: 'Mobile App',
    description:
      'A sign language interpreter: spell a message with your hand, and the app shows it and reads it out loud. It also teaches the alphabet with a practice quiz, and the camera video never leaves the phone.',
    tech: ['computer vision', 'on-device machine learning'],
    image: '/images/projects/tellosign.webp',
    // Not in the app stores yet; point this at the store listing when live.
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
  {
    id: 'robot-arm',
    name: 'Robot Arm',
    category: 'Hardware',
    description:
      'A joystick-controlled 4-axis robot arm that picks up and moves light objects. Two joysticks drive the base, shoulder, elbow and gripper through a PCA9685 servo driver.',
    tech: ['Arduino', 'C++', 'PCA9685', 'servo motors'],
    image: '/images/projects/robot-arm.webp',
    caseStudyUrl: '#',
  },
  {
    id: 'extension-board',
    name: 'Extension Board',
    category: 'Hardware',
    description:
      'An extension board on plywood: a circuit breaker, a live voltmeter and two twin switched sockets, one with USB charging. Documented with wiring diagrams and a 3D model.',
    tech: ['Electrical wiring', '3D CAD'],
    image: '/images/projects/extension-board.webp',
    caseStudyUrl: '#',
  },
]
