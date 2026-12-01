/**
 * TarjetaDigital.jsx — Tarjeta Digital Interactiva de Élite (/tarjeta)
 * Carta de presentación principal para WhatsApp, TikTok, Instagram y Facebook.
 * - Base luminosa + ondas SVG líquidas 60 FPS + orbes aurora blur-3xl
 * - Objetos 3D en levitación (cubos cristal, </>, nodos de red, destellos)
 * - SpotlightCard interactivo que sigue el cursor/toque sin re-renders React
 * - Diseño responsivo full-width (max-w-7xl) + mobile-first táctil
 */
import { useRef, useState } from 'react'
import {
  Code2,
  Globe,
  ShoppingCart,
  Smartphone,
  Cpu,
  Sparkles,
  Rocket,
  ShieldCheck,
  Headphones,
  Clock,
  ArrowRight,
  ExternalLink,
  MessageCircle,
  MapPin,
  Settings,
  BarChart3,
  CheckCircle2,
} from 'lucide-react'

const WHATSAPP_URL =
  'https://wa.me/573122174851?text=' +
  encodeURIComponent(
    '¡Hola Javrel Studio! Vi su Tarjeta Digital y quiero cotizar un proyecto web o de software.'
  )

const SERVICES = [
  {
    id: 'web',
    icon: Globe,
    title: 'Páginas Web Informativas',
    desc: 'Para que te encuentren y confíen en ti.',
    detail: 'Diseño de alto impacto, velocidad instantánea, SEO técnico y conexión directa a WhatsApp.',
    tag: 'Desde $500.000 COP',
    grad: 'from-[#0066FF] to-[#00E5FF]',
  },
  {
    id: 'ecommerce',
    icon: ShoppingCart,
    title: 'Tiendas Virtuales y E-commerce',
    desc: 'Con Carrito de Compras.',
    detail: 'Catálogo inteligente, carrito persistente, pasarelas de pago y gestión de pedidos 24/7.',
    tag: 'Desde $1.200.000 COP',
    grad: 'from-[#0066FF] to-[#7C3AED]',
  },
  {
    id: 'apps',
    icon: Smartphone,
    title: 'Aplicaciones Móviles y de Escritorio',
    desc: 'Android (Play Store) y software para PC.',
    detail: 'Apps nativas/híbridas y sistemas de escritorio ágiles sincronizados en la nube.',
    tag: 'Android · PC · PWA',
    grad: 'from-[#38BDF8] to-[#0066FF]',
  },
  {
    id: 'ia',
    icon: Cpu,
    title: 'Sistemas Inteligentes a Medida',
    desc: 'CRM, ERP, automatización con IA y videojuegos.',
    detail: 'Plataformas empresariales, asistentes inteligentes 24/7 y experiencias interactivas 3D.',
    tag: 'CRM · ERP · IA · Games',
    grad: 'from-[#7C3AED] to-[#0066FF]',
  },
  {
    id: 'visual',
    icon: Sparkles,
    title: 'Herramientas Visuales y Modo Administrador',
    desc: 'Para redes sociales.',
    detail: 'Genera piezas publicitarias, flyers y promociones de alto impacto en segundos.',
    tag: 'Marketing Visual',
    grad: 'from-[#7C3AED] to-[#EC4899]',
    spanFullOnMd: true,
  },
]

const FEATURED_PORTFOLIO = [
  {
    name: 'JavrelStore',
    badge: 'E-Commerce',
    desc: 'Tienda online moderna, segura y escalable especializada en tecnología y gaming.',
    url: 'https://javrelstore.shop',
    preview: '/previews/javrelstore.webp',
    accent: 'from-[#00E5FF] to-[#0066FF]',
  },
  {
    name: 'ComerCIA POS',
    badge: 'POS · ERP Cloud',
    desc: 'Sistema POS, inventario multisucursal y facturación electrónica en tiempo real.',
    url: 'https://comercia.cloud',
    preview: '/previews/comercia.webp',
    accent: 'from-[#0066FF] to-[#7C3AED]',
  },
  {
    name: 'JR CellCity',
    badge: 'Catálogo Digital',
    desc: 'Catálogo interactivo de telefonía móvil y accesorios con búsqueda instantánea.',
    url: 'https://jrcellcity-demo.pages.dev',
    preview: '/previews/jrcellcity.webp',
    accent: 'from-[#7C3AED] to-[#00E5FF]',
  },
]

const TRUST_PILLARS = [
  { icon: ZapIcon, title: 'Alta Calidad', desc: 'Código optimizado' },
  { icon: ShieldCheck, title: 'Seguridad Total', desc: 'Tus datos protegidos' },
  { icon: Headphones, title: 'Soporte Continuo', desc: 'Siempre contigo' },
  { icon: Clock, title: 'Entrega a Tiempo', desc: 'Cumplimos tus ideas' },
]

function ZapIcon(props) {
  return <Rocket {...props} />
}

/**
 * Tarjeta 3D Glassmorphism con seguimiento de cursor/toque (Spotlight)
 * Usa CSS custom properties directamente en el DOM para mantener 60 FPS sin re-renders.
 */
function SpotlightCard({ children, className = '', onClick, as = 'div', ...rest }) {
  const cardRef = useRef(null)

  const handlePointerMove = (e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const Tag = as
  return (
    <Tag
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      className={`spotlight-card ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

function CrystalCube({ className = '', colorA = '#00E5FF', colorB = '#7C3AED', size = 44 }) {
  const gradId = `cube-${colorA.slice(1)}-${colorB.slice(1)}`
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colorA} stopOpacity="0.92" />
          <stop offset="100%" stopColor={colorB} stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <polygon points="24,4 44,15 24,26 4,15" fill={`url(#${gradId})`} />
      <polygon points="4,15 24,26 24,44 4,33" fill={colorA} fillOpacity="0.42" />
      <polygon points="44,15 24,26 24,44 44,33" fill={colorB} fillOpacity="0.62" />
    </svg>
  )
}

export default function TarjetaDigital({ onNavigateHome }) {
  const [selectedService, setSelectedService] = useState(null)

  const handleGoHome = (e) => {
    if (onNavigateHome) {
      e.preventDefault()
      onNavigateHome()
    }
  }

  return (
    <div
      className="min-h-screen relative overflow-x-hidden text-[#0F172A] pb-24 sm:pb-0"
      style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        background: 'linear-gradient(180deg, #F8FAFF 0%, #EEF2FF 52%, #F4F8FF 100%)',
      }}
    >
      {/* Motor de estilos 60 FPS GPU (transform + opacity) */}
      <style>{`
        @keyframes floatLevit {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(0, -14px, 0) rotate(5deg); }
        }
        @keyframes floatLevitReverse {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(0, 12px, 0) rotate(-4deg); }
        }
        @keyframes waveFlowA {
          0% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(-4%, 6px, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @keyframes waveFlowB {
          0% { transform: translate3d(-3%, 0, 0); }
          50% { transform: translate3d(3%, -6px, 0); }
          100% { transform: translate3d(-3%, 0, 0); }
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes pulseRing {
          0% { transform: scale3d(1, 1, 1); opacity: 0.7; }
          100% { transform: scale3d(1.06, 1.18, 1); opacity: 0; }
        }
        .anim-float { animation: floatLevit 5.8s ease-in-out infinite; will-change: transform; }
        .anim-float-rev { animation: floatLevitReverse 6.8s ease-in-out infinite; will-change: transform; }
        .anim-wave-a { animation: waveFlowA 14s ease-in-out infinite; will-change: transform; }
        .anim-wave-b { animation: waveFlowB 19s ease-in-out infinite; will-change: transform; }
        .anim-grad { background-size: 200% 200%; animation: gradientShift 5s ease infinite; }
        .anim-pulse-ring { animation: pulseRing 2.2s cubic-bezier(0.16, 1, 0.3, 1) infinite; will-change: transform, opacity; }

        .spotlight-card {
          position: relative;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 12px 36px -10px rgba(0, 102, 255, 0.12), 0 4px 16px -4px rgba(124, 58, 237, 0.08);
          transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.32s ease, border-color 0.32s ease;
        }
        /* Spotlight radial que sigue al cursor/toque */
        .spotlight-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(
            320px circle at var(--mx, 50%) var(--my, 50%),
            rgba(0, 229, 255, 0.18),
            rgba(124, 58, 237, 0.08) 45%,
            transparent 75%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        /* Shimmer diagonal de luz */
        .spotlight-card::after {
          content: '';
          position: absolute;
          top: -60%;
          left: -80%;
          width: 50%;
          height: 220%;
          background: linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.72) 50%, transparent 100%);
          transform: translate3d(-120%, 0, 0) skewX(-22deg);
          transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
        }
        .spotlight-card:hover,
        .spotlight-card:active {
          transform: translate3d(0, -6px, 0);
          border-color: rgba(0, 229, 255, 0.7);
          box-shadow: 0 22px 46px -12px rgba(0, 102, 255, 0.24), 0 8px 24px -6px rgba(124, 58, 237, 0.16);
        }
        .spotlight-card:hover::before,
        .spotlight-card:active::before {
          opacity: 1;
        }
        .spotlight-card:hover::after,
        .spotlight-card:active::after {
          transform: translate3d(360%, 0, 0) skewX(-22deg);
        }
      `}</style>

      {/* Orbes Aurora de Luz Dinámicos */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="anim-float-rev absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-45"
          style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
        />
        <div
          className="anim-float absolute top-1/3 -right-28 w-[500px] h-[500px] rounded-full blur-3xl opacity-35"
          style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)' }}
        />
        <div
          className="anim-float-rev absolute bottom-0 left-1/4 w-[420px] h-[420px] rounded-full blur-3xl opacity-30"
          style={{ background: 'radial-gradient(circle, #00E5FF 0%, transparent 70%)' }}
        />
      </div>

      {/* 1. HEADER FLOTANTE GLASSMORPHISM */}
      <header className="sticky top-3 z-40 px-4 sm:px-6 pt-3">
        <nav className="max-w-7xl mx-auto rounded-2xl px-4 sm:px-6 py-3 bg-white/80 backdrop-blur-xl border border-white/90 shadow-[0_10px_35px_-10px_rgba(0,102,255,0.14)] flex items-center justify-between gap-4">
          <a href="#tarjeta-inicio" className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-white font-black text-base sm:text-lg shadow-md shrink-0"
              style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 50%, #7C3AED 100%)' }}
            >
              JS
            </div>
            <div className="min-w-0 leading-tight">
              <p className="font-extrabold text-sm sm:text-base text-[#0F172A] truncate">
                JS | Javrel <span className="text-[#0066FF]">Studio</span>
              </p>
              <p className="text-[11px] font-semibold text-[#1E293B]/75 truncate">
                Desarrollo Web &amp; Software
              </p>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-1.5 bg-[#F1F5F9]/90 border border-white rounded-full p-1">
            {[
              { label: 'Inicio', href: '#tarjeta-inicio' },
              { label: 'Servicios', href: '#tarjeta-servicios' },
              { label: 'Proyectos', href: '#tarjeta-proyectos' },
              { label: 'Respaldo', href: '#tarjeta-respaldo' },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-4 py-1.5 rounded-full text-xs font-bold text-[#1E293B] hover:text-[#0066FF] hover:bg-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 anim-grad"
            style={{ backgroundImage: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 50%, #7C3AED 100%)' }}
          >
            <span>Cotizar Ahora</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </nav>
      </header>

      {/* 2. HERO DE ÉLITE (2 columnas en escritorio) */}
      <section id="tarjeta-inicio" className="relative z-10 pt-10 sm:pt-14 pb-20 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        {/* Elementos 3D en levitación */}
        <CrystalCube className="hidden sm:block absolute top-12 left-8 anim-float opacity-85" size={44} />
        <CrystalCube className="hidden lg:block absolute bottom-20 left-16 anim-float-rev opacity-75" colorA="#7C3AED" colorB="#38BDF8" size={34} />
        <CrystalCube className="hidden sm:block absolute top-16 right-10 anim-float-rev opacity-85" colorA="#38BDF8" colorB="#7C3AED" size={40} />

        {/* Nodo de red SVG decorativo */}
        <svg
          className="hidden lg:block pointer-events-none absolute top-32 left-1/2 -translate-x-1/2 w-56 h-24 opacity-30 anim-float"
          viewBox="0 0 220 90"
          fill="none"
          aria-hidden="true"
        >
          <path d="M20 70 L90 25 L160 55 L205 18" stroke="#0066FF" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="20" cy="70" r="5" fill="#00E5FF" />
          <circle cx="90" cy="25" r="6" fill="#0066FF" />
          <circle cx="160" cy="55" r="5" fill="#7C3AED" />
          <circle cx="205" cy="18" r="6" fill="#00E5FF" />
        </svg>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Columna Izquierda */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#0066FF]/20 shadow-sm text-xs font-bold text-[#0F172A]">
              <Code2 className="w-4 h-4 text-[#0066FF]" />
              <span>Desarrollo Web, Software &amp; IA</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-extrabold text-4xl sm:text-5xl xl:text-6xl leading-[1.05] tracking-tight text-[#0F172A]">
                Javrel{' '}
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: 'linear-gradient(120deg, #00E5FF 0%, #0066FF 45%, #7C3AED 100%)' }}
                >
                  Studio
                </span>
                <span className="block text-2xl sm:text-3xl xl:text-4xl mt-2 text-[#1E293B]">
                  Ideas que se convierten en{' '}
                  <span className="text-[#0066FF] underline decoration-[#00E5FF]/70 decoration-4 underline-offset-4">
                    soluciones digitales
                  </span>
                </span>
              </h1>
              <p className="text-base sm:text-lg text-[#1E293B]/85 max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
                Desarrollo de páginas web, tiendas virtuales, aplicaciones móviles/PC y software a medida con tecnología de vanguardia que vende por ti las 24 horas.
              </p>
            </div>

            {/* CTAs Hero */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
              <div className="relative w-full sm:w-auto">
                <span
                  className="anim-pulse-ring pointer-events-none absolute inset-0 rounded-full bg-[#22C55E]"
                  aria-hidden="true"
                />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full text-white font-extrabold text-sm sm:text-base shadow-[0_14px_32px_-6px_rgba(34,197,94,0.55)] transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #25D366 0%, #16A34A 100%)' }}
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  <span>WhatsApp: +57 312 217 4851</span>
                </a>
              </div>

              <a
                href="/"
                onClick={handleGoHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full text-white font-bold text-sm shadow-xl transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 anim-grad"
                style={{ backgroundImage: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 50%, #00E5FF 100%)' }}
              >
                <Sparkles className="w-4 h-4" />
                <span>Explorar Portafolio Completo e IA</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Columna Derecha: Escaparate 3D Multi-Pantalla */}
          <div className="lg:col-span-6 relative py-6">
            {/* Insignias 3D flotantes */}
            <div
              className="anim-float absolute -top-1 right-6 sm:right-12 z-30 px-4 py-2.5 rounded-2xl text-white font-mono font-bold text-base shadow-2xl border border-white/30"
              style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
            >
              &lt;/&gt;
            </div>
            <div
              className="anim-float-rev absolute bottom-4 left-2 sm:left-6 z-30 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-2xl border border-white/30"
              style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 100%)' }}
            >
              <Globe className="w-6 h-6" />
            </div>
            <div
              className="anim-float absolute top-1/2 -right-1 sm:right-2 z-30 w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-xl border border-white/30"
              style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)', animationDelay: '1.1s' }}
            >
              <Settings className="w-5 h-5" />
            </div>

            {/* Tarjeta Principal Multi-Pantalla */}
            <div className="relative max-w-lg mx-auto">
              <div className="rounded-3xl p-2 bg-gradient-to-br from-[#00E5FF]/60 via-white to-[#7C3AED]/60 shadow-[0_28px_60px_-15px_rgba(0,102,255,0.28)]">
                <div className="rounded-[20px] bg-gradient-to-br from-[#07123F] via-[#0F256E] to-[#3B0764] p-6 sm:p-7 text-white relative overflow-hidden">
                  {/* Barra browser */}
                  <div className="flex items-center justify-between text-[11px] text-sky-200/80 mb-5">
                    <span className="font-bold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00E5FF]" /> Javrel Studio
                    </span>
                    <span className="font-mono text-[10px] text-sky-200/70">javrelstudio.online</span>
                  </div>

                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-7 space-y-2.5">
                      <span className="inline-block text-[10px] font-mono uppercase tracking-widest text-[#00E5FF]">
                        Arquitectura Cloud &amp; IA
                      </span>
                      <h2 className="font-extrabold text-2xl sm:text-3xl leading-tight">
                        Innovación <span className="text-[#00E5FF]">Digital</span>
                      </h2>
                      <p className="text-xs text-sky-100/85 leading-relaxed">
                        Desarrolla, Conecta y Crece con soluciones diseñadas para convertir visitas en clientes.
                      </p>
                      <a
                        href="#tarjeta-proyectos"
                        className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] transition-colors"
                      >
                        Explorar Proyectos <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {/* Mini Panel Analítica */}
                    <div className="col-span-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <BarChart3 className="w-4 h-4 text-[#00E5FF]" />
                        <span className="text-[10px] font-mono text-emerald-300 font-bold">+99.9%</span>
                      </div>
                      <div className="flex items-end gap-1.5 h-14">
                        <div className="w-1/4 h-6 rounded-t bg-[#38BDF8]/70" />
                        <div className="w-1/4 h-10 rounded-t bg-[#00E5FF]" />
                        <div className="w-1/4 h-8 rounded-t bg-[#7C3AED]/80" />
                        <div className="w-1/4 h-14 rounded-t bg-gradient-to-t from-[#0066FF] to-[#00E5FF]" />
                      </div>
                      <p className="text-[10px] font-semibold text-sky-100 text-center">Rendimiento 60 FPS</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barra de 4 pilares de confianza */}
        <div className="max-w-7xl mx-auto mt-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {TRUST_PILLARS.map((item) => {
              const Icon = item.icon
              return (
                <SpotlightCard key={item.title} className="rounded-2xl p-3.5 sm:p-4 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-md"
                    style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs sm:text-sm text-[#0F172A] truncate">{item.title}</p>
                    <p className="text-[11px] font-medium text-[#1E293B]/75 truncate">{item.desc}</p>
                  </div>
                </SpotlightCard>
              )
            })}
          </div>
        </div>

        {/* Múltiples capas de ondas SVG líquidas animadas */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-24 overflow-hidden" aria-hidden="true">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[112%] h-full anim-wave-a">
            <path
              d="M0,45 C260,115 520,5 780,68 C1020,120 1240,22 1440,65 L1440,120 L0,120 Z"
              fill="rgba(56, 189, 248, 0.20)"
            />
          </svg>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[112%] h-full absolute inset-0 anim-wave-b">
            <path
              d="M0,72 C320,12 640,115 960,52 C1180,10 1330,85 1440,48 L1440,120 L0,120 Z"
              fill="rgba(124, 58, 237, 0.12)"
            />
          </svg>
        </div>
      </section>

      {/* 3. LOS 5 SERVICIOS (CSS Grid de 2 y 3 columnas en escritorio) */}
      <section id="tarjeta-servicios" className="relative z-10 py-14 sm:py-18 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <span className="inline-block px-4 py-1 rounded-full text-xs font-bold bg-white/90 border border-[#0066FF]/20 text-[#0066FF] shadow-sm">
              Soluciones Digitales
            </span>
            <h2 className="font-extrabold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
              ¿Qué construimos para{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(120deg, #0066FF 0%, #7C3AED 100%)' }}
              >
                hacer crecer tu negocio?
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((srv) => {
              const Icon = srv.icon
              const isSelected = selectedService === srv.id
              return (
                <SpotlightCard
                  key={srv.id}
                  as="button"
                  type="button"
                  onClick={() => setSelectedService(isSelected ? null : srv.id)}
                  className={`rounded-3xl p-6 text-left flex flex-col justify-between ${
                    srv.spanFullOnMd ? 'md:col-span-2 lg:col-span-1' : ''
                  } ${isSelected ? 'ring-2 ring-[#0066FF]' : ''}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${srv.grad} text-white flex items-center justify-center shadow-lg`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#0066FF]/10 text-[#0066FF] border border-[#0066FF]/15">
                        {srv.tag}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-lg sm:text-xl text-[#0F172A] mb-1.5">
                      {srv.title}
                    </h3>
                    <p className="text-sm font-bold text-[#0066FF] mb-1.5">{srv.desc}</p>
                    <p className="text-xs sm:text-sm text-[#1E293B]/80 leading-relaxed">
                      {srv.detail}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-[#0F172A]">
                    <span className="inline-flex items-center gap-1 text-[#16A34A]">
                      <CheckCircle2 className="w-4 h-4" /> Disponible con vista previa
                    </span>
                    <a
                      href={`${WHATSAPP_URL}%20Me%20interesa%20${encodeURIComponent(srv.title)}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[#0066FF] hover:underline"
                    >
                      Cotizar <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </SpotlightCard>
              )
            })}

            {/* Tarjeta 6 en grid 3x2 para equilibrio perfecto en escritorio */}
            <SpotlightCard className="rounded-3xl p-6 flex flex-col justify-between bg-gradient-to-br from-[#0066FF]/10 via-white/85 to-[#7C3AED]/10">
              <div>
                <span className="inline-block text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#7C3AED]/15 text-[#7C3AED] mb-4">
                  Asesoría Directa
                </span>
                <h3 className="font-extrabold text-lg sm:text-xl text-[#0F172A] mb-2">
                  ¿Tienes un proyecto especial en mente?
                </h3>
                <p className="text-xs sm:text-sm text-[#1E293B]/80 leading-relaxed">
                  Cuéntanos tu idea y te diseñamos una propuesta personalizada en pesos colombianos (COP).
                </p>
              </div>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-lg transition-transform hover:scale-[1.02]"
                style={{ background: 'linear-gradient(135deg, #25D366 0%, #16A34A 100%)' }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hablar con Soporte</span>
              </a>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* 4. MINI-PORTAFOLIO DESTACADO (Grid de 3 columnas en escritorio) */}
      <section id="tarjeta-proyectos" className="relative z-10 py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-block px-4 py-1 rounded-full text-xs font-bold bg-white/90 border border-[#7C3AED]/20 text-[#7C3AED] shadow-sm mb-2.5">
                Portafolio Destacado
              </span>
              <h2 className="font-extrabold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                Plataformas reales en{' '}
                <span className="text-[#0066FF]">producción</span>
              </h2>
            </div>
            <a
              href="/"
              onClick={handleGoHome}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0066FF] hover:underline"
            >
              <span>Explorar los 8 proyectos e IA</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_PORTFOLIO.map((proj) => (
              <SpotlightCard
                key={proj.name}
                as="a"
                href={proj.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-3xl p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#0F172A]/5 text-[#0F172A]">
                      {proj.badge}
                    </span>
                    <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${proj.accent}`} />
                  </div>

                  <div className="rounded-2xl overflow-hidden border border-white bg-slate-100 aspect-[16/10] shadow-inner mb-4">
                    <img
                      src={proj.preview}
                      alt={`Vista previa de ${proj.name}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <h3 className="font-extrabold text-xl text-[#0F172A] group-hover:text-[#0066FF] transition-colors">
                    {proj.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1E293B]/80 mt-1.5 leading-relaxed">
                    {proj.desc}
                  </p>
                </div>

                <div
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full text-white font-bold text-xs shadow-md"
                  style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
                >
                  <span>Explorar Proyecto</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* 5. RESPALDO DESDE POPAYÁN + CTA FINAL */}
      <section id="tarjeta-respaldo" className="relative z-10 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <SpotlightCard className="rounded-3xl p-6 sm:p-10 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0066FF]/10 text-[#0066FF] text-xs font-bold">
              <MapPin className="w-4 h-4" />
              <span>Popayán, Colombia · Cobertura Nacional</span>
            </div>

            <p className="font-extrabold text-xl sm:text-2xl text-[#0F172A] max-w-3xl mx-auto leading-snug">
              Desarrollamos desde Popayán para todo el país, con la garantía y soporte de nuestro equipo liderado por nuestra mesa de soporte.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <div className="relative w-full sm:w-auto">
                <span
                  className="anim-pulse-ring pointer-events-none absolute inset-0 rounded-full bg-[#22C55E]"
                  aria-hidden="true"
                />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full text-white font-extrabold text-sm sm:text-base shadow-[0_16px_36px_-6px_rgba(34,197,94,0.6)] transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #25D366 0%, #15803D 100%)' }}
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  <span>Escríbenos al WhatsApp: +57 312 217 4851</span>
                </a>
              </div>

              <a
                href="/"
                onClick={handleGoHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-white font-extrabold text-sm sm:text-base shadow-xl transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 anim-grad"
                style={{ backgroundImage: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 50%, #00E5FF 100%)' }}
              >
                <Sparkles className="w-4 h-4" />
                <span>Explorar Portafolio Completo e IA</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Footer Oscuro #0A1128 */}
      <footer className="relative z-10 mt-6 bg-[#0A1128] text-white py-7 px-4 sm:px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-base"
              style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 50%, #7C3AED 100%)' }}
            >
              JS
            </div>
            <div>
              <p className="font-bold text-sm">Javrel Studio</p>
              <p className="text-[11px] text-sky-200/75">Innovación • Tecnología • Crecimiento</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 font-medium">
            Popayán, Colombia · Desarrollo Web, Software &amp; IA
          </p>

          <p className="italic font-semibold text-sm sm:text-base text-[#00E5FF]">
            Tu proyecto, nuestra pasión
          </p>
        </div>
      </footer>

      {/* Barra fija inferior en móvil para WhatsApp inmediato */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-50 p-2.5 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 flex items-center gap-2 shadow-2xl">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-white font-bold text-xs shadow-md active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #25D366 0%, #15803D 100%)' }}
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp +57 312 217 4851</span>
        </a>
        <a
          href="/"
          onClick={handleGoHome}
          className="inline-flex items-center justify-center gap-1 py-2.5 px-4 rounded-full text-white font-bold text-xs shadow-md active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
        >
          <span>Portafolio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}
