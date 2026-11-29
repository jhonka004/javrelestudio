/**
 * BenefitsBar.jsx — Horizontal Glassmorphism capsule with 4 benefits
 */
import { useEffect, useRef } from 'react'

const BENEFITS = [
  {
    title: 'Alta Calidad',
    desc: 'Código optimizado',
    iconGrad: 'linear-gradient(135deg, #F59E0B, #F97316)',
    iconSvg: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M13 2L4.09 12.65a1 1 0 00.76 1.65H11l-1 7.35L19.91 11.35a1 1 0 00-.76-1.65H13l1-7.7z" fill="white"/>
      </svg>
    ),
  },
  {
    title: 'Seguridad Total',
    desc: 'Tus datos protegidos',
    iconGrad: 'linear-gradient(135deg, #006BFF, #0047FF)',
    iconSvg: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M12 2l8 4v5c0 5.25-3.5 10.74-8 12-4.5-1.26-8-6.75-8-12V6l8-4z" fill="white" fillOpacity="0.9"/>
        <path d="M9 12l2 2 4-4" stroke="#006BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    title: 'Soporte Continuo',
    desc: 'Siempre contigo',
    iconGrad: 'linear-gradient(135deg, #7028FF, #A100FF)',
    iconSvg: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M3 18v-6a9 9 0 0118 0v6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3v5zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3v5z" fill="white"/>
      </svg>
    ),
  },
  {
    title: 'Entrega a Tiempo',
    desc: 'Cumplimos tus ideas',
    iconGrad: 'linear-gradient(135deg, #00D9FF, #006BFF)',
    iconSvg: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M4.5 16.5l3-9 4.5 4.5 4.5-4.5 3 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 3v3M12 18v3" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export default function BenefitsBar() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) el.classList.add('visible') },
      { threshold: 0.3 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="reveal relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 -mt-8 mb-8"
    >
      <div
        className="relative bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_12px_50px_-10px_rgba(16,22,51,0.10)] px-6 sm:px-8 py-5
          rounded-[28px] lg:rounded-full
          grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0
          overflow-hidden"
      >
        {/* Gradient bottom border */}
        <div
          className="absolute bottom-0 left-[10%] right-[10%] h-[2px] pointer-events-none"
          style={{ background: 'linear-gradient(90deg, transparent, #006BFF, #7028FF, #A100FF, transparent)' }}
        />

        {BENEFITS.map((b, i) => (
          <div key={b.title} className="flex items-center gap-3.5 relative">
            {/* Divider (not on first) */}
            {i > 0 && (
              <div className="hidden lg:block absolute -left-0.5 top-1/2 -translate-y-1/2 w-px h-8 bg-gradient-to-b from-transparent via-slate-300/60 to-transparent" />
            )}

            {/* Icon */}
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md"
              style={{ background: b.iconGrad }}
            >
              {b.iconSvg}
            </div>

            {/* Text */}
            <div>
              <div className="text-sm font-extrabold text-[#101633] leading-tight">{b.title}</div>
              <div className="text-xs text-[#52617F]">{b.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
