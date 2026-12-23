/**
 * worker/index.js — Javrel Studio Edge Worker
 * Routes:
 *  - OPTIONS *                  -> Full CORS preflight
 *  - GET/POST /mcp              -> Remote MCP Server (JSON-RPC 2.0)
 *  - /api/admin/*               -> Protected Admin SaaS API
 *  - POST /api/ai-support       -> Gemini AI Sales Assistant
 *  - GET /api/public/catalog    -> Public summary of templates & skills
 *  - Fallback                   -> Static SPA assets (env.ASSETS)
 */

import { handleMcpRequest } from './mcp.js'
import { handleAdminRequest } from './admin.js'
import { handleAiSupport } from './ai-support.js'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, Mcp-Session-Id',
  'Access-Control-Max-Age': '86400',
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS })
    }

    const url = new URL(request.url)
    const pathname = url.pathname.replace(/\/+$/, '') || '/'

    // 1. Remote MCP Server
    if (pathname === '/mcp') {
      return handleMcpRequest(request, env, CORS_HEADERS)
    }

    // 2. Admin REST API
    if (pathname.startsWith('/api/admin/')) {
      return handleAdminRequest(request, env, CORS_HEADERS, pathname)
    }

    // 3. AI Support Assistant
    if (pathname === '/api/ai-support') {
      return handleAiSupport(request, env, CORS_HEADERS)
    }

    // 4. Public Catalog Summary (safe read-only fields)
    if (pathname === '/api/public/catalog' && request.method === 'GET') {
      try {
        const [tpls, skls] = await Promise.all([
          env.DB.prepare(
            'SELECT id, name, category, description, preview_url, stack_tags, min_plan, featured FROM templates ORDER BY featured DESC, created_at DESC'
          ).all(),
          env.DB.prepare(
            'SELECT slug, name, category, description, min_plan FROM skills ORDER BY created_at DESC'
          ).all(),
        ])
        return new Response(
          JSON.stringify({
            ok: true,
            templates: tpls.results || [],
            skills: skls.results || [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
        )
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: err?.message || 'D1 error' }),
          { status: 500, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
        )
      }
    }

    // 5. Static Assets & SPA Fallback
    if (env.ASSETS) {
      return env.ASSETS.fetch(request)
    }

    return new Response('Not found', { status: 404 })
  },
}
