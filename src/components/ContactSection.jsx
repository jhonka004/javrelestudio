/**
 * ContactSection.jsx — "Cotización Rápida" Glassmorphism 3D Ultra Premium
 * Conserva fondo transparente (para mostrar efectos globales), selección múltiple,
 * construcción de mensaje WhatsApp y enlace mailto intactos.
 */
import { useState } from 'react'
import {
  Globe,
  ShoppingCart,
  Clock,
  Smartphone,
  Bot,
  Star,
  Check,
  Video,
  Headphones,
  MessageCircle,
  Mail,
  User,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'

const NEEDS = [
  {
    id: 'web',
    label: 'Sitio Web / Landing',
    msg: 'Sitio web o landing page',
    Icon: Globe,
    color: '#2563eb',
    iconBg: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)',
  },
  {
    id: 'ecomm',
    label: 'E-commerce / Tienda',
    msg: 'tienda e-commerce',
    Icon: ShoppingCart,
    color: '#7c3aed',
    iconBg: 'linear-gradient(135deg, #a855f7 0%, #6d28d9 100%)',
  },
  {
    id: 'erp',
    label: 'ERP / CRM / POS',
    msg: 'sistema ERP, CRM o POS',
    Icon: Clock,
    color: '#1d4ed8',
    iconBg: 'linear-gradient(135deg, #60a5fa 0%, #1d4ed8 100%)',
  },
  {
    id: 'app',
    label: 'App Móvil / PWA',
    msg: 'aplicación móvil o PWA',
    Icon: Smartphone,
    color: '#0284c7',
    iconBg: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
  },
  {
    id: 'ai',
    label: 'IA / Automatización',
    msg: 'solución de IA o automatización',
    Icon: Bot,
    color: '#9333ea',
    iconBg: 'linear-gradient(135deg, #c084fc 0%, #7c3aed 100%)',
  },
  {
    id: 'other',
    label: 'Otro proyecto',
    msg: 'un proyecto personalizado',
    Icon: Star,
    color: '#f59e0b',
    iconBg: 'linear-gradient(135deg, #fde047 0%, #f59e0b 100%)',
  },
]

export default function ContactSection() {
  const [selected, setSelected] = useState([])
  const [name, setName] = useState('')

  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )

  const buildWAMsg = () => {
    const needsText = selected.length
      ? selected.map((id) => NEEDS.find((n) => n.id === id)?.msg).join(', ')
      : 'un proyecto digital'
    const greeting = name ? `Hola, soy ${name}` : 'Hola'
    return encodeURIComponent(
      `${greeting}. Me interesa cotizar ${needsText} con Javrel Studio. ¿Podemos hablar?`
    )
  }

  const waUrl = `https://wa.me/573122174851?text=${buildWAMsg()}`

  return (
    <section
      id="contact"
      className="contact-section-3d cv-auto relative py-24 sm:py-28 px-4 lg:px-8"
    >
      <div className="max-w-[1280px] mx-auto relative z-10">
        {/* Encabezado principal */}
        <div className="text-center mb-14 sm:mb-16">
          <h2 className="relative inline-block text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold text-[#0b1220] mb-5 leading-[1.1] tracking-[-0.03em]">
            {/* Dos pequeños trazos luminosos decorativos a la izquierda */}
            <span
              className="hidden sm:block pointer-events-none absolute -left-12 top-2"
              aria-hidden="true"
            >
              <svg width="38" height="36" viewBox="0 0 38 36" fill="none">
                <path
                  d="M28 4L14 14"
                  stroke="url(#sparkStrokeA)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M32 20L10 22"
                  stroke="url(#sparkStrokeB)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="sparkStrokeA" x1="14" y1="14" x2="28" y2="4" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#38bdf8" />
                    <stop offset="1" stopColor="#2563eb" />
                  </linearGradient>
                  <linearGradient id="sparkStrokeB" x1="10" y1="22" x2="32" y2="20" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#06b6d4" />
                    <stop offset="1" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
              </svg>
            </span>

            ¿Listo para construir
            <br />
            <span className="contact-heading-grad">algo increíble</span>?
          </h2>

          <p className="text-[#475569] text-base sm:text-lg font-medium max-w-2xl mx-auto">
            Cuéntanos qué necesitas — te respondemos en menos de{' '}
            <span className="relative inline-block font-extrabold text-[#1d4ed8]">
              24h.
              <svg
                className="absolute -bottom-1.5 left-0 w-full h-2.5 overflow-visible"
                viewBox="0 0 60 10"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2 7C18 1.5 42 1.5 58 6.5"
                  stroke="url(#underline24h)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="underline24h" x1="0" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#06b6d4" />
                    <stop offset="0.5" stopColor="#2563eb" />
                    <stop offset="1" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
          </p>
        </div>

        {/* 2 columnas equilibradas: Smartphone 3D (izq) + Formulario glass (der) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Columna izquierda — Smartphone 3D flotante en CSS puro */}
          <div className="hidden lg:flex lg:col-span-5 justify-center relative">
            <div className="contact-phone-stage relative w-full max-w-[400px] h-[460px] flex items-center justify-center">
              {/* Anillo orbital luminoso alrededor del teléfono */}
              <div className="contact-orbital-ring" aria-hidden="true" />

              {/* Pedestal circular luminoso 3D con anillos concéntricos */}
              <div className="contact-pedestal-wrap" aria-hidden="true">
                <div className="contact-pedestal-halo" />
                <div className="contact-pedestal-ring-outer" />
                <div className="contact-pedestal-ring-top" />
                <div className="contact-pedestal-ring-inner" />
              </div>

              {/* Smartphone 3D en perspectiva */}
              <div className="contact-phone-3d relative z-10 -translate-y-4">
                <div className="contact-phone-screen">
                  {/* Dynamic Island / notch minimalista */}
                  <div className="relative z-10 flex items-center justify-between px-4 pt-2.5">
                    <span className="text-[9px] font-mono text-white/70">9:41</span>
                    <div className="w-16 h-4 rounded-full bg-black/85 border border-white/10" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  </div>

                  {/* Ondas luminosas azul-violeta animadas dentro de la pantalla */}
                  <div className="phone-wave-ribbon" aria-hidden="true" />
                  <div className="phone-wave-stroke" aria-hidden="true" />

                  {/* Reflejo diagonal en pantalla */}
                  <div className="phone-screen-glare" aria-hidden="true" />

                  {/* Barra inferior glass dentro del teléfono */}
                  <div className="absolute bottom-5 left-3.5 right-3.5 z-10">
                    <div
                      className="h-10 rounded-2xl border border-white/30 backdrop-blur-md flex items-center justify-center gap-2 px-3 shadow-lg"
                      style={{
                        background: 'linear-gradient(135deg, rgba(56,189,248,0.38) 0%, rgba(124,58,237,0.48) 100%)',
                      }}
                    >
                      <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
                      <span className="text-[10px] font-semibold text-white tracking-wide">
                        Javrel Online
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Iconos flotantes 3D tipo app badge de cristal */}
              {/* 1. Videollamada (morado) */}
              <div
                className="contact-app-badge badge-purple top-16 left-5 w-[72px] h-[72px] z-20"
                style={{ animationDelay: '0s' }}
                aria-hidden="true"
              >
                <Video className="w-8 h-8 text-white" strokeWidth={2.2} />
              </div>

              {/* 2. Soporte / audífonos (blanco glass) */}
              <div
                className="contact-app-badge badge-glass bottom-28 left-2 w-[68px] h-[68px] z-20"
                style={{ animationDelay: '1.8s' }}
                aria-hidden="true"
              >
                <Headphones className="w-8 h-8 text-[#2563eb]" strokeWidth={2.4} />
              </div>

              {/* 3. Chat (azul eléctrico) */}
              <div
                className="contact-app-badge badge-blue top-20 right-3 w-[74px] h-[74px] z-20"
                style={{ animationDelay: '0.9s' }}
                aria-hidden="true"
              >
                <MessageCircle className="w-8 h-8 text-white" strokeWidth={2.2} />
              </div>
            </div>
          </div>

          {/* Columna derecha — Formulario de cristal translúcido 3D */}
          <div className="lg:col-span-7">
            <div className="contact-glass-panel p-6 sm:p-8 lg:p-9">
              {/* Barra superior fina con gradiente azul → violeta */}
              <div
                className="absolute top-0 right-10 w-[132px] h-[3.5px] rounded-b-full"
                style={{ background: 'linear-gradient(90deg, #06b6d4 0%, #2563eb 50%, #7c3aed 100%)' }}
                aria-hidden="true"
              />

              <div className="relative z-10">
                {/* Cabecera del formulario */}
                <div className="flex items-start gap-3.5 mb-6">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-[0_10px_22px_-6px_rgba(37,99,235,0.5)]"
                    style={{ background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 55%, #7c3aed 100%)' }}
                  >
                    <MessageCircle className="w-5 h-5 text-white" strokeWidth={2.2} />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#0b1220] tracking-[-0.02em]">
                      Tu solicitud, en buenas manos
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                      Completa el formulario y recibe una respuesta personalizada.
                    </p>
                  </div>
                </div>

                {/* Input de nombre estilo pill glass */}
                <div className="mb-6">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#0b1220] mb-2">
                    <span className="w-5 h-5 rounded-full bg-blue-500/12 text-[#2563eb] flex items-center justify-center">
                      <User className="w-3.5 h-3.5" strokeWidth={2.4} />
                    </span>
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="¿Cómo te llamas?"
                    className="contact-glass-input w-full px-5 py-3 rounded-full text-[#0b1220] placeholder:text-slate-500 text-sm font-medium"
                  />
                </div>

                {/* Selector de las 6 tarjetas individuales glass */}
                <div className="mb-7">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#0b1220] mb-3">
                    <span className="w-5 h-5 rounded-full bg-blue-500/12 text-[#2563eb] flex items-center justify-center">
                      <HelpCircle className="w-3.5 h-3.5" strokeWidth={2.4} />
                    </span>
                    <span>
                      ¿Qué necesitas?{' '}
                      <span className="text-[#475569] font-normal">(selecciona uno o varios)</span>
                    </span>
                  </label>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {NEEDS.map((n) => {
                      const active = selected.includes(n.id)
                      const IconComponent = n.Icon
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => toggle(n.id)}
                          aria-pressed={active}
                          className={`contact-service-card text-left px-3.5 py-3.5 flex items-center gap-3 cursor-pointer ${
                            active ? 'is-active' : ''
                          }`}
                        >
                          {/* Check de selección en esquina superior derecha */}
                          {active && (
                            <span
                              className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center text-white shadow-sm"
                              style={{ background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)' }}
                              aria-hidden="true"
                            >
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                          )}

                          {/* Icono grande y colorido */}
                          <span
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-md"
                            style={{ background: n.iconBg }}
                            aria-hidden="true"
                          >
                            <IconComponent className="w-5 h-5" strokeWidth={2.2} />
                          </span>

                          <span
                            className={`text-[12.5px] leading-tight font-bold pr-2 ${
                              active ? 'text-[#0b1220]' : 'text-[#1e293b]'
                            }`}
                          >
                            {n.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp-3d flex-1 inline-flex items-center justify-center gap-2.5 py-3.5 px-6 text-sm sm:text-[15px] font-bold text-white"
                  >
                    <svg className="relative z-10 w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                    <span className="relative z-10">Escríbenos por WhatsApp</span>
                    <ArrowRight className="relative z-10 w-4 h-4 shrink-0" />
                  </a>

                  <a
                    href="mailto:hola@javrelstudio.com"
                    className="btn-email-glass inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-bold shrink-0"
                  >
                    <Mail className="w-4 h-4 text-[#0f172a]" strokeWidth={2.2} />
                    <span>Enviar correo</span>
                  </a>
                </div>

                {/* Nota de confianza con escudo verde */}
                <p className="flex items-center justify-center gap-2 text-center text-xs font-medium text-[#475569] mt-5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" strokeWidth={2.4} />
                  <span>Tu información es 100% confidencial · Respuesta garantizada en &lt; 24h.</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
