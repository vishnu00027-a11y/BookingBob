import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import Lenis from 'lenis'
import { world } from './lib/store'
import { jumpTo, setLenis } from './lib/scroll'
import { watchReveals } from './lib/fx'
import { arrival, usePath } from './lib/route'
import { PAGES, type Path } from './pages/meta'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import Websites from './pages/Websites'
import Ai from './pages/Ai'
import Marketing from './pages/Marketing'
import PricingPage from './pages/PricingPage'
import WhyPage from './pages/WhyPage'

// the page never waits for Bob: his 3D arrives after the first paint
const BobStage = lazy(() => import('./three/BobStage'))

const VIEWS: Record<Path, ComponentType> = {
  '/': Home,
  '/websites': Websites,
  '/ai-automation': Ai,
  '/digital-marketing': Marketing,
  '/pricing': PricingPage,
  '/why-bookingbob': WhyPage,
}

export default function App() {
  const path = usePath()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const [showBob, setShowBob] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setShowBob(true), 120)
    return () => window.clearTimeout(t)
  }, [])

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
    jumpTo(arrival.y)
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
        <Suspense fallback={null}>
          <BobStage />
        </Suspense>
      )}
    </div>
  )
}
