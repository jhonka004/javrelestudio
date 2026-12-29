-- ============================================================================
-- Javrel Studio — Enterprise SaaS & MCP Server Schema (Cloudflare D1 / SQLite)
-- ============================================================================

CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  api_key TEXT NOT NULL UNIQUE,
  plan TEXT NOT NULL DEFAULT 'pro' CHECK (plan IN ('pro', 'max', 'vitalicio')),
  weekly_quota INTEGER NOT NULL DEFAULT 10,
  used_this_week INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('ecommerce', 'erp-pos', 'landing-saas', 'apps', 'immersive-3d')),
  description TEXT NOT NULL,
  preview_url TEXT NOT NULL,
  stack_tags TEXT NOT NULL,
  design_system_json TEXT NOT NULL,
  scaffold_structure_json TEXT NOT NULL,
  build_prompt TEXT NOT NULL,
  min_plan TEXT NOT NULL DEFAULT 'pro' CHECK (min_plan IN ('pro', 'max', 'vitalicio')),
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS skills (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  markdown_content TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0.0',
  min_plan TEXT NOT NULL DEFAULT 'max' CHECK (min_plan IN ('pro', 'max', 'vitalicio')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS componentes_atomicos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('scrollytelling', 'webgl-3d', 'ui-glass', 'transiciones', 'shaders')),
  descripcion TEXT NOT NULL,
  dependencias_npm TEXT NOT NULL,
  codigo_tsx TEXT NOT NULL,
  reglas_css TEXT NOT NULL,
  prompt_uso TEXT NOT NULL,
  nivel_plan TEXT NOT NULL DEFAULT 'pro' CHECK (nivel_plan IN ('pro', 'max', 'vitalicio')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS mcp_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  api_key_id INTEGER NOT NULL,
  tool_name TEXT NOT NULL,
  target_resource TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (api_key_id) REFERENCES api_keys(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_api_keys_key ON api_keys(api_key);
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_componentes_slug ON componentes_atomicos(slug);
CREATE INDEX IF NOT EXISTS idx_componentes_categoria ON componentes_atomicos(categoria);
CREATE INDEX IF NOT EXISTS idx_mcp_logs_created ON mcp_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mcp_logs_key ON mcp_logs(api_key_id);

-- ============================================================================
-- SEED DATA: API KEYS
-- ============================================================================

INSERT OR IGNORE INTO api_keys (
  id, client_name, client_email, api_key, plan, weekly_quota, used_this_week, active, expires_at
) VALUES (
  1,
  'Jhon Vasquez - Admin',
  'jhonkavasquez@gmail.com',
  'jv_live_master_2026_secret',
  'vitalicio',
  999999,
  0,
  1,
  NULL
);

-- ============================================================================
-- SEED DATA: TEMPLATES (PORTAFOLIO REAL JAVREL STUDIO)
-- ============================================================================

INSERT OR REPLACE INTO templates (
  id, name, category, description, preview_url, stack_tags, design_system_json, scaffold_structure_json, build_prompt, min_plan, featured
) VALUES
(
  'crm-comercia-pos',
  'CRM ComerCIA — POS & ERP Multi-Tenant',
  'erp-pos',
  'Plataforma SaaS multi-tenant para supermercados y retail: inventario en tiempo real con Supabase Realtime, OCR de facturas con Tesseract.js, buscador global Ctrl+K, onboarding por tienda y paywall de suscripciones.',
  'https://comercia.cloud',
  '["React 18","TypeScript","Vite 5","Tailwind CSS","Supabase Realtime","TanStack Query","Zustand","Tesseract.js OCR","PostgreSQL"]',
  '{
    "theme": "comercia-saas-glass",
    "colors": {
      "bgBase": "#F8FAFC",
      "surface": "rgba(255,255,255,0.85)",
      "primary": "#6D28D9",
      "accent": "#0EA5E9",
      "ink": "#0F172A",
      "muted": "#64748B"
    },
    "typography": {
      "sans": "Inter, system-ui, sans-serif",
      "mono": "JetBrains Mono, monospace"
    },
    "layout": {
      "navigation": "AdvancedSidebar colapsable + GlobalSearchModal (Ctrl+K)",
      "theming": "Dinámico por tenant_id vía applyThemeToDocument()"
    }
  }',
  '{
    "root": "CRM-COMERCIA/",
    "files": [
      "package.json",
      "scripts/sync_database.js",
      "src/App.tsx",
      "src/shared/lib/AuthProvider.tsx",
      "src/shared/components/ProtectedRoute.tsx",
      "src/shared/components/AdvancedSidebar.tsx",
      "src/shared/components/GlobalSearchModal.tsx",
      "src/shared/components/BusinessOnboardingWizard.tsx",
      "src/shared/components/TrialPaywallModal.tsx",
      "src/shared/components/PricingPlansModal.tsx",
      "src/shared/theme/themeService.ts",
      "src/modules/inventory/hooks/useProducts.ts"
    ]
  }',
  'Construye un CRM/POS multi-tenant para supermercados y retail con React 18 + TypeScript + Vite + Supabase:
1. Implementa AuthProvider con tenant_id y RequireStore para aislar datos por negocio.
2. Agrega useCatalogRealtime(tenant_id) usando Supabase Realtime + TanStack Query para sincronizar stock sin recargar (F5).
3. Construye AdvancedSidebar colapsable, GlobalSearchModal (Ctrl+K), BusinessOnboardingWizard y tematización dinámica por tenant (applyThemeToDocument).
4. Integra TrialPaywallModal y PricingPlansModal para monetizar suscripciones SaaS, más Tesseract.js para lectura OCR de facturas de compra.
5. Mantén scripts/sync_database.js con pg + dotenv para sincronizar migraciones en PostgreSQL.',
  'max',
  1
),
(
  'crm-contable-campo',
  'CRM Contable & Cartera de Campo',
  'erp-pos',
  'Sistema integral de gestión de clientes, créditos, abonos, citas en mapa, simulador financiero, alertas de mora y módulo contable con exportación a ExcelJS y PDF.',
  'https://javrelstudio.online',
  '["React 18","Vite 5","Tailwind CSS","Supabase","ExcelJS","jsPDF","html2canvas","browser-image-compression"]',
  '{
    "theme": "dual-dark-light-glass",
    "colors": {
      "darkBg": "#0B1120",
      "lightBg": "#F8FAFC",
      "accent": "#2563EB",
      "success": "#10B981",
      "warning": "#F59E0B"
    },
    "typography": {
      "sans": "Inter, system-ui, sans-serif"
    },
    "layout": {
      "navigation": "TopBar + BottomNav móvil + vistas por estado persistido",
      "theming": "Soporte dual dark/light con tokens en src/styles/tokens"
    }
  }',
  '{
    "root": "CRM-CONTABLE/",
    "files": [
      "package.json",
      "src/App.jsx",
      "src/styles/tokens.js",
      "src/hooks/useAuth.js",
      "src/hooks/useClientes.js",
      "src/hooks/usePagosCredito.js",
      "src/utils/alertas.js",
      "src/utils/rbac.js",
      "src/components/contable/ModuloContable.jsx",
      "src/components/simulador/SimuladorCredito.jsx",
      "src/components/pagos/RegistrarAbonoModal.jsx",
      "src/components/clientes/MapaView.jsx",
      "src/components/documentos/DocumentosModal.jsx",
      "src/components/share/VistaProveedorReadOnly.jsx"
    ]
  }',
  'Construye un CRM Contable y de Cartera de Campo con React + Vite + Supabase:
1. Implementa hooks useAuth, useClientes y usePagosCredito con soporte de tema claro/oscuro persistido en localStorage.
2. Crea vistas modulares: ClientCard, MapaView, FormView, CitasView, SimuladorCredito, RegistrarAbonoModal y ModuloContable.
3. Implementa calcularAlertas() y calcularProgresoCredito() para seguimiento de cuotas vencidas y documentación.
4. Añade exportación de reportes contables con ExcelJS, generación de recibos con jsPDF + html2canvas y compresión de evidencias con browser-image-compression.
5. Protege soporte técnico con utils/rbac.js (isSoporteAuthorized) y habilita VistaProveedorReadOnly.',
  'max',
  1
),
(
  'crm-humanizer-saas',
  'CRM Humanizer — SaaS IA & Detector',
  'landing-saas',
  'Plataforma SaaS Full-Stack en Next.js 14 con detección de texto IA, humanizador multi-tono (Anthropic + Google GenAI), CRM de prospectos, cuotas por plan y pagos con Stripe + Wompi.',
  'https://javrelstudio.online',
  '["Next.js 14","TypeScript","Prisma","PostgreSQL","NextAuth","Anthropic SDK","Google GenAI","Stripe","Wompi","Zod","Tailwind CSS"]',
  '{
    "theme": "ai-saas-clean",
    "colors": {
      "bgBase": "#FFFFFF",
      "surface": "#F8FAFC",
      "primary": "#2563EB",
      "secondary": "#7C3AED",
      "ink": "#0F172A"
    },
    "typography": {
      "sans": "Inter, sans-serif",
      "mono": "JetBrains Mono, monospace"
    }
  }',
  '{
    "root": "CRM-HUMANIZER/",
    "files": [
      "package.json",
      "prisma/schema.prisma",
      "src/app/layout.tsx",
      "src/app/page.tsx",
      "src/app/api/auth/[...nextauth]/route.ts",
      "src/app/api/humanize/route.ts",
      "src/app/api/analyze/route.ts",
      "src/app/api/webhooks/wompi/route.ts",
      "src/app/api/webhooks/stripe/route.ts"
    ]
  }',
  'Construye un SaaS de Humanización y Detección de Texto IA con Next.js 14 + Prisma + PostgreSQL:
1. Modela en prisma/schema.prisma: User (planes FREE, BASICO, PRO, BUSINESS, ILIMITADO, queriesUsed, queriesResetAt, suscripción Wompi/Stripe), Client, Humanization y TextAnalysis (generadoPct, mezcladoPct, humanoPct, patterns, steps).
2. Implementa NextAuth con verificación de correo vía Nodemailer y contraseñas con bcryptjs.
3. Crea endpoints validados con Zod conectando @anthropic-ai/sdk y @google/genai para analizar porcentajes IA y humanizar textos por tono.
4. Integra webhooks idempotentes para Wompi (wompiTransactionId único) y Stripe para activar/renovar planes automáticamente.',
  'max',
  1
),
(
  'realpe-shoes-ecommerce',
  'Realpe Shoes — E-Commerce Editorial Oscuro + CMS Inline',
  'ecommerce',
  'Tienda de calzado urbano y de colección con estética oscura de lujo (#0A0A0A), tipografía Cinzel/Playfair, editor visual inline (WixEditorTopBar), carga masiva, fichas /p/:id con Open Graph y Supabase.',
  'https://javrelstudio.online',
  '["React 19","TypeScript","Vite 8","Tailwind CSS v4","Supabase","pdfjs-dist","canvas-confetti","CMS Inline"]',
  '{
    "theme": "urban-luxury-dark",
    "colors": {
      "bgBase": "#0A0A0A",
      "surface": "#141418",
      "accent": "#D4AF37",
      "ink": "#F8FAFC",
      "muted": "#94A3B8"
    },
    "typography": {
      "display": "Cinzel, Playfair Display, serif",
      "sans": "Instrument Sans, Sora, sans-serif",
      "mono": "Space Mono, monospace"
    }
  }',
  '{
    "root": "REALPESHOES/",
    "files": [
      "package.json",
      "index.html",
      "src/App.jsx",
      "src/context/VisualEditorContext.jsx",
      "src/components/Navbar.jsx",
      "src/components/HeroBanner.jsx",
      "src/components/ProductCard.jsx",
      "src/components/ProductModal.jsx",
      "src/components/WixEditorTopBar.jsx",
      "src/components/InPlaceEditorToolbar.jsx",
      "src/components/AdminOrdersDashboard.jsx",
      "src/components/BulkImportModal.jsx",
      "src/components/ShowcaseVideoReel.jsx",
      "src/components/PromoBanner.jsx",
      "src/components/CustomCursor.jsx",
      "src/services/storeService.js",
      "src/services/orderService.js",
      "src/utils/imageOptimizer.js",
      "public/_headers",
      "worker/routes/media-r2.js"
    ]
  }',
  'Construye una tienda E-Commerce de calzado urbano premium con React 19 + Vite 8 + Tailwind v4 + Cloudflare Workers + D1 + KV + R2:
1. Aplica estética oscura de lujo (#0A0A0A / #141418) con fuentes Cinzel, Playfair Display e Instrument Sans y pantalla de respaldo #boot-screen.
2. PromoBanner / Hero Glass 3D: reposo limpio (badge, titular gradiente --jr-promo-primary/secondary/accent, precio/disponibilidad, "Comprar ahora →", "Ver detalles"), imagen edge-to-edge sin padding (border-radius 24px, object-cover/center, ::after + .jr-promo-sheen-sweep z-index 3 + inset glow), tilt 3D (±6deg/±7deg) + drawer oscuro rgba(15,23,42,0.58) blur(18px) con máx 4 chips ✓, panel Admin (!isAdmin oculto) en config.promoSettings (autoplay 15s, sheen, tilt, colores), primer slide fetchPriority="high" + eager, resto lazy + async, prefers-reduced-motion y CLS=0.
3. Blindaje D1+KV+R2 & Anti-MIME: /assets/* en run_worker_first (immutable), index.html no-store, 404 Not found si ruta estática devolviera text/html; GET /api/sync-store desde KV catalog:v1 + ?check=1 SWR + POST /api/settings merge seguro; persistDataUriToR2 (cero Base64 en D1).
4. imageOptimizer.js: WebP sin EXIF y transparencia (backgroundColor: null); catálogo 800x800 < 80 KB (desde 0.82); banners isBanner: true WebP HD hasta 1400x1400, imageSmoothingQuality="high", 0.88->0.52, tope 120 KB; optimizeAndUploadImage vía /api/image-proxy.
5. Tarjetas CLS=0 (items-stretch, mt-auto, aspect-[4/5], width={640} height={800}, "w-full h-full object-contain p-4 bg-white") y CustomCursor.jsx opcional (use-native-cursor).',
  'max',
  1
),
(
  'atelier-vera-ropa',
  'Atelier Véra — Tienda Ropa D1 + POS + CMS Inline',
  'ecommerce',
  'E-Commerce editorial de moda contemporánea con venta al detal y mayorista (wholesale_min_qty), POS integrado en modal, editor visual inline (EditableText) y base de datos en Cloudflare D1.',
  'https://atelier-vera-tienda.jhonkavasquez.workers.dev',
  '["React 19","Vite 8","Tailwind CSS v4","Cloudflare Workers","Cloudflare D1","POS Integrado","CMS Inline"]',
  '{
    "theme": "editorial-fashion-light",
    "colors": {
      "bgBase": "#FAF9F6",
      "surface": "#FFFFFF",
      "ink": "#141413",
      "accent": "#C48B63",
      "muted": "#6B7280"
    },
    "typography": {
      "display": "Cormorant Garamond, Georgia, serif",
      "sans": "Plus Jakarta Sans, sans-serif"
    }
  }',
  '{
    "root": "TIENDA-ROPA/",
    "files": [
      "package.json",
      "wrangler.toml",
      "database/schema.sql",
      "index.html",
      "src/App.jsx",
      "src/context/VisualEditorContext.jsx",
      "src/components/LuminousStudioBackground.jsx",
      "src/components/Navbar.jsx",
      "src/components/HeroSection.jsx",
      "src/components/PromoBanner.jsx",
      "src/components/FilterSidebar.jsx",
      "src/components/ProductCard.jsx",
      "src/components/ProductDetailModal.jsx",
      "src/components/CartDrawer.jsx",
      "src/components/PosModal.jsx",
      "src/components/AdminStudioModal.jsx",
      "src/components/EditableText.jsx",
      "src/components/CustomCursor.jsx",
      "src/services/storeService.js",
      "src/utils/imageOptimizer.js",
      "public/_headers",
      "worker/routes/media-r2.js",
      "worker/routes/web-image-search.js"
    ]
  }',
  'Construye una tienda de moda contemporánea sobre React 19 + Tailwind v4 + Cloudflare Workers + D1 + KV + R2:
1. Modela en database/schema.sql categories, brands, products, orders, pos_sales y store_settings (config_json).
2. PromoBanner / Hero Glass 3D: reposo limpio, imagen edge-to-edge sin padding (border-radius 24px, object-cover/center, ::after + .jr-promo-sheen-sweep + inset glow), tilt 3D (±6deg/±7deg) + drawer oscuro rgba(15,23,42,0.58) blur(18px) con máx 4 chips ✓, panel Admin (!isAdmin oculto) en config.promoSettings (autoplay 15s, sheen, tilt, colores), primer slide eager + fetchPriority="high", prefers-reduced-motion y CLS=0.
3. Blindaje Worker Anti-MIME + Sync D1/KV: /assets/* en run_worker_first (immutable), index.html no-store, 404 Not found si ruta estática devolviera text/html; GET /api/sync-store desde KV catalog:v1 + ?check=1 SWR + POST /api/settings merge seguro + espera HTTP 200 en cliente; persistDataUriToR2 (cero Base64 en D1).
4. imageOptimizer.js: WebP catálogo 800x800 < 80 KB (desde 0.82) y banners isBanner: true WebP HD hasta 1400x1400 (imageSmoothingQuality="high", 0.88->0.52, tope 120 KB), backgroundColor: null, sin EXIF, optimizeAndUploadImage vía /api/image-proxy.
5. Tarjetas CLS=0 ("w-full h-full object-contain p-4 bg-white"), Buscador Visual Pro (/api/web-image-search) y CustomCursor.jsx opcional (use-native-cursor).',
  'max',
  1
),
(
  'javrelstore-tecnologia',
  'JavrelStore — E-Commerce Tecnología & Gaming',
  'ecommerce',
  'Tienda especializada en iPhones, smartphones, PCs gamer y periféricos: catálogo de alta conversión con CategorySidebar, CartDrawer, migración de imágenes a Storage y Cloudflare Workers.',
  'https://www.javrelstore.shop',
  '["React 19","TypeScript","Vite 8","Tailwind CSS v4","Cloudflare Vite Plugin","Supabase","pdfjs-dist","canvas-confetti"]',
  '{
    "theme": "tech-emerald-clean",
    "colors": {
      "bgBase": "#F8FAFC",
      "surface": "#FFFFFF",
      "primary": "#006B49",
      "accent": "#2563EB",
      "ink": "#0F172A"
    },
    "typography": {
      "sans": "Instrument Sans, Sora, sans-serif",
      "mono": "Space Mono, monospace"
    }
  }',
  '{
    "root": "TIENDA-TECNOLOGIA/",
    "files": [
      "package.json",
      "index.html",
      "scripts/migrate-base64-to-storage.mjs",
      "src/App.jsx",
      "src/context/VisualEditorContext.jsx",
      "src/components/BackgroundCanvas.jsx",
      "src/components/Navbar.jsx",
      "src/components/HeroBanner.jsx",
      "src/components/CategorySidebar.jsx",
      "src/components/PromoBanner.jsx",
      "src/components/ProductCard.jsx",
      "src/components/CartDrawer.jsx",
      "src/components/FloatingCartWidget.jsx",
      "src/components/PaymentMethodsSection.jsx",
      "src/components/AdminOrdersDashboard.jsx",
      "src/services/storeService.js",
      "src/services/orderService.js",
      "src/services/photoStudioService.js",
      "src/components/PhotoStudioModal.jsx",
      "src/components/CustomCursor.jsx",
      "src/utils/imageOptimizer.js",
      "public/_headers",
      "worker/routes/media-r2.js",
      "worker/routes/web-image-search.js"
    ]
  }',
  'Construye una tienda de tecnología y gaming de alto rendimiento con React 19 + Vite 8 + Tailwind v4 + Cloudflare Workers + D1 + KV + R2:
1. Configura Open Graph, #boot-screen, PromoBanner / Hero Glass 3D (reposo limpio con badge, titular gradiente --jr-promo-primary/secondary/accent, precio/disponibilidad, "Comprar ahora →", "Ver detalles"; imagen edge-to-edge sin padding, border-radius 24px, object-cover/center, ::after + .jr-promo-sheen-sweep z-index 3 + inset glow; tilt 3D ±6deg/±7deg + drawer oscuro rgba(15,23,42,0.58) blur(18px) con máx 4 chips ✓; Panel Admin (!isAdmin oculto) en config.promoSettings con autoplay 15s, sheen, tilt y colores; primer slide eager + fetchPriority="high", resto lazy + async, prefers-reduced-motion) y Hero 3D CSS puro.
2. Blindaje Anti-MIME + Sync D1/KV/R2: /assets/* en run_worker_first (immutable), index.html no-store, 404 Not found si extensión estática/assets fuera a devolver text/html; GET /api/sync-store desde KV catalog:v1 (config parseado en raíz) + ?check=1 SWR en visibilitychange/focus + GET /api/settings (no-store) + POST /api/settings (merge seguro sin borrar promoSlides/promoSettings y purga KV); cliente espera HTTP 200 antes de actualizar estado/localStorage; persistDataUriToR2 en upsert D1 (cero Base64 en D1).
3. imageOptimizer.js: WebP sin EXIF con backgroundColor: null; catálogo 800x800 < 80 KB (desde 0.82); banners isBanner: true WebP HD hasta 1400x1400, imageSmoothingQuality="high", calidad 0.88->0.52, tope 120 KB; optimizeAndUploadImage vía /api/image-proxy.
4. Tarjetas CLS=0 (items-stretch, mt-auto, aspect-[4/5], width={640} height={800}, "w-full h-full object-contain p-4 bg-white") y CustomCursor.jsx opcional (use-native-cursor).
5. Buscador Visual Pro (/api/web-image-search Unsplash + Pixabay + ?proxyUrl= Pexels/Magnific) y Estudio IA de Fotos de Producto (skill ecommerce_photo_studio_ia).',
  'max',
  1
),
(
  'javrel-agency-interactive',
  'Javrel Agency Interactive Landing + MCP SaaS',
  'landing-saas',
  'Landing Corporativa de Alto Impacto con Canvas Interactivo de Ondas/Partículas, Tarjetas Glassmorphism, Portafolio con Previews, Sección MCP SaaS, Panel /admin y Cotizador IA + WhatsApp.',
  'https://javrelstudio.online',
  '["React 19","Vite 8","Tailwind CSS","HTML5 Canvas","Glassmorphism","Cloudflare Workers","Cloudflare D1","Gemini AI"]',
  '{
    "theme": "luminous-cyber-glass",
    "colors": {
      "bgBase": "#F5F8FF",
      "bgLavanda": "#F0EEFF",
      "azulElectrico": "#006BFF",
      "azulIntenso": "#0047FF",
      "violeta": "#7028FF",
      "morado": "#A100FF",
      "cian": "#00D9FF",
      "textInk": "#101633",
      "textMuted": "#52617F"
    },
    "typography": {
      "display": "Plus Jakarta Sans, Inter, sans-serif",
      "mono": "JetBrains Mono, monospace"
    }
  }',
  '{
    "root": "JAVRELESTUDIO/",
    "files": [
      "wrangler.toml",
      "schema.sql",
      "worker/index.js",
      "worker/mcp.js",
      "worker/admin.js",
      "src/App.jsx",
      "src/components/FondoAnimadoTarjeta.tsx",
      "src/components/Navbar.jsx",
      "src/components/HeroSection.jsx",
      "src/components/PortfolioSection.jsx",
      "src/components/McpSaasSection.jsx",
      "src/components/AdminDashboard.jsx"
    ]
  }',
  'Construye una Landing Corporativa + Plataforma MCP SaaS con estética Luminous Glassmorphism sobre Cloudflare Workers + D1.',
  'pro',
  1
),
(
  'cafe-cinematografico-scrollytelling',
  'Café Cinematográfico Scrollytelling — Awwwards Specialty Coffee',
  'immersive-3d',
  'Experiencia web inmersiva estilo estudio de especialidad: secuencia <canvas> 60 FPS controlada por scroll con granos y vertido en cámara lenta, tipografía editorial gigante en capas (WAKE THE BEANS / LET IT BLOOM), scroll inercial Lenis y transición fluida a fichas de producto.',
  'https://javrelstudio.online',
  '["React 19","TypeScript","Vite 8","Tailwind CSS v4","GSAP ScrollTrigger","Lenis","HTML5 Canvas 60FPS","Cloudflare R2"]',
  '{
    "theme": "specialty-coffee-cinema",
    "colors": {
      "bgBase": "#090706",
      "surface": "#14100D",
      "espresso": "#241811",
      "cremaGold": "#D4A373",
      "roastCopper": "#B07246",
      "ink": "#F5EFE6",
      "muted": "#A89B8C"
    },
    "typography": {
      "display": "Cormorant Garamond, Instrument Serif, serif",
      "sans": "Plus Jakarta Sans, Inter, sans-serif",
      "mono": "JetBrains Mono, monospace",
      "editorialScale": "clamp(4rem, 10vw, 12rem)"
    },
    "motion": {
      "lenisDuration": 1.2,
      "easeCinematic": "cubic-bezier(0.76, 0, 0.24, 1)",
      "scrollHeightVh": 480
    }
  }',
  '{
    "root": "CAFE-CINEMATOGRAFICO/",
    "files": [
      "package.json",
      "wrangler.toml",
      "src/index.css",
      "src/App.tsx",
      "src/components/CanvasScrollSequence.tsx",
      "src/components/EditorialDepthLayers.tsx",
      "src/components/OriginTastingNotes.tsx",
      "src/components/CoffeeProductDrawer.tsx",
      "src/hooks/useLenisScroll.ts",
      "scripts/optimize-frames-r2.mjs"
    ]
  }',
  'Construye una experiencia web inmersiva nivel Awwwards para una marca de café de especialidad ("Café Cinematográfico Scrollytelling") con React 19 + TypeScript + Vite 8 + Tailwind v4 + GSAP ScrollTrigger + Lenis + Cloudflare R2:
1. Configura scroll inercial global con Lenis sincronizado a gsap.ticker (lagSmoothing(0)) y ScrollTrigger.update().
2. Implementa <CanvasScrollSequence /> (180-240 frames WebP/AVIF servidos desde Cloudflare R2 BUCKET_ASSETS) con precarga progresiva por lotes (frame 0 prioritario), DPR limitado a Math.min(devicePixelRatio, 2) y renderizado object-fit: cover a 60 FPS.
3. Superpón capas de tipografía editorial gigante (clamp(4rem, 10vw, 12rem)) alternando z-index detrás (z-10) y delante (z-30 con mix-blend-mode: difference) del sujeto en canvas (z-20) para los actos: "WAKE THE BEANS", "LET IT BLOOM" y "PURE EXTRACTION".
4. Conecta el final de la secuencia con una transición fluida (cubic-bezier(0.76, 0, 0.24, 1)) hacia fichas de producto interactivas con notas de cata, origen, altura de cultivo y selector de molienda/presentación.',
  'max',
  1
);

-- ============================================================================
-- SEED DATA: COMPONENTES ATÓMICOS
-- ============================================================================

INSERT OR REPLACE INTO componentes_atomicos (
  slug, nombre, categoria, descripcion, dependencias_npm, codigo_tsx, reglas_css, prompt_uso, nivel_plan
) VALUES
(
  'canvas-scroll-sequence',
  'Canvas Scroll Sequence 60 FPS',
  'scrollytelling',
  'Motor de secuencia de frames WebP/AVIF en HTML5 Canvas sincronizado con GSAP ScrollTrigger + Lenis y capas tipográficas de profundidad 3D.',
  '["gsap","lenis","react","react-dom"]',
  '// Usa la herramienta MCP generar_scrollytelling_engine para obtener el TSX completo parametrizado.',
  '.editorial-display { font-size: clamp(4rem, 10vw, 12rem); line-height: 0.88; will-change: transform, opacity; }',
  'Integra <CanvasScrollSequence totalFrames={180} baseUrl="https://assets.javrelstudio.online/sequences/cafe" /> dentro de un contenedor principal sin overflow-hidden en ancestros del sticky.',
  'pro'
),
(
  'hero-banner-3d-css',
  'Hero Banner 3D Interactivo (CSS Puro)',
  'ui-glass',
  'Hero 3D reactivo al cursor con silueta PNG transparente limpia (sin mix-blend-mode ni mask-image), flotación y halo ambiental.',
  '["react","lucide-react"]',
  '// Silueta PNG transparente en lg:col-span-5 / lg:col-span-7 con overflow-visible, --mx/--my y maxTilt = 12deg.',
  '@keyframes heroFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } } @keyframes heroHaloPulse { 0%,100% { opacity: .55; transform: scale(1); } 50% { opacity: .85; transform: scale(1.06); } }',
  'Usa un PNG transparente real sin mix-blend-mode ni mask-image rectangular, contenedor overflow-visible y tilt 3D maxTilt = 12deg.',
  'pro'
),
(
  'custom-cursor-hybrid',
  'Cursor Personalizado Híbrido + use-native-cursor',
  'ui-glass',
  'Cursor híbrido (GIF animado en reposo + flecha 3D SVG neón en hover) con restauración automática de cursor nativo en inputs, textareas y esquina de resize.',
  '["react"]',
  '// Activo solo en @media (pointer: fine). Añade clase use-native-cursor sobre input, textarea, [contenteditable="true"] y esquina 18x18 de textarea.',
  '@media (pointer: fine) { body.has-custom-cursor { cursor: none; } body.has-custom-cursor.use-native-cursor, body.has-custom-cursor input, body.has-custom-cursor textarea, body.has-custom-cursor [contenteditable="true"] { cursor: text; } }',
  'Integra CustomCursor.jsx únicamente en desktop (@media (pointer: fine)) respetando siempre use-native-cursor.',
  'pro'
),
(
  'promo-banner-glass-3d',
  'PromoBanner / Hero Glass 3D (Edge-to-Edge + Sheen)',
  'ui-glass',
  'Banner promocional 3D con reposo minimalista, imagen edge-to-edge con efecto vidrio espejo (.jr-promo-sheen-sweep), drawer oscuro glassmorphism, tilt ±6deg/±7deg y panel admin en config.promoSettings.',
  '["react","lucide-react"]',
  '// Reposo limpio (badge, titular gradiente --jr-promo-primary/secondary/accent, precio, Comprar ahora, Ver detalles). Imagen edge-to-edge border-radius: 24px, object-cover/center, ::after + .jr-promo-sheen-sweep + inset glow.',
  '.jr-promo-sheen-sweep { z-index: 3; pointer-events: none; } @media (prefers-reduced-motion: reduce) { .jr-promo-sheen-sweep { animation: none; } }',
  'Usa PromoBanner con fetchPriority="high" + loading="eager" solo en el primer slide, loading="lazy" + decoding="async" en los demás, CLS=0 y panel Admin oculto para !isAdmin.',
  'pro'
);

-- ============================================================================
-- SEED DATA: SKILLS
-- ============================================================================

INSERT OR REPLACE INTO skills (
  slug, name, category, description, markdown_content, min_plan
) VALUES
(
  'cms-inline-dom',
  'CMS Inline DOM Editor',
  'frontend-cms',
  'Convierte cualquier landing o e-commerce en React en un sitio auto-editable directamente sobre el DOM sin salir de la página.',
  '---
name: cms-inline-dom
description: Agrega edición visual inline sobre el DOM en aplicaciones React + Cloudflare D1.
---

# CMS Inline DOM Editor

## Objetivo
Permitir que el administrador autenticado haga clic en cualquier texto, enlace o imagen marcada con `data-cms-key` para editarla en vivo y persistirla en Cloudflare D1.

## Implementación Paso a Paso
1. **Tabla en D1**:
   ```sql
   CREATE TABLE IF NOT EXISTS site_content (
     content_key TEXT PRIMARY KEY,
     content_value TEXT NOT NULL,
     content_type TEXT DEFAULT ''text'',
     updated_at TEXT DEFAULT (datetime(''now''))
   );
   ```
2. **Hook `useInlineCms(isAdmin)`**:
   - Carga `/api/cms/content` al iniciar y almacena un diccionario `{ [key]: value }`.
   - Expone `getText(key, fallback)` y `saveField(key, value)`.
3. **Componente `<EditableText cmsKey="hero.title" fallback="..." />`**:
   - Si `isAdmin` es false, renderiza el texto normal.
   - Si `isAdmin` es true, habilita `contentEditable`, borde punteado al hacer hover y guardado automático `onBlur` vía `PUT /api/cms/content`.
4. **Seguridad**:
   - Valida siempre el token de administrador en el Worker antes de escribir en D1.',
  'max'
),
(
  'cloudflare-d1-r2-scaffold',
  'Cloudflare D1 + R2 Full-Stack Scaffold',
  'backend-infra',
  'Patrón oficial de Javrel Studio para conectar React/Vite + Cloudflare Workers + D1 SQLite + R2 Object Storage + Buscador Visual Pro sin scraping.',
  '---
name: cloudflare-d1-r2-scaffold
description: Arquitectura unificada de Worker + Assets SPA + D1 + R2 + Buscador Visual Pro en Cloudflare.
---

# Cloudflare D1 + R2 Full-Stack Scaffold

## Estructura de `wrangler.toml`
```toml
name = "mi-proyecto"
main = "worker/index.js"
compatibility_date = "2026-01-01"

[assets]
directory = "./dist"
binding = "ASSETS"
not_found_handling = "single-page-application"
run_worker_first = ["/api/*", "/mcp"]

[[d1_databases]]
binding = "DB"
database_name = "mi-db"
database_id = "<TU_DATABASE_ID>"
```

## Buenas Prácticas en `worker/index.js`
1. **CORS Universal**: Responde `204` en `OPTIONS` con cabeceras `Access-Control-Allow-Origin: *`.
2. **Consultas Parametrizadas**: Usa siempre `env.DB.prepare("SELECT ... WHERE id = ?").bind(id).first()`.
3. **Fallback a Assets**: Si la ruta no empieza por `/api/` o `/mcp`, delega a `return env.ASSETS.fetch(request)`.
4. **Buscador Visual Pro (`/api/web-image-search`)**:
   - **Prohibido hacer scraping** a buscadores desde Cloudflare Workers (bloqueos de IP compartida) y **prohibido depender de Openverse** (HTTP 429 constante).
   - Usa APIs oficiales en paralelo: **Unsplash** (`UNSPLASH_ACCESS_KEY`) + **Pixabay** (`PIXABAY_API_KEY`) como Cloudflare Secrets aplicando `.trim()` y enviando `User-Agent` explícito.
   - En Pixabay usa `&lang=es` con **fallback automático a inglés** (`ES_TO_EN_TECH`) si devuelve 0 resultados.
   - Incluye modo diagnóstico limpio `?debug=1` (`engineStatus`) sin dejar `console.log` en producción.
   - Incluye `?proxyUrl=` para resolver `pexels.com/photo/<slug>-<id>/` a su imagen HD en `images.pexels.com` con `Access-Control-Allow-Origin: *` para procesarla en `<canvas>` y subirla a R2.
5. **Blindaje D1 + R2 (Anti-Base64 Obligatorio)**:
   - Implementa `persistDataUriToR2(value, env)` dentro del upsert de D1 para interceptar cualquier `data:image/...` en Base64, subir el binario a R2 y guardar únicamente la URL `/api/r2/<key>` en D1 (**prohibido guardar Base64 en D1**).
   - Configura `/api/r2/upload` y `/api/r2/*` devolviendo `Cache-Control: public, max-age=31536000, immutable`.
   - Expón `/api/image-proxy?url=...` para que `optimizeAndUploadImage` pueda descargar, convertir a WebP y subir imágenes externas a R2 sin bloqueos CORS.
6. **Caché de Assets y Protección Anti-MIME Error (`worker.js` + `wrangler.jsonc` + `public/_headers`)**:
   - Incluye `/assets/*` en `run_worker_first` con `Cache-Control: public, max-age=31536000, immutable`.
   - Sirve `index.html` con `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0`.
   - Si una ruta `/assets/*` o extensión estática (`.js`, `.mjs`, `.css`, `.webp`, `.png`, `.svg`, `.json`, `.woff2`, `.wasm`, etc.) fuera a devolver `text/html`, responde `404 Not found` limpio (`Cache-Control: no-store`).
7. **Sincronización Real Multi-Dispositivo (D1 + KV)**:
   - `GET /api/sync-store`: sirve desde KV (`catalog:v1`) el payload consolidado con `config` ya parseado en el nivel raíz (`promoSlides`, `promoSettings`), `version` y `updatedAt`.
   - `GET /api/sync-store?check=1`: validación liviana `{ ok: true, updatedAt, version }` para revalidación SWR en `visibilitychange` / `focus`.
   - `GET /api/settings`: lectura directa de D1 (`Cache-Control: no-store`).
   - `POST /api/settings`: realiza **merge seguro** sobre `store_settings.config_json` (nunca borra `promoSlides` ni `promoSettings` si llega un subconjunto), actualiza/purga `catalog:v1` en KV con nuevo `updatedAt` y devuelve `{ ok: true, updatedAt, cachePurged: true, config }`.
   - **Guardado estricto en cliente**: esperar siempre confirmación HTTP `200` de D1 antes de actualizar el estado local y `localStorage`.
8. **Despliegue**: Ejecuta `npm run build && npx wrangler deploy`.',
  '2.1.0',
  'max'
);

-- ============================================================================
-- SEED DATA: 7 SKILLS OFICIALES JAVREL STUDIO MCP (WEB INMERSIVA & AWWWARDS)
-- ============================================================================

INSERT OR REPLACE INTO skills (
  slug, name, category, description, markdown_content, version, min_plan, updated_at
) VALUES
(
  'frontend-design',
  'Frontend Design — Estética Awwwards & Dirección Visual',
  'immersive-design',
  'Guía de dirección visual intencional para interfaces nivel Awwwards: tipografía editorial fluida, paleta con carácter, movimiento orquestado y cero clichés genéricos.',
  '---
name: frontend-design
description: Dirección visual intencional nivel Awwwards para aplicaciones React + Tailwind CSS v4 + WebGL.
---

# Frontend Design (Javrel Studio Edition)

Diseña cada interfaz como el director creativo de un estudio digital premiado en Awwwards. Cada proyecto debe tener una identidad visual inconfundible derivada del producto, sus materiales y su audiencia, evitando plantillas genéricas.

## Principios de Diseño Inmersivo
1. **Hero con Presencia Inmediata**: Abre con el elemento más característico del producto (escena WebGL, secuencia `<canvas>` controlada por scroll, o tipografía editorial gigante con `clamp(4rem, 10vw, 12rem)`).
2. **Tipografía como Arquitectura**: Usa máximo dos familias tipográficas bien contrastadas (display editorial + sans geométrica o mono técnica). Limita líneas de lectura a `< 80ch` y evita abusar de etiquetas `ALL-CAPS` decorativas o acentos forzados en una sola palabra.
3. **Movimiento Orquestado**: Un único momento coreografiado (secuencia de entrada o scrub con `GSAP ScrollTrigger` + `Lenis`) supera a decenas de tarjetas con fade-up genérico. Respeta siempre `prefers-reduced-motion`.
4. **Flujo en Dos Pasadas**:
   - *Pasada 1 (Tokens)*: Define 4–6 colores HEX con propósito, escala tipográfica fluida, layout y principio rector. Puedes extraerlos con `clonar_estetica_referencia`.
   - *Pasada 2 (Crítica y Código)*: Elimina cualquier patrón cliché (tarjetas idénticas con sombra gris, gradientes gratuitos) antes de implementar en Tailwind CSS v4.
5. **Copywriting Activo**: Textos claros, voz activa y orientados a la acción del usuario final.
6. **Regla General de UI para Vistas de Producto y Tarjetas (`CLS = 0`)**:
   - Contenedores de **imagen principal de producto**, **visores 360° / lupa** y **miniaturas**: usar siempre `w-full h-full object-contain p-4 bg-white` en lugar de `object-cover`.
   - **Tarjetas de producto uniformes (`CLS = 0`)**: usar `items-stretch` en el grid y `mt-auto` en el bloque de precio/CTA, contenedor de imagen `aspect-[4/5]` o `aspect-[3/4]`, atributos explícitos `width={640} height={800}`, `loading="lazy"` (`loading="eager"` + `fetchPriority="high"` en las primeras visibles) y `decoding="async"`.
7. **Hero Banner 3D Interactivo (CSS Puro)**:
   - **Regla de silueta limpia**: usar PNG transparente real sin `mix-blend-mode` ni máscaras rectangulares (`mask-image`), dentro de un contenedor `overflow-visible` con proporción `lg:col-span-5` / `lg:col-span-7`.
   - Animación de flotación (`heroFloat`), pulso ambiental (`heroHaloPulse`), resplandor reactivo al cursor (`--mx`, `--my`) y efecto *tilt* 3D (`maxTilt = 12°`).
8. **Cursor Personalizado Híbrido**: consultar el skill `custom-cursor-accessibility` cuando se habilite `CustomCursor.jsx`.
9. **PromoBanner / Hero Glass 3D**: consultar el skill `promo-banner-d1-kv-sync` para reposo minimalista, imagen edge-to-edge con `.jr-promo-sheen-sweep`, tilt 3D (`--jr-rx ±6deg`, `--jr-ry ±7deg`) + drawer oscuro glassmorphism, panel Admin en `config.promoSettings` (`15s`), `fetchPriority="high"`/`loading="eager"` en el primer slide y `prefers-reduced-motion`.',
  '2.3.0',
  'pro',
  datetime('now')
),
(
  'hyperframes-registry',
  'Javrel Immersive Blocks & Components Registry',
  'immersive-components',
  'Catálogo modular de bloques y componentes inmersivos reutilizables (transiciones, overlays, tipografía cinética, shaders, escenas 3D) integrables vía Javrel Studio MCP.',
  '---
name: hyperframes-registry
description: Registro modular de bloques inmersivos, transiciones, overlays, shaders y componentes 3D para ensamblar como piezas Lego.
---

# Javrel Immersive Blocks & Components Registry

Antes de construir un efecto visual complejo desde cero (grain cinematográfico, scanlines, tipografía cinética, transiciones de corte o escenarios 3D), consulta las piezas modulares disponibles en Javrel Studio MCP.

## Flujo de Ensamblaje Modular
1. **Explorar Plantillas y Bloques**: Usa `buscar_plantillas` (categoría `immersive-3d` o `landing-saas`) y consulta `componentes_atomicos` en D1.
2. **Generar Motores Base**:
   - Secuencias 60 FPS en `<canvas>`: invoca `generar_scrollytelling_engine`.
   - Escenarios `.glb` con HDRI y partículas: invoca `inyectar_escena_3d`.
3. **Categorías de Bloques**:
   - `scrollytelling`: `<CanvasScrollSequence />`, capas editoriales con `mix-blend-mode: difference` y control de `z-index`.
   - `webgl-3d`: `<StudioScene3D />`, `ContactShadows`, partículas reactivas al cursor.
   - `ui-glass`: paneles translúcidos con `backdrop-filter: blur(20px)` y bordes `1px solid rgba(255,255,255,0.12)`.
   - `transiciones` y `shaders`: curvas `cubic-bezier(0.76, 0, 0.24, 1)` y overlays de grano/luz.
4. **Regla de Integración**: Mantén los tokens CSS de cada bloque en variables `@theme` de Tailwind v4 para adaptarlos al instante a la marca del cliente.',
  '2.0.0',
  'pro',
  datetime('now')
),
(
  'still-to-film',
  'Still-to-Film — Scrollytelling 60 FPS & Paralaje WebGL',
  'scrollytelling',
  'Convierte imágenes estáticas o videos cortos en experiencias cinematográficas web 60 FPS con secuencias WebP/AVIF en Cloudflare R2, paralaje 2.5D y Lenis.',
  '---
name: still-to-film
description: Pipeline para transformar visuales estáticos o clips en scrollytelling 60 FPS sobre HTML5 Canvas, WebGL y Cloudflare R2.
---

# Still-to-Film (Web Scrollytelling 60 FPS)

Una imagen estática con un simple zoom se siente como una presentación de diapositivas. Este skill convierte visuales de producto o clips cortos en secuencias cinematográficas interactivas controladas por el scroll.

## Pipeline Oficial Javrel Studio
1. **Planificación de Ritmo**: Define actos narrativos (3 a 5 beats) y altura de scroll (`350vh`–`500vh`). Nunca abras en negro: el `frame_0001` debe funcionar como póster editorial.
2. **Optimización Multimedia hacia R2**:
   - Ejecuta `optimizar_pipeline_multimedia` para obtener comandos `FFmpeg` + script `sharp` (WebP/AVIF `< 1.5s` de carga móvil) y subir los frames al bucket `javrel-assets` de Cloudflare R2.
3. **Motor `<CanvasScrollSequence />` a 60 FPS**:
   - Genera el componente con `generar_scrollytelling_engine`.
   - Sincroniza `Lenis` con `gsap.ticker` (`lagSmoothing(0)`).
   - Limita el DPR a `Math.min(window.devicePixelRatio, 2)` y precarga el `frame_0001` de forma prioritaria seguido de lotes en segundo plano.
4. **Profundidad en Capas**: Alterna titulares gigantes (`clamp(4rem, 10vw, 12rem)`) detrás (`z-10`) y delante (`z-30` + `mix-blend-mode: difference`) del `<canvas>` (`z-20`).
5. **Auditoría Final**: Pasa el código por `auditar_performance_inmersivo` antes de desplegar.',
  '2.0.0',
  'max',
  datetime('now')
),
(
  'shot-director',
  'Shot Director — Coreografía de Cámara Web & 3D',
  'cinematography',
  'Traduce adjetivos vagos ("hazlo cinematográfico") en instrucciones ejecutables de cámara, lente, profundidad, ritmo y transiciones para Three.js y Scrollytelling.',
  '---
name: shot-director
description: Dirección cinematográfica para escenas WebGL/Three.js, transiciones GSAP y secuencias scrollytelling.
---

# Shot Director (Web & 3D Cinematography)

Un adjetivo hace que el código adivine; una instrucción de cámara define exactamente qué ve el usuario y por qué.

## Reglas de Dirección en la Web
1. **Un Movimiento Principal por Acto**: Cada sección de scroll o escena 3D debe tener un movimiento dominante claro (`push/dolly-in`, `orbit`, `truck` lateral o `pedestal`) con inicio, fin y elemento fijo de referencia.
2. **No Confundir Zoom con Dolly**: Usa `dolly` (acercar la cámara en Three.js) para sensación de inmersión espacial y `fov`/escala óptica solo para énfasis dramático.
3. **Frame 0 es el Póster**: La vista inicial antes del primer scroll debe estar perfectamente compuesta, iluminada y legible.
4. **Escala y Profundidad en Capas**:
   - Primer plano: tipografía editorial o partículas sutiles reactivas al cursor.
   - Plano medio: objeto `.glb` o secuencia `<canvas>` principal.
   - Fondo: gradiente atmosférico o `Environment` HDRI sin ruido visual.
5. **Ritmo y Curvas de Aceleración**: Usa `cubic-bezier(0.76, 0, 0.24, 1)` para transiciones entre actos y `dampingFactor: 0.06` en controles orbitales.',
  '2.0.0',
  'pro',
  datetime('now')
),
(
  'algorithmic-art',
  'Algorithmic Art — Shaders GLSL, Partículas & Canvas Generativo',
  'webgl-shaders',
  'Creación de arte algorítmico, campos de flujo, partículas reactivas al cursor y shaders GLSL con aleatoriedad con semilla y limpieza de memoria WebGL.',
  '---
name: algorithmic-art
description: Arte generativo, campos vectoriales, sistemas de partículas y shaders GLSL para fondos y escenas interactivas en React + Three.js/Canvas.
---

# Algorithmic Art & WebGL Shaders

Expresa conceptos estéticos mediante procesos computacionales vivos (campos de ruido Perlin/Simplex, partículas con física suave, interferencia armónica y shaders GLSL) manteniendo 60 FPS en el navegador.

## Flujo en Dos Pasos
1. **Filosofía Algorítmica**: Define el comportamiento matemático del sistema (turbulencia orgánica, cristalización, ondas armónicas o dinámica de campos) y sus parámetros ajustables (`seed`, densidad, velocidad, decaimiento).
2. **Implementación Limpia en React**:
   - Usa siempre semillas reproducibles (`seed`) para consistencia visual.
   - En HTML5 Canvas 2D: limita `devicePixelRatio` con `Math.min(dpr, 2)` y cancela `requestAnimationFrame` al desmontar.
   - En Three.js / `@react-three/fiber`: muta `refs` dentro de `useFrame()` (nunca llames `setState` dentro del loop de render) y libera `geometry.dispose()` y `material.dispose()` en el cleanup de `useEffect`.
   - Verifica el resultado con `auditar_performance_inmersivo`.',
  '2.0.0',
  'max',
  datetime('now')
),
(
  'higgsfield-product-photoshoot',
  'Product Visuals & Studio 3D Direction',
  'product-visuals',
  'Dirección de arte y presets fotográficos/3D para productos de e-commerce y landings inmersivas: iluminación de estudio, sombras de contacto, modos editoriales y R2.',
  '---
name: higgsfield-product-photoshoot
description: Dirección visual de producto para e-commerce editorial, hero banners y escenarios 3D en Javrel Studio.
---

# Product Visuals & Studio 3D Direction

Guía para estructurar visuales de producto de alto impacto en tiendas editoriales, landings SaaS y escenarios 3D interactivos.

## Modos Visuales Estándar
| Modo | Uso recomendado |
|---|---|
| `product_shot` | Fondo neutro o de estudio oscuro con iluminación de recorte y sombra suave |
| `lifestyle_scene` | Producto integrado en entorno real (mesa de café, escritorio minimalista, exterior) |
| `closeup_with_hands` | Primer plano mostrando textura, escala y uso real |
| `hero_banner` | Composición panorámica con espacio negativo para tipografía editorial `clamp()` |
| `conceptual_product` | Producto levitando, partículas atmosféricas o composición escultórica 3D |

## Integración en Javrel Studio
1. Si cuentas con modelo `.glb`, usa `inyectar_escena_3d` con preset `studio` HDRI y `ContactShadows`.
2. Si trabajas con secuencias de video o fotografía de producto, procesa los activos con `optimizar_pipeline_multimedia` a WebP/AVIF en Cloudflare R2 (`BUCKET_ASSETS`) para lograr tiempos de carga `< 1.5s`.
3. **Compresión WebP sin Recortes (`imageOptimizer.js`)**: En el navegador, comprime las fotos de producto en `<canvas>` (800×800) con lógica `contain` (`Math.min(usableWidth / img.width, usableHeight / img.height, 1)`), centradas sobre `#FFFFFF` con `padding`.
4. **Regla de UI en Galerías y Visores**: Usa `w-full h-full object-contain p-4 bg-white` en imagen principal, visor 360°/lupa y miniaturas (nunca `object-cover`).
5. **Búsqueda Visual**: Consulta el skill `visual-search-webp-pipeline` para `/api/web-image-search` (Unsplash + Pixabay + proxy CORS Pexels/Magnific).
6. **Estudio IA de Fotos de Producto**: Consulta el skill `ecommerce_photo_studio_ia` para recorte de fondo en navegador (`briaai/RMBG-1.4` + respaldo `isnet_fp16`) y generación de escenas en la nube con Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`).',
  '2.2.0',
  'pro',
  datetime('now')
),
(
  'mcp-builder',
  'MCP Builder — Arquitectura Javrel Studio (Workers + D1 + R2)',
  'backend-infra',
  'Guía oficial para diseñar, extender y auditar herramientas MCP sobre Cloudflare Workers (JSON-RPC 2.0 HTTP), D1 SQLite, R2, RBAC por planes y cuotas.',
  '---
name: mcp-builder
description: Patrones de ingeniería para construir y evolucionar servidores MCP remotos sobre Cloudflare Workers + D1 + R2.
---

# MCP Server Development Guide (Javrel Studio Stack)

Construye herramientas MCP claras, composables y seguras sobre Cloudflare Workers usando JSON-RPC 2.0 sobre HTTP (`POST /mcp`).

## Principios de Diseño MCP
1. **Esquemas Estrictos y Descriptivos**: Define `inputSchema` con tipos claros, `enum` explícitos y ejemplos en cada propiedad para que el agente invoque la herramienta sin ambigüedad.
2. **Separación de Privilegios y Cuotas**:
   - Valida siempre `Authorization: Bearer <API_KEY>` contra `api_keys` en Cloudflare D1.
   - Protege herramientas de mutación/auto-evolución (`registrar_nueva_arquitectura`, `evolucionar_skill`) exclusivamente para plan `vitalicio`.
   - Descuenta cuota semanal (`used_this_week`) únicamente en extracciones o generaciones pesadas y registra auditoría en `mcp_logs`.
3. **Errores Accionables**: Devuelve códigos JSON-RPC estándar (`-32001` auth, `-32003` plan/cuota, `-32602` parámetros) con mensajes que indiquen exactamente cómo resolver el problema.
4. **Consultas Seguras y Stateless**: Usa siempre `env.DB.prepare(...).bind(...)` parametrizado y almacena activos multimedia pesados (frames WebP/AVIF, `.glb`) en Cloudflare R2 (`BUCKET_ASSETS`).',
  '2.0.0',
  'max',
  datetime('now')
),
(
  'visual-search-webp-pipeline',
  'Buscador Visual Pro + Proxy CORS Pexels + WebP Contain Pipeline',
  'ecommerce-media',
  'Estándar de producción validado en javrelstore.shop: /api/web-image-search (Unsplash + Pixabay sin scraping ni Openverse), proxy CORS ?proxyUrl= para Pexels/Magnific, imageOptimizer.js WebP contain sobre #FFFFFF y regla UI object-contain.',
  '---
name: visual-search-webp-pipeline
description: Estándar oficial de Javrel Studio para búsqueda visual en Cloudflare Workers, proxy CORS Pexels, compresión WebP contain en canvas y contenedores UI sin recortes.
---

# Buscador Visual Pro + WebP Contain Pipeline (Estándar javrelstore.shop)

## 1. Buscador Visual Pro en Cloudflare Workers (`/api/web-image-search`)
- **PROHIBIDO hacer scraping** a buscadores (Google, Bing, DuckDuckGo) desde Cloudflare Workers por bloqueos de IP compartida.
- **PROHIBIDO depender de Openverse** (devuelve HTTP 429 constante en producción).
- Usa un endpoint en paralelo (`/api/web-image-search`) consultando **Unsplash** (`UNSPLASH_ACCESS_KEY`) y **Pixabay** (`PIXABAY_API_KEY`) configuradas como Cloudflare Secrets:
  - Aplica siempre `.trim()` a las llaves (`(env.UNSPLASH_ACCESS_KEY || "").trim()`).
  - Envía siempre un `User-Agent` explícito (ej. `"JavrelStudio-VisualSearch/1.0"`).
  - Para **Pixabay**, envía `&lang=es` por defecto y ejecuta **fallback automático a inglés** (usando un diccionario `ES_TO_EN_TECH` o traducción de términos clave) cuando devuelva `0` resultados.
  - Incluye modo diagnóstico limpio con `?debug=1` que retorne `engineStatus` (`unsplash`, `pixabay`, `fallbackUsed`, conteos y códigos HTTP) **sin dejar `console.log` en producción**.

## 2. Soporte para Pexels y Bancos Externos vía Proxy CORS
- Como Pexels tiene pausada la emisión de nuevas API keys, incluye en el modal de búsqueda visual dos botones rápidos externos:
  - **"Buscar en Pexels ↗"** (`https://www.pexels.com/search/<query>/`)
  - **"Buscar en Magnific ↗"** (`https://magnific.ai/`)
- En el Worker, implementa `?proxyUrl=<url>` para resolver URLs de página de Pexels (`https://www.pexels.com/photo/<slug>-<id>/`) a su imagen HD directa (`https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=1260`) y devolver el binario con `Access-Control-Allow-Origin: *` para procesarlo en `<canvas>` y subirlo a R2.

## 3. Optimización de Imágenes WebP (`src/utils/imageOptimizer.js`)
- Conversión automática a **WebP** en `<canvas>` eliminando metadatos EXIF.
- **Límites y peso adaptativo**:
  - Catálogo estándar: máximo `800×800px`, calidad inicial `0.82` (`[0.82, 0.72, 0.62, 0.52, 0.44, 0.36]`), meta `< 80 KB`.
  - Perfil **banner/slider (`isBanner: true`)**: exportación **WebP HD** hasta `1400×1400px`, `imageSmoothingQuality = ''high''`, calidad inicial `0.88`, calidad mínima `0.52`, tope `120 KB`.
- **Preservación de transparencia**: usar `backgroundColor: null` por defecto para conservar canal alfa en PNGs/WebPs transparentes (solo rellenar `#FFFFFF` cuando se solicite fondo blanco explícito).
- **`optimizeAndUploadImage(source, options)`**: acepta `File`, `Blob`, `data:` URI y URLs externas (descargándolas vía `/api/image-proxy` para evitar CORS), optimiza a WebP y sube a `/api/r2/upload`.

## 4. Rendimiento Visual (`CLS = 0`) en Tarjetas y Galerías
- En grids de tarjetas: `items-stretch` y `mt-auto` para alinear botones al fondo.
- En la imagen de tarjeta: `aspect-[4/5]` o `aspect-[3/4]`, `width={640} height={800}` explícitos, `loading="lazy"` (`loading="eager"` + `fetchPriority="high"` en las primeras visibles) y `decoding="async"`.
- En **imagen principal**, **visores 360° / lupa** y **miniaturas**:
```html
<img src={url} alt={title} width={640} height={800} loading="lazy" decoding="async" className="w-full h-full object-contain p-4 bg-white" />
```
Nunca uses `object-cover` en fichas o galerías de producto.',
  '2.1.0',
  'pro',
  datetime('now')
),
(
  'custom-cursor-accessibility',
  'Custom Cursor Híbrido & Accesibilidad (use-native-cursor)',
  'immersive-design',
  'Estándar de CustomCursor.jsx (GIF en reposo + flecha 3D SVG neón en hover) solo en @media (pointer: fine) con restauración obligatoria de cursor nativo en inputs, textareas y resize.',
  '---
name: custom-cursor-accessibility
description: Implementación accesible de CustomCursor.jsx en Javrel Studio: solo pointer: fine y restauración automática use-native-cursor en campos de texto y resize.
---

# Custom Cursor Híbrido + Accesibilidad (`CustomCursor.jsx`)

## Reglas Obligatorias
1. **Solo Desktop (`@media (pointer: fine)`)**: nunca renderizar ni ocultar el cursor nativo en dispositivos táctiles (`pointer: coarse`).
2. **Estética Híbrida**:
   - **Reposo**: GIF animado ligero siguiendo el puntero con interpolación suave (`requestAnimationFrame`).
   - **Hover sobre interactivos** (`a, button, [role="button"], select`): flecha 3D SVG neón con antenitas reactivas.
3. **Detección Obligatoria `use-native-cursor`**:
   - Si el puntero entra sobre `input`, `textarea`, `[contenteditable="true"]` o elementos con `.use-native-cursor`, añade la clase `use-native-cursor` al `<body>` (ocultando el cursor personalizado) para restaurar el cursor nativo `text` (`I-beam`).
   - Si el puntero está dentro de la **esquina inferior derecha de `18px × 18px`** de un `<textarea>`, restaura `nwse-resize` para permitir redimensionar cómodamente.

```css
@media (pointer: fine) {
  body.has-custom-cursor { cursor: none; }
  body.has-custom-cursor.use-native-cursor,
  body.has-custom-cursor input,
  body.has-custom-cursor textarea,
  body.has-custom-cursor [contenteditable="true"] {
    cursor: text !important;
  }
}
```',
  '1.0.0',
  'pro',
  datetime('now')
),
(
  'ecommerce_photo_studio_ia',
  'E-Commerce Photo Studio IA (RMBG-1.4 + Cloudflare Workers AI Flux)',
  'ecommerce-media',
  'Pipeline 100% gratuito en la nube, rápido y sin marcas de agua para recorte de fondo en navegador (briaai/RMBG-1.4 + isnet_fp16), edición manual (Pincel Mágico + Modo Caja), generación de escenas con Workers AI (@cf/black-forest-labs/flux-1-schnell) y exportación WebP 800x800 < 80 KB a R2.',
  '---
name: ecommerce_photo_studio_ia
description: Estándar oficial de Javrel Studio para Estudio IA de Fotos de Producto en e-commerce: recorte 100% cliente con RMBG-1.4 + respaldo isnet_fp16, escenas IA en Cloudflare Workers AI (flux-1-schnell) y exportación WebP < 80 KB a R2.
---

# E-Commerce Photo Studio IA (Estándar JavrelStore)

Arquitectura validada en producción para generar fotografías comerciales de producto **sin costos de APIs externas, sin marcas de agua y sin saturar el límite de 25 MiB de Cloudflare Workers**.

## 1. Recorte de Fondo en Navegador (0 Costo Servidor, 24/7)
- **Motor principal**: `@huggingface/transformers` con el modelo **`briaai/RMBG-1.4`** cargado mediante *lazy chunk loading* + caché en memoria del pipeline.
- **Pre-escalado automático**: ejecuta `downscaleBlobIfNeeded(blob, 1280)` antes de inferir para evitar picos de RAM en móviles y acelerar el recorte.
- **Workaround límite 25 MiB en Cloudflare Workers**:
  1. Configura `env.backends.onnx.wasm.wasmPaths` apuntando al CDN de jsDelivr (ej. `https://cdn.jsdelivr.net/npm/onnxruntime-web@<version>/dist/`).
  2. Excluye los binarios pesados `ort-wasm-simd-threaded*.wasm` (>20 MB) en `vite.config.js` (`rollupOptions` / `assetsInlineLimit` / copia selectiva) y en `.assetsignore` para que `wrangler deploy` no falle al subir `./dist`.
- **Motor de respaldo**: `@imgly/background-removal` con modelo `isnet_fp16` cuando `RMBG-1.4` no esté disponible o falle la validación.
- **Validación automática de máscara**: usa `measureOpaqueRatio(source, 128)` para detectar recortes vacíos o totalmente opacos y activar el respaldo o herramientas manuales.
- **Herramientas manuales**:
  - **Pincel Mágico**: modos *Restaurar* / *Borrar* con historial de deshacer (`Ctrl+Z`).
  - **Modo Caja (`Aislar Caja`)**: recorte rectangular rápido para empaques/cajas sin deformar etiquetas.

## 2. Escena IA en la Nube (Cloudflare Workers AI)
- **Binding en `wrangler.jsonc` / `wrangler.toml`**:
  ```jsonc
  "ai": { "binding": "AI" }
  ```
- **Endpoint `POST /api/studio/generate-scene`**:
  - Invoca **`@cf/black-forest-labs/flux-1-schnell`** enviando únicamente `{ prompt, steps: 4 }` (**NO** usar `num_steps` ni el modelo deprecado `sdxl-base-1.0`).
  - **Extracción segura de respuesta en el Worker**: convierte streams binarios a Base64 usando `uint8ToBase64` en bloques de **32 KB** (evita `Maximum call stack size exceeded` con `String.fromCharCode(...bytes)`) y soporta tanto `{ image }` en JSON como `ReadableStream`/`Uint8Array`.
- **Caché en sesión (`Map`)**: `generateStudioSceneViaWorker(prompt)` guarda los fondos generados en un `Map` por `prompt` durante la sesión para ahorrar cuota diaria gratuita de Neurons.
- **16 Presets Comerciales Estándar**:
  1. `Oficina Moderna`
  2. `Escritorio Gamer`
  3. `Vitrina de Tienda`
  4. `Mesa de Mármol`
  5. `Escritorio Madera`
  6. `Podio Minimalista`
  7. `Estudio Luminoso`
  8. `Tech Oscuro`
  9. `Terraza / Exterior`
  10. `Cafetería Moderna`
  11. `Sala / Sofá`
  12. `Concreto Industrial`
  13. `Degradado Pastel`
  14. `Cyberpunk Neón`
  15. `Estante Minimalista`
  16. `Máquina / Laboratorio`

## 3. Composición Intacta y Exportación Liviana a R2
- El producto o caja recortado se dibuja **intacto** encima del fondo generado (cero deformación de logos, textos o empaques) añadiendo **sombra de contacto en 2 capas** (sombra suave amplia + oclusión cercana en la base).
- Exportación con **compresión adaptativa WebP `800×800 < 80 KB`** iterando calidades `[0.82, 0.72, 0.62, 0.52, 0.44, 0.36]` hasta cumplir el umbral de peso, y subida directa a **Cloudflare R2**.',
  '1.0.0',
  'pro',
  datetime('now')
),
(
  'promo-banner-d1-kv-sync',
  'PromoBanner Glass 3D + WebP HD + Sync D1/KV & Anti-MIME',
  'ecommerce-media',
  'Estándar completo validado en javrelstore.shop: PromoBanner Glass 3D (edge-to-edge + .jr-promo-sheen-sweep + drawer oscuro + panel admin), WebP HD banners (1400x1400, 0.88->0.52, <=120 KB), protección anti-MIME 404 y sincronización multi-dispositivo D1 + KV.',
  '---
name: promo-banner-d1-kv-sync
description: Estándar de Javrel Studio para PromoBanner / Hero Glass 3D, WebP HD en banners (isBanner: true), protección anti-MIME en Workers y sincronización D1 + KV.
---

# PromoBanner Glass 3D + WebP HD + Sync D1/KV

## 1. Componente `PromoBanner` / Hero Glass 3D
- **Reposo limpio y minimalista**: sin párrafos largos ni descripciones cortadas; solo badge de marca, titular con gradiente (`--jr-promo-primary`, `--jr-promo-secondary`, `--jr-promo-accent`), precio/disponibilidad, botón principal `Comprar ahora →`, botón `Ver detalles` y pista de interacción.
- **Imagen edge-to-edge con efecto vidrio espejo (`sheen`)**:
  - Contenedor sin padding ni franjas grises/moradas, `border-radius: 24px`, `overflow: hidden`, `object-fit: cover` / `object-position: center`.
  - Capa `::after` con degradado translúcido integrado y capa `.jr-promo-sheen-sweep` (`z-index: 3`, `pointer-events: none`) con haz diagonal luminoso visible al cambiar de slide y al hacer hover, más brillo fino en bordes (`inset`).
- **Interacción 3D + Drawer Glassmorphism**:
  - Inclinación suave en escritorio (`perspective(1200px)`, `--jr-rx ±6deg`, `--jr-ry ±7deg`) + tarjeta oscura translúcida (`rgba(15, 23, 42, 0.58)`, `backdrop-filter: blur(18px) saturate(150%)`) con descripción concisa y hasta 4 chips con `✓`. En móvil/tablet se abre/cierra con un toque.
- **Panel de Ajustes en modo Admin (oculto para `!isAdmin`)**:
  - Switch de autoplay, selector de tiempo en segundos (por defecto `15s`), toggles de `sheen` y `tilt 3D`, y color pickers para primario/secundario/acento persistidos en D1 dentro de `config.promoSettings`.
- **Optimización y accesibilidad**: `fetchPriority="high"` y `loading="eager"` solo en el primer slide, `loading="lazy"` + `decoding="async"` en los demás, `CLS = 0` y soporte para `prefers-reduced-motion: reduce`.

## 2. Optimización de Imágenes (`imageOptimizer.js`)
- Perfil **banner/slider (`isBanner: true`)**: exportación **WebP HD** hasta `1400×1400`, `imageSmoothingQuality = ''high''`, calidad inicial `0.88`, calidad mínima `0.52`, tope `120 KB`.

## 3. Backend Cloudflare Workers + D1 + KV + R2
- **Caché de assets y protección anti-MIME error (`worker.js` + `wrangler.jsonc` + `public/_headers`)**:
  - `/assets/*` en `run_worker_first` con `Cache-Control: public, max-age=31536000, immutable`.
  - `index.html` con `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0`.
  - Si una ruta `/assets/*` o extensión estática (`.js`, `.mjs`, `.css`, `.webp`, `.png`, `.svg`, `.json`, `.woff2`, `.wasm`, etc.) fuera a devolver `text/html`, responder `404 Not found` limpio (`Cache-Control: no-store`).
- **Sincronización real multi-dispositivo (D1 + KV)**:
  - `GET /api/sync-store`: sirve desde KV (`catalog:v1`) el payload consolidado con `config` ya parseado en el nivel raíz (`promoSlides`, `promoSettings`), `version` y `updatedAt`.
  - `GET /api/sync-store?check=1`: validación liviana `{ ok: true, updatedAt, version }` para revalidación SWR en `visibilitychange` / `focus`.
  - `GET /api/settings` directo de D1 (`no-store`).
  - `POST /api/settings`: hace **merge seguro** sobre `store_settings.config_json` (nunca borra `promoSlides` ni `promoSettings` si llega un subconjunto), actualiza/purga `catalog:v1` en KV con nuevo `updatedAt` y devuelve `{ ok: true, updatedAt, cachePurged: true, config }`.
- **Guardado estricto en cliente**: esperar siempre confirmación HTTP `200` de D1 antes de actualizar el estado local y `localStorage`.',
  '1.0.0',
  'pro',
  datetime('now')
);
