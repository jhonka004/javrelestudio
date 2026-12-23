/**
 * App.jsx — Root component, wires all sections together
 * Optimizado para carga inicial < 1s:
 *  - Hero + Portfolio + Navbar cargan de inmediato con cero librerías 3D/GSAP bloqueantes.
 *  - Secciones pesadas o debajo del fold se cargan bajo demanda con React.lazy + Suspense.
 */
import { useEffect, useRef, lazy, Suspense, useState } from 'react'
import { ArrowRight, MessageCircle } from 'lucide-react'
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
const McpSaasSection         = lazy(() => import('./components/McpSaasSection'))
const AdminDashboard         = lazy(() => import('./components/AdminDashboard'))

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
    <section id="workflow" className="cv-auto py-20 sm:py-24 px-6 bg-transparent">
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
      { rootMargin: '150px 0px', threshold: 0.05 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [shouldMount])

  const facade = (
    <div
      className="relative h-[540px] sm:h-[640px] lg:h-[700px] rounded-3xl overflow-hidden border border-white/80 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.18)] flex flex-col items-center justify-center text-center p-6 sm:p-10"
      style={{
        background:
          'radial-gradient(circle at 25% 25%, rgba(251, 191, 36, 0.22), transparent 52%), radial-gradient(circle at 80% 75%, rgba(16, 185, 129, 0.20), transparent 55%), linear-gradient(135deg, #1E293B 0%, #0F172A 55%, #1E1B4B 100%)',
      }}
    >
      {/* Textura sutil de papel / cuadrícula */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-lg flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {['Three.js / WebGL', '60 FPS', 'Post-procesado HDR', 'DPR ≤ 1.5'].map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold text-cyan-200 bg-white/10 backdrop-blur-md border border-white/15"
            >
              {tag}
            </span>
          ))}
        </div>

        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-mono text-lg font-extrabold shadow-xl"
          style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
        >
          3D
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Laboratorio Interactivo Papertrails
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            Mundo procedural 3D con física de papel plegado, ciclo día/noche y audio ambiental. Se pausa automáticamente fuera de pantalla para mantener el scroll a 60 FPS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShouldMount(true)}
          className="mt-1 inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white shadow-lg shadow-blue-500/30 hover:scale-105 active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(100deg, #007BFF 0%, #174BFF 45%, #A000FF 100%)' }}
        >
          <span>Iniciar Laboratorio 3D</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )

  return (
    <div ref={hostRef} className="reveal w-full">
      {shouldMount ? (
        <Suspense fallback={facade}>
          <InteractiveLabBanner />
        </Suspense>
      ) : (
        facade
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
    } else if (pathname === '/admin') {
      document.title = 'Admin SaaS | Javrel Studio MCP'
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
    if (pathname === '/tarjeta' || pathname === '/admin') return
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
      ) : pathname === '/admin' ? (
        <Suspense fallback={<div className="relative z-10 min-h-screen bg-transparent" />}>
          <AdminDashboard onNavigateHome={() => navigateTo('/')} />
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

              <Suspense fallback={<div className="h-96" />}>
                <McpSaasSection />
              </Suspense>

              {/* CTA cristal luminoso hacia Tarjeta Digital (/tarjeta) */}
              <div className="max-w-3xl mx-auto my-10 px-4">
                <style>{`
                  @keyframes ctaGlassShimmer {
                    0%, 60% { transform: translate3d(-140%, 0, 0) skewX(-22deg); opacity: 0; }
                    70% { opacity: 0.95; }
                    100% { transform: translate3d(340%, 0, 0) skewX(-22deg); opacity: 0; }
                  }
                  @keyframes ctaPingSoft {
                    0% { transform: scale(1); opacity: 0.55; }
                    75%, 100% { transform: scale(1.42); opacity: 0; }
                  }
                  .cta-glass-shimmer {
                    animation: ctaGlassShimmer 4.2s ease-in-out infinite;
                    will-change: transform, opacity;
                  }
                  .cta-ping-soft {
                    animation: ctaPingSoft 2.6s cubic-bezier(0, 0, 0.2, 1) infinite;
                    will-change: transform, opacity;
                  }
                `}</style>

                <div className="group/banner relative p-[2px] rounded-2xl bg-gradient-to-r from-[#00A3FF] via-[#3B82F6] to-[#8B5CF6] shadow-[0_10px_30px_rgba(59,130,246,0.22)] hover:shadow-[0_16px_40px_rgba(139,92,246,0.38)] hover:-translate-y-1 hover:scale-[1.015] active:scale-[0.985] transition-all duration-300">
                  <div className="relative overflow-hidden rounded-[14px] bg-white/75 bg-gradient-to-r from-white/85 via-sky-50/75 to-purple-50/80 backdrop-blur-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    {/* Reflejo cristalino periódico */}
                    <span
                      className="cta-glass-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                      aria-hidden="true"
                    />

                    <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3.5 min-w-0">
                      {/* Ícono de redes / conexión digital */}
                      <div className="relative shrink-0">
                        <span
                          className="cta-ping-soft pointer-events-none absolute inset-0 rounded-xl border-2 border-[#00A3FF]"
                          aria-hidden="true"
                        />
                        <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-[#00A3FF] to-[#7C3AED] text-white flex items-center justify-center shadow-md shadow-blue-500/30">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-6 h-6"
                            aria-hidden="true"
                          >
                            <circle cx="18" cy="5" r="2.5" />
                            <circle cx="6" cy="12" r="2.5" />
                            <circle cx="18" cy="19" r="2.5" />
                            <line x1="8.3" y1="10.8" x2="15.7" y2="6.2" />
                            <line x1="8.3" y1="13.2" x2="15.7" y2="17.8" />
                          </svg>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug tracking-tight">
                          Visita nuestra{' '}
                          <span className="bg-gradient-to-r from-[#0066FF] to-[#7C3AED] bg-clip-text text-transparent">
                            Tarjeta Digital y Redes
                          </span>
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 font-medium mt-0.5">
                          Conoce nuestros canales oficiales, servicios rápidos y contacto directo
                        </p>
                      </div>
                    </div>

                    <div className="relative z-10 flex items-center gap-2.5 w-full sm:w-auto justify-center shrink-0">
                      <a
                        href="https://wa.me/573122174851"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp oficial de Javrel Studio"
                        title="WhatsApp oficial"
                        className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-md shadow-emerald-500/30 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 shrink-0"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </a>
                      <a
                        href="/tarjeta"
                        onClick={(e) => {
                          e.preventDefault()
                          navigateTo('/tarjeta')
                        }}
                        className="group relative overflow-hidden flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0099FF] via-[#2563EB] to-[#7C3AED] text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-500/30 hover:-translate-y-0.5 active:scale-95 transition-all duration-300"
                      >
                        <span
                          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 translate-x-0 group-hover:translate-x-[320%] transition-transform duration-700"
                          aria-hidden="true"
                        />
                        <span>Abrir Tarjeta</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

          {/* Javrel Lab section — Contenedor protagonista ancho completo */}
          <section id="lab" className="cv-auto py-28 px-6">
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
          <Footer onNavigateAdmin={() => navigateTo('/admin')} />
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
