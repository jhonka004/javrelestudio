/**
 * ContactSection.jsx — "Cotización Rápida" with redesigned Glassmorphism form
 * Preserves ALL existing WhatsApp/email logic, validation, and URL building.
 */
import { useState } from 'react'

const NEEDS = [
  {
    id: 'web',
    label: 'Sitio Web / Landing',
    msg: 'Sitio web o landing page',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="w-4.5 h-4.5">
        <circle cx="10" cy="10" r="8" stroke="#006BFF" strokeWidth="1.5"/>
        <path d="M2 10h16M10 2a14 14 0 010 16M10 2a14 14 0 000 16" stroke="#006BFF" strokeWidth="1.2"/>
      </svg>
    ),
    color: '#006BFF',
  },
  {
    id: 'ecomm',
    label: 'E-commerce / Tienda',
    msg: 'tienda e-commerce',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="w-4.5 h-4.5">
        <path d="M3 3h2l1.5 9h8l2-6H6" stroke="#7028FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="8" cy="16" r="1.5" fill="#7028FF"/>
        <circle cx="14" cy="16" r="1.5" fill="#7028FF"/>
      </svg>
    ),
    color: '#7028FF',
  },
  {
    id: 'erp',
    label: 'ERP / CRM / POS',
    msg: 'sistema ERP, CRM o POS',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="w-4.5 h-4.5">
        <circle cx="10" cy="10" r="7" stroke="#0047FF" strokeWidth="1.5"/>
        <path d="M10 6v4l3 2" stroke="#0047FF" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    color: '#0047FF',
  },
  {
    id: 'app',
    label: 'App Móvil / PWA',
    msg: 'aplicación móvil o PWA',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="w-4.5 h-4.5">
        <rect x="5" y="2" width="10" height="16" rx="2" stroke="#00B4D8" strokeWidth="1.5"/>
        <circle cx="10" cy="15" r="1" fill="#00B4D8"/>
      </svg>
    ),
    color: '#00B4D8',
  },
  {
    id: 'ai',
    label: 'IA / Automatización',
    msg: 'solución de IA o automatización',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="w-4.5 h-4.5">
        <rect x="4" y="4" width="12" height="12" rx="2" stroke="#A100FF" strokeWidth="1.5"/>
        <circle cx="8" cy="10" r="1.5" fill="#A100FF"/>
        <circle cx="12" cy="10" r="1.5" fill="#A100FF"/>
        <path d="M8 14h4" stroke="#A100FF" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
    color: '#A100FF',
  },
  {
    id: 'other',
    label: 'Otro proyecto',
    msg: 'un proyecto personalizado',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="w-4.5 h-4.5">
        <polygon points="10,2 12.5,7.5 18,8 14,12 15,18 10,15 5,18 6,12 2,8 7.5,7.5" fill="#F59E0B" fillOpacity="0.8"/>
      </svg>
    ),
    color: '#F59E0B',
  },
]

export default function ContactSection() {
  const [selected, setSelected] = useState([])
  const [name, setName]         = useState('')

  const toggle = (id) => setSelected(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  )

  const buildWAMsg = () => {
    const needsText = selected.length
      ? selected.map(id => NEEDS.find(n => n.id === id)?.msg).join(', ')
      : 'un proyecto digital'
    const greeting  = name ? `Hola, soy ${name}` : 'Hola'
    return encodeURIComponent(
      `${greeting}. Me interesa cotizar ${needsText} con Javrel Studio. ¿Podemos hablar?`
    )
  }

  const waUrl = `https://wa.me/573001234567?text=${buildWAMsg()}`

  return (
    <section id="contact" className="relative py-28 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-blue-200/70 shadow-sm px-5 py-2 mb-6 text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#006BFF]">
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <path d="M8 1L4.5 9h3L6.5 15 11.5 7h-3L9.5 1z" fill="#006BFF"/>
            </svg>
            Cotización Rápida
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-black text-[#101633] mb-4 leading-tight tracking-tight">
            ¿Listo para construir<br />
            <span className="gradient-text">algo increíble</span>?
          </h2>

          <p className="text-[#52617F] text-base sm:text-lg font-medium">
            Cuéntanos qué necesitas — te respondemos en menos de{' '}
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#006BFF]/8 text-[#006BFF] font-bold text-sm">
              24 h.
            </span>
          </p>
        </div>

        {/* 2-col layout: visual + form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left: 3D Visual composition */}
          <div className="hidden lg:flex lg:col-span-5 justify-center relative">
            <div className="relative w-full max-w-[380px] h-[400px]">
              {/* Luminous pedestal */}
              <div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[280px] h-[60px] rounded-full blur-2xl opacity-50"
                style={{ background: 'linear-gradient(90deg, #00D9FF, #006BFF, #7028FF)' }}
              />

              {/* Smartphone */}
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-10 w-[140px] h-[260px] rounded-3xl border-2 border-white/80 shadow-2xl overflow-hidden"
                style={{ background: 'linear-gradient(180deg, #0B1437, #101A55)' }}
              >
                <div className="p-3 h-full flex flex-col justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#006BFF] to-[#7028FF]" />
                    <div className="h-2 w-14 rounded bg-white/20" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 w-full rounded bg-white/15" />
                    <div className="h-2 w-3/4 rounded bg-white/10" />
                    <div className="h-8 w-full rounded-lg bg-gradient-to-r from-[#006BFF] to-[#7028FF] mt-3" />
                  </div>
                </div>
              </div>

              {/* Chat bubble */}
              <div
                className="absolute top-16 right-6 w-[80px] h-[65px] rounded-2xl rounded-bl-sm shadow-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #006BFF, #0047FF)', animation: 'floatCube 7s ease-in-out infinite' }}
              >
                <svg viewBox="0 0 24 24" fill="white" className="w-7 h-7">
                  <path d="M12 2C6.48 2 2 5.58 2 10c0 2.24 1.12 4.26 2.92 5.72L4 20l4.5-2.08c1.1.4 2.3.58 3.5.58 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
                  <circle cx="8" cy="10" r="1.2" fill="#0047FF"/>
                  <circle cx="12" cy="10" r="1.2" fill="#0047FF"/>
                  <circle cx="16" cy="10" r="1.2" fill="#0047FF"/>
                </svg>
              </div>

              {/* Envelope */}
              <div
                className="absolute top-28 left-4 w-[70px] h-[52px] rounded-xl shadow-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #7028FF, #A100FF)', animation: 'floatCube 8s ease-in-out 1.5s infinite' }}
              >
                <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                  <path d="M3 8l9 6 9-6M3 8v10a2 2 0 002 2h14a2 2 0 002-2V8M3 8a2 2 0 012-2h14a2 2 0 012 2"/>
                </svg>
              </div>

              {/* Headphones */}
              <div
                className="absolute bottom-28 left-0 w-[60px] h-[60px] rounded-2xl shadow-xl flex items-center justify-center bg-white/95 border border-white/80"
                style={{ animation: 'floatCube 7.5s ease-in-out 2.5s infinite' }}
              >
                <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
                  <path d="M3 18v-6a9 9 0 0118 0v6" stroke="#00D9FF" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3v5zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3v5z" fill="#00D9FF"/>
                </svg>
              </div>

              {/* Floating crystal cubes */}
              <div
                className="absolute top-4 left-14 w-6 h-6"
                style={{ animation: 'floatCube 6s ease-in-out infinite' }}
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <polygon points="12,2 22,8 12,14 2,8" fill="#006BFF" fillOpacity="0.3"/>
                  <polygon points="2,8 12,14 12,22 2,16" fill="#00D9FF" fillOpacity="0.2"/>
                  <polygon points="22,8 12,14 12,22 22,16" fill="#7028FF" fillOpacity="0.3"/>
                </svg>
              </div>
              <div
                className="absolute bottom-16 right-2 w-5 h-5"
                style={{ animation: 'floatCube 7s ease-in-out 1s infinite' }}
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <polygon points="12,2 22,8 12,14 2,8" fill="#7028FF" fillOpacity="0.4"/>
                  <polygon points="2,8 12,14 12,22 2,16" fill="#A100FF" fillOpacity="0.25"/>
                  <polygon points="22,8 12,14 12,22 22,16" fill="#006BFF" fillOpacity="0.3"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Right: Form Panel */}
          <div className="lg:col-span-7">
            <div
              className="relative rounded-[32px] bg-white/80 backdrop-blur-2xl border border-white/85 p-7 sm:p-9 overflow-hidden"
              style={{
                boxShadow: '0 24px 70px -18px rgba(16, 22, 51, 0.12), inset 0 1.5px 0 rgba(255,255,255,0.98)',
              }}
            >
              {/* Gradient accent line at top */}
              <div
                className="absolute top-0 right-8 w-[120px] h-[3px] rounded-b-full"
                style={{ background: 'var(--grad-marca)' }}
              />

              {/* Form header */}
              <div className="flex items-start gap-3 mb-7">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #006BFF, #7028FF)' }}
                >
                  <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                    <path d="M12 2C6.48 2 2 5.58 2 10c0 2.24 1.12 4.26 2.92 5.72L4 20l4.5-2.08c1.1.4 2.3.58 3.5.58 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#101633]">Tu solicitud, en buenas manos</h3>
                  <p className="text-sm text-[#52617F]">Completa el formulario y recibe una respuesta personalizada.</p>
                </div>
              </div>

              {/* Name field */}
              <div className="mb-7">
                <label className="flex items-center gap-2 text-sm font-bold text-[#101633] mb-2.5">
                  <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                    <circle cx="8" cy="5" r="3" stroke="#006BFF" strokeWidth="1.5"/>
                    <path d="M2 14c0-3 2.5-5 6-5s6 2 6 5" stroke="#006BFF" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Tu nombre
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="¿Cómo te llamas?"
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200/80 bg-white/70 text-[#101633] placeholder:text-slate-400 text-sm
                    focus:outline-none focus:ring-2 focus:ring-[#006BFF]/25 focus:border-[#006BFF]/40 transition-all duration-200"
                />
              </div>

              {/* Need selector */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-[#101633] mb-3">
                  ¿Qué necesitas? <span className="text-[#52617F] font-normal">(selecciona uno o varios)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {NEEDS.map(n => {
                    const active = selected.includes(n.id)
                    return (
                      <button
                        key={n.id}
                        onClick={() => toggle(n.id)}
                        className={`
                          flex items-center gap-2 text-left px-3.5 py-3 rounded-xl border text-[13px] font-semibold
                          transition-all duration-250 cursor-pointer
                          ${active
                            ? 'bg-white shadow-md scale-[1.02]'
                            : 'bg-white/50 hover:bg-white/80 hover:shadow-sm'
                          }
                        `}
                        style={active ? {
                          borderColor: n.color,
                          borderWidth: '1.5px',
                          boxShadow: `0 0 0 3px ${n.color}12, 0 4px 16px -4px ${n.color}20`,
                          color: '#101633',
                        } : {
                          borderColor: 'rgba(148,163,184,0.3)',
                          color: '#52617F',
                        }}
                      >
                        {n.icon}
                        {n.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn-magnetic inline-flex items-center justify-center gap-3 py-4 px-6 rounded-2xl text-base font-bold text-white shadow-lg
                    hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                  style={{ background: 'var(--grad-boton)' }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  Escríbenos por WhatsApp →
                </a>
                <a
                  href="mailto:hola@javrelstudio.com"
                  className="inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl border border-slate-200/80
                    bg-white/70 backdrop-blur-md text-sm font-bold text-[#101633]
                    hover:border-[#006BFF]/40 hover:shadow-md transition-all duration-300"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 8l9 6 9-6M3 8v10a2 2 0 002 2h14a2 2 0 002-2V8M3 8a2 2 0 012-2h14a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Enviar correo
                </a>
              </div>

              {/* Trust footer */}
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#52617F] mt-5">
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                  <path d="M8 1l5 2.5v3.5c0 3.5-2.2 7.2-5 8-2.8-.8-5-4.5-5-8V3.5L8 1z" fill="#22C55E" fillOpacity="0.8"/>
                  <path d="M6 8l1.5 1.5L10.5 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Tu información es 100% confidencial · Respuesta garantizada en &lt; 24 h.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
