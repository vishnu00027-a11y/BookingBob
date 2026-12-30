import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import Lenis from 'lenis'
import { world } from './lib/store'
import { jumpTo, setLenis } from './lib/scroll'
import { runOffer } from './offer'
import { watchReveals } from './lib/fx'
import { loadBob } from './lib/loading'
import { arrival, usePath } from './lib/route'
import { PAGES, SITE, type Path } from './pages/meta'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import Websites from './pages/Websites'
import Apps from './pages/Apps'
import Ai from './pages/Ai'
import Marketing from './pages/Marketing'
import PricingPage from './pages/PricingPage'
import WhyPage from './pages/WhyPage'
import ProjectsPage from './pages/ProjectsPage'
import InspectionPage from './pages/InspectionPage'
import CallsPage from './pages/CallsPage'
import AboutPage from './pages/AboutPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import RefundPage from './pages/RefundPage'

// the page never waits for Bob: his 3D arrives after the first paint
const BobStage = lazy(loadBob)

/** if Bob cannot load or draw, the page simply carries on without him */
class WithoutBob extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const VIEWS: Record<Path, ComponentType> = {
  '/': Home,
  '/websites': Websites,
  '/app-development': Apps,
  '/ai-automation': Ai,
  '/digital-marketing': Marketing,
  '/pricing': PricingPage,
  '/why-bookingbob': WhyPage,
  '/live-projects': ProjectsPage,
  '/free-inspection': InspectionPage,
  '/missed-calls': CallsPage,
  '/about': AboutPage,
  '/privacy-policy': PrivacyPage,
  '/terms': TermsPage,
  '/refund-policy': RefundPage,
}

export default function App() {
  const path = usePath()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const [showBob, setShowBob] = useState(false)
  useEffect(() => setShowBob(true), [])
  useEffect(runOffer, [])

  useEffect(() => {
    if (world.reducedMotion) return
    const lenis = new Lenis({ lerp: 0.12, autoRaf: true })
    setLenis(lenis)
    return () => {
      lenis.destroy()
      setLenis(undefined)
    }
  }, [])

  // a new page: right title, right place, and Bob looks for his new marks
  useLayoutEffect(() => {
    document.title = PAGES[path].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', PAGES[path].description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + path)
    // on the first load the visitor may already be scrolling: leave them where they are
    if (!first.current || arrival.y) jumpTo(arrival.y)
    window.dispatchEvent(new Event('bob:measure'))
    if (!first.current) main.current?.focus({ preventScroll: true })
    first.current = false
    return watchReveals()
  }, [path])

  const View = VIEWS[path]
  return (
    <div className="page">
      <Nav />
      <main ref={main} tabIndex={-1} key={path}>
        <View />
      </main>
      <Footer />
      {/* one Bob for the whole site: he stays while the pages change */}
      {showBob && (
        <WithoutBob>
          <Suspense fallback={null}>
            <BobStage />
          </Suspense>
        </WithoutBob>
      )}
    </div>
  )
}
