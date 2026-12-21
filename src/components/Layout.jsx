import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import BackToTop from './BackToTop'

/**
 * Page frame. Each route fades in on arrival (opacity only: a transform here
 * would break fixed 3D canvases and pinned sections inside the page).
 * The key remounts <main> on every route, which replays the CSS fade (animate-page-in).
 */
export default function Layout({ children }) {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main
        key={pathname}
        id="main"
        tabIndex={-1}
        // At least one screen tall, like the loading placeholder, so the footer does not jump up when a short page (Unsubscribe, 404) arrives.
        className="min-h-screen flex-1 animate-page-in outline-none"
      >
        {children}
      </main>
      <Footer />
      <BackToTop />
    </div>
  )
}
