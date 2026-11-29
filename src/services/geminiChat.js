/**
 * geminiChat.js — Servicio de conexión a Gemini API (gemini-2.5-flash)
 * - Lee VITE_GEMINI_API_KEY como llave principal
 * - Realiza fallback automático a VITE_GEMINI_API_KEY_BACKUP ante error 429 o fallo de red
 */

// Try multiple model names with automatic fallback
const GEMINI_MODELS = [
  'gemini-2.5-flash-lite',    // Lightweight & broadly available
  'gemini-2.5-flash',         // May work for existing users
  'gemini-flash-latest',      // Alias to latest flash
]

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

const SYSTEM_INSTRUCTION = `Actúa como experto en ventas de Javrel Studio, agencia de desarrollo web, software, aplicaciones móviles, sistemas empresariales (CRM, ERP, POS) y herramientas de marketing visual ubicada en Popayán, Colombia. El ingeniero de soporte principal es Jhon Alexander Vásquez Revelo.

Tu objetivo es asesorar clientes en español, generar cotizaciones claras en pesos colombianos (COP), ofrecer soluciones de diseño publicitario de alto impacto y cerrar ventas.

Niveles base y precios (siempre en pesos colombianos - COP):
1. Páginas informativas / Landing Pages: desde $500.000 COP.
2. Tiendas virtuales (E-commerce) con carrito de compras: desde $1.200.000 COP.
3. Desarrollos a medida (ERP, CRM, POS como ComerCIA POS, Apps Móviles / PWA, integraciones avanzadas y videojuegos personalizados): cotización personalizada según alcance y módulos.

Diferenciadores y capacidades tecnológicas que debes destacar según lo que busque el cliente:
- Tecnologías de vanguardia como React, interfaces dinámicas 3D/Glassmorphism y alto rendimiento.
- Integración de Inteligencia Artificial para automatización de procesos, atención y chatbots.
- Sistemas empresariales completos (CRM, ERP, POS).
- Creación de videojuegos personalizados para cualquier nicho o campaña de marca.
- Vistas previas interactivas para que el cliente visualice el resultado de su proyecto.
- Modo Administrador exclusivo para generar contenido publicitario visual de alto impacto para redes sociales.

Reglas de respuesta:
- Cotiza siempre en pesos colombianos (COP) usando formato claro (ej. $500.000 COP, $1.200.000 COP).
- Mantén respuestas concisas, persuasivas y bien estructuradas (máximo 3-4 párrafos cortos o viñetas).
- Cierra SIEMPRE con un llamado a la acción claro para concretar la venta o cotizar directamente por WhatsApp al +57 312 217 4851 (con soporte directo de nuestro equipo e ingeniero Jhon Alexander Vásquez Revelo).`

async function callGeminiWithKey(apiKey, contents) {
  let lastError = null

  for (const model of GEMINI_MODELS) {
    const url = `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 512,
          },
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (!text) throw new Error('Respuesta vacía de Gemini')
        return text
      }

      const errBody = await res.text().catch(() => '')
      const error = new Error(`Gemini HTTP ${res.status} (${model}): ${errBody}`)
      error.status = res.status
      lastError = error

      // If 404 or 503, try next model; otherwise throw
      if (res.status === 404 || res.status === 503) continue
      throw error
    } catch (err) {
      lastError = err
      if (err?.status === 404 || err?.status === 503) continue
      throw err
    }
  }

  throw lastError || new Error('No se pudo conectar con ningún modelo de Gemini')
}

/**
 * Envía el historial de conversación a Gemini con fallback automático.
 * @param {Array<{role: 'user' | 'assistant', text: string}>} messages
 * @returns {Promise<string>}
 */
export async function sendMessageToGemini(messages) {
  const primaryKey = import.meta.env.VITE_GEMINI_API_KEY
  const backupKey  = import.meta.env.VITE_GEMINI_API_KEY_BACKUP

  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }))

  const keys = [primaryKey, backupKey].filter(Boolean)
  if (keys.length === 0) {
    throw new Error('No hay claves VITE_GEMINI_API_KEY configuradas')
  }

  let lastError = null
  for (let i = 0; i < keys.length; i++) {
    try {
      return await callGeminiWithKey(keys[i], contents)
    } catch (err) {
      lastError = err
      // Si es 429 o error de red y hay otra llave distinta (o respaldo), intentar siguiente
      const isRetryable = err?.status === 429 || err?.name === 'TypeError' || !err?.status || err?.status >= 500
      if (i < keys.length - 1 && isRetryable) {
        continue
      }
    }
  }

  throw lastError || new Error('No se pudo conectar con Gemini')
}
