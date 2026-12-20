import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from './Navbar'
import Footer from './Footer'
import BackToTop from './BackToTop'

/**
 * Page frame. Each route fades in on arrival (opacity only: a transform here
 * would break fixed 3D canvases and pinned sections inside the page).
 */
export default function Layout({ children }) {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <motion.main
        key={pathname}
        id="main"
        tabIndex={-1}
        // At least one screen tall, like the loading placeholder, so the footer does not jump up when a short page (Unsubscribe, 404) arrives.
        className="min-h-screen flex-1 outline-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.main>
      <Footer />
      <BackToTop />
    </div>
  )
}
