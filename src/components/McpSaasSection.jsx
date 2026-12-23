/**
 * McpSaasSection.jsx — Sección Comercial "MCP & Scaffolds IA"
 * Enfoque B2B/B2C de alta conversión:
 *  - Snippet JSON interactivo listo para copiar en Antigravity / Claude Code
 *  - Catálogo de herramientas MCP (5 tools)
 *  - Tabla comparativa de Planes MCP en COP (Pro, Max, Vitalicio)
 *  - Modal de Checkout limpio (Wompi / PayPal / WhatsApp Empresarial)
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Sparkles,
  Copy,
  Check,
  Terminal,
  Cpu,
  Layers,
  Palette,
  FileCode2,
  ScanSearch,
  Crown,
  Zap,
  ShieldCheck,
  MessageCircle,
  CreditCard,
  X,
  ArrowRight,
  Globe,
  Play,
  BookOpen,
} from 'lucide-react'
import McpInstallDemo from './McpInstallDemo'

const CODE_TABS = [
  {
    id: 'mcp-config',
    label: 'MCP Config',
    code: `{
  "mcpServers": {
    "javrel-studio": {
      "serverUrl": "https://javrelstudio.online/mcp",
      "headers": {
        "Authorization": "Bearer <PUT_YOUR_API_KEY>"
      }
    }
  }
}`,
  },
  {
    id: 'curl',
    label: 'cURL',
    code: `curl -X POST "https://javrelstudio.online/mcp" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer <PUT_YOUR_API_KEY>" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "buscar_plantillas",
      "arguments": { "category": "ecommerce" }
    }
  }'`,
  },
  {
    id: 'live-demo',
    label: 'Live Demo',
    code: '',
  },
  {
    id: 'javascript',
    label: 'JS',
    code: `const res = await fetch("https://javrelstudio.online/mcp", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer <PUT_YOUR_API_KEY>"
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: "instalar_skill",
      arguments: { slug: "visual-search-webp-pipeline" }
    }
  })
});`,
  },
]

function renderHighlightedLine(line) {
  // Alto contraste garantizado: base #f8fafc, keys #38bdf8, strings #6ee7b7 / #a78bfa
  const keyMatch = line.match(/^(\s*)("[^"]+")(\s*:)(.*)$/)
  if (keyMatch) {
    const [, indent, key, colon, rest] = keyMatch
    return (
      <>
        <span>{indent}</span>
        <span style={{ color: '#38bdf8' }}>{key}</span>
        <span style={{ color: '#f8fafc' }}>{colon}</span>
        <span style={{ color: rest.includes('"') ? '#6ee7b7' : '#f8fafc' }}>{rest}</span>
      </>
    )
  }

  const tokens = line.split(/("[^"]*"|\b(?:const|await|fetch|true|false|null|POST|GET|curl)\b)/g)
  return tokens.map((part, idx) => {
    if (!part) return null
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} style={{ color: '#a78bfa' }}>
          {part}
        </span>
      )
    }
    if (/^(const|await|fetch|true|false|null|POST|GET|curl)$/.test(part)) {
      return (
        <span key={idx} style={{ color: '#38bdf8', fontWeight: 600 }}>
          {part}
        </span>
      )
    }
    return (
      <span key={idx} style={{ color: '#f8fafc' }}>
        {part}
      </span>
    )
  })
}

const MCP_TOOLS_SHOWCASE = [
  {
    name: 'buscar_plantillas',
    desc: 'Explora arquitecturas E-Commerce, POS/ERP y Landings en producción.',
    Icon: Layers,
  },
  {
    name: 'obtener_design_system',
    desc: 'Inyecta paletas, tipografías y tokens Glassmorphism en Tailwind.',
    Icon: Palette,
  },
  {
    name: 'obtener_scaffold_y_prompt',
    desc: 'Descarga la estructura de archivos + prompt maestro paso a paso.',
    Icon: FileCode2,
  },
  {
    name: 'instalar_skill',
    desc: 'Instala SKILL.md listos (CMS Inline, D1/R2) directo en tu proyecto.',
    Icon: Terminal,
  },
  {
    name: 'analizar_sitio_rayos_x',
    desc: 'Extrae HTML semántico, paleta HEX y fuentes de cualquier URL.',
    Icon: ScanSearch,
  },
]

const PLANS = [
  {
    id: 'pro',
    name: 'Plan Pro',
    badge: 'Para Explorar',
    priceCop: '$39.900',
    rawPriceCop: 39900,
    period: 'COP / mes',
    description: 'Ideal para freelancers que buscan referencias, diseño y análisis técnico.',
    popular: false,
    cta: 'Elegir Plan Pro',
    features: [
      'Búsqueda en toda la biblioteca de plantillas',
      'Vistas previas interactivas en vivo',
      'Recomendación de arquitectura con IA',
      '5 análisis Rayos X de sitios web / semana',
      'Acceso al endpoint MCP https://javrelstudio.online/mcp',
    ],
  },
  {
    id: 'max',
    name: 'Plan Max',
    badge: 'Más Popular',
    priceCop: '$59.900',
    rawPriceCop: 59900,
    period: 'COP / mes',
    description: 'Construye tiendas, CRMs y SaaS completos en minutos con Antigravity.',
    popular: true,
    cta: 'Activar Plan Max',
    features: [
      'Todo lo incluido en el Plan Pro',
      '15 descargas de Scaffolds y Prompts completos / semana',
      'Descarga e instalación automática de Skills (SKILL.md)',
      'Design Systems listos para Tailwind CSS',
      'Análisis Rayos X ilimitados',
    ],
  },
  {
    id: 'vitalicio',
    name: 'Plan Vitalicio',
    badge: 'Pago Único',
    priceCop: '$189.900',
    rawPriceCop: 189900,
    period: 'COP pago único',
    description: 'Para agencias y estudios que quieren infraestructura perpetua sin mensualidades.',
    popular: false,
    cta: 'Obtener Vitalicio',
    features: [
      'Acceso de por vida sin renovaciones mensuales',
      '40 descargas de Scaffolds y Prompts / semana',
      'Todas las actualizaciones futuras y nuevos Skills',
      'Rayos X ilimitados y Design Systems completos',
      'Soporte prioritario directo con ingeniería Javrel',
    ],
  },
]

export default function McpSaasSection() {
  const [activeTab, setActiveTab] = useState('mcp-config')
  const [copied, setCopied] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [payNotice, setPayNotice] = useState('')
  const [liveCounts, setLiveCounts] = useState({ templates: 12, skills: 12 })
  const [devModal, setDevModal] = useState(null) // null | 'docs' | 'playground'
  const [playgroundOutput, setPlaygroundOutput] = useState('')
  const [playgroundLoading, setPlaygroundLoading] = useState(false)
  const [sceneTilt, setSceneTilt] = useState(0) // -1 | 0 | 1 para transición 3D al cambiar harness/tab

  const stageRef = useRef(null)
  const currentTab = CODE_TABS.find((t) => t.id === activeTab) || CODE_TABS[0]

  const trigger3DPulse = useCallback((dir = 1) => {
    setSceneTilt(dir)
    window.setTimeout(() => setSceneTilt(0), 320)
  }, [])

  const onStageMove = useCallback((e) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--mx', `${(x * 7).toFixed(2)}deg`)
    el.style.setProperty('--my', `${(-y * 5).toFixed(2)}deg`)
  }, [])

  const onStageLeave = useCallback(() => {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--mx', '0deg')
    el.style.setProperty('--my', '0deg')
  }, [])

  useEffect(() => {
    fetch('/api/public/catalog')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok) {
          setLiveCounts({
            templates: data.templates?.length || 3,
            skills: data.skills?.length || 2,
          })
        }
      })
      .catch(() => {})
  }, [])

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(currentTab.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // ignore clipboard errors
    }
  }

  const runLivePlayground = async () => {
    setPlaygroundLoading(true)
    setPlaygroundOutput('')
    try {
      const res = await fetch('/api/public/catalog')
      const json = await res.json()
      setPlaygroundOutput(JSON.stringify(json, null, 2))
    } catch (err) {
      setPlaygroundOutput(JSON.stringify({ ok: false, error: String(err) }, null, 2))
    } finally {
      setPlaygroundLoading(false)
    }
  }

  const openCheckout = (plan) => {
    setSelectedPlan(plan)
    setPayNotice('')
  }

  const closeCheckout = () => {
    setSelectedPlan(null)
    setPayNotice('')
  }

  const handleWhatsAppCheckout = () => {
    if (!selectedPlan) return
    const name = clientName.trim() || 'Desarrollador / Agencia'
    const email = clientEmail.trim() || 'No especificado'
    const msg = [
      `Hola Javrel Studio 👋, quiero activar mi licencia *${selectedPlan.name}* (${selectedPlan.priceCop} ${selectedPlan.period}) del Servidor MCP & Scaffolds IA.`,
      `• Nombre: ${name}`,
      `• Correo: ${email}`,
      `¿Me compartes los datos para el pago y mi API Key jv_live_...?`,
    ].join('\n')
    window.open(`https://wa.me/573122174851?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }

  const handleWompiPay = () => {
    if (!selectedPlan) return
    const wompiKey = import.meta.env.VITE_WOMPI_PUBLIC_KEY
    const email = clientEmail.trim()
    if (!clientName.trim() || !email) {
      setPayNotice('Por favor ingresa tu nombre y correo antes de continuar al pago.')
      return
    }
    if (wompiKey) {
      const ref = `JAVREL-${selectedPlan.id.toUpperCase()}-${Date.now()}`
      const amountInCents = selectedPlan.rawPriceCop * 100
      const url = `https://checkout.wompi.co/p/?public-key=${encodeURIComponent(wompiKey)}&currency=COP&amount-in-cents=${amountInCents}&reference=${encodeURIComponent(ref)}&customer-data:email=${encodeURIComponent(email)}`
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      setPayNotice('Pasarela Wompi en activación directa: usa el botón de WhatsApp para recibir tu link de pago Wompi/Nequi al instante.')
    }
  }

  const handlePayPalPay = () => {
    if (!selectedPlan) return
    const paypalMe = import.meta.env.VITE_PAYPAL_CLIENT_ID || import.meta.env.VITE_PAYPAL_ME_URL
    if (!clientName.trim() || !clientEmail.trim()) {
      setPayNotice('Por favor ingresa tu nombre y correo antes de continuar al pago.')
      return
    }
    if (paypalMe && paypalMe.startsWith('http')) {
      window.open(paypalMe, '_blank', 'noopener,noreferrer')
    } else {
      setPayNotice('Para pagos internacionales con PayPal o tarjeta, haz clic en "Activar vía WhatsApp" y te enviamos el enlace seguro de PayPal al instante.')
    }
  }

  return (
    <section id="mcp-ia" className="cv-auto relative py-20 sm:py-24 px-6">
      <style>{`
        @keyframes mcpFloatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        .mcp-float-slow { animation: mcpFloatSlow 5.5s ease-in-out infinite; }
      `}</style>

      <div className="max-w-6xl mx-auto">
        {/* Layout Compacto de 2 Columnas Estilo Hero (siempre visible opacity-100) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-12">
          {/* Columna Izquierda: Tipografía y paleta exacta del Hero */}
          <div className="opacity-100 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-xl border border-blue-200/80 shadow-sm px-3.5 py-1.5 mb-5">
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #2563eb, #7c3aed)' }}
              >
                &lt;/&gt;
              </span>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-900">
                JAVREL MCP &amp; REST API
              </span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.06] tracking-tight mb-3">
              Javrel{' '}
              <span
                style={{
                  background: 'linear-gradient(110deg, #0ea5e9 0%, #2563eb 48%, #7c3aed 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                MCP
              </span>
            </h2>

            <p className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-4">
              Conecta tu mundo con{' '}
              <span className="relative inline-block">
                <span
                  style={{
                    background: 'linear-gradient(110deg, #0ea5e9 0%, #2563eb 48%, #7c3aed 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  inteligencia en red
                </span>
                <svg
                  className="absolute -bottom-1.5 left-0 w-full h-2.5"
                  viewBox="0 0 180 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="mcpUnderlineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#0ea5e9" />
                      <stop offset="50%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M2 9 Q90 1 178 8"
                    fill="none"
                    stroke="url(#mcpUnderlineGrad)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </p>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-7 max-w-lg mx-auto lg:mx-0 font-medium">
              Integra nuestras herramientas, búsqueda visual Pro y plantillas directamente en Antigravity, Claude Code o cualquier agente en segundos.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href="#mcp-plans"
                className="btn-magnetic px-6 py-3 rounded-full text-sm font-bold text-white shadow-[0_12px_28px_-6px_rgba(37,99,235,0.45)] hover:-translate-y-0.5 active:scale-95"
                style={{ background: 'linear-gradient(100deg, #0ea5e9 0%, #2563eb 45%, #7c3aed 100%)' }}
              >
                <span>Obtener API Key</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setDevModal('playground')
                  if (!playgroundOutput) runLivePlayground()
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold bg-white/85 hover:bg-white backdrop-blur-xl border border-white text-slate-900 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <Play className="w-3.5 h-3.5 text-[#2563eb]" />
                <span>Probar Playground</span>
              </button>

              <button
                type="button"
                onClick={() => setDevModal('docs')}
                className="inline-flex items-center gap-1 px-2 py-2 text-xs font-bold text-[#2563eb] hover:text-[#7c3aed] transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Docs ↗</span>
              </button>
            </div>
          </div>

          {/* Columna Derecha: Escena 3D Flotante Integrada (Estilo Hero) */}
          <div
            ref={stageRef}
            onMouseMove={onStageMove}
            onMouseLeave={onStageLeave}
            className="relative py-6 px-2 sm:px-5"
            style={{ perspective: '1100px', '--mx': '0deg', '--my': '0deg' }}
          >
            {/* Halo luminoso de fondo */}
            <div
              className="pointer-events-none absolute inset-4 rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle at 45% 45%, rgba(6,182,212,0.35), rgba(37,99,235,0.28), rgba(124,58,237,0.25))',
              }}
              aria-hidden="true"
            />

            <div
              className="relative transition-transform duration-500 ease-out"
              style={{
                transform: `rotateY(calc(var(--mx) + ${sceneTilt * 6}deg)) rotateX(var(--my)) scale(${sceneTilt !== 0 ? 0.985 : 1})`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Tarjeta secundaria trasera izquierda (Glass índigo) */}
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col justify-between absolute -left-4 top-8 w-44 h-52 rounded-2xl p-4 bg-[#1e1b4b]/80 backdrop-blur-xl border border-white/25 shadow-2xl transition-transform duration-500 ease-out"
                style={{
                  transform: `translateZ(${sceneTilt !== 0 ? '-10px' : '-30px'}) translateX(${sceneTilt * -8}px) rotate(-6deg)`,
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-400" />
                  <span className="w-2 h-2 rounded-full bg-amber-300" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-24 rounded-full bg-cyan-300/50" />
                  <div className="h-14 rounded-xl bg-white/10 border border-white/15" />
                  <div className="h-2 w-16 rounded-full bg-violet-300/40" />
                </div>
              </div>

              {/* Tarjeta secundaria trasera derecha (Glass blanco luminoso) */}
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col justify-between absolute -right-3 bottom-6 w-48 h-48 rounded-2xl p-4 bg-white/80 backdrop-blur-xl border border-white shadow-[0_20px_50px_-12px_rgba(37,99,235,0.22)] transition-transform duration-500 ease-out"
                style={{
                  transform: `translateZ(${sceneTilt !== 0 ? '8px' : '-20px'}) translateX(${sceneTilt * 10}px) rotate(3deg)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[#2563eb]">EDGE METRICS</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div className="flex items-end gap-1.5 h-20">
                  {[45, 70, 58, 90, 78].map((h, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-t-md"
                      style={{
                        height: `${h}%`,
                        background: 'linear-gradient(180deg, #06b6d4 0%, #2563eb 60%, #7c3aed 100%)',
                      }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-700">
                  <span>&lt; 38ms</span>
                  <span>{liveCounts.skills} Skills</span>
                </div>
              </div>

              {/* Iconos flotantes 3D alrededor */}
              <div
                aria-hidden="true"
                className="mcp-float-slow hidden sm:flex absolute -top-3 right-6 z-20 w-10 h-10 rounded-xl items-center justify-center text-white font-mono text-xs font-extrabold shadow-lg border border-white/40"
                style={{ background: 'linear-gradient(135deg, #06b6d4, #2563eb)' }}
              >
                &lt;/&gt;
              </div>
              <div
                aria-hidden="true"
                className="mcp-float-slow hidden sm:flex absolute top-1/2 -right-5 z-20 w-9 h-9 rounded-xl items-center justify-center text-white shadow-lg border border-white/40"
                style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', animationDelay: '1.2s' }}
              >
                <Zap className="w-4 h-4" />
              </div>
              <div
                aria-hidden="true"
                className="mcp-float-slow hidden sm:flex absolute -bottom-3 left-8 z-20 w-9 h-9 rounded-full items-center justify-center text-white shadow-lg border border-white/40"
                style={{ background: 'linear-gradient(135deg, #06b6d4, #7c3aed)', animationDelay: '0.6s' }}
              >
                <Globe className="w-4 h-4" />
              </div>

              {/* Ventana Principal Glass Azul Eléctrico / Índigo (estilo "Innovación Digital" del Hero) */}
              <div
                className="relative z-10 rounded-3xl p-4 sm:p-5 text-white border border-white/35 backdrop-blur-2xl"
                style={{
                  background:
                    'linear-gradient(145deg, rgba(23, 59, 178, 0.94) 0%, rgba(37, 99, 235, 0.90) 50%, rgba(109, 40, 217, 0.92) 100%)',
                  boxShadow:
                    '0 28px 65px -15px rgba(37, 99, 235, 0.45), 0 10px 25px -8px rgba(124, 58, 237, 0.30), inset 0 1px 0 rgba(255,255,255,0.45)',
                }}
              >
                {/* Barra superior + Tabs integradas + Botón Copiar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 mr-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="flex flex-wrap items-center gap-1 bg-white/15 p-1 rounded-xl border border-white/20">
                      {CODE_TABS.map((tab) => {
                        const isSelected = activeTab === tab.id
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(tab.id)
                              trigger3DPulse(tab.id === 'live-demo' ? 1 : -1)
                            }}
                            style={{ color: isSelected ? '#0f172a' : '#f8fafc' }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-all ${
                              isSelected
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-white hover:bg-white/15'
                            }`}
                          >
                            {tab.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {activeTab !== 'live-demo' && (
                    <button
                      type="button"
                      onClick={handleCopySnippet}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 text-white border border-white/30 transition-all active:scale-95 shrink-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-cyan-200" />}
                      <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
                    </button>
                  )}
                </div>

                {/* Cuerpo de la ventana: Código de Alto Contraste o Live Demo */}
                {activeTab === 'live-demo' ? (
                  <McpInstallDemo
                    onHarnessSwitch={(h) => trigger3DPulse(h === 'claudecode' ? 1 : -1)}
                  />
                ) : (
                  <div className="rounded-2xl bg-[#0B1120]/90 border border-white/15 p-4 overflow-x-auto shadow-inner">
                    <pre className="text-xs sm:text-[13px] font-mono leading-relaxed text-[#f8fafc]">
                      <code>
                        {currentTab.code.split('\n').map((line, i) => (
                          <div key={i} className="table-row">
                            <span className="table-cell pr-3.5 text-right select-none text-slate-400 text-[11px] w-6">
                              {i + 1}
                            </span>
                            <span className="table-cell">{renderHighlightedLine(line)}</span>
                          </div>
                        ))}
                      </code>
                    </pre>
                  </div>
                )}

                {/* Pie de ventana */}
                <div className="mt-3 pt-2.5 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-white/90">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    JSON-RPC 2.0 + Bearer Auth
                  </span>
                  <span className="text-cyan-200 font-semibold">javrelstudio.online/mcp</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tira compacta de 5 Herramientas MCP */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-14">
          {MCP_TOOLS_SHOWCASE.map(({ name, desc, Icon }, idx) => {
            const badgeGradients = [
              'linear-gradient(135deg, #06b6d4, #2563eb)',
              'linear-gradient(135deg, #2563eb, #7c3aed)',
              'linear-gradient(135deg, #06b6d4, #7c3aed)',
              'linear-gradient(135deg, #3b82f6, #6366f1)',
              'linear-gradient(135deg, #0ea5e9, #7c3aed)',
            ]
            return (
              <div
                key={name}
                className="rounded-2xl bg-white/80 hover:bg-white backdrop-blur-xl p-4 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all border border-slate-200/70"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-sm shrink-0"
                    style={{ background: badgeGradients[idx % badgeGradients.length] }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <code className="text-[11px] font-mono font-bold text-slate-900 truncate">
                    {name}
                  </code>
                </div>
                <p className="text-xs text-slate-600 leading-snug">{desc}</p>
              </div>
            )
          })}
        </div>

        {/* Pricing Table in COP */}
        <div id="mcp-plans" className="grid md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-[28px] p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                plan.popular
                  ? 'bg-white/90 border-2 border-[#006BFF] shadow-[0_24px_60px_-15px_rgba(0,107,255,0.28)]'
                  : 'card-glass-premium'
              }`}
            >
              {plan.popular && (
                <div
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white shadow-lg inline-flex items-center gap-1"
                  style={{ background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 45%, #7028FF 100%)' }}
                >
                  <Crown className="w-3.5 h-3.5" />
                  {plan.badge}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-xl font-extrabold text-[#101633]">{plan.name}</h3>
                  {!plan.popular && (
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-[#52617F]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-3xl sm:text-4xl font-black text-[#101633] tracking-tight">
                    {plan.priceCop}
                  </span>
                  <span className="text-xs font-semibold text-[#52617F]">{plan.period}</span>
                </div>

                <p className="text-xs sm:text-sm text-[#52617F] mb-6 leading-relaxed">
                  {plan.description}
                </p>

                <ul className="space-y-2.5 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#101633]">
                      <span className="w-5 h-5 rounded-full bg-blue-50 text-[#006BFF] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" strokeWidth={2.5} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => openCheckout(plan)}
                className={`w-full py-3.5 px-5 rounded-full text-sm font-bold transition-all active:scale-95 inline-flex items-center justify-center gap-2 ${
                  plan.popular
                    ? 'text-white shadow-lg shadow-blue-500/30 hover:brightness-110'
                    : 'bg-[#101633] text-white hover:bg-[#0047FF] shadow-md'
                }`}
                style={
                  plan.popular
                    ? { background: 'linear-gradient(95deg, #00D9FF 0%, #006BFF 42%, #7028FF 80%, #A100FF 100%)' }
                    : undefined
                }
              >
                <Zap className="w-4 h-4" />
                <span>{plan.cta}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Clean Checkout Modal */}
      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Activar licencia Javrel Studio MCP"
        >
          <div className="relative w-full max-w-lg rounded-[28px] bg-white/95 backdrop-blur-xl border border-white p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={closeCheckout}
              aria-label="Cerrar modal"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#006BFF] bg-blue-50 px-3 py-1 rounded-full">
                <Sparkles className="w-3 h-3" /> Activación de Licencia MCP
              </span>
              <h3 className="text-2xl font-black text-[#101633] mt-2">
                {selectedPlan.name} · {selectedPlan.priceCop}{' '}
                <span className="text-sm font-semibold text-[#52617F]">{selectedPlan.period}</span>
              </h3>
              <p className="text-xs text-[#52617F] mt-1">
                Ingresa tus datos para asociar tu API Key personal (<code className="font-mono">jv_live_...</code>).
              </p>
            </div>

            <div className="space-y-3.5 mb-5">
              <div>
                <label className="block text-xs font-bold text-[#101633] mb-1">
                  Nombre completo o Agencia
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. Carlos Mendoza / Agencia Digital"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#101633] focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#101633] mb-1">
                  Correo electrónico (donde recibirás tu API Key)
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#101633] focus:outline-none focus:ring-2 focus:ring-[#006BFF]"
                />
              </div>
            </div>

            {payNotice && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                {payNotice}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleWhatsAppCheckout}
                className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Activar licencia por WhatsApp (Inmediato)</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleWompiPay}
                  className="py-3 px-4 rounded-full bg-[#101633] hover:bg-[#0047FF] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pagar con Wompi</span>
                </button>
                <button
                  type="button"
                  onClick={handlePayPalPay}
                  className="py-3 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-[#101633] font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pagar con PayPal</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal Documentación / Playground API */}
      {devModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-200 max-h-[85vh] flex flex-col">
            <button
              type="button"
              onClick={() => setDevModal(null)}
              aria-label="Cerrar modal"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-blue-50 text-[#0047FF] border border-blue-200">
                {devModal === 'docs' ? 'Documentación MCP & API' : 'Live Edge Playground'}
              </span>
            </div>

            {devModal === 'docs' ? (
              <div className="overflow-y-auto space-y-4 pr-1 text-sm text-[#52617F]">
                <h3 className="text-xl font-black text-[#101633]">Endpoints y Estándares Oficiales</h3>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <p className="font-mono text-xs font-bold text-[#0047FF]">POST https://javrelstudio.online/mcp</p>
                  <p className="text-xs">Servidor MCP remoto (JSON-RPC 2.0) con autenticación <code className="font-mono">Authorization: Bearer &lt;API_KEY&gt;</code>.</p>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <p className="font-mono text-xs font-bold text-[#7028FF]">GET https://javrelstudio.online/api/public/catalog</p>
                  <p className="text-xs">Resumen público de plantillas y skills certificados disponibles en Cloudflare D1.</p>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                  <p className="font-bold text-xs text-[#101633]">Skills clave para agentes:</p>
                  <ul className="list-disc pl-5 text-xs space-y-1">
                    <li><code className="font-mono font-bold">visual-search-webp-pipeline</code>: Buscador Visual Pro (Unsplash + Pixabay sin scraping/Openverse), proxy CORS Pexels, WebP contain en canvas y regla UI <code className="font-mono">object-contain</code>.</li>
                    <li><code className="font-mono font-bold">cloudflare-d1-r2-scaffold</code>: Arquitectura Worker + Assets + D1 + R2.</li>
                    <li><code className="font-mono font-bold">frontend-design</code>: Dirección visual Awwwards + Tailwind CSS v4.</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-lg font-black text-[#101633]">Probar API en Vivo</h3>
                    <p className="text-xs font-mono text-[#52617F]">GET /api/public/catalog</p>
                  </div>
                  <button
                    type="button"
                    onClick={runLivePlayground}
                    disabled={playgroundLoading}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0047FF] hover:bg-[#0037CC] text-white text-xs font-bold transition-all disabled:opacity-60"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{playgroundLoading ? 'Consultando...' : 'Ejecutar Request'}</span>
                  </button>
                </div>

                <pre className="flex-1 overflow-auto rounded-2xl bg-[#0B1120] text-emerald-300 p-4 text-xs font-mono leading-relaxed border border-slate-800 max-h-[340px]">
                  <code>{playgroundOutput || '// Haz clic en "Ejecutar Request" para consultar el Edge Worker...'}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
