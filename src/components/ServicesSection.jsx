/**
 * ServicesSection.jsx — "Qué desarrollamos" — 4 pillar cards
 * Glassmorphism 3D cards with floating icons, check lists, and CTA buttons.
 */
import { useEffect, useRef } from 'react'

const SERVICES = [
  {
    title: 'Desarrollo Web & E-commerce',
    subtitle: 'Alto Rendimiento',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <rect x="4" y="8" width="40" height="28" rx="4" fill="url(#svc1)" fillOpacity="0.15" stroke="#006BFF" strokeWidth="1.5"/>
        <rect x="12" y="14" width="24" height="4" rx="2" fill="#006BFF" fillOpacity="0.3"/>
        <rect x="12" y="22" width="16" height="3" rx="1.5" fill="#00D9FF" fillOpacity="0.5"/>
        <rect x="12" y="28" width="20" height="3" rx="1.5" fill="#006BFF" fillOpacity="0.2"/>
        <circle cx="38" cy="16" r="4" fill="#00D9FF" fillOpacity="0.6"/>
        <path d="M14 40h20" stroke="#006BFF" strokeWidth="2" strokeLinecap="round"/>
        <defs><linearGradient id="svc1" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#00D9FF"/><stop offset="1" stopColor="#006BFF"/></linearGradient></defs>
      </svg>
    ),
    items: ['Tienda Online con Vite + React', 'Pasarelas de pago integradas', 'SEO técnico y Core Web Vitals', 'Panel administrativo'],
    accentColor: '#006BFF',
    accentBg: 'rgba(0, 107, 255, 0.08)',
    glowColor: 'rgba(0, 107, 255, 0.25)',
    checkColor: '#006BFF',
    btnGrad: 'linear-gradient(100deg, #006BFF 0%, #00D9FF 100%)',
  },
  {
    title: 'Sistemas ERP, CRM y POS',
    subtitle: 'A Medida',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <rect x="6" y="10" width="36" height="26" rx="4" fill="url(#svc2)" fillOpacity="0.15" stroke="#7028FF" strokeWidth="1.5"/>
        <rect x="12" y="16" width="10" height="14" rx="2" fill="#7028FF" fillOpacity="0.2"/>
        <rect x="26" y="16" width="10" height="6" rx="2" fill="#A100FF" fillOpacity="0.3"/>
        <rect x="26" y="26" width="10" height="4" rx="1" fill="#7028FF" fillOpacity="0.15"/>
        <path d="M14 40h20" stroke="#7028FF" strokeWidth="2" strokeLinecap="round"/>
        <defs><linearGradient id="svc2" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7028FF"/><stop offset="1" stopColor="#A100FF"/></linearGradient></defs>
      </svg>
    ),
    items: ['Gestión de inventario en tiempo real', 'CRM con pipeline de ventas', 'Facturación electrónica', 'Reportes y dashboards'],
    accentColor: '#7028FF',
    accentBg: 'rgba(112, 40, 255, 0.08)',
    glowColor: 'rgba(112, 40, 255, 0.22)',
    checkColor: '#7028FF',
    btnGrad: 'linear-gradient(100deg, #7028FF 0%, #A100FF 100%)',
  },
  {
    title: 'Apps Web & Móviles',
    subtitle: 'Multiplataforma',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <rect x="14" y="4" width="20" height="36" rx="4" fill="url(#svc3)" fillOpacity="0.15" stroke="#00B4D8" strokeWidth="1.5"/>
        <rect x="18" y="10" width="12" height="20" rx="2" fill="#00D9FF" fillOpacity="0.15"/>
        <circle cx="24" cy="36" r="2" fill="#00B4D8" fillOpacity="0.5"/>
        <rect x="4" y="14" width="8" height="6" rx="2" fill="#00D9FF" fillOpacity="0.4"/>
        <rect x="36" y="14" width="8" height="6" rx="2" fill="#00B4D8" fillOpacity="0.4"/>
        <text x="6" y="19" fill="#00B4D8" fontSize="5" fontWeight="bold">iOS</text>
        <text x="37" y="19" fill="#00D9FF" fontSize="4.5" fontWeight="bold">&lt;/&gt;</text>
        <defs><linearGradient id="svc3" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#00D9FF"/><stop offset="1" stopColor="#00B4D8"/></linearGradient></defs>
      </svg>
    ),
    items: ['Progressive Web Apps (PWA)', 'React Native / Expo', 'APIs REST & GraphQL', 'Autenticación y seguridad'],
    accentColor: '#00B4D8',
    accentBg: 'rgba(0, 180, 216, 0.08)',
    glowColor: 'rgba(0, 217, 255, 0.22)',
    checkColor: '#00B4D8',
    btnGrad: 'linear-gradient(100deg, #00B4D8 0%, #00D9FF 100%)',
  },
  {
    title: 'Automatización e IA',
    subtitle: 'Inteligencia Aplicada',
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <circle cx="24" cy="20" r="12" fill="url(#svc4)" fillOpacity="0.15" stroke="#F97316" strokeWidth="1.5"/>
        <text x="17" y="24" fill="#F97316" fontSize="10" fontWeight="900">AI</text>
        <circle cx="12" cy="38" r="4" fill="#A100FF" fillOpacity="0.3"/>
        <circle cx="36" cy="38" r="4" fill="#F97316" fillOpacity="0.3"/>
        <path d="M16 36 L24 32 L32 36" stroke="#F97316" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
        <defs><linearGradient id="svc4" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F97316"/><stop offset="1" stopColor="#A100FF"/></linearGradient></defs>
      </svg>
    ),
    items: ['Chatbots con LLMs (GPT/Gemini)', 'Automatización con n8n / Make', 'Análisis predictivo', 'Integración de APIs de IA'],
    accentColor: '#F97316',
    accentBg: 'rgba(249, 115, 22, 0.08)',
    glowColor: 'rgba(249, 115, 22, 0.20)',
    checkColor: '#F97316',
    btnGrad: 'linear-gradient(100deg, #F97316 0%, #EF4444 100%)',
  },
]

export default function ServicesSection() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll('.reveal')
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible')
      }),
      { threshold: 0.1 }
    )
    els?.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section
      id="services"
      ref={sectionRef}
      className="cv-auto relative py-28 px-4 sm:px-6 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-16 text-center">
          {/* Decorative icon cluster */}
          <div className="reveal flex items-center justify-center gap-1 mb-3">
            <svg viewBox="0 0 32 32" className="w-8 h-8 opacity-70" fill="none">
              <polygon points="16,2 20,12 30,12 22,19 25,30 16,23 7,30 10,19 2,12 12,12" fill="url(#starg)" fillOpacity="0.5"/>
              <defs><linearGradient id="starg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#00D9FF"/><stop offset="1" stopColor="#7028FF"/></linearGradient></defs>
            </svg>
          </div>

          <div className="reveal inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-blue-200/70 shadow-sm px-5 py-2 mb-6 text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#006BFF]">
            Ecosistema de Soluciones
          </div>

          <h2 className="reveal text-4xl sm:text-5xl lg:text-6xl font-black text-[#101633] leading-tight mb-4 tracking-tight">
            Qué <span className="gradient-text" style={{ fontStyle: 'italic' }}>desarrollamos</span>
          </h2>
          <p className="reveal text-[#52617F] text-base sm:text-lg max-w-2xl mx-auto font-medium">
            Cuatro pilares tecnológicos para llevar tu negocio al siguiente nivel digital.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map((s, i) => (
            <div
              key={s.title}
              className="reveal group relative rounded-[28px] p-6 pb-5 overflow-hidden cursor-default
                bg-white/75 backdrop-blur-xl border border-white/80
                hover:-translate-y-1.5 transition-all duration-500 ease-out"
              style={{
                transitionDelay: `${i * 90}ms`,
                boxShadow: `0 20px 50px -15px rgba(16, 22, 51, 0.09), inset 0 1.5px 0 rgba(255,255,255,0.95)`,
              }}
            >
              {/* Hover glow overlay */}
              <div
                className="absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ boxShadow: `inset 0 0 0 1.5px ${s.accentColor}40, 0 0 40px -10px ${s.glowColor}` }}
              />

              {/* Ambient bottom glow */}
              <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-60 transition-opacity duration-500 pointer-events-none"
                style={{ background: s.glowColor }}
              />

              {/* 3D Icon badge */}
              <div className="relative z-10 mb-5">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center p-2.5 border border-white/80 shadow-md
                    group-hover:scale-110 group-hover:shadow-lg transition-all duration-[350ms]"
                  style={{ background: s.accentBg }}
                >
                  {s.icon}
                </div>
              </div>

              {/* Title & subtitle */}
              <div className="relative z-10">
                <h3 className="text-base font-extrabold text-[#101633] mb-0.5 leading-snug">{s.title}</h3>
                <p className="text-xs font-bold italic mb-4" style={{ color: s.accentColor }}>{s.subtitle}</p>
              </div>

              {/* Checklist */}
              <ul className="relative z-10 space-y-2 mb-5">
                {s.items.map(item => (
                  <li key={item} className="flex items-start gap-2 text-[13px] text-[#52617F] leading-snug">
                    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" fill={s.accentColor} fillOpacity="0.12"/>
                      <path d="M5 8l2.5 2.5L11 6" stroke={s.checkColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <a
                href="#contact"
                className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white
                  shadow-md hover:shadow-lg hover:scale-[1.03] active:scale-[0.98] transition-all duration-300"
                style={{ background: s.btnGrad }}
              >
                Explorar más
                <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7h10M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
