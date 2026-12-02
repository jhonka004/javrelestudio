/**
 * App.jsx — Root component, wires all sections together
 * Optimizado para carga inicial < 1s:
 *  - Hero + Portfolio + Navbar cargan de inmediato con cero librerías 3D/GSAP bloqueantes.
 *  - Secciones pesadas o debajo del fold se cargan bajo demanda con React.lazy + Suspense.
 */
import { useEffect, useRef, lazy, Suspense, useState } from 'react'
import { Sparkles, ArrowRight, MessageCircle } from 'lucide-react'
import FondoAnimadoTarjeta    from './components/FondoAnimadoTarjeta'
import Navbar                 from './components/Navbar'
import HeroSection            from './components/HeroSection'
import BenefitsBar            from './components/BenefitsBar'
import PortfolioSection       from './components/PortfolioSection'

const ElasticSideMenu      = lazy(() => import('./components/ElasticSideMenu'))
const ParallaxTechScene    = lazy(() => import('./components/ParallaxTechScene'))
const ServicesSection      = lazy(() => import('./components/ServicesSection'))
const InteractiveLabBanner = lazy(() => import('./components/InteractiveLabBanner'))
const ContactSection       = lazy(() => import('./components/ContactSection'))
const Footer               = lazy(() => import('./components/Footer'))
const AiChatWidget         = lazy(() => import('./components/AiChatWidget'))
const FloatingWhatsAppButton = lazy(() => import('./components/FloatingWhatsAppButton'))
const TarjetaDigital         = lazy(() => import('./components/TarjetaDigital'))

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '') || '/'
  return clean === '/tarjeta.html' ? '/tarjeta' : clean
}

function LazyGameViewport() {
  const hostRef = useRef(null)
  const [shouldMount, setShouldMount] = useState(false)

  useEffect(() => {
    const el = hostRef.current
    if (!el || shouldMount) return

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true)
          obs.disconnect()
        }
      },
      { rootMargin: '350px 0px', threshold: 0.01 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [shouldMount])

  const placeholder = (
    <section id="workflow" className="py-20 sm:py-24 px-6 bg-transparent">
      <div className="max-w-7xl mx-auto h-[360px] sm:h-[440px] rounded-3xl bg-white/75 backdrop-blur-md border border-white/60 shadow-lg flex flex-col items-center justify-center gap-3 text-center p-6">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-mono font-bold shadow-lg"
          style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
        >
          20
        </div>
        <p className="text-sm font-bold text-slate-900">Mini-Juego Interactivo · Javrel Pipeline</p>
        <p className="text-xs text-slate-700">El motor 2D a 60 FPS se cargará automáticamente al acercarte.</p>
      </div>
    </section>
  )

  return (
    <div ref={hostRef} className="w-full">
      {shouldMount ? (
        <Suspense fallback={placeholder}>
          <ParallaxTechScene />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  )
}

function LazyLabViewport() {
  const hostRef = useRef(null)
  const [shouldMount, setShouldMount] = useState(false)

  useEffect(() => {
    const el = hostRef.current
    if (!el || shouldMount) return

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true)
          obs.disconnect()
        }
      },
      { rootMargin: '400px 0px', threshold: 0.01 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [shouldMount])

  const placeholder = (
    <div className="h-[540px] sm:h-[640px] lg:h-[700px] rounded-3xl glass-card flex flex-col items-center justify-center gap-3 text-center p-6">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-mono font-bold shadow-lg"
        style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
      >
        3D
      </div>
      <p className="text-sm font-bold text-[#101633]">Laboratorio Interactivo Papertrails</p>
      <p className="text-xs text-[#52617F]">El motor WebGL se inicializará automáticamente al acercarte a esta sección.</p>
    </div>
  )

  return (
    <div ref={hostRef} className="reveal w-full">
      {shouldMount ? (
        <Suspense fallback={placeholder}>
          <InteractiveLabBanner />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  )
}

export default function App() {
  const [idleReady, setIdleReady] = useState(false)
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const onPopState = () => setPathname(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigateTo = (targetPath) => {
    const next = normalizePath(targetPath)
    if (next !== pathname) {
      window.history.pushState({}, '', next)
      setPathname(next)
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }

  useEffect(() => {
    if (pathname === '/tarjeta') {
      document.title = 'Javrel Studio | Desarrollo Web & Software a Medida'
    } else {
      document.title = 'Javrel Studio — Software, IA & Experiencias Digitales'
    }
  }, [pathname])

  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setIdleReady(true), { timeout: 400 })
      return () => window.cancelIdleCallback(id)
    }
    const t = window.setTimeout(() => setIdleReady(true), 150)
    return () => window.clearTimeout(t)
  }, [])

  // Global scroll-reveal observer
  useEffect(() => {
    if (pathname === '/tarjeta') return
    const els = document.querySelectorAll('.reveal')
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible')
      }),
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [idleReady, pathname])

  return (
    <>
      {/* Instancia única de fondo animado (z-0, pointer-events:none) compartida entre / y /tarjeta */}
      <FondoAnimadoTarjeta />

      {pathname === '/tarjeta' ? (
        <Suspense fallback={<div className="relative z-10 min-h-screen bg-transparent" />}>
          <TarjetaDigital onNavigateHome={() => navigateTo('/')} withBackground={false} />
        </Suspense>
      ) : (
        <>
          {/* Page structure (z-10+, fondo transparente para mostrar el canvas) */}
          <div className="relative z-10 bg-transparent">
            <Navbar />
            {idleReady && (
              <Suspense fallback={null}>
                <ElasticSideMenu />
              </Suspense>
            )}

            <main>
              <HeroSection />

              {/* Benefits bar immediately after Hero */}
              <BenefitsBar />

              <PortfolioSection />

              <LazyGameViewport />

              <Suspense fallback={<div className="h-96" />}>
                <ServicesSection />
              </Suspense>

              {/* CTA ligero hacia Tarjeta Digital (/tarjeta) */}
              <div className="max-w-3xl mx-auto my-8 px-4">
                <div className="bg-white/75 backdrop-blur-md border border-white/60 shadow-lg rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        Visita nuestra Tarjeta Digital y Redes
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                        Conoce nuestros canales oficiales, servicios rápidos y contacto directo
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center shrink-0">
                    <a
                      href="https://wa.me/573122174851"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp oficial de Javrel Studio"
                      title="WhatsApp oficial"
                      className="w-10 h-10 rounded-xl bg-white/80 border border-slate-200/80 text-[#16A34A] flex items-center justify-center shadow-sm hover:-translate-y-0.5 hover:bg-white transition-all duration-300 shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                    <a
                      href="/tarjeta"
                      onClick={(e) => {
                        e.preventDefault()
                        navigateTo('/tarjeta')
                      }}
                      className="group relative overflow-hidden flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#7C3AED] text-white font-semibold text-xs sm:text-sm shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
                    >
                      <span
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 translate-x-0 group-hover:translate-x-[320%] transition-transform duration-700"
                        aria-hidden="true"
                      />
                      <span>Abrir Tarjeta</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

          {/* Javrel Lab section — Contenedor protagonista ancho completo */}
          <section id="lab" className="py-28 px-6">
            <div className="max-w-7xl mx-auto">
              <div className="mb-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div>
                  <div className="reveal inline-flex items-center gap-2 glass-card rounded-full px-4 py-2 mb-5 text-xs font-mono font-semibold uppercase tracking-widest text-[#0891B2]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] animate-pulse" />
                    Javrel Lab · 3D Engine
                  </div>
                  <h2 className="reveal text-4xl sm:text-5xl font-black text-[#101633] leading-tight mb-3 tracking-tight">
                    Laboratorio<br />
                    <span className="gradient-text">Interactivo Papertrails</span>
                  </h2>
                  <p className="reveal text-[#52617F] text-lg max-w-2xl">
                    Explora un mundo procedural 3D en tiempo real directamente en el navegador:
                    física de papel plegado, clima dinámico, ciclo día/noche y navegación libre.
                  </p>
                </div>

                {/* Capabilities chips */}
                <div className="flex flex-wrap gap-2 reveal lg:max-w-md lg:justify-end">
                  {[
                    'Three.js / WebGL',
                    'Post-procesado HDR',
                    'Wave Function Collapse',
                    'Simuladores 3D',
                    'Audio Procedural',
                    '60 FPS',
                  ].map(chip => (
                    <span
                      key={chip}
                      className="glass-card text-xs font-mono font-medium text-[#52617F] px-3 py-1.5 rounded-full"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <LazyLabViewport />
            </div>
          </section>

          <Suspense fallback={<div className="h-64" />}>
            <ContactSection />
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </div>

      {idleReady && (
        <Suspense fallback={null}>
          <AiChatWidget />
          <FloatingWhatsAppButton />
        </Suspense>
      )}
        </>
      )}
    </>
  )
}
