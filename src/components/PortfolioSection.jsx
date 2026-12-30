/**
 * PortfolioSection.jsx — Galería Glassmorphism 3D Ultra Premium
 * Conserva los 10 proyectos reales y todas sus URLs intactas.
 */
import BrowserPreviewCard from './BrowserPreviewCard'
import ariadnashopPreview from '../assets/ariadnashop-preview.webp'
import atelierVeraPreview from '../assets/atelier-vera-preview.webp'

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
  {
    name: 'AriadnaShop',
    subtitle: 'Moda que Inspira',
    desc: 'Tienda online de moda, con las últimas tendencias y estilo único.',
    url: 'https://ariadnashop.pages.dev/',
    tag: 'MODA & ESTILO',
    previewId: 'ariadnashop',
    image: ariadnashopPreview,
    techStack: ['Cloudflare Pages', 'React', 'Vite', 'D1 Database'],
    features: ['Ropa de moda', 'Envíos a todo el país', 'Compra segura'],
    specs: ['Catálogo editorial optimizado para móvil', 'Despliegue global ultrarrápido en Cloudflare Edge', 'Flujo de compra ágil con gestión de pedidos'],
  },
  {
    name: 'Atelier Véra',
    subtitle: 'Moda con propósito',
    desc: 'Tienda online de moda contemporánea con diseños exclusivos y tendencias actuales.',
    url: 'https://atelier-vera-tienda.jhonkavasquez.workers.dev/',
    tag: 'MODA & ESTILO',
    previewId: 'ateliervera',
    image: atelierVeraPreview,
    techStack: ['Cloudflare Workers', 'D1 Database', 'React', 'Vite'],
    features: ['Diseños exclusivos', 'Envíos a todo el país', 'Compra segura'],
    specs: ['Arquitectura serverless en Cloudflare Workers', 'Base de datos D1 para inventario detal y mayorista', 'Experiencia visual de alta conversión'],
  },
]

export default function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="portfolio-3d-section relative py-20 sm:py-24 px-4 lg:px-8"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* Encabezado de sección */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2.5 glass-pill-badge rounded-full px-4 py-1.5 mb-4">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#1d4ed8] via-[#4f46e5] to-[#6d28d9]" />
            <span className="font-mono text-[11px] font-bold text-[#1d4ed8] uppercase tracking-[0.2em]">
              Portafolio · Casos Reales
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#0b1220] leading-[1.12] mb-4 tracking-[-0.03em]">
            Nuestros <span className="subtitle-gradient-3d">Proyectos</span>
          </h2>
          <p className="text-[#475569] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Diez plataformas reales en producción — diseñadas con arquitectura moderna, rendimiento extremo y estética Glassmorphism 3D.
          </p>
        </div>

        {/* Grid: 2 columnas amplias en escritorio, 1 columna en tablet/móvil */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 lg:gap-6 items-start">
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
