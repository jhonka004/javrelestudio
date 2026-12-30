/**
 * BrowserPreviewCard.jsx
 * ─────────────────────────────────────────────────────────────────
 * Panel de cristal 3D Glassmorphism Ultra Premium (2 columnas en desktop, 1 en móvil):
 *  - Cabecera superior: badge glass de categoría/dominio + estado Online / Stack ↻.
 *  - Columna izquierda (~56%): vista previa protagonista con captura real .webp,
 *    perspectiva 3D sutil, pedestal/halo radial azul-violeta y emblema 3D flotante.
 *  - Columna derecha (~44%): título #0f172a, subtítulo degradado azul→violeta,
 *    descripción breve, 3 características con check circular azul y botón 3D
 *    "Explorar plataforma →".
 *  - Cara trasera (Flip 3D) preservada con ficha técnica y stack completo.
 */

import { useRef, useState, useCallback, useEffect } from 'react'
import { Check, ArrowRight, Cloud, ShoppingBag, Sparkles, Cpu, Gem, Footprints, Utensils, Smartphone } from 'lucide-react'
import ProjectDecor3D from './ProjectDecor3D'

const TAG_ICONS = {
  comercia: Cloud,
  javrelstore: ShoppingBag,
  evora: Sparkles,
  clones: Cpu,
  green: Gem,
  realpe: Footprints,
  mrpollo: Utensils,
  jrcellcity: Smartphone,
}

const ACCENT_COLORS = {
  comercia: { pillText: '#2563eb', glow: 'rgba(37, 99, 235, 0.24)', halo: 'rgba(56, 189, 248, 0.28)' },
  javrelstore: { pillText: '#4f46e5', glow: 'rgba(79, 70, 229, 0.24)', halo: 'rgba(99, 102, 241, 0.28)' },
  evora: { pillText: '#7c3aed', glow: 'rgba(124, 58, 237, 0.24)', halo: 'rgba(168, 85, 247, 0.26)' },
  clones: { pillText: '#2563eb', glow: 'rgba(37, 99, 235, 0.24)', halo: 'rgba(99, 102, 241, 0.26)' },
  green: { pillText: '#059669', glow: 'rgba(16, 185, 129, 0.24)', halo: 'rgba(16, 185, 129, 0.24)' },
  realpe: { pillText: '#2563eb', glow: 'rgba(37, 99, 235, 0.22)', halo: 'rgba(56, 189, 248, 0.28)' },
  mrpollo: { pillText: '#d97706', glow: 'rgba(245, 158, 11, 0.24)', halo: 'rgba(251, 191, 36, 0.26)' },
  jrcellcity: { pillText: '#6d28d9', glow: 'rgba(109, 40, 217, 0.24)', halo: 'rgba(139, 92, 246, 0.26)' },
}

export default function BrowserPreviewCard({ project, index = 0 }) {
  const {
    name,
    subtitle,
    desc,
    url,
    tag,
    previewId,
    techStack = [],
    features = [],
    specs = [],
  } = project

  const accent = ACCENT_COLORS[previewId] || ACCENT_COLORS.comercia
  const TagIcon = TAG_ICONS[previewId] || Cloud
  const host = url.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const keyFeatures = (features.length > 0 ? features : specs).slice(0, 3)

  const cardRef = useRef(null)
  const rafRef = useRef(0)
  const [imgError, setImgError] = useState(false)
  const [isFlipped, setIsFlipped] = useState(false)

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const handleMouseMove = useCallback((e) => {
    if (isFlipped) return
    if (window.matchMedia && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches)) {
      return
    }
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * 5.5
    const ry = (px - 0.5) * 5.5

    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
      el.style.setProperty('--glare', '1')
    })
  }, [isFlipped])

  const handleMouseLeave = useCallback(() => {
    const el = cardRef.current
    if (!el) return
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
      el.style.setProperty('--glare', '0')
    })
  }, [])

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="reveal project-card-shell group relative h-full"
      style={{
        transitionDelay: `${index * 55}ms`,
        '--rx': '0deg',
        '--ry': '0deg',
        '--gx': '50%',
        '--gy': '50%',
        '--glare': '0',
      }}
    >
      {/* Contenedor 3D Tilt + Flip */}
      <div
        className="relative w-full h-full transition-transform duration-400 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transitionDuration: '420ms',
          transform: isFlipped
            ? 'rotateY(180deg)'
            : 'rotateX(var(--rx)) rotateY(var(--ry))',
        }}
      >
        {/* ═══════════════════════════════════════════════════════════
            CARA FRONTAL: Panel Glassmorphism 3D de 2 columnas
           ═══════════════════════════════════════════════════════════ */}
        <div
          className="project-glass-panel w-full h-full overflow-hidden p-4 sm:p-5 lg:p-6 flex flex-col gap-4"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {/* Luz ambiental interna sutil en base de la tarjeta */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[26px]"
            style={{
              background: `radial-gradient(ellipse 65% 60% at 24% 78%, ${accent.halo}, transparent 68%), radial-gradient(ellipse 50% 50% at 92% 14%, rgba(124, 58, 237, 0.08), transparent 65%)`,
            }}
            aria-hidden="true"
          />

          {/* Brillo especular interactivo que sigue el cursor */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[26px] transition-opacity duration-300"
            style={{
              opacity: 'var(--glare)',
              background: `radial-gradient(380px circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.48), ${accent.glow} 38%, transparent 72%)`,
              zIndex: 2,
            }}
            aria-hidden="true"
          />

          {/* CABECERA SUPERIOR: Badge glass categoría/dominio + Estado Online / Stack */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span
              className="glass-pill-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide max-w-[68%]"
              style={{ color: accent.pillText }}
            >
              <TagIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tag}</span>
              <span className="hidden sm:inline text-slate-400 font-normal">·</span>
              <span className="hidden sm:inline font-mono text-[10px] text-slate-500 font-medium truncate">
                {host}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setIsFlipped(true)}
              className="glass-pill-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold text-[#0f172a] hover:scale-105 active:scale-95 transition-transform shrink-0"
              title="Ver ficha técnica y stack"
              aria-label={`Ver ficha técnica de ${name}`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]" />
              <span>Online</span>
              <span className="text-slate-400 text-[10px] font-mono">↻</span>
            </button>
          </div>

          {/* CUERPO 2 COLUMNAS: Izquierda ~56% (Preview 3D) | Derecha ~44% (Info) */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-[56%_minmax(0,1fr)] gap-5 lg:gap-6 items-center my-auto">

            {/* COLUMNA IZQUIERDA: Vista previa protagonista con perspectiva 3D y pedestal */}
            <div className="preview-stage-3d relative pt-1 pb-7 pl-2 sm:pl-3">
              {/* Halo y pedestal radial azul-violeta en la base */}
              <div className="preview-halo" aria-hidden="true" />
              <div className="preview-pedestal" aria-hidden="true" />

              {/* Marco 3D sutil del dispositivo */}
              <div className="preview-device-3d relative z-10">
                {/* Barra minimalista de navegador */}
                <div className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/95 rounded-t-[13px] border-b border-white/10">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                    <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                    <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                  </div>
                  <span className="font-mono text-[9px] text-slate-300/90 truncate max-w-[140px]">
                    {host}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>

                {/* Captura real protagonista sin deformación */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-b-[13px] bg-slate-100">
                  {!imgError ? (
                    <img
                      src={`/previews/${previewId}.webp`}
                      alt={`Vista previa real de ${name}`}
                      width={1440}
                      height={900}
                      loading="lazy"
                      decoding="async"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-4 bg-gradient-to-br from-white via-blue-50 to-violet-50">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-[#0f172a] bg-white/90 px-2 py-0.5 rounded border border-blue-100">
                          {host}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-600 font-semibold">● Online</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-lg bg-white/90 p-2 border border-blue-100">
                          <div className="text-[9px] text-slate-400">UPTIME</div>
                          <div className="text-sm font-black text-[#0f172a]">99.9%</div>
                        </div>
                        <div className="rounded-lg bg-white/90 p-2 border border-blue-100">
                          <div className="text-[9px] text-slate-400">CORE</div>
                          <div className="text-sm font-black text-[#2563eb] truncate">{techStack[0] || 'React'}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reflejo sutil de cristal sobre borde superior de la captura */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/22 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Emblema 3D decorativo flotando suavemente sobre el pedestal */}
              <div
                className="absolute -bottom-0.5 -left-1 sm:left-0 z-20 scale-[0.88] sm:scale-95 origin-bottom-left transition-transform duration-400 ease-out group-hover:-translate-y-1.5 group-hover:scale-100"
                aria-hidden="true"
              >
                <ProjectDecor3D previewId={previewId} />
              </div>
            </div>

            {/* COLUMNA DERECHA: Información escaneable y CTA 3D */}
            <div className="flex flex-col justify-between gap-3.5 min-w-0">
              <div className="space-y-1.5">
                <h3 className="text-xl sm:text-[22px] font-black text-[#0f172a] leading-tight tracking-tight">
                  {name}
                </h3>
                {subtitle && (
                  <p className="subtitle-gradient-3d text-sm font-extrabold leading-snug">
                    {subtitle}
                  </p>
                )}
                <p className="text-[13px] text-[#475569] leading-relaxed pt-0.5">
                  {desc}
                </p>
              </div>

              {/* Lista de 3 características clave con check circular azul */}
              <ul className="space-y-1.5">
                {keyFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-[12.5px] font-medium text-[#1e293b]">
                    <span
                      className="w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0 text-white shadow-[0_3px_8px_-2px_rgba(37,99,235,0.55)]"
                      style={{ background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)' }}
                      aria-hidden="true"
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <span className="truncate">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Botón principal 3D con degradado azul eléctrico → violeta */}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-explore-3d inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-full font-bold text-xs sm:text-[13px] text-white mt-0.5"
              >
                <span className="relative z-10">Explorar plataforma</span>
                <ArrowRight className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════
            CARA TRASERA (Flip 3D): Ficha Técnica & Stack completo
           ═══════════════════════════════════════════════════════════ */}
        <div
          className="project-glass-panel absolute inset-0 w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-6"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-2 mb-4 pb-3 border-b border-slate-200/80">
              <div className="min-w-0">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest subtitle-gradient-3d">
                  Ficha Técnica · Stack
                </span>
                <h4 className="text-xl font-black text-[#0f172a] truncate">{name}</h4>
                <p className="font-mono text-[11px] text-slate-500 truncate">{host}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsFlipped(false)}
                className="glass-pill-badge px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold text-[#0f172a] hover:scale-105 active:scale-95 transition-transform shrink-0"
              >
                ← Vista previa
              </button>
            </div>

            <p className="text-sm text-[#475569] leading-relaxed mb-4">
              {desc}
            </p>

            <div className="mb-4">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2">
                Stack Principal
              </div>
              <div className="flex flex-wrap gap-1.5">
                {techStack.map((tech) => (
                  <span
                    key={tech}
                    className="glass-pill-badge px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold text-[#0f172a]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {specs.length > 0 && (
              <ul className="space-y-1.5">
                {specs.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs font-medium text-[#1e293b]">
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-white"
                      style={{ background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)' }}
                      aria-hidden="true"
                    >
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-explore-3d relative z-10 inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm text-white"
          >
            <span className="relative z-10">Abrir {host}</span>
            <ArrowRight className="relative z-10 w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  )
}
