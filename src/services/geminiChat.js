/**
 * geminiChat.js — Servicio comercial de IA para Javrel Studio
 * 1. Respuestas instantáneas (0s) para botones rápidos en COP.
 * 2. Conexión principal a Free LLM API (VITE_FREE_LLM_API_KEY) con timeout estricto de 8s.
 * 3. Fallback a Gemini API (si hay llaves válidas) con timeout de 5s.
 * 4. Fallback inteligente local por intención/palabras clave (nunca se queda en "Escribiendo...").
 */

const FREE_LLM_ENDPOINTS = [
  'https://apifreellm.com/api/v1/chat/completions',
  'https://apifreellm.com/api/chat',
]

const GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest',
]
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

const SYSTEM_INSTRUCTION = `Actúa como experto en ventas de Javrel Studio, agencia de desarrollo web, software, aplicaciones móviles, sistemas empresariales (CRM, ERP, POS) y herramientas de marketing visual ubicada en Popayán, Colombia. El ingeniero de soporte principal es Jhon Alexander Vásquez Revelo.

Tu objetivo es asesorar clientes en español, generar cotizaciones claras en pesos colombianos (COP), ofrecer soluciones de diseño publicitario de alto impacto y cerrar ventas.

Niveles base y precios (siempre en pesos colombianos - COP):
1. Páginas informativas / Landing Pages: desde $500.000 COP.
2. Catálogos digitales interactivos: desde $750.000 COP.
3. Tiendas virtuales (E-commerce) con carrito de compras y pasarelas de pago: desde $1.200.000 COP.
4. Desarrollos a medida (ERP, CRM, POS como ComerCIA POS, Apps Móviles / PC / PWA, integraciones con IA y videojuegos personalizados): cotización personalizada según alcance y módulos.

Diferenciadores que debes destacar:
- Tecnologías de vanguardia como React, interfaces dinámicas 3D/Glassmorphism y alto rendimiento.
- Integración de Inteligencia Artificial para automatización, chatbots y análisis.
- Sistemas empresariales completos (CRM, ERP, POS).
- Videojuegos personalizados para cualquier nicho o campaña de marca.
- Vistas previas interactivas para que el cliente visualice el resultado antes de lanzar.
- Modo Administrador exclusivo para generar contenido publicitario visual de alto impacto para redes sociales.

Reglas de respuesta:
- Cotiza siempre en pesos colombianos (COP) usando formato claro (ej. $500.000 COP, $750.000 COP, $1.200.000 COP).
- Mantén respuestas concisas, persuasivas y bien estructuradas (máximo 3-4 párrafos cortos o viñetas).
- Cierra SIEMPRE con un llamado a la acción claro para concretar la venta o cotizar por WhatsApp al +57 312 217 4851 (con soporte del ingeniero Jhon Alexander Vásquez Revelo).`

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

/**
 * Fallback inteligente local cuando la API externa tarda >8s o no responde.
 */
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

async function fetchWithTimeout(url, options, timeoutMs = 8000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function callFreeLlmApi(apiKey, messages) {
  const openAiMessages = [
    { role: 'system', content: SYSTEM_INSTRUCTION },
    ...messages.map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.text,
    })),
  ]
  const lastUserMsg = messages[messages.length - 1]?.text || ''

  // 1) Intentar endpoint OpenAI-compatible (/api/v1/chat/completions)
  try {
    const res = await fetchWithTimeout(
      FREE_LLM_ENDPOINTS[0],
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'auto',
          messages: openAiMessages,
          temperature: 0.7,
          max_tokens: 512,
        }),
      },
      8000
    )
    if (res.ok) {
      const data = await res.json()
      const text = data?.choices?.[0]?.message?.content?.trim() || data?.response?.trim()
      if (text) return text
    }
  } catch {
    // Continúa al siguiente endpoint
  }

  // 2) Intentar endpoint simplificado (/api/chat)
  const res2 = await fetchWithTimeout(
    FREE_LLM_ENDPOINTS[1],
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        message: `${SYSTEM_INSTRUCTION}\n\nCliente: ${lastUserMsg}`,
      }),
    },
    6000
  )

  if (!res2.ok) {
    throw new Error(`FreeLLM HTTP ${res2.status}`)
  }
  const data2 = await res2.json()
  const text2 =
    data2?.response?.trim() ||
    data2?.message?.trim() ||
    data2?.choices?.[0]?.message?.content?.trim()
  if (!text2) throw new Error('Respuesta vacía de FreeLLM')
  return text2
}

async function callGeminiFallback(apiKey, messages) {
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }))

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetchWithTimeout(
        `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 512 },
          }),
        },
        5000
      )
      if (res.ok) {
        const data = await res.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (text) return text
      }
    } catch {
      // Siguiente modelo
    }
  }
  throw new Error('Gemini no disponible')
}

/**
 * Envía el historial de conversación con respuesta garantizada:
 * - Botones rápidos -> 0 ms (instantáneo)
 * - Free LLM API (timeout 8s) -> Gemini fallback (5s) -> Fallback inteligente local
 * @param {Array<{role: 'user' | 'assistant', text: string}>} messages
 * @returns {Promise<string>}
 */
export async function sendMessageToGemini(messages) {
  const lastUserText = messages[messages.length - 1]?.text?.trim() || ''

  // 1. Respuesta instantánea para botones sugeridos
  if (INSTANT_QUICK_REPLIES[lastUserText]) {
    return INSTANT_QUICK_REPLIES[lastUserText]
  }

  // 2. Intentar Free LLM API con timeout máximo de 8s
  const freeLlmKey = import.meta.env.VITE_FREE_LLM_API_KEY
  if (freeLlmKey) {
    try {
      return await callFreeLlmApi(freeLlmKey, messages)
    } catch {
      // Silencioso: continúa con Gemini o fallback inteligente
    }
  }

  // 3. Intentar Gemini API si hay llaves configuradas
  const geminiKeys = [
    import.meta.env.VITE_GEMINI_API_KEY,
    import.meta.env.VITE_GEMINI_API_KEY_BACKUP,
  ].filter(Boolean)

  for (const key of geminiKeys) {
    try {
      return await callGeminiFallback(key, messages)
    } catch {
      // Intenta siguiente llave
    }
  }

  // 4. Fallback inteligente local: nunca se queda colgado en "Escribiendo..."
  return buildSmartFallbackReply(lastUserText)
}
