/**
 * TarjetaDigital.jsx — Tarjeta Digital Interactiva (/tarjeta)
 * 100% Mobile-First, pensada para abrirse desde WhatsApp y redes sociales.
 * Estética Glassmorphism Javrel Studio (#0066FF, #00E5FF, #7C3AED) con CSS puro.
 */
import { useState } from 'react'
import {
  Globe,
  ShoppingCart,
  Smartphone,
  Cpu,
  Sparkles,
  ExternalLink,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Headphones,
  Zap,
  ChevronRight,
} from 'lucide-react'

const WHATSAPP_URL =
  'https://wa.me/573122174851?text=' +
  encodeURIComponent(
    '¡Hola Javrel Studio! Vi su Tarjeta Digital y me gustaría cotizar un proyecto web o de software.'
  )

const SERVICES = [
  {
    id: 'web',
    icon: Globe,
    title: 'Páginas Web Informativas',
    desc: 'Para que te encuentren y confíen en ti.',
    tag: 'Desde $500.000 COP',
    gradient: 'from-[#0066FF] to-[#00E5FF]',
  },
  {
    id: 'ecommerce',
    icon: ShoppingCart,
    title: 'Tiendas Virtuales y E-commerce',
    desc: 'Con Carrito de Compras y pasarelas de pago.',
    tag: 'Desde $1.200.000 COP',
    gradient: 'from-[#0066FF] to-[#7C3AED]',
  },
  {
    id: 'apps',
    icon: Smartphone,
    title: 'Aplicaciones Móviles y de Escritorio',
    desc: 'Android / Play Store y software nativo para PC.',
    tag: 'Android · PC · PWA',
    gradient: 'from-[#00E5FF] to-[#0066FF]',
  },
  {
    id: 'ia',
    icon: Cpu,
    title: 'Sistemas Inteligentes a Medida',
    desc: 'CRM, ERP, automatización con IA y videojuegos.',
    tag: 'IA · CRM · ERP',
    gradient: 'from-[#7C3AED] to-[#0066FF]',
  },
  {
    id: 'visual',
    icon: Sparkles,
    title: 'Herramientas Visuales y Modo Administrador',
    desc: 'Crea piezas publicitarias de alto impacto para redes sociales.',
    tag: 'Marketing Visual',
    gradient: 'from-[#7C3AED] to-[#EC4899]',
  },
]

const FEATURED_PROJECTS = [
  {
    name: 'JavrelStore',
    category: 'E-Commerce · Tech & Gaming',
    desc: 'Tienda online moderna, rápida y escalable con carrito persistente.',
    url: 'https://javrelstore.shop',
    accent: 'from-[#0066FF] to-[#00E5FF]',
  },
  {
    name: 'ComerCIA POS',
    category: 'POS · ERP en la Nube',
    desc: 'Punto de venta, inventario multisucursal y facturación inteligente.',
    url: 'https://comercia.cloud',
    accent: 'from-[#0066FF] to-[#7C3AED]',
  },
  {
    name: 'JR CellCity',
    category: 'Catálogo Digital · Móvil',
    desc: 'Catálogo interactivo de telefonía y accesorios con búsqueda al instante.',
    url: 'https://jrcellcity-demo.pages.dev',
    accent: 'from-[#7C3AED] to-[#00E5FF]',
  },
]

export default function TarjetaDigital({ onNavigateHome }) {
  const [activeService, setActiveService] = useState(null)

  const handleGoHome = (e) => {
    if (onNavigateHome) {
      e.preventDefault()
      onNavigateHome()
    }
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[#F5F8FF] text-[#101633] pb-24 sm:pb-12">
      {/* Animaciones CSS puras ligeras */}
      <style>{`
        @keyframes tarjetaFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes tarjetaPulseGlow {
          0%, 100% { box-shadow: 0 10px 28px -6px rgba(37, 211, 102, 0.45); }
          50% { box-shadow: 0 14px 36px -4px rgba(37, 211, 102, 0.7); }
        }
        @keyframes tarjetaFadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tarjeta-fade-up {
          animation: tarjetaFadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .tarjeta-whatsapp-glow {
          animation: tarjetaPulseGlow 2.6s ease-in-out infinite;
        }
      `}</style>

      {/* Fondo ambiental vibrante con CSS puro */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute -top-28 -left-24 w-80 h-80 rounded-full blur-3xl opacity-35"
          style={{ background: 'radial-gradient(circle, #00E5FF 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/3 -right-24 w-96 h-96 rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, #0066FF 0%, transparent 70%)' }}
        />
      </div>

      {/* Contenedor Mobile-First centrado */}
      <div className="relative z-10 max-w-xl mx-auto px-4 pt-5 sm:pt-8 space-y-6">
        {/* 1. HEADER */}
        <header className="tarjeta-fade-up glass-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-black text-base shadow-md shrink-0"
              style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 52%, #7C3AED 100%)' }}
            >
              JS
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold text-[#101633] truncate">
                JS | Javrel Studio
              </p>
              <p className="text-[11px] sm:text-xs font-semibold text-[#0066FF] truncate">
                Desarrollo Web &amp; Software
              </p>
            </div>
          </div>
          <span className="shrink-0 text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r from-[#0066FF]/10 to-[#7C3AED]/10 text-[#0066FF] border border-[#0066FF]/20">
            Innovación que impulsa tu negocio
          </span>
        </header>

        {/* 2. HERO IMPACTANTE */}
        <section
          className="tarjeta-fade-up card-glass-premium p-6 sm:p-8 text-center relative overflow-hidden"
          style={{ animationDelay: '60ms' }}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider bg-[#0066FF]/10 text-[#0066FF] border border-[#0066FF]/20 mb-4">
            <Zap className="w-3.5 h-3.5 text-[#7C3AED]" />
            Tarjeta Digital Interactiva
          </div>

          <h1 className="text-2xl sm:text-3xl font-black leading-tight tracking-tight text-[#101633] mb-3">
            ¡TUS IDEAS MÁS GRANDES MERECEN UN{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: 'linear-gradient(120deg, #0066FF 0%, #00E5FF 45%, #7C3AED 100%)',
              }}
            >
              PORTAL DIGITAL DE OTRO NIVEL!
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#52617F] leading-relaxed mb-6">
            Transformamos tus ideas en soluciones digitales de alto impacto que venden por ti las 24 horas del día
          </p>

          {/* Preview visual de tarjeta 16:9 */}
          <div className="rounded-2xl overflow-hidden border border-white/80 shadow-lg mb-6 bg-white/60">
            <img
              src="/og-tarjeta.png"
              alt="Javrel Studio — Ideas que se convierten en soluciones digitales"
              className="w-full h-auto object-cover block"
              loading="eager"
            />
          </div>

          {/* CTAs principales en Hero */}
          <div className="flex flex-col gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tarjeta-whatsapp-glow w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-white font-bold text-sm sm:text-base transition-transform duration-200 active:scale-[0.98] hover:scale-[1.01]"
              style={{ background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)' }}
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>Escríbenos al WhatsApp: +57 312 217 4851</span>
            </a>

            <a
              href="/"
              onClick={handleGoHome}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-white font-bold text-sm sm:text-base shadow-lg transition-transform duration-200 active:scale-[0.98] hover:scale-[1.01]"
              style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
            >
              <span>Explorar Portafolio Completo e IA</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </section>

        {/* 3. TARJETAS INTERACTIVAS DE SERVICIOS */}
        <section className="tarjeta-fade-up space-y-3" style={{ animationDelay: '120ms' }}>
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#101633]">
              Nuestras Soluciones
            </h2>
            <span className="text-[11px] font-mono font-semibold text-[#7C3AED]">
              Toca para ver detalle
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {SERVICES.map((srv) => {
              const Icon = srv.icon
              const isSelected = activeService === srv.id
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => setActiveService(isSelected ? null : srv.id)}
                  className={`w-full text-left glass-card rounded-2xl p-4 transition-all duration-300 active:scale-[0.98] hover:-translate-y-0.5 ${
                    isSelected
                      ? 'ring-2 ring-[#0066FF] shadow-xl bg-white/90'
                      : 'hover:bg-white/85'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${srv.gradient} text-white flex items-center justify-center shrink-0 shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#101633] leading-snug">
                          {srv.title}
                        </h3>
                        <ChevronRight
                          className={`w-4 h-4 text-[#52617F] shrink-0 transition-transform duration-200 ${
                            isSelected ? 'rotate-90 text-[#0066FF]' : ''
                          }`}
                        />
                      </div>
                      <p className="text-xs sm:text-sm text-[#52617F] mt-0.5 leading-relaxed">
                        {srv.desc}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="inline-block text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#0066FF]/10 text-[#0066FF]">
                          {srv.tag}
                        </span>
                        {isSelected && (
                          <a
                            href={`${WHATSAPP_URL}%20Me%20interesa%20${encodeURIComponent(srv.title)}.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs font-bold text-[#128C7E] hover:underline inline-flex items-center gap-1"
                          >
                            Cotizar por WhatsApp <ArrowRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* 4. MINI-PORTAFOLIO DESTACADO */}
        <section className="tarjeta-fade-up space-y-3" style={{ animationDelay: '180ms' }}>
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#101633]">
              Proyectos Destacados
            </h2>
            <a
              href="/"
              onClick={handleGoHome}
              className="text-xs font-bold text-[#0066FF] hover:underline inline-flex items-center gap-1"
            >
              Ver los 8 proyectos <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {FEATURED_PROJECTS.map((proj) => (
              <a
                key={proj.name}
                href={proj.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group glass-card rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98]"
              >
                <div>
                  <div
                    className={`h-1.5 w-14 rounded-full bg-gradient-to-r ${proj.accent} mb-3`}
                  />
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#7C3AED]">
                    {proj.category}
                  </span>
                  <h3 className="text-base font-extrabold text-[#101633] mt-0.5 group-hover:text-[#0066FF] transition-colors">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-[#52617F] mt-1 leading-relaxed">
                    {proj.desc}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-[#0066FF]">
                  <span>Explorar</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 5. SECCIÓN DE CONFIANZA */}
        <section
          className="tarjeta-fade-up glass-card rounded-3xl p-5 sm:p-6 text-center space-y-4"
          style={{ animationDelay: '240ms' }}
        >
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#7C3AED] text-white shadow-md">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-sm sm:text-base font-semibold text-[#101633] leading-relaxed">
            Desarrollamos desde Popayán para todo el país, con la garantía y soporte de nuestro equipo liderado por nuestra mesa de soporte.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#52617F]">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/80 border border-slate-200/70">
              <MapPin className="w-3.5 h-3.5 text-[#0066FF]" /> Popayán, Colombia
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/80 border border-slate-200/70">
              <Headphones className="w-3.5 h-3.5 text-[#7C3AED]" /> Soporte Continuo
            </span>
          </div>
        </section>

        {/* 6. CTA FINAL */}
        <section className="tarjeta-fade-up space-y-3 pt-1" style={{ animationDelay: '280ms' }}>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="tarjeta-whatsapp-glow w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-white font-bold text-sm sm:text-base transition-transform duration-200 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)' }}
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span>Escríbenos al WhatsApp: +57 312 217 4851</span>
          </a>

          <a
            href="/"
            onClick={handleGoHome}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-white font-bold text-sm sm:text-base shadow-lg transition-transform duration-200 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
          >
            <span>Explorar Portafolio Completo e IA</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>
        </section>
      </div>

      {/* Barra fija inferior en móvil para acceso inmediato desde WhatsApp */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-white/85 backdrop-blur-xl border-t border-slate-200/80 flex items-center gap-2 shadow-2xl">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-white font-bold text-xs shadow-md active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)' }}
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp +57 312 217 4851</span>
        </a>
        <a
          href="/"
          onClick={handleGoHome}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl text-white font-bold text-xs shadow-md active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
        >
          <span>Portafolio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}
