// Vercel Serverless Function: /api/ai-support
// Asistente Comercial de IA para Javrel Studio (arquitectura migrada de Comercia AI)

const JAVREL_SYSTEM_PROMPT = `Eres el asesor comercial oficial y experto en soluciones digitales de **Javrel Studio**, agencia de desarrollo web, software empresarial, inteligencia artificial, aplicaciones móviles/PC y videojuegos ubicada en **Popayán, Colombia**. El ingeniero de soporte principal es **Jhon Alexander Vásquez Revelo**.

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
- Cierra SIEMPRE con un llamado a la acción claro hacia **WhatsApp al +57 312 217 4851** (con soporte de **Jhon Alexander Vásquez Revelo**).`;

const GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite-preview",
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

function extractGeminiText(data) {
  if (!data) return "";
  if (typeof data.text === "string" && data.text.trim()) {
    return data.text.trim();
  }
  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  for (const cand of candidates) {
    if (typeof cand?.text === "string" && cand.text.trim()) {
      return cand.text.trim();
    }
    const parts = cand?.content?.parts;
    if (Array.isArray(parts) && parts.length > 0) {
      const cleanParts = parts
        .filter((p) => p && typeof p.text === "string" && !p.thought)
        .map((p) => p.text)
        .filter((t) => typeof t === "string" && t.length > 0);
      if (cleanParts.length > 0) {
        return cleanParts.join("").trim();
      }
      const fallbackParts = parts
        .map((p) => {
          if (!p) return "";
          if (typeof p === "string") return p;
          if (typeof p.text === "string") return p.text;
          return "";
        })
        .filter((t) => t.length > 0);
      if (fallbackParts.length > 0) {
        return fallbackParts.join("").trim();
      }
    }
  }
  return "";
}

function normalizeGeminiHistory(rawHistory) {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) return [];
  const rawItems = rawHistory.slice(-10);
  const normalizedList = [];

  for (const item of rawItems) {
    if (!item) continue;
    const rawRole = String(item.role || item.sender || "").toLowerCase().trim();
    const mappedRole =
      rawRole === "model" || rawRole === "bot" || rawRole === "assistant" || rawRole === "asistente"
        ? "model"
        : "user";

    const textVal =
      typeof item.text === "string"
        ? item.text.trim()
        : typeof item.content === "string"
        ? item.content.trim()
        : "";

    if (textVal) {
      normalizedList.push({ role: mappedRole, parts: [{ text: textVal }] });
    }
  }

  // Alternancia estricta y fusión de turnos consecutivos del mismo rol
  const consolidated = [];
  for (const entry of normalizedList) {
    if (consolidated.length === 0) {
      consolidated.push(entry);
    } else {
      const prev = consolidated[consolidated.length - 1];
      if (prev.role === entry.role) {
        prev.parts = [...prev.parts, ...entry.parts];
      } else {
        consolidated.push(entry);
      }
    }
  }

  // Gemini requiere que el historial inicie con 'user'
  while (consolidated.length > 0 && consolidated[0].role !== "user") {
    consolidated.shift();
  }

  return consolidated;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransientError = (status, msg = "") => {
  if ([429, 500, 502, 503, 504].includes(status)) return true;
  const s = String(msg).toLowerCase();
  return (
    s.includes("high demand") ||
    s.includes("overloaded") ||
    s.includes("resource_exhausted") ||
    s.includes("unavailable") ||
    s.includes("rate limit") ||
    s.includes("quota")
  );
};

const isModelNotFoundError = (status, msg = "") => {
  if (status === 404) return true;
  const s = String(msg).toLowerCase();
  return (
    s.includes("not found") ||
    s.includes("is not supported") ||
    s.includes("no longer available") ||
    s.includes("call listmodels")
  );
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const prompt = String(body.prompt || "").trim();
    const history = Array.isArray(body.history) ? body.history : [];

    const keys = [
      process.env.GEMINI_API_KEY,
      process.env.GOOGLE_API_KEY,
      process.env.AI_STUDIO_API_KEY,
      process.env.NEXT_PUBLIC_GEMINI_API_KEY,
      process.env.VITE_GEMINI_API_KEY,
      process.env.VITE_GEMINI_API_KEY_BACKUP,
    ].filter(Boolean);

    const uniqueKeys = [...new Set(keys)];
    if (uniqueKeys.length === 0) {
      return res.status(200).json({
        success: false,
        error: "missing_api_key",
        source: "gemini-config-missing",
      });
    }

    const contents = normalizeGeminiHistory(history);
    if (prompt) {
      const last = contents[contents.length - 1];
      const lastText = last?.parts?.[last.parts.length - 1]?.text;
      if (!last || last.role !== "user" || lastText !== prompt) {
        if (last && last.role === "user") {
          contents.push({ role: "model", parts: [{ text: "Entendido." }] });
        }
        contents.push({ role: "user", parts: [{ text: prompt }] });
      }
    }

    if (contents.length === 0) {
      return res.status(400).json({ success: false, error: "Empty prompt" });
    }

    for (const geminiKey of uniqueKeys) {
      for (let mIndex = 0; mIndex < GEMINI_MODELS.length; mIndex++) {
        const model = GEMINI_MODELS[mIndex];
        const maxRetries = mIndex === 0 ? 1 : 0;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
          try {
            const response = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
                geminiKey
              )}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  system_instruction: { parts: [{ text: JAVREL_SYSTEM_PROMPT }] },
                  contents,
                  generationConfig: {
                    temperature: 0.6,
                    maxOutputTokens: 900,
                  },
                }),
              }
            );

            if (response.ok) {
              const data = await response.json();
              const text = extractGeminiText(data);
              if (text) {
                return res.status(200).json({
                  success: true,
                  answer: text,
                  source: "serverless-gemini",
                  modelUsed: model,
                });
              }
            } else {
              const errData = await response.json().catch(() => null);
              const errMsg = errData?.error?.message || `HTTP ${response.status}`;
              if (isModelNotFoundError(response.status, errMsg)) break;
              if (isTransientError(response.status, errMsg) && attempt < maxRetries) {
                await sleep(500);
                continue;
              }
              break;
            }
          } catch {
            if (attempt < maxRetries) {
              await sleep(500);
              continue;
            }
            break;
          }
        }
      }
    }

    return res.status(200).json({
      success: false,
      error: "all_models_unavailable",
      source: "serverless-failover",
    });
  } catch (err) {
    return res.status(200).json({
      success: false,
      error: err?.message || "server_error",
      source: "serverless-error",
    });
  }
}
