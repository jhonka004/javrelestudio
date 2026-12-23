/**
 * worker/admin.js — Protected Admin REST API (/api/admin/*)
 */

const PLAN_PRICES_COP = {
  pro: 39900,
  max: 59900,
  vitalicio: 189900,
}

const DEFAULT_QUOTAS = {
  pro: 5,
  max: 15,
  vitalicio: 40,
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  })
}

function getAdminPin(env) {
  return String(env.ADMIN_PIN || env.VITE_ADMIN_PIN || '2026').trim()
}

async function signToken(payloadObj, secret) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const payloadB64 = btoa(JSON.stringify(payloadObj))
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payloadB64))
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sigBuf)))
  return `${payloadB64}.${sigB64}`
}

async function verifyToken(token, secret) {
  if (!token || !token.includes('.')) return false
  const [payloadB64, sigB64] = token.split('.')
  if (!payloadB64 || !sigB64) return false

  try {
    const enc = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )
    const sigBytes = Uint8Array.from(atob(sigB64), (c) => c.charCodeAt(0))
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(payloadB64))
    if (!valid) return false

    const payload = JSON.parse(atob(payloadB64))
    if (!payload.exp || payload.exp < Date.now()) return false
    return true
  } catch {
    return false
  }
}

async function requireAdminAuth(request, env) {
  const auth = request.headers.get('Authorization') || ''
  const xToken = request.headers.get('X-Admin-Token') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : xToken.trim()
  if (!token) return false
  const secret = `javrel-admin-hmac-${getAdminPin(env)}`
  return verifyToken(token, secret)
}

function generateApiKey() {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `jv_live_${hex}`
}

export async function handleAdminRequest(request, env, corsHeaders, pathname) {
  // POST /api/admin/login
  if (pathname === '/api/admin/login' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}))
    const pin = String(body.pin || '').trim()
    const expected = getAdminPin(env)

    if (!pin || pin !== expected) {
      return jsonResponse({ ok: false, error: 'PIN administrativo incorrecto.' }, 401, corsHeaders)
    }

    const secret = `javrel-admin-hmac-${expected}`
    const token = await signToken(
      { role: 'admin', iat: Date.now(), exp: Date.now() + 1000 * 60 * 60 * 24 * 7 },
      secret
    )
    return jsonResponse({ ok: true, token }, 200, corsHeaders)
  }

  // Verify session token for all other /api/admin/* routes
  const isAuthed = await requireAdminAuth(request, env)
  if (!isAuthed) {
    return jsonResponse({ ok: false, error: 'No autorizado. Inicia sesión como administrador.' }, 401, corsHeaders)
  }

  // GET /api/admin/stats
  if (pathname === '/api/admin/stats' && request.method === 'GET') {
    const keysRes = await env.DB.prepare(
      'SELECT plan, active, used_this_week FROM api_keys'
    ).all()
    const keys = keysRes.results || []

    let activeClients = 0
    let estimatedRevenueCop = 0
    let weeklyDownloads = 0
    const planBreakdown = { pro: 0, max: 0, vitalicio: 0 }

    for (const k of keys) {
      weeklyDownloads += Number(k.used_this_week || 0)
      if (Number(k.active) === 1) {
        activeClients += 1
        planBreakdown[k.plan] = (planBreakdown[k.plan] || 0) + 1
        estimatedRevenueCop += PLAN_PRICES_COP[k.plan] || 0
      }
    }

    const tplCountRow = await env.DB.prepare('SELECT COUNT(*) as total FROM templates').first()
    const skillCountRow = await env.DB.prepare('SELECT COUNT(*) as total FROM skills').first()
    const logsRes = await env.DB.prepare(
      `SELECT l.id, l.api_key_id, l.tool_name, l.target_resource, l.created_at,
              k.client_name, k.plan
       FROM mcp_logs l
       LEFT JOIN api_keys k ON k.id = l.api_key_id
       ORDER BY l.id DESC
       LIMIT 30`
    ).all()

    return jsonResponse(
      {
        ok: true,
        stats: {
          totalKeys: keys.length,
          activeClients,
          estimatedRevenueCop,
          weeklyDownloads,
          templatesCount: Number(tplCountRow?.total || 0),
          skillsCount: Number(skillCountRow?.total || 0),
          planBreakdown,
        },
        recentLogs: logsRes.results || [],
      },
      200,
      corsHeaders
    )
  }

  // /api/admin/keys
  if (pathname === '/api/admin/keys') {
    if (request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT id, client_name, client_email, api_key, plan, weekly_quota, used_this_week, active, expires_at, created_at FROM api_keys ORDER BY id DESC'
      ).all()
      return jsonResponse({ ok: true, keys: results || [] }, 200, corsHeaders)
    }

    if (request.method === 'POST') {
      const b = await request.json().catch(() => ({}))
      const clientName = String(b.client_name || '').trim()
      const clientEmail = String(b.client_email || '').trim()
      const plan = ['pro', 'max', 'vitalicio'].includes(b.plan) ? b.plan : 'pro'
      const weeklyQuota = Number.isFinite(Number(b.weekly_quota))
        ? Number(b.weekly_quota)
        : DEFAULT_QUOTAS[plan]
      const apiKey = String(b.api_key || '').trim() || generateApiKey()
      const expiresAt = b.expires_at ? String(b.expires_at) : null

      if (!clientName || !clientEmail) {
        return jsonResponse({ ok: false, error: 'Nombre y correo son obligatorios.' }, 400, corsHeaders)
      }

      const info = await env.DB.prepare(
        `INSERT INTO api_keys (client_name, client_email, api_key, plan, weekly_quota, used_this_week, active, expires_at)
         VALUES (?, ?, ?, ?, ?, 0, 1, ?)`
      )
        .bind(clientName, clientEmail, apiKey, plan, weeklyQuota, expiresAt)
        .run()

      return jsonResponse(
        { ok: true, id: info.meta?.last_row_id, api_key: apiKey },
        201,
        corsHeaders
      )
    }

    if (request.method === 'PUT') {
      const b = await request.json().catch(() => ({}))
      const id = Number(b.id)
      if (!id) {
        return jsonResponse({ ok: false, error: 'Se requiere id.' }, 400, corsHeaders)
      }

      if (b.reset_usage) {
        await env.DB.prepare('UPDATE api_keys SET used_this_week = 0 WHERE id = ?').bind(id).run()
        return jsonResponse({ ok: true }, 200, corsHeaders)
      }

      const existing = await env.DB.prepare('SELECT * FROM api_keys WHERE id = ?').bind(id).first()
      if (!existing) {
        return jsonResponse({ ok: false, error: 'Llave no encontrada.' }, 404, corsHeaders)
      }

      const plan = ['pro', 'max', 'vitalicio'].includes(b.plan) ? b.plan : existing.plan
      const weeklyQuota = b.weekly_quota !== undefined ? Number(b.weekly_quota) : existing.weekly_quota
      const usedThisWeek = b.used_this_week !== undefined ? Number(b.used_this_week) : existing.used_this_week
      const active = b.active !== undefined ? (b.active ? 1 : 0) : existing.active
      const clientName = b.client_name ? String(b.client_name).trim() : existing.client_name
      const clientEmail = b.client_email ? String(b.client_email).trim() : existing.client_email

      await env.DB.prepare(
        `UPDATE api_keys
         SET client_name = ?, client_email = ?, plan = ?, weekly_quota = ?, used_this_week = ?, active = ?
         WHERE id = ?`
      )
        .bind(clientName, clientEmail, plan, weeklyQuota, usedThisWeek, active, id)
        .run()

      return jsonResponse({ ok: true }, 200, corsHeaders)
    }

    if (request.method === 'DELETE') {
      const url = new URL(request.url)
      const idParam = url.searchParams.get('id')
      const body = await request.json().catch(() => ({}))
      const id = Number(idParam || body.id)
      if (!id) {
        return jsonResponse({ ok: false, error: 'Se requiere id.' }, 400, corsHeaders)
      }
      await env.DB.prepare('DELETE FROM api_keys WHERE id = ?').bind(id).run()
      return jsonResponse({ ok: true }, 200, corsHeaders)
    }
  }

  // /api/admin/templates
  if (pathname === '/api/admin/templates') {
    if (request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM templates ORDER BY featured DESC, created_at DESC'
      ).all()
      return jsonResponse({ ok: true, templates: results || [] }, 200, corsHeaders)
    }

    if (request.method === 'POST' || request.method === 'PUT') {
      const b = await request.json().catch(() => ({}))
      const id = String(b.id || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
      const name = String(b.name || '').trim()
      const category = ['ecommerce', 'erp-pos', 'landing-saas', 'apps'].includes(b.category)
        ? b.category
        : 'landing-saas'
      const description = String(b.description || '').trim()
      const previewUrl = String(b.preview_url || '').trim()
      const stackTags = typeof b.stack_tags === 'string' ? b.stack_tags : JSON.stringify(b.stack_tags || [])
      const designSystemJson =
        typeof b.design_system_json === 'string'
          ? b.design_system_json
          : JSON.stringify(b.design_system_json || {})
      const scaffoldStructureJson =
        typeof b.scaffold_structure_json === 'string'
          ? b.scaffold_structure_json
          : JSON.stringify(b.scaffold_structure_json || {})
      const buildPrompt = String(b.build_prompt || '').trim()
      const minPlan = ['pro', 'max', 'vitalicio'].includes(b.min_plan) ? b.min_plan : 'pro'
      const featured = b.featured ? 1 : 0

      if (!id || !name || !description || !previewUrl) {
        return jsonResponse(
          { ok: false, error: 'id, name, description y preview_url son obligatorios.' },
          400,
          corsHeaders
        )
      }

      await env.DB.prepare(
        `INSERT OR REPLACE INTO templates
         (id, name, category, description, preview_url, stack_tags, design_system_json, scaffold_structure_json, build_prompt, min_plan, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          id,
          name,
          category,
          description,
          previewUrl,
          stackTags,
          designSystemJson,
          scaffoldStructureJson,
          buildPrompt,
          minPlan,
          featured
        )
        .run()

      return jsonResponse({ ok: true, id }, request.method === 'POST' ? 201 : 200, corsHeaders)
    }

    if (request.method === 'DELETE') {
      const url = new URL(request.url)
      const idParam = url.searchParams.get('id')
      const body = await request.json().catch(() => ({}))
      const id = String(idParam || body.id || '').trim()
      if (!id) {
        return jsonResponse({ ok: false, error: 'Se requiere id de plantilla.' }, 400, corsHeaders)
      }
      await env.DB.prepare('DELETE FROM templates WHERE id = ?').bind(id).run()
      return jsonResponse({ ok: true }, 200, corsHeaders)
    }
  }

  // /api/admin/skills
  if (pathname === '/api/admin/skills') {
    if (request.method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM skills ORDER BY created_at DESC'
      ).all()
      return jsonResponse({ ok: true, skills: results || [] }, 200, corsHeaders)
    }

    if (request.method === 'POST' || request.method === 'PUT') {
      const b = await request.json().catch(() => ({}))
      const slug = String(b.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
      const name = String(b.name || '').trim()
      const category = String(b.category || 'general').trim()
      const description = String(b.description || '').trim()
      const markdownContent = String(b.markdown_content || '').trim()
      const minPlan = ['pro', 'max', 'vitalicio'].includes(b.min_plan) ? b.min_plan : 'max'

      if (!slug || !name || !markdownContent) {
        return jsonResponse(
          { ok: false, error: 'slug, name y markdown_content son obligatorios.' },
          400,
          corsHeaders
        )
      }

      await env.DB.prepare(
        `INSERT OR REPLACE INTO skills
         (slug, name, category, description, markdown_content, min_plan)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
        .bind(slug, name, category, description, markdownContent, minPlan)
        .run()

      return jsonResponse({ ok: true, slug }, request.method === 'POST' ? 201 : 200, corsHeaders)
    }

    if (request.method === 'DELETE') {
      const url = new URL(request.url)
      const slugParam = url.searchParams.get('slug')
      const body = await request.json().catch(() => ({}))
      const slug = String(slugParam || body.slug || '').trim()
      if (!slug) {
        return jsonResponse({ ok: false, error: 'Se requiere slug del skill.' }, 400, corsHeaders)
      }
      await env.DB.prepare('DELETE FROM skills WHERE slug = ?').bind(slug).run()
      return jsonResponse({ ok: true }, 200, corsHeaders)
    }
  }

  return jsonResponse({ ok: false, error: 'Ruta admin no encontrada.' }, 404, corsHeaders)
}
