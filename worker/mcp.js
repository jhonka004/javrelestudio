/**
 * worker/mcp.js — Javrel Studio Remote MCP Server (JSON-RPC 2.0 over HTTP)
 * Self-Evolving Immersive Web & Scrollytelling Factory
 * Endpoint: POST /mcp, GET /mcp, OPTIONS /mcp
 */

import {
  auditImmersivePerformance,
  buildClonedAestheticTokens,
  buildMultimediaPipeline,
  buildScrollytellingEngine,
  buildScene3DBoilerplate,
} from './immersive-tools.js'

const PLAN_RANK = {
  pro: 1,
  max: 2,
  vitalicio: 3,
}

const ATOMIC_CATEGORIES = ['scrollytelling', 'webgl-3d', 'ui-glass', 'transiciones', 'shaders']

const MCP_TOOLS = [
  {
    name: 'buscar_plantillas',
    description:
      'Busca en el catálogo de Javrel Studio arquitecturas y plantillas disponibles con su stack tecnológico y URL de vista previa.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Término de búsqueda libre (nombre, descripción o tecnología). Opcional.',
        },
        category: {
          type: 'string',
          enum: ['ecommerce', 'erp-pos', 'landing-saas', 'apps', 'immersive-3d'],
          description: 'Categoría opcional para filtrar resultados.',
        },
      },
    },
  },
  {
    name: 'obtener_design_system',
    description:
      'Devuelve los tokens visuales (paleta de colores, tipografía, grid, efectos glassmorphism) de una plantilla listos para inyectar en Tailwind.',
    inputSchema: {
      type: 'object',
      properties: {
        template_id: {
          type: 'string',
          description: 'ID único de la plantilla (ej. atelier-ecommerce-pro, comercia-pos-erp, javrel-agency-interactive).',
        },
      },
      required: ['template_id'],
    },
  },
  {
    name: 'obtener_scaffold_y_prompt',
    description:
      'Descuenta 1 crédito de cuota semanal (según el plan) y entrega la estructura completa de archivos del scaffold junto al prompt técnico de construcción.',
    inputSchema: {
      type: 'object',
      properties: {
        template_id: {
          type: 'string',
          description: 'ID único de la plantilla a descargar.',
        },
      },
      required: ['template_id'],
    },
  },
  {
    name: 'instalar_skill',
    description:
      'Devuelve el contenido Markdown íntegro (SKILL.md) de un skill de Javrel Studio para guardarlo en la carpeta de skills del proyecto cliente.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description:
            'Slug del skill (ej. promo-banner-d1-kv-sync, visual-search-webp-pipeline, ecommerce_photo_studio_ia, cloudflare-d1-r2-scaffold, frontend-design, custom-cursor-accessibility, cms-inline-dom).',
        },
      },
      required: ['slug'],
    },
  },
  {
    name: 'analizar_sitio_rayos_x',
    description:
      'Realiza un análisis técnico de una URL externa extrayendo título, estructura semántica HTML, paleta de colores HEX y fuentes tipográficas.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'URL pública completa del sitio web a analizar (https://...).',
        },
      },
      required: ['url'],
    },
  },
  // ── A. Herramientas de Auto-Crecimiento (Exclusivas VITALICIO / Admin) ──
  {
    name: 'registrar_nueva_arquitectura',
    description:
      '[VITALICIO / Admin] Registra o actualiza (UPSERT) una plantilla completa o componente atómico limpio de datos de cliente en D1 para que el MCP evolucione con cada proyecto.',
    inputSchema: {
      type: 'object',
      properties: {
        tipo: {
          type: 'string',
          enum: ['componente_atomico', 'plantilla'],
          description: 'Destino en D1: componente_atomico o plantilla.',
        },
        slug: { type: 'string', description: 'Identificador único kebab-case.' },
        nombre: { type: 'string', description: 'Nombre legible de la arquitectura o componente.' },
        categoria: {
          type: 'string',
          description: 'Categoría (ej. scrollytelling, webgl-3d, ui-glass, transiciones, shaders, immersive-3d, ecommerce, erp-pos, landing-saas, apps).',
        },
        descripcion: { type: 'string', description: 'Descripción técnica breve.' },
        stack: {
          type: 'array',
          items: { type: 'string' },
          description: 'Dependencias npm o stack tecnológico.',
        },
        codigo_tsx: { type: 'string', description: 'Código React/TypeScript limpio.' },
        css: { type: 'string', description: 'Reglas CSS / Tailwind v4 asociadas.' },
        prompt_maestro: { type: 'string', description: 'Prompt maestro de construcción o uso.' },
        nivel_plan: {
          type: 'string',
          enum: ['pro', 'max', 'vitalicio'],
          description: 'Nivel de plan mínimo requerido (default: pro).',
        },
        preview_url: { type: 'string', description: 'URL de vista previa (para plantillas).' },
      },
      required: ['slug', 'nombre', 'categoria', 'codigo_tsx', 'prompt_maestro'],
    },
  },
  {
    name: 'evolucionar_skill',
    description:
      '[VITALICIO / Admin] Crea o actualiza en tiempo real un Skill (SKILL.md) en la tabla skills de D1 con versionado semántico.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Slug único del skill.' },
        nombre: { type: 'string', description: 'Nombre del skill.' },
        contenido_markdown: { type: 'string', description: 'Contenido completo del SKILL.md.' },
        version: { type: 'string', description: 'Versión semántica (ej. 1.1.0).' },
        category: { type: 'string', description: 'Categoría opcional (default: immersive-web).' },
        description: { type: 'string', description: 'Descripción corta opcional.' },
        min_plan: { type: 'string', enum: ['pro', 'max', 'vitalicio'], description: 'Plan mínimo requerido.' },
      },
      required: ['slug', 'nombre', 'contenido_markdown', 'version'],
    },
  },
  // ── B. Herramientas de Diseño Cinematográfico e Inmersivo ──
  {
    name: 'generar_scrollytelling_engine',
    description:
      'Genera un componente React/TSX <CanvasScrollSequence /> 60 FPS con secuencias WebP/AVIF en <canvas>, GSAP ScrollTrigger, Lenis, precarga progresiva y capas tipográficas editoriales con mix-blend-mode y z-index.',
    inputSchema: {
      type: 'object',
      properties: {
        total_frames: { type: 'number', description: 'Cantidad de frames (120-240 recomendado, default 180).' },
        r2_base_url: { type: 'string', description: 'URL base en Cloudflare R2 donde residen los frames.' },
        format: { type: 'string', enum: ['webp', 'avif'], description: 'Formato de secuencia (default webp).' },
        overlay_headlines: {
          type: 'array',
          items: { type: 'string' },
          description: 'Titulares editoriales gigantes superpuestos por progreso de scroll.',
        },
      },
    },
  },
  {
    name: 'clonar_estetica_referencia',
    description:
      'Evolución de Rayos X: recibe una URL o descripción técnica de un sitio élite y genera tokens completos (colores, tipografía fluida clamp, cubic-bezier, sombras glassmorphism y @theme Tailwind CSS v4).',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL de referencia pública (opcional si se envía descripcion_tecnica).' },
        descripcion_tecnica: {
          type: 'string',
          description: 'Descripción estética o técnica del sitio de referencia.',
        },
      },
    },
  },
  {
    name: 'inyectar_escena_3d',
    description:
      'Genera el boilerplate completo de @react-three/fiber + @react-three/drei con Environment HDRI, ContactShadows, rotación 360° con damping, Suspense y partículas reactivas al cursor para modelos .glb.',
    inputSchema: {
      type: 'object',
      properties: {
        model_url: { type: 'string', description: 'URL del modelo .glb (ej. en Cloudflare R2).' },
        product_name: { type: 'string', description: 'Nombre del producto o escena 3D.' },
        theme: {
          type: 'string',
          enum: ['dark-studio', 'warm-espresso', 'cyber-glass'],
          description: 'Atmósfera de iluminación.',
        },
        enable_particles: { type: 'boolean', description: 'Incluir partículas reactivas al cursor (default true).' },
      },
    },
  },
  {
    name: 'optimizar_pipeline_multimedia',
    description:
      'Entrega comandos FFmpeg, script Node.js con sharp y script de subida a Cloudflare R2 para convertir videos MP4/MOV en secuencias WebP/AVIF ultraligeras (<1.5s carga móvil).',
    inputSchema: {
      type: 'object',
      properties: {
        input_file: { type: 'string', description: 'Archivo de video origen (ej. cafe-pour.mov).' },
        target_fps: { type: 'number', description: 'FPS objetivo (default 30).' },
        max_width: { type: 'number', description: 'Ancho máximo en px (default 1440).' },
        format: { type: 'string', enum: ['webp', 'avif'], description: 'Formato de salida (default webp).' },
        r2_bucket: { type: 'string', description: 'Bucket R2 destino (default javrel-assets).' },
        r2_prefix: { type: 'string', description: 'Prefijo/carpeta en R2 (default sequences/hero).' },
      },
    },
  },
  {
    name: 'auditar_performance_inmersivo',
    description:
      'Audita fragmentos de código React/Three.js/GSAP detectando fugas de memoria WebGL (.dispose), re-renders en scroll/useFrame, falta de gsap.context() y optimizaciones de aceleración GPU.',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Fragmento de código TSX/JSX/JS a auditar.' },
        context: {
          type: 'string',
          enum: ['threejs', 'gsap', 'canvas', 'mixed'],
          description: 'Contexto principal del fragmento.',
        },
      },
      required: ['code'],
    },
  },
]

function jsonRpcOk(id, result, corsHeaders) {
  return new Response(
    JSON.stringify({ jsonrpc: '2.0', id: id ?? null, result }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    }
  )
}

function jsonRpcError(id, code, message, status, corsHeaders, data) {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      id: id ?? null,
      error: { code, message, ...(data ? { data } : {}) },
    }),
    {
      status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    }
  )
}

function toolTextResult(payload) {
  return {
    content: [
      {
        type: 'text',
        text: typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2),
      },
    ],
  }
}

async function authenticateApiKey(request, env) {
  const auth = request.headers.get('Authorization') || ''
  const match = auth.match(/^Bearer\s+(.+)$/i)
  if (!match) {
    return { ok: false, status: 401, code: -32001, message: 'Falta el encabezado Authorization: Bearer <API_KEY>.' }
  }

  const token = match[1].trim()
  if (!token) {
    return { ok: false, status: 401, code: -32001, message: 'API Key vacía.' }
  }

  const keyRow = await env.DB.prepare(
    'SELECT id, client_name, client_email, api_key, plan, weekly_quota, used_this_week, active, expires_at FROM api_keys WHERE api_key = ? LIMIT 1'
  )
    .bind(token)
    .first()

  if (!keyRow) {
    return { ok: false, status: 401, code: -32001, message: 'API Key inválida o no registrada.' }
  }

  if (Number(keyRow.active) !== 1) {
    return { ok: false, status: 403, code: -32003, message: 'Tu licencia MCP está suspendida. Contacta a Javrel Studio.' }
  }

  if (keyRow.expires_at && new Date(keyRow.expires_at).getTime() < Date.now()) {
    return { ok: false, status: 403, code: -32003, message: 'Tu licencia MCP ha expirado.' }
  }

  return { ok: true, keyRow }
}

async function logMcpUsage(env, apiKeyId, toolName, targetResource) {
  try {
    await env.DB.prepare(
      'INSERT INTO mcp_logs (api_key_id, tool_name, target_resource) VALUES (?, ?, ?)'
    )
      .bind(apiKeyId, toolName, targetResource || null)
      .run()
  } catch {
    // Non-blocking audit log
  }
}

function hasPlanAccess(userPlan, minPlan) {
  return (PLAN_RANK[userPlan] || 0) >= (PLAN_RANK[minPlan] || 1)
}

function analyzeHtmlXray(html, finalUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)

  const extractTags = (tag, limit = 8) => {
    const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi')
    const results = []
    let m
    while ((m = regex.exec(html)) !== null && results.length < limit) {
      const clean = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      if (clean) results.push(clean.slice(0, 120))
    }
    return results
  }

  const countTag = (tag) => {
    const matches = html.match(new RegExp(`<${tag}\\b`, 'gi'))
    return matches ? matches.length : 0
  }

  // Extract HEX colors
  const hexMatches = html.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g) || []
  const hexCounts = new Map()
  for (const raw of hexMatches) {
    const upper = raw.toUpperCase()
    hexCounts.set(upper, (hexCounts.get(upper) || 0) + 1)
  }
  const palette = [...hexCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16)
    .map(([hex, count]) => ({ hex, occurrences: count }))

  // Extract font families & Google Fonts links
  const fonts = new Set()
  const fontFamilyRegex = /font-family\s*:\s*([^;}"']+)/gi
  let fm
  while ((fm = fontFamilyRegex.exec(html)) !== null) {
    const cleaned = fm[1].replace(/["']/g, '').trim()
    if (cleaned && cleaned.length < 100) fonts.add(cleaned)
  }
  const gFontRegex = /fonts\.googleapis\.com\/css2?\?([^"'>\s]+)/gi
  const googleFonts = []
  let gf
  while ((gf = gFontRegex.exec(html)) !== null) {
    googleFonts.push(decodeURIComponent(gf[1]))
  }

  return {
    url: finalUrl,
    title: titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : 'Sin título',
    description: descMatch ? descMatch[1].trim() : null,
    semanticStructure: {
      headings: {
        h1: extractTags('h1', 5),
        h2: extractTags('h2', 10),
        h3: extractTags('h3', 10),
      },
      landmarks: {
        header: countTag('header'),
        nav: countTag('nav'),
        main: countTag('main'),
        section: countTag('section'),
        article: countTag('article'),
        footer: countTag('footer'),
      },
    },
    paletteHex: palette,
    typography: {
      fontFamilies: [...fonts].slice(0, 12),
      googleFonts,
    },
  }
}

export async function handleMcpRequest(request, env, corsHeaders) {
  if (request.method === 'GET') {
    return new Response(
      JSON.stringify({
        name: 'javrel-studio-mcp',
        version: '2.0.0',
        protocol: 'JSON-RPC 2.0 (MCP)',
        endpoint: '/mcp',
        status: 'online',
        tools: MCP_TOOLS.map((t) => t.name),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    )
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return jsonRpcError(null, -32700, 'Parse error: JSON inválido.', 400, corsHeaders)
  }

  const { id, method, params = {} } = body || {}
  if (body?.jsonrpc !== '2.0' || !method) {
    return jsonRpcError(id, -32600, 'Invalid Request: se requiere jsonrpc "2.0" y method.', 400, corsHeaders)
  }

  // Authenticate API Key against D1
  const authResult = await authenticateApiKey(request, env)
  if (!authResult.ok) {
    return jsonRpcError(id, authResult.code, authResult.message, authResult.status, corsHeaders)
  }
  const { keyRow } = authResult

  if (method === 'initialize') {
    return jsonRpcOk(
      id,
      {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'javrel-studio-mcp',
          version: '2.0.0',
        },
        clientContext: {
          client: keyRow.client_name,
          plan: keyRow.plan,
          weeklyQuota: keyRow.weekly_quota,
          usedThisWeek: keyRow.used_this_week,
        },
      },
      corsHeaders
    )
  }

  if (method === 'notifications/initialized' || method === 'ping') {
    return jsonRpcOk(id, {}, corsHeaders)
  }

  if (method === 'tools/list') {
    return jsonRpcOk(id, { tools: MCP_TOOLS }, corsHeaders)
  }

  if (method === 'tools/call') {
    const toolName = params?.name
    const args = params?.arguments || {}

    if (!toolName) {
      return jsonRpcError(id, -32602, 'Falta params.name en tools/call.', 400, corsHeaders)
    }

    // 1. buscar_plantillas
    if (toolName === 'buscar_plantillas') {
      const q = String(args.query || '').trim().toLowerCase()
      const cat = String(args.category || '').trim().toLowerCase()

      let sql = 'SELECT id, name, category, description, preview_url, stack_tags, min_plan, featured FROM templates WHERE 1=1'
      const bindings = []

      if (cat) {
        sql += ' AND category = ?'
        bindings.push(cat)
      }
      if (q) {
        sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(stack_tags) LIKE ?)'
        const like = `%${q}%`
        bindings.push(like, like, like)
      }
      sql += ' ORDER BY featured DESC, created_at DESC'

      const { results } = await env.DB.prepare(sql).bind(...bindings).all()
      await logMcpUsage(env, keyRow.id, toolName, cat || q || 'all')

      return jsonRpcOk(
        id,
        toolTextResult({
          total: results.length,
          templates: results.map((r) => ({
            ...r,
            stack_tags: safeJsonParse(r.stack_tags, []),
          })),
        }),
        corsHeaders
      )
    }

    // 2. obtener_design_system
    if (toolName === 'obtener_design_system') {
      const templateId = String(args.template_id || '').trim()
      if (!templateId) {
        return jsonRpcError(id, -32602, 'Se requiere template_id.', 400, corsHeaders)
      }
      const tpl = await env.DB.prepare(
        'SELECT id, name, category, design_system_json, min_plan FROM templates WHERE id = ? LIMIT 1'
      )
        .bind(templateId)
        .first()

      if (!tpl) {
        return jsonRpcError(id, -32602, `Plantilla no encontrada: ${templateId}`, 404, corsHeaders)
      }

      await logMcpUsage(env, keyRow.id, toolName, templateId)
      return jsonRpcOk(
        id,
        toolTextResult({
          template_id: tpl.id,
          name: tpl.name,
          category: tpl.category,
          design_system: safeJsonParse(tpl.design_system_json, {}),
        }),
        corsHeaders
      )
    }

    // 3. obtener_scaffold_y_prompt
    if (toolName === 'obtener_scaffold_y_prompt') {
      const templateId = String(args.template_id || '').trim()
      if (!templateId) {
        return jsonRpcError(id, -32602, 'Se requiere template_id.', 400, corsHeaders)
      }

      const tpl = await env.DB.prepare(
        'SELECT id, name, category, preview_url, stack_tags, scaffold_structure_json, build_prompt, min_plan FROM templates WHERE id = ? LIMIT 1'
      )
        .bind(templateId)
        .first()

      if (!tpl) {
        return jsonRpcError(id, -32602, `Plantilla no encontrada: ${templateId}`, 404, corsHeaders)
      }

      if (!hasPlanAccess(keyRow.plan, tpl.min_plan)) {
        return jsonRpcError(
          id,
          -32003,
          `Tu plan actual (${keyRow.plan}) requiere actualizar a "${tpl.min_plan}" o superior para descargar este scaffold.`,
          403,
          corsHeaders
        )
      }

      if (Number(keyRow.used_this_week) >= Number(keyRow.weekly_quota)) {
        return jsonRpcError(
          id,
          -32003,
          `Has alcanzado tu cuota semanal (${keyRow.used_this_week}/${keyRow.weekly_quota}). Actualiza tu plan en https://javrelstudio.online/#mcp-ia`,
          429,
          corsHeaders
        )
      }

      await env.DB.prepare('UPDATE api_keys SET used_this_week = used_this_week + 1 WHERE id = ?')
        .bind(keyRow.id)
        .run()
      await logMcpUsage(env, keyRow.id, toolName, templateId)

      return jsonRpcOk(
        id,
        toolTextResult({
          template_id: tpl.id,
          name: tpl.name,
          category: tpl.category,
          preview_url: tpl.preview_url,
          stack_tags: safeJsonParse(tpl.stack_tags, []),
          scaffold_structure: safeJsonParse(tpl.scaffold_structure_json, {}),
          build_prompt: tpl.build_prompt,
          production_standards: {
            source: 'javrelstore.shop',
            recommended_skill: 'visual-search-webp-pipeline',
            promo_sync_skill: 'promo-banner-d1-kv-sync',
            photo_studio_skill: 'ecommerce_photo_studio_ia',
            cursor_skill: 'custom-cursor-accessibility',
            rules: [
              'PromoBanner / Hero Glass 3D: Reposo limpio sin párrafos largos ni descripciones cortadas (badge de marca, titular con gradiente --jr-promo-primary/secondary/accent, precio/disponibilidad, "Comprar ahora →", "Ver detalles" y pista). Imagen edge-to-edge sin padding, border-radius 24px, overflow: hidden, object-cover/center, ::after degradado + .jr-promo-sheen-sweep (z-index: 3, pointer-events: none) + inset glow. Tilt 3D (perspective 1200px, --jr-rx ±6deg, --jr-ry ±7deg) + Drawer glass oscuro rgba(15,23,42,0.58) blur(18px) saturate(150%) con máx 4 chips ✓ (toque en móvil). Panel Admin (!isAdmin oculto): autoplay, tiempo (default 15s), toggles sheen/tilt y color pickers en config.promoSettings. Primer slide fetchPriority="high" + loading="eager", resto loading="lazy" + decoding="async", CLS=0 y prefers-reduced-motion.',
              'Pipeline de Imágenes (imageOptimizer.js): Conversión a WebP sin EXIF preservando transparencia (backgroundColor: null). Catálogo máx 800x800px (< 80 KB, desde 0.82). Perfil banner/slider (isBanner: true): WebP HD hasta 1400x1400, imageSmoothingQuality = "high", calidad inicial 0.88, mínima 0.52, tope 120 KB. Incluir optimizeAndUploadImage para File, Blob, data: y URLs vía /api/image-proxy.',
              'Backend Anti-MIME & Caché (worker.js + wrangler.jsonc + public/_headers): /assets/* en run_worker_first con Cache-Control: public, max-age=31536000, immutable; index.html con Cache-Control: no-cache, no-store, must-revalidate, Pragma: no-cache, Expires: 0; cualquier /assets/* o extensión estática (.js, .mjs, .css, .webp, .png, .svg, .json, .woff2, .wasm) que fuera a devolver text/html debe responder 404 Not found (Cache-Control: no-store).',
              'Sincronización Multi-Dispositivo (D1 + KV) & Anti-Base64: persistDataUriToR2 en upsert D1 (prohibido Base64 en D1) y /api/r2/* immutable. GET /api/sync-store sirve desde KV (catalog:v1) con config parseado en raíz (promoSlides, promoSettings), version y updatedAt; GET /api/sync-store?check=1 devuelve { ok: true, updatedAt, version } para SWR en visibilitychange/focus; GET /api/settings directo de D1 (no-store); POST /api/settings hace merge seguro sobre store_settings.config_json, purga/actualiza catalog:v1 en KV y devuelve { ok: true, updatedAt, cachePurged: true, config }. Cliente espera HTTP 200 de D1 antes de actualizar estado y localStorage.',
              'Rendimiento Visual (CLS = 0) en Tarjetas: Altura uniforme (items-stretch, mt-auto), aspect-[4/5] o aspect-[3/4], width={640} height={800} explícitos, loading="lazy" (eager + fetchPriority="high" en primeras visibles) y decoding="async". Contenedores de producto/visor 360°/miniaturas con "w-full h-full object-contain p-4 bg-white".',
              'Hero Banner 3D Interactivo (CSS puro): PNG transparente real sin mix-blend-mode ni mask-image rectangular, overflow-visible, lg:col-span-5 / lg:col-span-7, heroFloat, heroHaloPulse, (--mx, --my) y tilt 3D (maxTilt = 12°).',
              'Cursor Personalizado Híbrido (CustomCursor.jsx): Opcional en @media (pointer: fine) con detección obligatoria use-native-cursor para text en input/textarea/[contenteditable="true"] y nwse-resize en la esquina 18px x 18px de <textarea>.',
              'Buscador Visual Pro: PROHIBIDO scraping desde Workers y PROHIBIDO Openverse (HTTP 429). Usar /api/web-image-search en paralelo con Unsplash + Pixabay (.trim() + User-Agent, &lang=es con fallback inglés ES_TO_EN_TECH, ?debug=1 sin console.log) + ?proxyUrl= para Pexels y botones Pexels/Magnific.',
              'Estudio IA de Fotos de Producto (skill ecommerce_photo_studio_ia): Recorte en navegador con @huggingface/transformers (briaai/RMBG-1.4, downscaleBlobIfNeeded(blob, 1280), wasmPaths jsDelivr CDN, excluir ort-wasm-simd-threaded*.wasm en vite.config.js + .assetsignore) + respaldo @imgly/background-removal (isnet_fp16) + measureOpaqueRatio + Pincel Mágico (Ctrl+Z) + Modo Caja. Escenas IA en POST /api/studio/generate-scene con Workers AI @cf/black-forest-labs/flux-1-schnell ({ prompt, steps: 4 }), uint8ToBase64 en bloques 32 KB, 16 presets, caché Map, sombra de contacto 2 capas y WebP 800x800 < 80 KB a R2.',
            ],
          },
          quota: {
            used_this_week: Number(keyRow.used_this_week) + 1,
            weekly_quota: Number(keyRow.weekly_quota),
          },
        }),
        corsHeaders
      )
    }

    // 4. instalar_skill
    if (toolName === 'instalar_skill') {
      const rawSlug = String(args.slug || '').trim()
      const slug = rawSlug === 'ecommerce-photo-studio-ia' ? 'ecommerce_photo_studio_ia' : rawSlug
      if (!slug) {
        return jsonRpcError(id, -32602, 'Se requiere slug del skill.', 400, corsHeaders)
      }

      const skill = await env.DB.prepare(
        'SELECT slug, name, category, description, markdown_content, version, min_plan, updated_at FROM skills WHERE slug = ? LIMIT 1'
      )
        .bind(slug)
        .first()

      if (!skill) {
        return jsonRpcError(id, -32602, `Skill no encontrado: ${slug}`, 404, corsHeaders)
      }

      if (!hasPlanAccess(keyRow.plan, skill.min_plan)) {
        return jsonRpcError(
          id,
          -32003,
          `Tu plan actual (${keyRow.plan}) requiere plan "${skill.min_plan}" o superior para instalar este Skill.`,
          403,
          corsHeaders
        )
      }

      await logMcpUsage(env, keyRow.id, toolName, slug)
      return jsonRpcOk(
        id,
        toolTextResult({
          slug: skill.slug,
          name: skill.name,
          category: skill.category,
          version: skill.version || '1.0.0',
          updated_at: skill.updated_at || null,
          target_path: `.gemini/skills/${skill.slug}/SKILL.md`,
          markdown_content: skill.markdown_content,
        }),
        corsHeaders
      )
    }

    // 5. analizar_sitio_rayos_x
    if (toolName === 'analizar_sitio_rayos_x') {
      const rawUrl = String(args.url || '').trim()
      if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
        return jsonRpcError(id, -32602, 'Proporciona una URL válida que inicie por http:// o https://', 400, corsHeaders)
      }

      if (keyRow.plan === 'pro' && Number(keyRow.used_this_week) >= Number(keyRow.weekly_quota)) {
        return jsonRpcError(
          id,
          -32003,
          `Has alcanzado tu límite semanal de análisis Rayos X (${keyRow.weekly_quota}) en el plan Pro.`,
          429,
          corsHeaders
        )
      }

      try {
        const res = await fetch(rawUrl, {
          headers: {
            'User-Agent': 'JavrelStudio-MCP-XRay/1.0 (+https://javrelstudio.online)',
            Accept: 'text/html,application/xhtml+xml',
          },
          signal: AbortSignal.timeout(8000),
        })

        if (!res.ok) {
          return jsonRpcError(id, -32002, `No se pudo obtener la URL (${res.status} ${res.statusText}).`, 502, corsHeaders)
        }

        const html = await res.text()
        const analysis = analyzeHtmlXray(html.slice(0, 350000), res.url || rawUrl)

        if (keyRow.plan === 'pro') {
          await env.DB.prepare('UPDATE api_keys SET used_this_week = used_this_week + 1 WHERE id = ?')
            .bind(keyRow.id)
            .run()
        }
        await logMcpUsage(env, keyRow.id, toolName, rawUrl)

        return jsonRpcOk(id, toolTextResult(analysis), corsHeaders)
      } catch (err) {
        return jsonRpcError(id, -32002, `Error analizando URL: ${err?.message || 'timeout'}`, 502, corsHeaders)
      }
    }

    // 6. registrar_nueva_arquitectura (Exclusivo VITALICIO / Admin)
    if (toolName === 'registrar_nueva_arquitectura') {
      if (keyRow.plan !== 'vitalicio') {
        return jsonRpcError(
          id,
          -32003,
          'Acceso denegado: registrar_nueva_arquitectura está protegida exclusivamente para plan VITALICIO / Admin.',
          403,
          corsHeaders
        )
      }

      const slug = String(args.slug || '').trim().toLowerCase()
      const nombre = String(args.nombre || '').trim()
      const categoria = String(args.categoria || '').trim().toLowerCase()
      const codigoTsx = String(args.codigo_tsx || '').trim()
      const css = String(args.css || '').trim()
      const promptMaestro = String(args.prompt_maestro || '').trim()
      const descripcion = String(args.descripcion || `Arquitectura modular ${nombre}`).trim()
      const nivelPlan = ['pro', 'max', 'vitalicio'].includes(args.nivel_plan) ? args.nivel_plan : 'pro'
      const stackArr = Array.isArray(args.stack)
        ? args.stack
        : String(args.stack || 'React 19,TypeScript,Tailwind CSS v4')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)

      if (!slug || !nombre || !categoria || !codigoTsx || !promptMaestro) {
        return jsonRpcError(
          id,
          -32602,
          'Faltan campos requeridos: slug, nombre, categoria, codigo_tsx, prompt_maestro.',
          400,
          corsHeaders
        )
      }

      const tipo =
        args.tipo === 'plantilla' || (!args.tipo && !ATOMIC_CATEGORIES.includes(categoria))
          ? 'plantilla'
          : 'componente_atomico'

      if (tipo === 'componente_atomico') {
        const validCat = ATOMIC_CATEGORIES.includes(categoria) ? categoria : 'scrollytelling'
        await env.DB.prepare(
          `INSERT INTO componentes_atomicos (
            slug, nombre, categoria, descripcion, dependencias_npm, codigo_tsx, reglas_css, prompt_uso, nivel_plan
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(slug) DO UPDATE SET
            nombre = excluded.nombre,
            categoria = excluded.categoria,
            descripcion = excluded.descripcion,
            dependencias_npm = excluded.dependencias_npm,
            codigo_tsx = excluded.codigo_tsx,
            reglas_css = excluded.reglas_css,
            prompt_uso = excluded.prompt_uso,
            nivel_plan = excluded.nivel_plan`
        )
          .bind(
            slug,
            nombre,
            validCat,
            descripcion,
            JSON.stringify(stackArr),
            codigoTsx,
            css,
            promptMaestro,
            nivelPlan
          )
          .run()

        await logMcpUsage(env, keyRow.id, toolName, `componente:${slug}`)
        return jsonRpcOk(
          id,
          toolTextResult({
            ok: true,
            tipo: 'componente_atomico',
            slug,
            categoria: validCat,
            message: `Componente atómico "${slug}" registrado/actualizado en D1.`,
          }),
          corsHeaders
        )
      }

      const tplCategory = ['ecommerce', 'erp-pos', 'landing-saas', 'apps', 'immersive-3d'].includes(categoria)
        ? categoria
        : 'immersive-3d'
      const previewUrl = String(args.preview_url || 'https://javrelstudio.online').trim()
      const designSystemJson = JSON.stringify({ theme: slug, css_rules: css })
      const scaffoldJson = JSON.stringify({
        root: `${slug}/`,
        files: [`src/components/${slug}.tsx`, 'src/index.css'],
        entry_tsx: codigoTsx,
      })

      await env.DB.prepare(
        `INSERT INTO templates (
          id, name, category, description, preview_url, stack_tags, design_system_json, scaffold_structure_json, build_prompt, min_plan, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          category = excluded.category,
          description = excluded.description,
          preview_url = excluded.preview_url,
          stack_tags = excluded.stack_tags,
          design_system_json = excluded.design_system_json,
          scaffold_structure_json = excluded.scaffold_structure_json,
          build_prompt = excluded.build_prompt,
          min_plan = excluded.min_plan`
      )
        .bind(
          slug,
          nombre,
          tplCategory,
          descripcion,
          previewUrl,
          JSON.stringify(stackArr),
          designSystemJson,
          scaffoldJson,
          promptMaestro,
          nivelPlan
        )
        .run()

      await logMcpUsage(env, keyRow.id, toolName, `plantilla:${slug}`)
      return jsonRpcOk(
        id,
        toolTextResult({
          ok: true,
          tipo: 'plantilla',
          slug,
          category: tplCategory,
          message: `Plantilla maestra "${slug}" registrada/actualizada en D1.`,
        }),
        corsHeaders
      )
    }

    // 7. evolucionar_skill (Exclusivo VITALICIO / Admin)
    if (toolName === 'evolucionar_skill') {
      if (keyRow.plan !== 'vitalicio') {
        return jsonRpcError(
          id,
          -32003,
          'Acceso denegado: evolucionar_skill está protegida exclusivamente para plan VITALICIO / Admin.',
          403,
          corsHeaders
        )
      }

      const slug = String(args.slug || '').trim().toLowerCase()
      const nombre = String(args.nombre || '').trim()
      const contenido = String(args.contenido_markdown || '').trim()
      const version = String(args.version || '1.0.0').trim()
      const category = String(args.category || 'immersive-web').trim()
      const description = String(args.description || `Skill evolucionado ${nombre} (v${version})`).trim()
      const minPlan = ['pro', 'max', 'vitalicio'].includes(args.min_plan) ? args.min_plan : 'max'

      if (!slug || !nombre || !contenido) {
        return jsonRpcError(
          id,
          -32602,
          'Faltan campos requeridos: slug, nombre, contenido_markdown, version.',
          400,
          corsHeaders
        )
      }

      await env.DB.prepare(
        `INSERT INTO skills (slug, name, category, description, markdown_content, version, min_plan, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(slug) DO UPDATE SET
           name = excluded.name,
           category = excluded.category,
           description = excluded.description,
           markdown_content = excluded.markdown_content,
           version = excluded.version,
           min_plan = excluded.min_plan,
           updated_at = datetime('now')`
      )
        .bind(slug, nombre, category, description, contenido, version, minPlan)
        .run()

      await logMcpUsage(env, keyRow.id, toolName, `${slug}@${version}`)
      return jsonRpcOk(
        id,
        toolTextResult({
          ok: true,
          slug,
          name: nombre,
          version,
          message: `Skill "${slug}" evolucionado a v${version} en D1.`,
        }),
        corsHeaders
      )
    }

    // 8. generar_scrollytelling_engine
    if (toolName === 'generar_scrollytelling_engine') {
      if (Number(keyRow.used_this_week) >= Number(keyRow.weekly_quota)) {
        return jsonRpcError(
          id,
          -32003,
          `Has alcanzado tu cuota semanal (${keyRow.used_this_week}/${keyRow.weekly_quota}).`,
          429,
          corsHeaders
        )
      }

      const engine = buildScrollytellingEngine(args)
      await env.DB.prepare('UPDATE api_keys SET used_this_week = used_this_week + 1 WHERE id = ?')
        .bind(keyRow.id)
        .run()
      await logMcpUsage(env, keyRow.id, toolName, `${engine.component_name}:${args.total_frames || 180}`)

      return jsonRpcOk(
        id,
        toolTextResult({
          ...engine,
          quota: {
            used_this_week: Number(keyRow.used_this_week) + 1,
            weekly_quota: Number(keyRow.weekly_quota),
          },
        }),
        corsHeaders
      )
    }

    // 9. clonar_estetica_referencia
    if (toolName === 'clonar_estetica_referencia') {
      const rawUrl = String(args.url || '').trim()
      const desc = String(args.descripcion_tecnica || '').trim()
      if (!rawUrl && !desc) {
        return jsonRpcError(
          id,
          -32602,
          'Proporciona una url pública o una descripcion_tecnica del sitio de referencia.',
          400,
          corsHeaders
        )
      }

      if (Number(keyRow.used_this_week) >= Number(keyRow.weekly_quota)) {
        return jsonRpcError(
          id,
          -32003,
          `Has alcanzado tu cuota semanal (${keyRow.used_this_week}/${keyRow.weekly_quota}).`,
          429,
          corsHeaders
        )
      }

      let xrayData = null
      if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
        try {
          const res = await fetch(rawUrl, {
            headers: {
              'User-Agent': 'JavrelStudio-MCP-Clone/2.0 (+https://javrelstudio.online)',
              Accept: 'text/html,application/xhtml+xml',
            },
            signal: AbortSignal.timeout(8000),
          })
          if (res.ok) {
            const html = await res.text()
            xrayData = analyzeHtmlXray(html.slice(0, 350000), res.url || rawUrl)
          }
        } catch {
          // Fallback to descripcion_tecnica synthesis if site blocks fetch
        }
      }

      const tokensPackage = buildClonedAestheticTokens({
        xrayData,
        descripcion_tecnica: desc,
        url: rawUrl,
      })

      await env.DB.prepare('UPDATE api_keys SET used_this_week = used_this_week + 1 WHERE id = ?')
        .bind(keyRow.id)
        .run()
      await logMcpUsage(env, keyRow.id, toolName, rawUrl || 'descripcion_tecnica')

      return jsonRpcOk(
        id,
        toolTextResult({
          ...tokensPackage,
          quota: {
            used_this_week: Number(keyRow.used_this_week) + 1,
            weekly_quota: Number(keyRow.weekly_quota),
          },
        }),
        corsHeaders
      )
    }

    // 10. inyectar_escena_3d
    if (toolName === 'inyectar_escena_3d') {
      if (Number(keyRow.used_this_week) >= Number(keyRow.weekly_quota)) {
        return jsonRpcError(
          id,
          -32003,
          `Has alcanzado tu cuota semanal (${keyRow.used_this_week}/${keyRow.weekly_quota}).`,
          429,
          corsHeaders
        )
      }

      const scene = buildScene3DBoilerplate(args)
      await env.DB.prepare('UPDATE api_keys SET used_this_week = used_this_week + 1 WHERE id = ?')
        .bind(keyRow.id)
        .run()
      await logMcpUsage(env, keyRow.id, toolName, args.product_name || 'StudioScene3D')

      return jsonRpcOk(
        id,
        toolTextResult({
          ...scene,
          quota: {
            used_this_week: Number(keyRow.used_this_week) + 1,
            weekly_quota: Number(keyRow.weekly_quota),
          },
        }),
        corsHeaders
      )
    }

    // 11. optimizar_pipeline_multimedia
    if (toolName === 'optimizar_pipeline_multimedia') {
      const pipeline = buildMultimediaPipeline(args)
      await logMcpUsage(env, keyRow.id, toolName, args.r2_prefix || 'sequences/hero')
      return jsonRpcOk(id, toolTextResult(pipeline), corsHeaders)
    }

    // 12. auditar_performance_inmersivo
    if (toolName === 'auditar_performance_inmersivo') {
      const code = String(args.code || '').trim()
      if (!code) {
        return jsonRpcError(id, -32602, 'Se requiere el parámetro code para auditar.', 400, corsHeaders)
      }
      const audit = auditImmersivePerformance({ code, context: args.context || 'mixed' })
      await logMcpUsage(env, keyRow.id, toolName, `score:${audit.score}`)
      return jsonRpcOk(id, toolTextResult(audit), corsHeaders)
    }

    return jsonRpcError(id, -32601, `Herramienta desconocida: ${toolName}`, 404, corsHeaders)
  }

  return jsonRpcError(id, -32601, `Método JSON-RPC no soportado: ${method}`, 404, corsHeaders)
}

function safeJsonParse(str, fallback) {
  try {
    return typeof str === 'string' ? JSON.parse(str) : str ?? fallback
  } catch {
    return fallback
  }
}
