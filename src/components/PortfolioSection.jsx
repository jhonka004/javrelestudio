/**
 * PortfolioSection.jsx — Galería 3D Premium de 2 Columnas
 * Conserva los 8 proyectos reales y todas sus URLs intactas.
 */
import BrowserPreviewCard from './BrowserPreviewCard'

const PROJECTS = [
  {
    name: 'ComerCIA POS',
    desc: 'Sistema POS, inventario multisucursal y facturación electrónica en la nube para comercios modernos.',
    url: 'https://comercia.cloud',
    tag: 'POS · ERP',
    previewId: 'comercia',
    techStack: ['React', 'Cloud API', 'Facturación DIAN', 'PostgreSQL'],
    specs: ['Sincronización multi-caja en tiempo real', 'Control de inventario y kardex automático', 'Reportes financieros e impresión térmica'],
  },
  {
    name: 'JavrelStore',
    desc: 'Tienda online moderna, segura y escalable, especializada en tecnología y gaming.',
    url: 'https://javrelstore.shop',
    tag: 'E-COMMERCE',
    previewId: 'javrelstore',
    techStack: ['Vite', 'React', 'Pagos Online', 'Edge CDN'],
    specs: ['Filtros instantáneos sin recarga', 'Carrito persistente y pasarela integrada', 'Optimización Core Web Vitals < 1s'],
  },
  {
    name: 'Évora Perfumes',
    desc: 'Boutique online de perfumes de lujo con una experiencia de compra elegante.',
    url: 'https://evoraperfumes.com',
    tag: 'LUXURY · RETAIL',
    previewId: 'evora',
    techStack: ['UI Editorial', 'E-commerce', 'WebP CDN', 'SEO'],
    specs: ['Catálogo visual de alta conversión', 'Búsqueda por familia y notas olfativas', 'Checkout optimizado para móvil'],
  },
  {
    name: 'Clones & Periféricos',
    desc: 'Plataforma especializada en hardware, PC Gamer y periféricos de alto rendimiento.',
    url: 'https://clonesyperifericos.com',
    tag: 'HARDWARE · GAMING',
    previewId: 'clones',
    techStack: ['Catálogo Pro', 'Filtros Técnicos', 'API Stock', 'React'],
    specs: ['Comparador técnico de componentes', 'Gestión de inventario en tiempo real', 'Alta velocidad de carga en catálogo extenso'],
  },
  {
    name: 'Green Emeralds',
    desc: 'Joyería y exportación internacional de esmeraldas colombianas certificadas.',
    url: 'https://greenesmeraldscol.com/',
    tag: 'EXPORT · JOYERÍA',
    previewId: 'green',
    techStack: ['Multi-idioma', 'Certificación', 'Edge Hosting', 'UI Luxury'],
    specs: ['Presentación de gemas certificadas', 'Arquitectura optimizada para clientes globales', 'Navegación fluida de alta nitidez'],
  },
  {
    name: 'Realpe Shoes',
    desc: 'Tienda online de calzado urbano y deportivo con gestión inteligente de tallas.',
    url: 'https://realpeshoes.vercel.app',
    tag: 'FASHION · STORE',
    previewId: 'realpe',
    techStack: ['Vercel', 'React', 'Tallas Live', 'Tailwind CSS'],
    specs: ['Selector de tallas y variantes en vivo', 'Despliegue edge en Vercel', 'Diseño mobile-first de carga rápida'],
  },
  {
    name: 'Mr. Pollo',
    desc: 'Plataforma de pedidos en línea y domicilios optimizada para dispositivos móviles.',
    url: 'https://mrpollosp.com',
    tag: 'FOODTECH · DELIVERY',
    previewId: 'mrpollo',
    techStack: ['Pedidos Web', 'Mobile First', 'WhatsApp API', 'Vite'],
    specs: ['Menú interactivo con combos dinámicos', 'Flujo de pedido en menos de 30 segundos', 'Cero fricción en dispositivos móviles'],
  },
  {
    name: 'JR CellCity',
    desc: 'Catálogo digital de telefonía móvil y accesorios con búsqueda instantánea.',
    url: 'https://jrcellcity-demo.pages.dev',
    tag: 'MOBILE · CATÁLOGO',
    previewId: 'jrcellcity',
    techStack: ['Cloudflare Pages', 'Búsqueda', 'WebP', 'React'],
    specs: ['Filtrado ultrarrápido por marca y modelo', 'Distribución global en Cloudflare Edge', 'Interfaz ligera orientada a ventas'],
  },
]

// ── Floating crystal cube decoration ────────────────────────────────────────
function CrystalCube({ style, colorA = '#3B9BFF', colorB = '#7B2FFF', size = 48 }) {
  return (
    <div
      className="pointer-events-none absolute select-none"
      style={{ ...style, width: size, height: size, animation: 'floatCube 7s ease-in-out infinite' }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" fill="none" width={size} height={size}>
        <defs>
          <linearGradient id={`cg-${colorA}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colorA} stopOpacity="0.85" />
            <stop offset="100%" stopColor={colorB} stopOpacity="0.6" />
          </linearGradient>
        </defs>
        {/* Top face */}
        <polygon points="24,4 44,16 24,28 4,16" fill={`url(#cg-${colorA})`} />
        {/* Left face */}
        <polygon points="4,16 24,28 24,44 4,32" fill={colorA} fillOpacity="0.35" />
        {/* Right face */}
        <polygon points="44,16 24,28 24,44 44,32" fill={colorB} fillOpacity="0.45" />
        {/* Shine */}
        <polygon points="24,4 36,11 24,18 12,11" fill="white" fillOpacity="0.18" />
      </svg>
    </div>
  )
}

// ── SVG wave shape for left/right sides ─────────────────────────────────────
function WaveLeft() {
  return (
    <svg className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2" width="260" height="600" viewBox="0 0 260 600" fill="none" aria-hidden>
      <path d="M-60 0 Q 100 150 20 300 Q -60 450 80 600 L -60 600 Z" fill="url(#wl)" opacity="0.55" />
      <defs>
        <linearGradient id="wl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function WaveRight() {
  return (
    <svg className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" width="260" height="600" viewBox="0 0 260 600" fill="none" aria-hidden>
      <path d="M320 0 Q 160 150 240 300 Q 320 450 180 600 L 320 600 Z" fill="url(#wr)" opacity="0.5" />
      <defs>
        <linearGradient id="wr" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#EC4899" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden"
      style={{ background: '#F4F7FE' }}
    >
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className="absolute -left-28 top-20 w-[500px] h-[500px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)', filter: 'blur(90px)' }}
        />
        <div
          className="absolute -right-28 bottom-20 w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #8B5CF6 0%, transparent 70%)', filter: 'blur(90px)' }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 top-1/3 w-[700px] h-[300px] opacity-10"
          style={{ background: 'radial-gradient(ellipse, #06B6D4 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
      </div>

      {/* SVG Waves on sides */}
      <WaveLeft />
      <WaveRight />

      {/* Floating crystal cubes */}
      <CrystalCube style={{ top: '8%', left: '3%', animationDelay: '0s' }} colorA="#3B9BFF" colorB="#7B2FFF" size={44} />
      <CrystalCube style={{ top: '18%', right: '4%', animationDelay: '1.5s' }} colorA="#8B5CF6" colorB="#EC4899" size={36} />
      <CrystalCube style={{ bottom: '12%', left: '5%', animationDelay: '3s' }} colorA="#06B6D4" colorB="#3B82F6" size={40} />
      <CrystalCube style={{ bottom: '8%', right: '6%', animationDelay: '2s' }} colorA="#7B2FFF" colorB="#3B9BFF" size={32} />
      <CrystalCube style={{ top: '48%', left: '1%', animationDelay: '4s' }} colorA="#EC4899" colorB="#8B5CF6" size={28} />
      <CrystalCube style={{ top: '60%', right: '2%', animationDelay: '0.8s' }} colorA="#3B82F6" colorB="#06B6D4" size={34} />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section header — matches reference: "— Mis Proyectos —" with divider lines */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-4 mb-5">
            <div className="h-px flex-1 max-w-[80px]" style={{ background: 'linear-gradient(90deg, transparent, #3B82F6)' }} />
            <span className="font-mono text-xs font-bold text-[#3B82F6] uppercase tracking-[0.2em]">Portafolio</span>
            <div className="h-px flex-1 max-w-[80px]" style={{ background: 'linear-gradient(90deg, #3B82F6, transparent)' }} />
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-[#101B45] leading-tight mb-5 tracking-tight">
            — Mis <span className="gradient-text">Proyectos</span> —
          </h2>
          <p className="text-[#66718C] text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
            Ocho plataformas reales en producción — diseñadas con arquitectura moderna, rendimiento extremo y experiencia de usuario premium.
          </p>
        </div>

        {/* 2-column grid: lg:grid-cols-2, 1 col mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
          {PROJECTS.map((project, index) => (
            <BrowserPreviewCard
              key={project.name}
              project={project}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
