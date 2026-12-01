/**
 * TarjetaDigital.jsx — Tarjeta Digital Interactiva Full-Width (/tarjeta)
 * Estética luminosa Javrel Studio (#38BDF8, #0066FF, #00E5FF, #7C3AED, #A855F7)
 * Animaciones GPU 60 FPS (transform / opacity) en CSS puro + SVG.
 */
import {
  Zap,
  Rocket,
  ShieldCheck,
  Headphones,
  TrendingUp,
  ArrowRight,
  ExternalLink,
  MessageCircle,
  Code2,
  ShoppingCart,
  CloudUpload,
  Cpu,
  Handshake,
  Layers,
  Globe,
  Sparkles,
} from 'lucide-react'

const WHATSAPP_URL =
  'https://wa.me/573122174851?text=' +
  encodeURIComponent(
    '¡Hola Javrel Studio! Vi su Tarjeta Digital y quiero cotizar un proyecto web o de software.'
  )

const PILLARS = [
  { icon: Rocket, label: 'Innovación', color: 'from-[#0066FF] to-[#00E5FF]' },
  { icon: ShieldCheck, label: 'Seguridad', color: 'from-[#0066FF] to-[#38BDF8]' },
  { icon: Headphones, label: 'Soporte 24/7', color: 'from-[#7C3AED] to-[#0066FF]' },
  { icon: TrendingUp, label: 'Resultados', color: 'from-[#A855F7] to-[#7C3AED]' },
]

const PROJECTS = [
  {
    category: 'POS / ERP',
    name: 'ComerciA POS',
    desc: 'Sistema POS y facturación',
    cta: 'Ver Proyecto',
    url: 'https://comercia.cloud',
    preview: '/previews/comercia.webp',
    badgeColor: 'bg-[#0066FF]/10 text-[#0066FF] border-[#0066FF]/20',
  },
  {
    category: 'E-Commerce',
    name: 'JavrelStore',
    desc: 'Tienda online moderna',
    cta: 'Ver Tienda',
    url: 'https://javrelstore.shop',
    preview: '/previews/javrelstore.webp',
    badgeColor: 'bg-[#7C3AED]/10 text-[#7C3AED] border-[#7C3AED]/20',
  },
  {
    category: 'Perfumes',
    name: 'Évora Perfumes',
    desc: 'Perfumes de lujo',
    cta: 'Ver Tienda',
    url: 'https://evoraperfumes.com',
    preview: '/previews/evora.webp',
    badgeColor: 'bg-[#38BDF8]/15 text-[#0284C7] border-[#38BDF8]/30',
  },
  {
    category: 'Gaming',
    name: 'Clones & Periféricos',
    desc: 'Hardware y gaming',
    cta: 'Ver Tienda',
    url: 'https://clonesyperifericos.com',
    preview: '/previews/clones.webp',
    badgeColor: 'bg-[#A855F7]/15 text-[#7C3AED] border-[#A855F7]/30',
  },
  {
    category: 'Joyería',
    name: 'Green Emeralds',
    desc: 'Joyas y esmeraldas',
    cta: 'Ver Tienda',
    url: 'https://greenesmeraldscol.com/',
    preview: '/previews/green.webp',
    badgeColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20',
  },
  {
    category: 'Calzado',
    name: 'Reaips Shoes',
    desc: 'Calzado urbano y deportivo',
    cta: 'Ver Tienda',
    url: 'https://realpeshoes.vercel.app',
    preview: '/previews/realpe.webp',
    badgeColor: 'bg-[#0066FF]/10 text-[#0066FF] border-[#0066FF]/20',
  },
  {
    category: 'Restaurante',
    name: 'Mr. Pollo',
    desc: 'Pedidos y domicilios',
    cta: 'Ver Tienda',
    url: 'https://mrpollosp.com',
    preview: '/previews/mrpollo.webp',
    badgeColor: 'bg-sky-500/10 text-sky-700 border-sky-500/20',
  },
  {
    category: 'Tecnología',
    name: 'JR CellCity',
    desc: 'Celulares y accesorios',
    cta: 'Ver Tienda',
    url: 'https://jrcellcity-demo.pages.dev',
    preview: '/previews/jrcellcity.webp',
    badgeColor: 'bg-[#7C3AED]/10 text-[#7C3AED] border-[#7C3AED]/20',
  },
]

const WHY_CHOOSE = [
  {
    icon: Zap,
    title: 'Desarrollo a tu medida',
    desc: 'Arquitecturas pensadas para tus procesos, ventas y escalabilidad real.',
    grad: 'from-[#0066FF] to-[#00E5FF]',
  },
  {
    icon: Cpu,
    title: 'Tecnología de vanguardia',
    desc: 'React, inteligencia artificial, pasarelas seguras y carga ultrarrápida.',
    grad: 'from-[#38BDF8] to-[#0066FF]',
  },
  {
    icon: Headphones,
    title: 'Acompañamiento continuo',
    desc: 'Evolucionamos tu plataforma contigo con soporte técnico directo.',
    grad: 'from-[#7C3AED] to-[#0066FF]',
  },
  {
    icon: Handshake,
    title: 'Tu aliado en el mundo digital',
    desc: 'Con el respaldo de nuestra mesa de soporte desde Popayán para todo el país.',
    grad: 'from-[#A855F7] to-[#7C3AED]',
  },
]

function CrystalCube({ className = '', colorA = '#00E5FF', colorB = '#7C3AED', size = 46 }) {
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
        <linearGradient id={`cube-${colorA.slice(1)}-${colorB.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colorA} stopOpacity="0.9" />
          <stop offset="100%" stopColor={colorB} stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <polygon points="24,4 44,15 24,26 4,15" fill={`url(#cube-${colorA.slice(1)}-${colorB.slice(1)})`} />
      <polygon points="4,15 24,26 24,44 4,33" fill={colorA} fillOpacity="0.45" />
      <polygon points="44,15 24,26 24,44 44,33" fill={colorB} fillOpacity="0.65" />
    </svg>
  )
}

export default function TarjetaDigital({ onNavigateHome }) {
  const handleGoHome = (e) => {
    if (onNavigateHome) {
      e.preventDefault()
      onNavigateHome()
    }
  }

  return (
    <div
      className="min-h-screen relative overflow-x-hidden text-[#101633] pb-20 sm:pb-0"
      style={{
        fontFamily: "'Inter', 'Plus Jakarta Sans', sans-serif",
        background: 'linear-gradient(180deg, #F4F8FF 0%, #EEF2FF 48%, #F4F8FF 100%)',
      }}
    >
      {/* Animaciones GPU 60 FPS (solo transform & opacity) */}
      <style>{`
        .font-heading { font-family: 'Outfit', 'Plus Jakarta Sans', sans-serif; }
        @keyframes float3d {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(0, -12px, 0) rotate(4deg); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 14px, 0); }
        }
        @keyframes waveDrift {
          0% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(-3%, 4px, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @keyframes waveDriftReverse {
          0% { transform: translate3d(-2%, 0, 0); }
          50% { transform: translate3d(2%, -5px, 0); }
          100% { transform: translate3d(-2%, 0, 0); }
        }
        @keyframes whatsappPulse {
          0%, 100% { transform: scale3d(1, 1, 1); opacity: 0.55; }
          50% { transform: scale3d(1.03, 1.06, 1); opacity: 0.9; }
        }
        .animate-float-3d {
          animation: float3d 5.5s ease-in-out infinite;
          will-change: transform;
        }
        .animate-float-slow {
          animation: floatSlow 7s ease-in-out infinite;
          will-change: transform;
        }
        .animate-wave-1 {
          animation: waveDrift 14s ease-in-out infinite;
          will-change: transform;
        }
        .animate-wave-2 {
          animation: waveDriftReverse 18s ease-in-out infinite;
          will-change: transform;
        }
        .glass-tarjeta {
          position: relative;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 0 8px 32px rgba(31, 38, 135, 0.08);
          transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .glass-tarjeta::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -75%;
          width: 55%;
          height: 200%;
          background: linear-gradient(120deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%);
          transform: translate3d(-120%, 0, 0) skewX(-22deg);
          transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
        }
        .glass-tarjeta:hover,
        .glass-tarjeta:active {
          transform: translate3d(0, -6px, 0);
          border-color: rgba(0, 229, 255, 0.65);
          box-shadow: 0 18px 42px -10px rgba(0, 102, 255, 0.22), 0 0 0 1px rgba(124, 58, 237, 0.22);
        }
        .glass-tarjeta:hover::after,
        .glass-tarjeta:active::after {
          transform: translate3d(340%, 0, 0) skewX(-22deg);
        }
        .title-3d-glow {
          text-shadow: 0 6px 24px rgba(0, 102, 255, 0.16);
        }
      `}</style>

      {/* Orbes Aurora de Fondo */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="animate-float-slow absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-45"
          style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
        />
        <div
          className="animate-float-3d absolute top-1/4 -right-28 w-[460px] h-[460px] rounded-full blur-3xl opacity-35"
          style={{ background: 'radial-gradient(circle, #A855F7 0%, transparent 70%)' }}
        />
        <div
          className="animate-float-slow absolute bottom-10 left-1/3 w-[380px] h-[380px] rounded-full blur-3xl opacity-30"
          style={{ background: 'radial-gradient(circle, #00E5FF 0%, transparent 70%)' }}
        />
      </div>

      {/* 1. NAVBAR FLOTANTE GLASSMORPHISM */}
      <header className="sticky top-3 z-40 px-4 sm:px-6 pt-3">
        <nav className="max-w-7xl mx-auto rounded-2xl px-4 sm:px-6 py-3 bg-white/75 backdrop-blur-md border border-white/85 shadow-[0_8px_32px_rgba(31,38,135,0.08)] flex items-center justify-between gap-4">
          <a href="#tarjeta-inicio" className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-white font-heading font-black text-base sm:text-lg shadow-md shrink-0"
              style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 50%, #7C3AED 100%)' }}
            >
              JS
            </div>
            <div className="min-w-0 leading-tight">
              <p className="font-heading font-extrabold text-sm sm:text-base text-[#101633] truncate">
                Javrel <span className="text-[#0066FF]">Studio</span>
              </p>
              <p className="text-[11px] font-medium text-[#52617F] truncate">
                Desarrollo Web &amp; Software
              </p>
            </div>
          </a>

          {/* Píldoras de navegación rápida (Desktop) */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-100/80 border border-white rounded-full p-1">
            {[
              { label: 'Inicio', href: '#tarjeta-inicio' },
              { label: 'Proyectos', href: '#tarjeta-proyectos' },
              { label: 'Servicios', href: '#tarjeta-servicios' },
              { label: 'Nosotros', href: '#tarjeta-nosotros' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#334155] hover:text-[#0066FF] hover:bg-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 50%, #7C3AED 100%)' }}
          >
            <span>Solicita tu Proyecto</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </nav>
      </header>

      {/* 2. HERO DE ALTO IMPACTO (2 columnas en escritorio) */}
      <section id="tarjeta-inicio" className="relative z-10 pt-8 sm:pt-12 pb-20 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        {/* Elementos 3D flotantes decorativos */}
        <CrystalCube className="hidden sm:block absolute top-14 left-8 animate-float-3d opacity-80" size={44} />
        <CrystalCube className="hidden lg:block absolute bottom-24 left-16 animate-float-slow opacity-70" colorA="#7C3AED" colorB="#38BDF8" size={34} />
        <CrystalCube className="hidden sm:block absolute top-20 right-10 animate-float-slow opacity-80" colorA="#38BDF8" colorB="#A855F7" size={38} />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Columna Izquierda */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#0066FF]/20 shadow-sm text-xs font-bold text-[#0066FF]">
              <Zap className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>⚡ Desarrollo Web &amp; Software</span>
            </div>

            <div className="space-y-2">
              <p className="font-heading font-extrabold text-sm sm:text-lg uppercase tracking-wide text-[#101633]">
                IDEAS QUE SE CONVIERTEN EN{' '}
                <span className="text-[#0066FF]">SOLUCIONES DIGITALES</span>
              </p>
              <h1
                className="font-heading font-black text-5xl sm:text-6xl xl:text-7xl leading-[0.95] tracking-tight title-3d-glow bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 42%, #7C3AED 82%, #A855F7 100%)',
                }}
              >
                Javrel Studio
              </h1>
            </div>

            <p className="text-base sm:text-lg text-[#475569] max-w-xl mx-auto lg:mx-0 font-medium">
              Creamos soluciones tecnológicas para hacer crecer tu negocio con portales digitales de alto impacto que venden las 24 horas del día.
            </p>

            {/* 4 mini-tarjetas de pilares */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {PILLARS.map((p) => {
                const Icon = p.icon
                return (
                  <div key={p.label} className="glass-tarjeta rounded-2xl p-3 flex flex-col items-center text-center gap-2">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${p.color} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#101633]">{p.label}</span>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#tarjeta-proyectos"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-white font-bold text-sm sm:text-base shadow-xl transition-transform duration-200 hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
              >
                <span>Explora Nuestros Proyectos</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/"
                onClick={handleGoHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm text-[#0066FF] bg-white/85 border border-white shadow-md hover:bg-white transition-transform duration-200 hover:scale-105"
              >
                <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                <span>Portafolio Completo e IA</span>
              </a>
            </div>
          </div>

          {/* Columna Derecha: Composición Laptop + Smartphone + Íconos Flotantes */}
          <div className="lg:col-span-6 relative py-6">
            {/* Íconos flotantes animados */}
            <div
              className="animate-float-3d absolute -top-2 left-6 sm:left-12 z-20 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white shadow-xl"
              style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
            >
              <Code2 className="w-6 h-6" />
            </div>
            <div
              className="animate-float-slow absolute top-2 right-4 sm:right-10 z-20 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white shadow-xl"
              style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 100%)' }}
            >
              <CloudUpload className="w-6 h-6" />
            </div>
            <div
              className="animate-float-3d absolute bottom-0 left-1/4 z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white shadow-xl"
              style={{ background: 'linear-gradient(135deg, #0066FF 0%, #A855F7 100%)', animationDelay: '1.2s' }}
            >
              <ShoppingCart className="w-6 h-6" />
            </div>

            <div className="relative max-w-lg mx-auto">
              {/* Laptop Mockup */}
              <div className="rounded-2xl p-2 bg-gradient-to-br from-slate-800 to-slate-950 shadow-2xl border border-white/40">
                <div className="rounded-xl overflow-hidden bg-gradient-to-br from-[#07123F] via-[#0F246B] to-[#3B0764] p-5 sm:p-7 text-white relative">
                  <div className="flex items-center justify-between text-[10px] text-sky-200/80 mb-5">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#00E5FF]" /> Javrel Studio
                    </span>
                    <span className="hidden sm:inline font-mono">Inicio · Servicios · Proyectos · Contacto</span>
                  </div>

                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-7 space-y-2.5">
                      <h2 className="font-heading font-extrabold text-xl sm:text-2xl leading-tight">
                        Innovación <span className="text-[#00E5FF]">Digital</span>
                      </h2>
                      <p className="text-[11px] sm:text-xs text-sky-100/80">
                        Desarrolla, Conecta y Crece con plataformas web y software a medida.
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#0066FF] text-white">
                        Ver Proyectos <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="col-span-5 flex justify-center">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-[#00E5FF]/50 bg-gradient-to-br from-[#00E5FF]/30 to-[#7C3AED]/40 flex items-center justify-center shadow-[0_0_30px_rgba(0,229,255,0.4)]">
                        <Globe className="w-12 h-12 text-[#00E5FF]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Smartphone Mockup superpuesto */}
              <div className="w-40 sm:w-44 rounded-[26px] p-1.5 bg-gradient-to-b from-[#00E5FF] via-[#0066FF] to-[#7C3AED] shadow-2xl absolute -bottom-5 right-1 sm:-right-4 z-20">
                <div className="rounded-[20px] bg-gradient-to-b from-[#0B1746] to-[#2E1065] p-3.5 text-white text-center space-y-2.5">
                  <div className="w-10 h-1 rounded-full bg-white/30 mx-auto" />
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 mx-auto flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5 text-[#00E5FF]" />
                  </div>
                  <p className="font-heading font-extrabold text-sm leading-tight">
                    Tu negocio <span className="text-[#00E5FF]">en línea</span>
                  </p>
                  <p className="text-[10px] text-sky-100/75">Más ventas, más alcance 24/7.</p>
                  <div className="py-1.5 px-3 rounded-full text-[10px] font-bold bg-gradient-to-r from-[#0066FF] to-[#A855F7]">
                    Ver Tienda →
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Olas SVG Animadas inferiores del Hero */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-24 overflow-hidden" aria-hidden="true">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[110%] h-full animate-wave-1">
            <path
              d="M0,48 C240,110 480,10 720,64 C960,118 1200,20 1440,68 L1440,120 L0,120 Z"
              fill="rgba(56, 189, 248, 0.16)"
            />
          </svg>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[110%] h-full absolute inset-0 animate-wave-2">
            <path
              d="M0,70 C300,10 600,115 900,52 C1140,8 1300,82 1440,46 L1440,120 L0,120 Z"
              fill="rgba(124, 58, 237, 0.10)"
            />
          </svg>
        </div>
      </section>

      {/* 3. SECCIÓN PROYECTOS (Grid 4x2 en escritorio, 1-2 cols en móvil) */}
      <section id="tarjeta-proyectos" className="relative z-10 py-14 sm:py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <span className="inline-block px-4 py-1 rounded-full text-xs font-bold bg-white/85 border border-slate-200/80 text-[#0066FF] shadow-sm">
              Nuestras Tiendas y Soluciones
            </span>
            <h2 className="font-heading font-black text-3xl sm:text-4xl text-[#101633] tracking-tight">
              Descubre nuestros{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(120deg, #0066FF 0%, #7C3AED 100%)' }}
              >
                proyectos
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROJECTS.map((proj) => (
              <a
                key={proj.name}
                href={proj.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-tarjeta rounded-3xl p-4 flex flex-col justify-between group"
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${proj.badgeColor} mb-2.5`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {proj.category}
                  </span>

                  <h3 className="font-heading font-extrabold text-lg text-[#101633] group-hover:text-[#0066FF] transition-colors">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-[#52617F] mb-3">{proj.desc}</p>

                  {/* Mockup / Preview del proyecto */}
                  <div className="rounded-2xl overflow-hidden border border-white/90 bg-slate-100 aspect-[16/10] shadow-inner mb-4">
                    <img
                      src={proj.preview}
                      alt={`Vista previa de ${proj.name}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>

                <div
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full text-white font-bold text-xs shadow-md"
                  style={{ background: 'linear-gradient(135deg, #0066FF 0%, #7C3AED 100%)' }}
                >
                  <span>{proj.cta}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SECCIÓN ¿POR QUÉ ELEGIR JAVREL STUDIO? (4 columnas) */}
      <section id="tarjeta-servicios" className="relative z-10 py-12 sm:py-16 px-4 sm:px-6">
        <div id="tarjeta-nosotros" className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-block px-4 py-1 rounded-full text-xs font-bold bg-white/85 border border-slate-200/80 text-[#7C3AED] shadow-sm mb-2.5">
              Garantía y Respaldo
            </span>
            <h2 className="font-heading font-black text-2xl sm:text-4xl text-[#101633]">
              ¿Por qué elegir{' '}
              <span className="text-[#0066FF]">Javrel Studio?</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="glass-tarjeta rounded-3xl p-6 text-center flex flex-col items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.grad} text-white flex items-center justify-center shadow-lg`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-extrabold text-base text-[#101633]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#52617F] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. BANNER CTA FINAL + FOOTER OSCURO DE CONTRASTE (#0A1128) */}
      <div className="relative z-10 mt-8">
        {/* Olas SVG de transición hacia el bloque oscuro */}
        <div className="pointer-events-none h-14 sm:h-20 overflow-hidden -mb-1" aria-hidden="true">
          <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-[110%] h-full animate-wave-1">
            <path
              d="M0,40 C360,100 720,0 1080,60 C1260,88 1380,35 1440,45 L1440,100 L0,100 Z"
              fill="#0066FF"
              fillOpacity="0.18"
            />
          </svg>
        </div>

        <section
          className="py-10 sm:py-12 px-4 sm:px-6 text-white relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0066FF 0%, #1E3A8A 50%, #4C1D95 100%)',
          }}
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Botón gigante WhatsApp */}
            <div className="lg:col-span-6 relative">
              <div
                className="pointer-events-none absolute -inset-1 rounded-full blur-md"
                style={{
                  background: 'linear-gradient(135deg, #25D366, #00E5FF)',
                  animation: 'whatsappPulse 2.6s ease-in-out infinite',
                }}
                aria-hidden="true"
              />
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="relative w-full inline-flex items-center justify-center sm:justify-start gap-4 px-6 py-4 rounded-full text-white font-heading font-extrabold shadow-2xl transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)' }}
              >
                <span className="w-12 h-12 rounded-full bg-white text-[#16A34A] flex items-center justify-center shrink-0 shadow-md">
                  <MessageCircle className="w-7 h-7 fill-current" />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-xs sm:text-sm font-semibold text-emerald-100">
                    ¡Hablemos por WhatsApp!
                  </span>
                  <span className="block text-xl sm:text-2xl tracking-tight">
                    +57 312 217 4851
                  </span>
                </span>
              </a>
            </div>

            {/* Bloque derecho: Portal personalizado + ¡Visítanos! */}
            <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-5 sm:p-6">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="hidden sm:flex w-11 h-11 rounded-2xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 text-[#00E5FF]" />
                </div>
                <p className="font-heading font-bold text-base sm:text-lg leading-snug">
                  Aumenta tus ventas con un portal 100% personalizado
                </p>
              </div>
              <a
                href="/"
                onClick={handleGoHome}
                className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-white font-bold text-sm shadow-xl transition-transform duration-200 hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7C3AED 50%, #0066FF 100%)' }}
              >
                <span>¡Visítanos!</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Footer Oscuro #0A1128 */}
        <footer className="bg-[#0A1128] text-white py-6 px-4 sm:px-6 border-t border-white/10">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-heading font-black text-base"
                style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #0066FF 50%, #7C3AED 100%)' }}
              >
                JS
              </div>
              <div>
                <p className="font-heading font-bold text-sm">Javrel Studio</p>
                <p className="text-[11px] text-sky-200/75">
                  Innovación • Tecnología • Crecimiento
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 font-medium">
              Popayán, Colombia · Desarrollo Web, Software &amp; IA
            </p>

            <p className="font-heading italic font-semibold text-sm sm:text-base text-[#00E5FF]">
              Tu proyecto, nuestra pasión
            </p>
          </div>
        </footer>
      </div>

      {/* Barra fija inferior en móvil */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-50 p-2.5 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 flex items-center gap-2 shadow-2xl">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-white font-bold text-xs shadow-md active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)' }}
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp +57 312 217 4851</span>
        </a>
        <a
          href="/"
          onClick={handleGoHome}
          className="inline-flex items-center justify-center gap-1 py-2.5 px-4 rounded-full text-white font-bold text-xs shadow-md active:scale-95 transition-transform"
          style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #0066FF 100%)' }}
        >
          <span>¡Visítanos!</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}
