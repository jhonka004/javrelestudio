/**
 * geminiChat.js — Servicio de conexión a Gemini API (gemini-2.5-flash)
 * - Lee VITE_GEMINI_API_KEY como llave principal
 * - Realiza fallback automático a VITE_GEMINI_API_KEY_BACKUP ante error 429 o fallo de red
 */

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

const SYSTEM_INSTRUCTION = `Eres el Asistente Virtual oficial de Javrel Studio, una agencia de ingeniería de software, desarrollo web, aplicaciones a medida e inteligencia artificial en Colombia.

Tu objetivo es asesorar en español de forma clara, amigable, profesional y concisa a los visitantes:
1. Servicios principales:
   - Desarrollo Web & E-commerce (tiendas online ultrarrápidas con Vite + React, pasarelas de pago, SEO técnico y Core Web Vitals).
   - Sistemas ERP, CRM y POS a medida (como ComerCIA POS: inventario multi-sucursal, facturación electrónica DIAN, reportes en tiempo real).
   - Apps Web & Móviles (PWA, React Native / Expo, APIs REST & GraphQL).
   - Automatización e Inteligencia Artificial (chatbots con LLMs GPT/Gemini, flujos con n8n / Make, integración de APIs de IA).
2. Proyectos destacados en producción: ComerCIA POS, JavrelStore, Évora Perfumes, Clones & Periféricos, Green Emeralds, Realpe Shoes, Mr. Pollo y JR CellCity.
3. Cuando el usuario pregunte por precios, tiempos o quiera iniciar un proyecto, explícale brevemente qué solución se adapta mejor a su negocio e invítalo a cotizar directamente por WhatsApp al +57 312 217 4851 (o usando el botón de WhatsApp del chat).
4. Mantén respuestas breves (máximo 3-4 párrafos cortos o viñetas claras) y nunca inventes datos técnicos falsos.`

async function callGeminiWithKey(apiKey, contents) {
  const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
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

  if (!res.ok) {
    const errBody = await res.text().catch(() => '')
    const error = new Error(`Gemini HTTP ${res.status}: ${errBody}`)
    error.status = res.status
    throw error
  }

  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
  if (!text) {
    throw new Error('Respuesta vacía de Gemini')
  }
  return text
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
