/**
 * PortfolioSection.jsx — Galería Glassmorphism 3D Ultra Premium
 * Conserva los 8 proyectos reales y todas sus URLs intactas.
 */
import BrowserPreviewCard from './BrowserPreviewCard'

const PROJECTS = [
  {
    name: 'ComerCIA POS',
    subtitle: 'Tu negocio, en un solo lugar',
    desc: 'Sistema POS, inventario multisucursal y facturación electrónica en la nube para comercios modernos.',
    url: 'https://comercia.cloud',
    tag: 'POS · ERP',
    previewId: 'comercia',
    techStack: ['React', 'Cloud API', 'Facturación DIAN', 'PostgreSQL'],
    features: ['Ventas en tiempo real', 'Reportes avanzados', 'Acceso desde cualquier lugar'],
    specs: ['Sincronización multi-caja en tiempo real', 'Control de inventario y kardex automático', 'Reportes financieros e impresión térmica'],
  },
  {
    name: 'JavrelStore',
    subtitle: 'Tu tienda online moderna',
    desc: 'Tienda online moderna, segura y escalable, especializada en tecnología y gaming.',
    url: 'https://javrelstore.shop',
    tag: 'E-COMMERCE',
    previewId: 'javrelstore',
    techStack: ['Vite', 'React', 'Pagos Online', 'Edge CDN'],
    features: ['Diseño moderno', 'Pagos seguros', 'Gestión fácil'],
    specs: ['Filtros instantáneos sin recarga', 'Carrito persistente y pasarela integrada', 'Optimización Core Web Vitals < 1s'],
  },
  {
    name: 'Évora Perfumes',
    subtitle: 'Elegancia que perdura',
    desc: 'Boutique online de perfumes de lujo con una experiencia de compra elegante.',
    url: 'https://evoraperfumes.com',
    tag: 'LUXURY · RETAIL',
    previewId: 'evora',
    techStack: ['UI Editorial', 'E-commerce', 'WebP CDN', 'SEO'],
    features: ['Perfumes exclusivos', 'Compra segura', 'Envíos a todo el país'],
    specs: ['Catálogo visual de alta conversión', 'Búsqueda por familia y notas olfativas', 'Checkout optimizado para móvil'],
  },
  {
    name: 'Clones & Periféricos',
    subtitle: 'Rendimiento al máximo',
    desc: 'Plataforma especializada en hardware, PC Gamer y periféricos de alto rendimiento.',
    url: 'https://clonesyperifericos.com',
    tag: 'HARDWARE · GAMING',
    previewId: 'clones',
    techStack: ['Catálogo Pro', 'Filtros Técnicos', 'API Stock', 'React'],
    features: ['Alta calidad', 'Garantía verificada', 'Soporte técnico'],
    specs: ['Comparador técnico de componentes', 'Gestión de inventario en tiempo real', 'Alta velocidad de carga en catálogo extenso'],
  },
  {
    name: 'Green Emeralds',
    subtitle: 'Joyas de lujo',
    desc: 'Joyería y exportación internacional de esmeraldas colombianas certificadas.',
    url: 'https://greenesmeraldscol.com/',
    tag: 'EXPORT · JOYERÍA',
    previewId: 'green',
    techStack: ['Multi-idioma', 'Certificación', 'Edge Hosting', 'UI Luxury'],
    features: ['Certificación garantizada', 'Envíos internacionales', 'Calidad premium'],
    specs: ['Presentación de gemas certificadas', 'Arquitectura optimizada para clientes globales', 'Navegación fluida de alta nitidez'],
  },
  {
    name: 'Realpe Shoes',
    subtitle: 'Estilo en cada paso',
    desc: 'Tienda online de calzado urbano y deportivo con gestión inteligente de tallas.',
    url: 'https://realpeshoes.vercel.app',
    tag: 'FASHION · STORE',
    previewId: 'realpe',
    techStack: ['Vercel', 'React', 'Tallas Live', 'Tailwind CSS'],
    features: ['Diseños modernos', 'Compra segura', 'Envíos nacionales'],
    specs: ['Selector de tallas y variantes en vivo', 'Despliegue edge en Vercel', 'Diseño mobile-first de carga rápida'],
  },
  {
    name: 'Mr. Pollo',
    subtitle: 'Sabor en cada pedido',
    desc: 'Plataforma de pedidos en línea y domicilios optimizada para dispositivos móviles.',
    url: 'https://mrpollosp.com',
    tag: 'FOODTECH · DELIVERY',
    previewId: 'mrpollo',
    techStack: ['Pedidos Web', 'Mobile First', 'WhatsApp API', 'Vite'],
    features: ['Pedidos rápidos', 'Domicilios seguros', 'Fácil de usar'],
    specs: ['Menú interactivo con combos dinámicos', 'Flujo de pedido en menos de 30 segundos', 'Cero fricción en dispositivos móviles'],
  },
  {
    name: 'JR CellCity',
    subtitle: 'Tecnología sin límites',
    desc: 'Catálogo digital de telefonía móvil y accesorios con búsqueda instantánea.',
    url: 'https://jrcellcity-demo.pages.dev',
    tag: 'MOBILE · CATÁLOGO',
    previewId: 'jrcellcity',
    techStack: ['Cloudflare Pages', 'Búsqueda', 'WebP', 'React'],
    features: ['Amplia variedad', 'Precios competitivos', 'Compra segura'],
    specs: ['Filtrado ultrarrápido por marca y modelo', 'Distribución global en Cloudflare Edge', 'Interfaz ligera orientada a ventas'],
  },
]

const AMBIENT_PARTICLES = [
  { top: '10%', left: '14%', size: 8, delay: '0s' },
  { top: '24%', right: '11%', size: 10, delay: '1.2s' },
  { top: '42%', left: '4%', size: 6, delay: '2.4s' },
  { top: '56%', right: '5%', size: 7, delay: '0.8s' },
  { top: '76%', left: '12%', size: 9, delay: '1.8s' },
  { top: '86%', right: '16%', size: 6, delay: '3.1s' },
]

export default function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="portfolio-3d-section relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden"
    >
      {/* Luces ambientales difuminadas en azul eléctrico, celeste e índigo/violeta */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -left-32 top-16 w-[540px] h-[540px] rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, #38bdf8 0%, #2563eb 42%, transparent 72%)',
            filter: 'blur(95px)',
          }}
        />
        <div
          className="absolute -right-28 top-32 w-[520px] h-[520px] rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, #8b5cf6 0%, #6366f1 45%, transparent 72%)',
            filter: 'blur(95px)',
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[780px] h-[420px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(ellipse, #60a5fa 0%, #a78bfa 45%, transparent 72%)',
            filter: 'blur(85px)',
          }}
        />
        <div
          className="absolute -bottom-24 left-1/4 w-[480px] h-[380px] rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, #2563eb 0%, #7c3aed 48%, transparent 72%)',
            filter: 'blur(90px)',
          }}
        />

        {/* Anillos y formas geométricas translúcidas en CSS puro */}
        <div
          className="geo-glass-ring hidden md:block -left-24 top-[28%] w-56 h-56 opacity-70"
        />
        <div
          className="geo-glass-ring hidden md:block -right-28 bottom-[18%] w-64 h-64 opacity-60"
        />

        {/* Cubos translúcidos ligeros */}
        <div
          className="geo-glass-cube hidden sm:block left-[2.5%] top-[9%] w-11 h-11"
          style={{ '--cube-rot': '-18deg', animationDelay: '0s' }}
        />
        <div
          className="geo-glass-cube hidden sm:block right-[3%] top-[14%] w-14 h-14"
          style={{ '--cube-rot': '22deg', animationDelay: '1.6s' }}
        />
        <div
          className="geo-glass-cube hidden lg:block left-[1.8%] bottom-[16%] w-12 h-12"
          style={{ '--cube-rot': '14deg', animationDelay: '2.8s' }}
        />
        <div
          className="geo-glass-cube hidden lg:block right-[2.5%] bottom-[11%] w-10 h-10"
          style={{ '--cube-rot': '-24deg', animationDelay: '1.1s' }}
        />

        {/* Esferas translúcidas ligeras */}
        <div
          className="geo-glass-sphere hidden sm:block left-[5%] top-[62%] w-8 h-8"
          style={{ animationDelay: '0.6s' }}
        />
        <div
          className="geo-glass-sphere hidden sm:block right-[4.5%] top-[46%] w-10 h-10"
          style={{ animationDelay: '2.1s' }}
        />
        <div
          className="geo-glass-sphere hidden md:block left-[7%] bottom-[5%] w-7 h-7"
          style={{ animationDelay: '3.2s' }}
        />

        {/* Partículas discretas */}
        {AMBIENT_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="geo-particle"
            style={{
              top: p.top,
              left: p.left,
              right: p.right,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Encabezado de sección */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-2.5 glass-pill-badge rounded-full px-4 py-1.5 mb-5">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#7c3aed]" />
            <span className="font-mono text-[11px] font-bold text-[#2563eb] uppercase tracking-[0.2em]">
              Portafolio · Casos Reales
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-[#0f172a] leading-tight mb-4 tracking-tight">
            Nuestros <span className="gradient-text">Proyectos</span>
          </h2>
          <p className="text-[#475569] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Ocho plataformas reales en producción — diseñadas con arquitectura moderna, rendimiento extremo y estética Glassmorphism 3D.
          </p>
        </div>

        {/* Grid: 2 columnas amplias en escritorio, 1 columna en tablet/móvil */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-7 lg:gap-8 items-stretch">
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
