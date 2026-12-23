/**
 * AdminDashboard.jsx — Panel Administrativo SaaS (/admin)
 * Protegido por PIN (POST /api/admin/login -> token en localStorage)
 * Gestión completa sin SQL:
 *  - Métricas en vivo + Logs MCP
 *  - Gestor de API Keys y Licencias (jv_live_...)
 *  - Gestor CRUD de Plantillas & Scaffolds
 *  - Editor visual de Skills (SKILL.md) con vista previa Markdown
 */
import { useState, useEffect, useCallback } from 'react'
import {
  Lock,
  LogOut,
  ArrowLeft,
  Activity,
  KeyRound,
  Layers,
  Terminal,
  Copy,
  Check,
  RotateCcw,
  Power,
  Trash2,
  Plus,
  Pencil,
  Eye,
  Code2,
  RefreshCw,
  Users,
  DollarSign,
  Download,
  Sparkles,
} from 'lucide-react'

const TOKEN_STORAGE_KEY = 'javrel_admin_token'

const PLAN_DEFAULT_QUOTA = {
  pro: 5,
  max: 15,
  vitalicio: 40,
}

function formatCop(amount) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function SimpleMarkdownPreview({ content }) {
  const lines = String(content || '').split('\n')
  return (
    <div className="prose prose-sm max-w-none text-[#101633] space-y-2">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) {
          return <h3 key={i} className="text-sm font-bold text-[#0047FF] mt-3">{line.slice(4)}</h3>
        }
        if (line.startsWith('## ')) {
          return <h2 key={i} className="text-base font-extrabold text-[#101633] mt-4 border-b border-slate-200 pb-1">{line.slice(3)}</h2>
        }
        if (line.startsWith('# ')) {
          return <h1 key={i} className="text-lg font-black text-[#101633] mt-2">{line.slice(2)}</h1>
        }
        if (line.startsWith('```')) {
          return <div key={i} className="text-[11px] font-mono text-slate-400">{line}</div>
        }
        if (line.trim().startsWith('- ') || /^\d+\.\s/.test(line.trim())) {
          return <p key={i} className="text-xs text-[#334155] pl-3">{line}</p>
        }
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-xs text-[#334155] leading-relaxed">{line}</p>
      })}
    </div>
  )
}

export default function AdminDashboard({ onNavigateHome }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const [pin, setPin] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  // Data states
  const [stats, setStats] = useState(null)
  const [recentLogs, setRecentLogs] = useState([])
  const [keys, setKeys] = useState([])
  const [templates, setTemplates] = useState([])
  const [skills, setSkills] = useState([])

  // Copy feedback
  const [copiedId, setCopiedId] = useState(null)

  // New Key Form
  const [newKeyForm, setNewKeyForm] = useState({
    client_name: '',
    client_email: '',
    plan: 'max',
    weekly_quota: 15,
  })

  // Template Form
  const [tplForm, setTplForm] = useState({
    id: '',
    name: '',
    category: 'ecommerce',
    description: '',
    preview_url: '',
    stack_tags: '["React","Tailwind CSS","Cloudflare Workers","D1"]',
    design_system_json: '{\n  "theme": "custom-glass",\n  "colors": {\n    "primary": "#006BFF"\n  }\n}',
    scaffold_structure_json: '{\n  "root": "mi-proyecto/",\n  "files": ["wrangler.toml", "src/App.jsx"]\n}',
    build_prompt: '',
    min_plan: 'max',
    featured: true,
  })

  // Skill Form
  const [skillForm, setSkillForm] = useState({
    slug: '',
    name: '',
    category: 'frontend',
    description: '',
    min_plan: 'max',
    markdown_content: '---\nname: nuevo-skill\ndescription: Descripción corta\n---\n\n# Nuevo Skill\n\n## Instrucciones\n1. Paso uno...',
  })
  const [skillPreviewMode, setSkillPreviewMode] = useState(false)

  const apiFetch = useCallback(
    async (path, options = {}) => {
      const res = await fetch(path, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      })
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setToken('')
        throw new Error('Sesión expirada. Ingresa tu PIN nuevamente.')
      }
      return res.json()
    },
    [token]
  )

  const loadAllData = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const [statsRes, keysRes, tplsRes, skillsRes] = await Promise.all([
        apiFetch('/api/admin/stats'),
        apiFetch('/api/admin/keys'),
        apiFetch('/api/admin/templates'),
        apiFetch('/api/admin/skills'),
      ])
      if (statsRes.ok) {
        setStats(statsRes.stats)
        setRecentLogs(statsRes.recentLogs || [])
      }
      if (keysRes.ok) setKeys(keysRes.keys || [])
      if (tplsRes.ok) setTemplates(tplsRes.templates || [])
      if (skillsRes.ok) setSkills(skillsRes.skills || [])
    } catch (err) {
      setNotice(err?.message || 'Error cargando datos del servidor.')
    } finally {
      setLoading(false)
    }
  }, [token, apiFetch])

  useEffect(() => {
    if (token) loadAllData()
  }, [token, loadAllData])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'PIN incorrecto.')
      } else {
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
        setToken(data.token)
        setPin('')
      }
    } catch {
      setAuthError('No se pudo conectar con el Worker de Cloudflare.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
  }

  // ── Key Actions ─────────────────────────────────────────────────────────────
  const handleCreateKey = async (e) => {
    e.preventDefault()
    setNotice('')
    try {
      const data = await apiFetch('/api/admin/keys', {
        method: 'POST',
        body: JSON.stringify(newKeyForm),
      })
      if (!data.ok) {
        setNotice(data.error || 'Error creando licencia')
        return
      }
      setNewKeyForm({ client_name: '', client_email: '', plan: 'max', weekly_quota: 15 })
      setNotice(`Licencia creada: ${data.api_key}`)
      await loadAllData()
    } catch (err) {
      setNotice(err.message)
    }
  }

  const handleCopyKeyConfig = async (k) => {
    const snippet = JSON.stringify(
      {
        'javrel-studio': {
          serverUrl: 'https://javrelstudio.online/mcp',
          headers: { Authorization: `Bearer ${k.api_key}` },
        },
      },
      null,
      2
    )
    await navigator.clipboard.writeText(snippet)
    setCopiedId(k.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleResetQuota = async (id) => {
    await apiFetch('/api/admin/keys', {
      method: 'PUT',
      body: JSON.stringify({ id, reset_usage: true }),
    })
    await loadAllData()
  }

  const handleToggleKeyActive = async (k) => {
    await apiFetch('/api/admin/keys', {
      method: 'PUT',
      body: JSON.stringify({ id: k.id, active: Number(k.active) !== 1 }),
    })
    await loadAllData()
  }

  const handleDeleteKey = async (id) => {
    if (!window.confirm('¿Eliminar esta API Key permanentemente?')) return
    await apiFetch(`/api/admin/keys?id=${id}`, { method: 'DELETE' })
    await loadAllData()
  }

  // ── Template Actions ────────────────────────────────────────────────────────
  const handleSaveTemplate = async (e) => {
    e.preventDefault()
    setNotice('')
    const data = await apiFetch('/api/admin/templates', {
      method: 'POST',
      body: JSON.stringify(tplForm),
    })
    if (!data.ok) {
      setNotice(data.error || 'Error guardando plantilla')
      return
    }
    setNotice(`Plantilla "${tplForm.id}" guardada correctamente.`)
    await loadAllData()
  }

  const handleEditTemplate = (t) => {
    setTplForm({
      id: t.id,
      name: t.name,
      category: t.category,
      description: t.description,
      preview_url: t.preview_url,
      stack_tags: t.stack_tags || '[]',
      design_system_json: t.design_system_json || '{}',
      scaffold_structure_json: t.scaffold_structure_json || '{}',
      build_prompt: t.build_prompt || '',
      min_plan: t.min_plan || 'pro',
      featured: Number(t.featured) === 1,
    })
  }

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm(`¿Eliminar plantilla "${id}"?`)) return
    await apiFetch(`/api/admin/templates?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    await loadAllData()
  }

  // ── Skill Actions ───────────────────────────────────────────────────────────
  const handleSaveSkill = async (e) => {
    e.preventDefault()
    setNotice('')
    const data = await apiFetch('/api/admin/skills', {
      method: 'POST',
      body: JSON.stringify(skillForm),
    })
    if (!data.ok) {
      setNotice(data.error || 'Error guardando skill')
      return
    }
    setNotice(`Skill "${skillForm.slug}" publicado en D1.`)
    await loadAllData()
  }

  const handleEditSkill = (s) => {
    setSkillForm({
      slug: s.slug,
      name: s.name,
      category: s.category,
      description: s.description,
      min_plan: s.min_plan || 'max',
      markdown_content: s.markdown_content || '',
    })
  }

  const handleDeleteSkill = async (slug) => {
    if (!window.confirm(`¿Eliminar skill "${slug}"?`)) return
    await apiFetch(`/api/admin/skills?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' })
    await loadAllData()
  }

  // ── Login Screen ────────────────────────────────────────────────────────────
  if (!token) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md card-glass-premium p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
              >
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-black text-[#101633]">Javrel Admin SaaS</h1>
                <p className="text-xs text-[#52617F]">Consola de Licencias, MCP &amp; D1</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateHome}
              className="text-xs font-semibold text-[#52617F] hover:text-[#006BFF] inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Web
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#101633] mb-1.5">
                PIN Administrativo (VITE_ADMIN_PIN)
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Ingresa tu PIN secreto"
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/90 text-sm text-[#101633] font-mono focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-full text-sm font-bold text-white shadow-lg transition-all active:scale-95 disabled:opacity-60"
              style={{ background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 45%, #7028FF 100%)' }}
            >
              {authLoading ? 'Verificando...' : 'Desbloquear Dashboard'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ── Authenticated Dashboard ─────────────────────────────────────────────────
  return (
    <div className="relative z-10 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="card-glass-premium px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold shadow-md"
              style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
            >
              JS
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-[#101633] leading-tight">
                Dashboard Ejecutivo · <span className="gradient-text">Javrel MCP SaaS</span>
              </h1>
              <p className="text-xs text-[#52617F]">Cloudflare D1 (javrel-mcp-db) en tiempo real</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAllData}
              className="px-3.5 py-2 rounded-full bg-white/80 hover:bg-white border border-slate-200 text-xs font-bold text-[#101633] inline-flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-3.5 py-2 rounded-full bg-white/80 hover:bg-white border border-slate-200 text-xs font-bold text-[#0047FF] inline-flex items-center gap-1.5 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Ir a la Web
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-full bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-red-600 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </header>

        {notice && (
          <div className="glass-card rounded-2xl px-5 py-3 text-xs font-semibold text-[#0047FF] border border-blue-200 flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} className="text-slate-400 hover:text-slate-700">✕</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Métricas & Logs MCP', Icon: Activity },
            { id: 'keys', label: `API Keys (${keys.length})`, Icon: KeyRound },
            { id: 'templates', label: `Plantillas (${templates.length})`, Icon: Layers },
            { id: 'skills', label: `Skills SKILL.md (${skills.length})`, Icon: Terminal },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all ${
                  active
                    ? 'text-white shadow-lg'
                    : 'glass-card text-[#52617F] hover:text-[#006BFF]'
                }`}
                style={
                  active
                    ? { background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }
                    : undefined
                }
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* TAB 1: OVERVIEW & LOGS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card-glass-premium p-5">
                <div className="flex items-center justify-between text-xs font-bold text-[#52617F] mb-2">
                  <span>Clientes Activos</span>
                  <Users className="w-4 h-4 text-[#006BFF]" />
                </div>
                <div className="text-3xl font-black text-[#101633]">{stats?.activeClients ?? 0}</div>
                <p className="text-[11px] text-[#52617F] mt-1">
                  Pro: {stats?.planBreakdown?.pro ?? 0} · Max: {stats?.planBreakdown?.max ?? 0} · Vit: {stats?.planBreakdown?.vitalicio ?? 0}
                </p>
              </div>

              <div className="card-glass-premium p-5">
                <div className="flex items-center justify-between text-xs font-bold text-[#52617F] mb-2">
                  <span>Ingresos Estimados</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#101633]">
                  {formatCop(stats?.estimatedRevenueCop)}
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">Valor licencias activas (COP)</p>
              </div>

              <div className="card-glass-premium p-5">
                <div className="flex items-center justify-between text-xs font-bold text-[#52617F] mb-2">
                  <span>Consumo Semanal</span>
                  <Download className="w-4 h-4 text-[#7028FF]" />
                </div>
                <div className="text-3xl font-black text-[#101633]">{stats?.weeklyDownloads ?? 0}</div>
                <p className="text-[11px] text-[#52617F] mt-1">Scaffolds y Rayos X esta semana</p>
              </div>

              <div className="card-glass-premium p-5">
                <div className="flex items-center justify-between text-xs font-bold text-[#52617F] mb-2">
                  <span>Catálogo Vivo</span>
                  <Sparkles className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="text-3xl font-black text-[#101633]">
                  {(stats?.templatesCount ?? 0) + (stats?.skillsCount ?? 0)}
                </div>
                <p className="text-[11px] text-[#52617F] mt-1">
                  {stats?.templatesCount ?? 0} plantillas · {stats?.skillsCount ?? 0} skills
                </p>
              </div>
            </div>

            <div className="card-glass-premium p-6">
              <h2 className="text-base font-extrabold text-[#101633] mb-4">
                Auditoría en Tiempo Real · Últimos Logs MCP
              </h2>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-[#52617F] py-6 text-center">
                  Aún no hay ejecuciones registradas en <code>mcp_logs</code>.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[#52617F]">
                        <th className="py-2 pr-4">Cliente</th>
                        <th className="py-2 pr-4">Plan</th>
                        <th className="py-2 pr-4">Herramienta MCP</th>
                        <th className="py-2 pr-4">Recurso</th>
                        <th className="py-2">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-white/60">
                          <td className="py-2.5 pr-4 font-semibold text-[#101633]">{log.client_name || `#${log.api_key_id}`}</td>
                          <td className="py-2.5 pr-4 uppercase font-mono text-[11px] text-[#006BFF]">{log.plan || '-'}</td>
                          <td className="py-2.5 pr-4 font-mono font-bold text-[#7028FF]">{log.tool_name}</td>
                          <td className="py-2.5 pr-4 text-[#52617F] truncate max-w-[220px]">{log.target_resource || '-'}</td>
                          <td className="py-2.5 text-[#52617F] font-mono text-[11px]">{log.created_at}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: API KEYS */}
        {activeTab === 'keys' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleCreateKey} className="lg:col-span-4 card-glass-premium p-6 space-y-4">
              <h2 className="text-base font-extrabold text-[#101633] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#006BFF]" /> Nueva Licencia MCP
              </h2>
              <div>
                <label className="block text-xs font-bold text-[#101633] mb-1">Nombre del Cliente</label>
                <input
                  type="text"
                  required
                  value={newKeyForm.client_name}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, client_name: e.target.value })}
                  placeholder="Ej. Agencia Nube"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#101633] mb-1">Correo</label>
                <input
                  type="email"
                  required
                  value={newKeyForm.client_email}
                  onChange={(e) => setNewKeyForm({ ...newKeyForm, client_email: e.target.value })}
                  placeholder="cliente@empresa.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#101633] mb-1">Plan</label>
                  <select
                    value={newKeyForm.plan}
                    onChange={(e) => {
                      const plan = e.target.value
                      setNewKeyForm({ ...newKeyForm, plan, weekly_quota: PLAN_DEFAULT_QUOTA[plan] })
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    <option value="pro">Pro ($39.900)</option>
                    <option value="max">Max ($59.900)</option>
                    <option value="vitalicio">Vitalicio ($189.900)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#101633] mb-1">Cuota Semanal</label>
                  <input
                    type="number"
                    min="1"
                    value={newKeyForm.weekly_quota}
                    onChange={(e) => setNewKeyForm({ ...newKeyForm, weekly_quota: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full text-xs font-bold text-white shadow-md"
                style={{ background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
              >
                Generar API Key (jv_live_...)
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {keys.map((k) => (
                <div key={k.id} className="card-glass-premium p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-extrabold text-sm text-[#101633]">{k.client_name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-blue-100 text-[#0047FF]">
                        {k.plan}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          Number(k.active) === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {Number(k.active) === 1 ? 'Activa' : 'Suspendida'}
                      </span>
                    </div>
                    <p className="text-xs text-[#52617F]">{k.client_email}</p>
                    <p className="text-xs font-mono text-[#101633] mt-1 truncate">{k.api_key}</p>
                    <p className="text-[11px] text-[#52617F] mt-1">
                      Uso semanal: <strong>{k.used_this_week}</strong> / {k.weekly_quota}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyKeyConfig(k)}
                      className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0047FF] inline-flex items-center gap-1"
                    >
                      {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === k.id ? 'Copiado' : 'JSON'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResetQuota(k.id)}
                      title="Reiniciar contador semanal"
                      className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#006BFF]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleKeyActive(k)}
                      title={Number(k.active) === 1 ? 'Suspender' : 'Activar'}
                      className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-amber-600"
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteKey(k.id)}
                      title="Eliminar"
                      className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: TEMPLATES CRUD */}
        {activeTab === 'templates' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSaveTemplate} className="lg:col-span-7 card-glass-premium p-6 space-y-3.5">
              <h2 className="text-base font-extrabold text-[#101633]">
                Crear / Editar Plantilla &amp; Scaffold
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">ID (slug único)</label>
                  <input
                    type="text"
                    required
                    value={tplForm.id}
                    onChange={(e) => setTplForm({ ...tplForm, id: e.target.value })}
                    placeholder="ej. saas-crm-pro"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Nombre</label>
                  <input
                    type="text"
                    required
                    value={tplForm.name}
                    onChange={(e) => setTplForm({ ...tplForm, name: e.target.value })}
                    placeholder="Nombre comercial"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Categoría</label>
                  <select
                    value={tplForm.category}
                    onChange={(e) => setTplForm({ ...tplForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    <option value="ecommerce">ecommerce</option>
                    <option value="erp-pos">erp-pos</option>
                    <option value="landing-saas">landing-saas</option>
                    <option value="apps">apps</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Plan Mínimo</label>
                  <select
                    value={tplForm.min_plan}
                    onChange={(e) => setTplForm({ ...tplForm, min_plan: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    <option value="pro">pro</option>
                    <option value="max">max</option>
                    <option value="vitalicio">vitalicio</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tplForm.featured}
                      onChange={(e) => setTplForm({ ...tplForm, featured: e.target.checked })}
                    />
                    Destacada
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">URL Demo en Producción</label>
                <input
                  type="url"
                  required
                  value={tplForm.preview_url}
                  onChange={(e) => setTplForm({ ...tplForm, preview_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Descripción</label>
                <textarea
                  rows={2}
                  required
                  value={tplForm.description}
                  onChange={(e) => setTplForm({ ...tplForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Stack Tags (JSON Array)</label>
                <input
                  type="text"
                  value={tplForm.stack_tags}
                  onChange={(e) => setTplForm({ ...tplForm, stack_tags: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Design System JSON</label>
                  <textarea
                    rows={5}
                    value={tplForm.design_system_json}
                    onChange={(e) => setTplForm({ ...tplForm, design_system_json: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[11px] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Scaffold Structure JSON</label>
                  <textarea
                    rows={5}
                    value={tplForm.scaffold_structure_json}
                    onChange={(e) => setTplForm({ ...tplForm, scaffold_structure_json: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-[11px] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Prompt Maestro de Construcción</label>
                <textarea
                  rows={4}
                  value={tplForm.build_prompt}
                  onChange={(e) => setTplForm({ ...tplForm, build_prompt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full text-xs font-bold text-white shadow-md"
                style={{ background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
              >
                Guardar Plantilla en D1
              </button>
            </form>

            <div className="lg:col-span-5 space-y-3">
              {templates.map((t) => (
                <div key={t.id} className="card-glass-premium p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#101633]">{t.name}</h3>
                      <p className="text-[11px] font-mono text-[#006BFF]">{t.id} · {t.category} · {t.min_plan}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditTemplate(t)}
                        className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#006BFF]"
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(t.id)}
                        className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-red-600"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#52617F] line-clamp-2">{t.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SKILLS (SKILL.md) */}
        {activeTab === 'skills' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSaveSkill} className="lg:col-span-7 card-glass-premium p-6 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#101633]">Editor Visual de Skills (SKILL.md)</h2>
                <button
                  type="button"
                  onClick={() => setSkillPreviewMode((v) => !v)}
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0047FF] inline-flex items-center gap-1.5"
                >
                  {skillPreviewMode ? <Code2 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {skillPreviewMode ? 'Editar Markdown' : 'Vista Previa'}
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Slug</label>
                  <input
                    type="text"
                    required
                    value={skillForm.slug}
                    onChange={(e) => setSkillForm({ ...skillForm, slug: e.target.value })}
                    placeholder="ej. cms-inline-dom"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Nombre</label>
                  <input
                    type="text"
                    required
                    value={skillForm.name}
                    onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Categoría</label>
                  <input
                    type="text"
                    value={skillForm.category}
                    onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Plan Mínimo</label>
                  <select
                    value={skillForm.min_plan}
                    onChange={(e) => setSkillForm({ ...skillForm, min_plan: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    <option value="pro">pro</option>
                    <option value="max">max</option>
                    <option value="vitalicio">vitalicio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Descripción</label>
                <input
                  type="text"
                  value={skillForm.description}
                  onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Contenido SKILL.md</label>
                {skillPreviewMode ? (
                  <div className="p-4 rounded-xl border border-slate-200 bg-white min-h-[260px] max-h-[420px] overflow-y-auto">
                    <SimpleMarkdownPreview content={skillForm.markdown_content} />
                  </div>
                ) : (
                  <textarea
                    rows={12}
                    required
                    value={skillForm.markdown_content}
                    onChange={(e) => setSkillForm({ ...skillForm, markdown_content: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                  />
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full text-xs font-bold text-white shadow-md"
                style={{ background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
              >
                Publicar Skill en D1
              </button>
            </form>

            <div className="lg:col-span-5 space-y-3">
              {skills.map((s) => (
                <div key={s.slug} className="card-glass-premium p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#101633]">{s.name}</h3>
                      <p className="text-[11px] font-mono text-[#7028FF]">{s.slug} · {s.category} · {s.min_plan}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditSkill(s)}
                        className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#006BFF]"
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(s.slug)}
                        className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-red-600"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#52617F]">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
