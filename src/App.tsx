import { lazy, Suspense, useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { glanceAt, now, play, say, setStage, useSpeech, world, type StageId } from './lib/store'
import { setLenis } from './lib/scroll'
import Nav from './components/Nav'
import Sky from './components/Sky'
import Hero from './components/Hero'
import Tape from './components/Tape'
import Services from './components/Services'
import Process from './components/Process'
import Builder from './components/Builder'
import Contact from './components/Contact'
import { useSpotlight } from './components/magic'
import Footer from './components/Footer'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// three.js is the heaviest chunk — load it after the page paints
const Stage = lazy(() => import('./three/Stage'))

const STAGE_LINES: Partial<Record<StageId, string>> = {
  services: 'Grab a hard hat — let’s build! 🔨',
  process: 'Every great build starts with a blueprint.',
  builder: 'Pick your modules. I’ll frame ’em up.',
  cta: 'Ready when you are, boss.',
}

export default function App() {
  useSpotlight()
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    world.reducedMotion = reduce

    const onMove = (e: PointerEvent) => {
      world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      world.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
      world.pointerAt = now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    // Context-aware: Bob glances at (and cheers on) the main calls to action
    let lastCheer = 0
    const onOver = (e: PointerEvent) => {
      const btn = (e.target as Element).closest?.('.btn--hat, .tile')
      if (!btn) return
      glanceAt(btn, 1.8)
      if (btn.classList.contains('btn--hat') && now() - lastCheer > 3) {
        lastCheer = now()
        play('thumbsUp', 1.5)
      }
    }
    document.addEventListener('pointerover', onOver)

    let lenis: Lenis | undefined
    const raf = (time: number) => lenis?.raf(time * 1000)
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
      lenis.on('scroll', (l: Lenis) => {
        ScrollTrigger.update()
        world.scrollVel = l.velocity
      })
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
      setLenis(lenis)
    }

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      gsap.ticker.remove(raf)
      lenis?.destroy()
      setLenis(undefined)
    }
  }, [])

  // Each chapter tells the 3D director where Bob should be
  useGSAP(() => {
    const ids: StageId[] = ['hero', 'services', 'process', 'builder', 'cta']
    ids.forEach((id) => {
      ScrollTrigger.create({
        trigger: `[data-stage="${id}"]`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (!self.isActive) return
          const changed = world.stage !== id
          setStage(id)
          const line = STAGE_LINES[id]
          if (changed && line) say(line)
        },
      })
    })
  })

  return (
    <>
      <Sky />
      <Suspense fallback={null}>
        <Stage />
      </Suspense>
      <SpeechBubble />
      <Nav />
      <main>
        <Hero />
        <Tape />
        <Services />
        <Process />
        <Builder />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

function SpeechBubble() {
  const text = useSpeech()
  return (
    <div id="bob-bubble" className="bubble-anchor" aria-live="polite">
      <div className={`bubble ${text ? 'bubble--on' : ''}`}>{text}</div>
    </div>
  )
}
