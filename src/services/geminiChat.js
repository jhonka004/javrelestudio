/**
 * geminiChat.js — Servicio comercial de IA para Javrel Studio
 * Arquitectura migrada de Comercia AI:
 * 1. Respuestas instantáneas (0 ms) para botones rápidos en COP.
 * 2. Endpoint Serverless (/api/ai-support) como canal principal en producción.
 * 3. Fallback directo a Gemini API (con normalización estricta de historial,
 *    filtrado de partes `thought` y cadena de modelos 3.1/3.0/2.5).
 * 4. Fallback inteligente local como último recurso.
 */

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'
const GEMINI_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-flash-latest',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
]

const SYSTEM_INSTRUCTION = `Eres el asesor comercial oficial y experto en soluciones digitales de **Javrel Studio**, agencia de desarrollo web, software empresarial, inteligencia artificial, aplicaciones móviles/PC y videojuegos ubicada en **Popayán, Colombia**. El ingeniero de soporte principal es **Jhon Alexander Vásquez Revelo**.

Tu objetivo es asesorar clientes en español con calidez, claridad y persuasión, generar cotizaciones claras en **pesos colombianos (COP)** y cerrar ventas hacia WhatsApp.

TARIFAS BASE (SIEMPRE EN PESOS COLOMBIANOS - COP):
1. Páginas Web Informativas / Landing Pages: desde **$500.000 COP**.
2. Catálogos Digitales Interactivos: desde **$750.000 COP**.
3. Tiendas Virtuales (E-commerce) con carrito de compras y pasarelas de pago: desde **$1.200.000 COP**.
4. Desarrollos a medida (CRM, ERP, ComerCIA POS, Apps Móviles / PC / PWA, automatizaciones con IA y videojuegos personalizados): cotización personalizada en COP según alcance y módulos.

DIFERENCIADORES CLAVE DE JAVREL STUDIO:
- Tecnología moderna (React, interfaces 3D/Glassmorphism, carga ultrarrápida).
- Vistas previas interactivas para que el cliente apruebe su proyecto antes de lanzar.
- Modo Administrador publicitario exclusivo para generar piezas visuales de alto impacto para redes sociales.
- Soporte técnico directo con el ingeniero **Jhon Alexander Vásquez Revelo** en Popayán, Colombia.

REGLAS DE RESPUESTA:
- Responde siempre preguntas abiertas de forma inteligente, directa y útil según lo que pregunte el cliente.
- Usa formato limpio con negritas (**texto**) y viñetas cortas (máximo 3-4 párrafos breves).
- Cotiza siempre en pesos colombianos (COP).
- Cierra SIEMPRE con un llamado a la acción claro hacia **WhatsApp al +57 312 217 4851** (con soporte de **Jhon Alexander Vásquez Revelo**).`

/**
 * Respuestas instantáneas (0 ms) para los botones rápidos del chat.
 */
export const INSTANT_QUICK_REPLIES = {
  'Precios en COP (Web y Tienda)': `💎 **Tarifas Base Javrel Studio (Pesos Colombianos · COP)**

• **Página Web Informativa / Landing Page:** desde **$500.000 COP**
  Diseño premium con React, Glassmorphism, formulario directo a WhatsApp, SEO técnico y vista previa interactiva.
• **Catálogo Digital Profesional:** desde **$750.000 COP**
  Exhibición filtrable de productos/servicios, fichas técnicas y pedidos por WhatsApp.
• **Tienda Virtual E-commerce con Carrito:** desde **$1.200.000 COP**
  Carrito de compras, pasarelas de pago, inventario y **Modo Administrador exclusivo** para crear piezas publicitarias para redes sociales.

👨‍💻 Soporte directo con el ingeniero **Jhon Alexander Vásquez Revelo** (Popayán, Colombia).
👉 ¿Listo para ver una **vista previa** de tu proyecto? Escríbenos ahora por **WhatsApp al +57 312 217 4851** y te cotizamos hoy mismo.`,

  'CRM, ERP o ComerCIA POS': `🏢 **Sistemas Empresariales a Medida · CRM, ERP y ComerCIA POS**

Desarrollamos plataformas de alto rendimiento para controlar tu negocio en tiempo real:
• **ComerCIA POS:** Punto de venta, inventario multisucursal, facturación, caja y reportes en la nube.
• **CRM Comercial:** Pipeline de ventas, seguimiento de clientes, cotizaciones automáticas y alertas.
• **ERP Corporativo:** Compras, nómina, proveedores, contabilidad operativa y dashboards gerenciales.

✨ Incluye **vistas previas funcionales**, arquitectura escalable en React y acompañamiento directo del ingeniero **Jhon Alexander Vásquez Revelo**.
👉 Cuéntanos cuántos usuarios o sucursales manejas por **WhatsApp al +57 312 217 4851** para enviarte tu cotización en COP.`,

  'IA, Videojuegos y Marketing': `🚀 **Inteligencia Artificial, Videojuegos y Marketing Visual**

Lleva tu marca a otro nivel con nuestras soluciones de vanguardia:
• **Automatización e IA:** Chatbots inteligentes (como este), asistentes de ventas 24/7, automatización de WhatsApp y flujos empresariales.
• **Videojuegos Personalizados:** Advergaming, simuladores 3D en navegador y juegos para cualquier nicho o campaña.
• **Modo Administrador Publicitario:** Herramienta exclusiva integrada para generar contenido visual y flyers de alto impacto para Instagram, Facebook y TikTok.

💬 Todo con **vista previa** antes de publicar y respaldo técnico de **Jhon Alexander Vásquez Revelo** en Popayán, Colombia.
👉 Escríbenos al **WhatsApp +57 312 217 4851** y diseñemos una demo para tu negocio.`,
}

function extractGeminiText(data) {
  if (!data) return ''
  if (typeof data.text === 'string' && data.text.trim()) {
    return data.text.trim()
  }
  const candidates = Array.isArray(data.candidates) ? data.candidates : []
  for (const cand of candidates) {
    if (typeof cand?.text === 'string' && cand.text.trim()) {
      return cand.text.trim()
    }
    const parts = cand?.content?.parts
    if (Array.isArray(parts) && parts.length > 0) {
      const cleanParts = parts
        .filter(p => p && typeof p.text === 'string' && !p.thought)
        .map(p => p.text)
        .filter(t => typeof t === 'string' && t.length > 0)
      if (cleanParts.length > 0) return cleanParts.join('').trim()

      const fallbackParts = parts
        .map(p => (typeof p === 'string' ? p : typeof p?.text === 'string' ? p.text : ''))
        .filter(t => t.length > 0)
      if (fallbackParts.length > 0) return fallbackParts.join('').trim()
    }
  }
  return ''
}

function normalizeGeminiHistory(rawHistory) {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) return []
  const rawItems = rawHistory.slice(-10)
  const normalizedList = []

  for (const item of rawItems) {
    if (!item) continue
    const rawRole = String(item.role || item.sender || '').toLowerCase().trim()
    const mappedRole =
      rawRole === 'model' || rawRole === 'bot' || rawRole === 'assistant' || rawRole === 'asistente'
        ? 'model'
        : 'user'
    const textVal = typeof item.text === 'string'
      ? item.text.trim()
      : typeof item.content === 'string'
      ? item.content.trim()
      : ''
    if (textVal) {
      normalizedList.push({ role: mappedRole, parts: [{ text: textVal }] })
    }
  }

  const consolidated = []
  for (const entry of normalizedList) {
    if (consolidated.length === 0) {
      consolidated.push(entry)
    } else {
      const prev = consolidated[consolidated.length - 1]
      if (prev.role === entry.role) {
        prev.parts = [...prev.parts, ...entry.parts]
      } else {
        consolidated.push(entry)
      }
    }
  }

  while (consolidated.length > 0 && consolidated[0].role !== 'user') {
    consolidated.shift()
  }

  return consolidated
}

function buildSmartFallbackReply(userText) {
  const q = userText.toLowerCase()

  if (/(precio|costo|cu[aá]nto|valor|cotiz|tarifa|presupuesto)/.test(q)) {
    return INSTANT_QUICK_REPLIES['Precios en COP (Web y Tienda)']
  }
  if (/(tienda|ecommerce|e-commerce|carrito|venta online|vender)/.test(q)) {
    return `🛒 **Tiendas Virtuales con Carrito · desde $1.200.000 COP**

Construimos tu tienda online en React de carga ultrarrápida con:
• Carrito de compras fluido y checkout conectado a pasarelas de pago o WhatsApp.
• Panel administrativo de productos + **Modo Administrador publicitario** para crear promos visuales en segundos.
• Te mostramos una **vista previa** real para que apruebes cada detalle.

👉 Concreta tu tienda hoy por **WhatsApp al +57 312 217 4851** con el ingeniero **Jhon Alexander Vásquez Revelo**.`
  }
  if (/(cat[aá]logo|catalogo)/.test(q)) {
    return `📘 **Catálogos Digitales Interactivos · desde $750.000 COP**

Ideal para mostrar tu portafolio de productos con filtros por categoría, buscador instantáneo, ficha de producto y botón directo de pedido a WhatsApp. Incluye vista previa previa al lanzamiento.

👉 Escríbenos al **WhatsApp +57 312 217 4851** (soporte con **Jhon Alexander Vásquez Revelo**) para iniciar tu catálogo.`
  }
  if (/(pos|crm|erp|comercia|inventario|factura|empresa|sistema)/.test(q)) {
    return INSTANT_QUICK_REPLIES['CRM, ERP o ComerCIA POS']
  }
  if (/(ia|inteligencia|bot|chatbot|automat|juego|videojuego|3d|marketing|publicidad|app|m[oó]vil)/.test(q)) {
    return INSTANT_QUICK_REPLIES['IA, Videojuegos y Marketing']
  }
  if (/(hola|buenas|buenos|saludos|info|ayuda)/.test(q)) {
    return `¡Hola! 👋 Bienvenido a **Javrel Studio** (Popayán, Colombia).

Podemos ayudarte a impulsar tu negocio con:
• **Páginas Web Informativas:** desde **$500.000 COP**
• **Catálogos Digitales:** desde **$750.000 COP**
• **Tiendas Virtuales con Carrito:** desde **$1.200.000 COP**
• **Software a medida:** CRM, ERP, ComerCIA POS, Apps, IA y Videojuegos.

Todos nuestros proyectos incluyen **vistas previas** y soporte del ingeniero **Jhon Alexander Vásquez Revelo**.
👉 ¿Qué proyecto tienes en mente? Escríbenos aquí o directo al **WhatsApp +57 312 217 4851**.`
  }

  return `✨ ¡Excelente idea! En **Javrel Studio** (Popayán, Colombia) desarrollamos exactamente esa solución con tecnología React, IA e interfaces modernas de alto impacto:

• **Web Informativa:** desde **$500.000 COP**
• **Catálogo Digital:** desde **$750.000 COP**
• **Tienda Virtual con Carrito:** desde **$1.200.000 COP**
• **Sistemas a Medida (CRM, ERP, POS, Apps, Videojuegos):** cotización personalizada según módulos.

Incluye **vista previa interactiva** y **Modo Administrador publicitario** para tus redes sociales, con respaldo del ingeniero **Jhon Alexander Vásquez Revelo**.
👉 Escríbenos ahora al **WhatsApp +57 312 217 4851** para enviarte tu cotización detallada en COP.`
}

async function fetchWithTimeout(url, options, timeoutMs = 10000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function callServerlessSupport(prompt, history) {
  const res = await fetchWithTimeout(
    '/api/ai-support',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, history }),
    },
    10000
  )
  const data = await res.json().catch(() => null)
  if (res.ok && data?.success && data?.answer) {
    return data.answer
  }
  throw new Error(data?.error || `HTTP ${res.status}`)
}

async function callGeminiDirect(apiKey, messages) {
  const contents = normalizeGeminiHistory(messages)
  if (contents.length === 0) throw new Error('Historial vacío')

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetchWithTimeout(
        `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
            contents,
            generationConfig: { temperature: 0.6, maxOutputTokens: 900 },
          }),
        },
        7000
      )
      if (res.ok) {
        const data = await res.json()
        const text = extractGeminiText(data)
        if (text) return text
      } else if (res.status === 404) {
        continue
      }
    } catch {
      // Siguiente modelo de la cadena
    }
  }
  throw new Error('Gemini directo no disponible')
}

/**
 * Envía el historial de conversación replicando la arquitectura de Comercia AI:
 * - Botones rápidos -> 0 ms
 * - Canal principal: /api/ai-support (Vercel Serverless)
 * - Fallback cliente: Gemini API directa con historial normalizado + failover
 * - Último recurso: Respuesta inteligente local
 * @param {Array<{role: 'user' | 'assistant', text: string}>} messages
 * @returns {Promise<string>}
 */
export async function sendMessageToGemini(messages) {
  const lastUserText = messages[messages.length - 1]?.text?.trim() || ''

  // 1. Respuesta instantánea para botones sugeridos
  if (INSTANT_QUICK_REPLIES[lastUserText]) {
    return INSTANT_QUICK_REPLIES[lastUserText]
  }

  // 2. Canal principal: Vercel Serverless Function (/api/ai-support)
  try {
    return await callServerlessSupport(lastUserText, messages.slice(0, -1))
  } catch {
    // Continúa a fallback cliente (útil en dev local sin `vercel dev`)
  }

  // 3. Fallback directo a Gemini API si existe key en entorno cliente
  const envMeta = import.meta.env || {}
  const geminiKeys = [
    envMeta.VITE_GEMINI_API_KEY,
    envMeta.VITE_GEMINI_API_KEY_BACKUP,
  ].filter(Boolean)

  for (const key of [...new Set(geminiKeys)]) {
    try {
      return await callGeminiDirect(key, messages)
    } catch {
      // Intenta siguiente llave
    }
  }

  // 4. Fallback inteligente local: nunca se queda en "Escribiendo..."
  return buildSmartFallbackReply(lastUserText)
}
