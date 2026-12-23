/**
 * Navbar.jsx — Header Glassmorphism Futurista de Javrel Studio
 * - Sticky top-0 z-50 con cápsula panorámica luminosa
 * - Isotipo JS 52x52 con brillo especular + Wordmark Javrel Studio
 * - Menú central en cápsula de cristal con iconos Lucide y separadores 1px
 * - Estado activo dinámico por IntersectionObserver + CTA Iniciar Proyecto
 * - Panel móvil/tablet Glassmorphism animado
 */
import { useState, useEffect } from 'react'
import { Home, LayoutGrid, Settings, FlaskConical, Mail, ArrowRight, Menu, X, Cpu } from 'lucide-react'

const LINKS = [
  { id: 'hero',      label: 'Inicio',    href: '#hero',      Icon: Home },
  { id: 'portfolio', label: 'Proyectos', href: '#portfolio', Icon: LayoutGrid },
  { id: 'services',  label: 'Servicios', href: '#services',  Icon: Settings },
  { id: 'mcp-ia',    label: 'API / MCP', href: '#mcp-ia',    Icon: Cpu, highlight: true },
  { id: 'lab',       label: 'Lab',       href: '#lab',       Icon: FlaskConical },
  { id: 'contact',   label: 'Contacto',  href: '#contact',   Icon: Mail },
]

export default function Navbar() {
  const [activeId, setActiveId] = useState('hero')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Detección de sección activa con IntersectionObserver
  useEffect(() => {
    const sections = LINKS.map(l => document.getElementById(l.id)).filter(Boolean)
    if (!sections.length) return

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length > 0) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    )

    sections.forEach(sec => obs.observe(sec))
    return () => obs.disconnect()
  }, [])

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3 pb-2 pointer-events-none">
      <div
        className="pointer-events-auto max-w-7xl mx-auto h-[76px] lg:h-[82px] px-4 sm:px-6 rounded-full flex items-center justify-between gap-4 transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(245, 248, 255, 0.84)' : 'rgba(245, 248, 255, 0.72)',
          backdropFilter: 'blur(22px) saturate(1.6)',
          WebkitBackdropFilter: 'blur(22px) saturate(1.6)',
          border: '1px solid rgba(255, 255, 255, 0.85)',
          boxShadow: scrolled
            ? '0 14px 40px -10px rgba(0, 107, 255, 0.18), 0 4px 16px -4px rgba(112, 40, 255, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.95)'
            : '0 12px 36px -10px rgba(0, 107, 255, 0.14), 0 4px 16px -4px rgba(112, 40, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        }}
      >
        {/* ── Izquierda: Isotipo JS 52x52 + Wordmark ──────────────────────── */}
        <a
          href="#hero"
          onClick={() => setActiveId('hero')}
          className="flex items-center gap-3 group shrink-0"
        >
          <div
            className="w-[46px] h-[46px] sm:w-[52px] sm:h-[52px] rounded-[15px] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 45%, #7028FF 80%, #A100FF 100%)',
              boxShadow: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.65), 0 8px 20px -4px rgba(0, 107, 255, 0.45)',
            }}
          >
            <span
              className="text-white text-lg sm:text-xl font-extrabold tracking-tighter select-none"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              JS
            </span>
          </div>
          <span
            className="text-lg sm:text-[21px] font-extrabold tracking-tight text-[#101633] whitespace-nowrap"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Javrel{' '}
            <span
              style={{
                background: 'linear-gradient(90deg, #006BFF 0%, #7028FF 55%, #A100FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Studio
            </span>
          </span>
        </a>

        {/* ── Centro: Cápsula de Cristal con enlaces Lucide ───────────────── */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center">
          <ul
            className="flex items-center px-2 py-1.5 rounded-full"
            style={{
              background: 'rgba(255, 255, 255, 0.78)',
              border: '1.5px solid rgba(255, 255, 255, 0.95)',
              boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.9), 0 6px 20px -6px rgba(16, 22, 51, 0.08)',
            }}
          >
            {LINKS.map((l, idx) => {
              const Icon = l.Icon
              const isActive = activeId === l.id
              return (
                <li key={l.href} className="flex items-center">
                  {idx > 0 && (
                    <span className="h-4 w-px bg-[#E2E8F0] mx-1 shrink-0" aria-hidden />
                  )}
                  <a
                    href={l.href}
                    onClick={() => setActiveId(l.id)}
                    className={`group/item inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] transition-all duration-300 ${
                      isActive
                        ? 'font-bold text-[#0047FF]'
                        : 'font-semibold text-[#52617F] hover:text-[#006BFF]'
                    }`}
                    style={{
                      transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      ...(isActive
                        ? {
                            background: 'linear-gradient(135deg, rgba(0, 217, 255, 0.22) 0%, rgba(0, 107, 255, 0.18) 100%)',
                            border: '1px solid rgba(0, 107, 255, 0.28)',
                            boxShadow: '0 4px 14px -4px rgba(0, 107, 255, 0.28), inset 0 1px 0 rgba(255,255,255,0.75)',
                          }
                        : {
                            border: '1px solid transparent',
                          }),
                    }}
                  >
                    <Icon
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isActive ? 'text-[#0047FF]' : 'group-hover/item:-translate-y-[1px]'
                      }`}
                      strokeWidth={isActive ? 2.3 : 1.9}
                    />
                    <span>{l.label}</span>
                    {l.highlight && (
                      <span className="ml-0.5 px-1.5 py-0.5 text-[9px] font-mono font-extrabold uppercase rounded-full bg-gradient-to-r from-[#00D9FF] to-[#7028FF] text-white">
                        SaaS
                      </span>
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* ── Derecha: Botón CTA "Iniciar Proyecto →" ────────────────────── */}
        <a
          href="#contact"
          onClick={() => setActiveId('contact')}
          className="hidden lg:inline-flex group/cta items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.98] shrink-0"
          style={{
            background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 42%, #7028FF 78%, #A100FF 100%)',
            boxShadow: 'inset 0 1px 1.5px rgba(255, 255, 255, 0.6), 0 10px 25px -5px rgba(112, 40, 255, 0.45)',
          }}
        >
          <span>Iniciar Proyecto</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-[3px]" strokeWidth={2.3} />
        </a>

        {/* ── Móvil / Tablet: Botón Hamburguesa Glassmorphism ─────────────── */}
        <button
          type="button"
          aria-label={open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
          className="lg:hidden w-11 h-11 rounded-2xl flex items-center justify-center text-[#101633] transition-all duration-200 hover:text-[#006BFF]"
          style={{
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1.5px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 6px 16px -4px rgba(0, 107, 255, 0.14)',
          }}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* ── Panel Móvil / Tablet Glassmorphism Animado ────────────────────── */}
      <div
        className={`lg:hidden max-w-7xl mx-auto mt-2.5 overflow-hidden transition-all duration-300 ease-out ${
          open ? 'pointer-events-auto opacity-100 translate-y-0 max-h-[480px]' : 'pointer-events-none opacity-0 -translate-y-2 max-h-0'
        }`}
      >
        <div
          className="rounded-[28px] p-4 shadow-2xl"
          style={{
            background: 'rgba(245, 248, 255, 0.92)',
            backdropFilter: 'blur(22px) saturate(1.6)',
            WebkitBackdropFilter: 'blur(22px) saturate(1.6)',
            border: '1.5px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 20px 50px -12px rgba(0, 107, 255, 0.22)',
          }}
        >
          <ul className="flex flex-col gap-1.5">
            {LINKS.map(l => {
              const Icon = l.Icon
              const isActive = activeId === l.id
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => {
                      setActiveId(l.id)
                      setOpen(false)
                    }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-all ${
                      isActive
                        ? 'font-bold text-[#0047FF]'
                        : 'font-semibold text-[#52617F] hover:text-[#006BFF] hover:bg-white/70'
                    }`}
                    style={
                      isActive
                        ? {
                            background: 'linear-gradient(135deg, rgba(0, 217, 255, 0.20) 0%, rgba(0, 107, 255, 0.14) 100%)',
                            border: '1px solid rgba(0, 107, 255, 0.25)',
                          }
                        : undefined
                    }
                  >
                    <Icon className="w-4 h-4" strokeWidth={isActive ? 2.3 : 1.9} />
                    <span>{l.label}</span>
                    {l.highlight && (
                      <span className="ml-0.5 px-1.5 py-0.5 text-[9px] font-mono font-extrabold uppercase rounded-full bg-gradient-to-r from-[#00D9FF] to-[#7028FF] text-white">
                        SaaS
                      </span>
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
          <a
            href="#contact"
            onClick={() => {
              setActiveId('contact')
              setOpen(false)
            }}
            className="mt-3 flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-full text-sm font-bold text-white"
            style={{
              background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 42%, #7028FF 78%, #A100FF 100%)',
              boxShadow: 'inset 0 1px 1.5px rgba(255, 255, 255, 0.6), 0 10px 25px -5px rgba(112, 40, 255, 0.45)',
            }}
          >
            <span>Iniciar Proyecto</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2.3} />
          </a>
        </div>
      </div>
    </header>
  )
}
