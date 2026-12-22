import { lazy, Suspense, useEffect, useState } from 'react'
import Lenis from 'lenis'
import { world } from './lib/store'
import { setLenis } from './lib/scroll'
import { watchReveals } from './lib/fx'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Value from './components/Value'
import Services from './components/Services'
import Why from './components/Why'
import Pricing from './components/Pricing'
import Contact from './components/Contact'
import Footer from './components/Footer'

// the page never waits for Bob: his 3D arrives after the first paint
const BobStage = lazy(() => import('./three/BobStage'))

export default function App() {
  const [showBob, setShowBob] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setShowBob(true), 120)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(watchReveals, [])

  useEffect(() => {
    if (world.reducedMotion) return
    const lenis = new Lenis({ lerp: 0.12, autoRaf: true })
    setLenis(lenis)
    return () => {
      lenis.destroy()
      setLenis(undefined)
    }
  }, [])

  return (
    <div className="page">
      <Nav />
      <main>
        <Hero />
        <Value />
        <Services />
        <Why />
        <Pricing />
        <Contact />
      </main>
      <Footer />
      {showBob && (
        <Suspense fallback={null}>
          <BobStage />
        </Suspense>
      )}
    </div>
  )
}
