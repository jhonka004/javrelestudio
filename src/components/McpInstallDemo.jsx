/**
 * McpInstallDemo.jsx — Demo interactiva compacta de instalación MCP (CSS/JS puro)
 * Integrada dentro de la ventana principal 3D de McpSaasSection.jsx con alto contraste.
 */
import { useEffect, useState } from 'react'
import { Copy, Check, Play, Pause, RotateCcw, Terminal } from 'lucide-react'

const HARNESS_MODES = {
  antigravity: {
    id: 'antigravity',
    label: 'Antigravity',
    fileTab: 'mcp_config.json',
    buttonLabel: 'Copiar',
    commandPrompt: 'agy mcp reload --verify javrel-studio',
    logs: [
      '[✓] Connected to javrelstudio.online/mcp',
      '[✓] Bearer token verified · Plan Max',
      '[✓] Tools loaded: web_image_search, deploy_scaffold, instalar_skill',
    ],
  },
  claudecode: {
    id: 'claudecode',
    label: 'Claude Code',
    fileTab: 'zsh',
    buttonLabel: 'Copiar',
    commandPrompt: 'claude mcp add javrel-studio --transport http https://javrelstudio.online/mcp',
    logs: [
      '[✓] Added HTTP MCP server "javrel-studio"',
      '[✓] Connected to javrelstudio.online/mcp',
      '[✓] Tools loaded: buscar_plantillas, web_image_search, deploy_scaffold',
    ],
  },
}

export default function McpInstallDemo({ onHarnessSwitch } = {}) {
  const [harness, setHarness] = useState('antigravity')
  const [isPlaying, setIsPlaying] = useState(true)
  const [step, setStep] = useState(0)

  const mode = HARNESS_MODES[harness]

  useEffect(() => {
    if (!isPlaying) return
    const delays = [450, 600, 450, 650, 600, 380, 380, 420, 1900]
    const timer = window.setTimeout(() => {
      setStep((prev) => (prev + 1) % 9)
    }, delays[step] ?? 550)
    return () => window.clearTimeout(timer)
  }, [isPlaying, step, harness])

  const handleSwitchHarness = (next) => {
    setHarness(next)
    setStep(0)
    onHarnessSwitch?.(next)
  }

  const cursorPos = (() => {
    if (step === 0) return { x: '18%', y: '78%' }
    if (step === 1 || step === 2) return { x: '32%', y: '22%' }
    if (step === 3) return { x: '64%', y: '34%' }
    return { x: '76%', y: '56%' }
  })()

  const isCopiedState = step >= 2 && step <= 4
  const showRipple = step === 2
  const showPasted = step >= 4
  const visibleLogsCount = step >= 5 ? Math.min(step - 4, mode.logs.length) : 0

  return (
    <div className="relative rounded-2xl bg-[#0B1120]/90 border border-white/20 p-3.5 sm:p-4 overflow-hidden shadow-inner">
      {/* Controles superiores */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/15">
        <div className="inline-flex p-0.5 rounded-full bg-white/10 border border-white/15">
          {Object.values(HARNESS_MODES).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSwitchHarness(m.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                harness === m.id
                  ? 'bg-white text-[#101633] shadow-sm'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pausar demo' : 'Reproducir demo'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-colors"
          >
            {isPlaying ? <Pause className="w-3 h-3 text-cyan-300" /> : <Play className="w-3 h-3 text-cyan-300" />}
            <span>{isPlaying ? 'Pausar' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => setStep(0)}
            aria-label="Reiniciar demo"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border border-white/15 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Mini flujo: Config -> Terminal */}
      <div className="grid sm:grid-cols-12 gap-3 items-stretch">
        {/* Tarjeta origen con botón Copiar */}
        <div className="sm:col-span-5 rounded-xl bg-white/10 border border-white/15 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15">
            <span className="text-[11px] font-mono text-cyan-300 font-semibold">{mode.fileTab}</span>
            <div className="relative">
              {showRipple && (
                <span
                  className="absolute inset-0 -m-1 rounded-lg border-2 border-cyan-300 animate-ping pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                  isCopiedState
                    ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/60 scale-95'
                    : 'bg-cyan-400/20 text-cyan-200 border border-cyan-300/40'
                }`}
              >
                {isCopiedState ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{isCopiedState ? '¡Copiado!' : mode.buttonLabel}</span>
              </span>
            </div>
          </div>

          <pre className="text-[11px] font-mono text-slate-100 leading-relaxed whitespace-pre-wrap">
            <code>
              <span className="text-sky-300">"serverUrl"</span>: <span className="text-emerald-300">"javrelstudio.online/mcp"</span>
              {'\n'}
              <span className="text-sky-300">"Authorization"</span>: <span className="text-violet-300">"Bearer jv_live_••"</span>
            </code>
          </pre>
        </div>

        {/* Terminal simulada */}
        <div className="sm:col-span-7 rounded-xl bg-[#070B14] border border-white/15 p-3 flex flex-col justify-between min-h-[145px]">
          <div className="font-mono text-[11px] space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-300 pb-1.5 mb-1.5 border-b border-white/10">
              <Terminal className="w-3 h-3 text-cyan-300 shrink-0" />
              <span className="text-slate-200 font-semibold">{mode.label} CLI</span>
              <span className={`ml-auto text-[10px] ${visibleLogsCount > 0 ? 'text-emerald-300' : 'text-slate-400'}`}>
                {visibleLogsCount > 0 ? '● ONLINE' : '○ READY'}
              </span>
            </div>

            <div className="flex items-start gap-1.5 text-white">
              <span className="text-cyan-300 font-bold shrink-0">$</span>
              {showPasted ? (
                <span className="text-slate-100 break-all">{mode.commandPrompt}</span>
              ) : (
                <span className="inline-block w-2 h-3.5 bg-cyan-300 animate-pulse mt-0.5" />
              )}
            </div>

            <div className="space-y-1 pt-1">
              {mode.logs.slice(0, visibleLogsCount).map((line) => (
                <div key={line} className="text-emerald-300 leading-snug">
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cursor animado */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-20 transition-all duration-500 ease-out hidden sm:block"
        style={{
          left: cursorPos.x,
          top: cursorPos.y,
          transform: step === 2 ? 'scale(0.85)' : 'scale(1)',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="drop-shadow-[0_4px_10px_rgba(6,182,212,0.75)]">
          <path
            d="M4 3L19 10.5L12.5 13L10 19.5L4 3Z"
            fill="#FFFFFF"
            stroke="#2563EB"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}
