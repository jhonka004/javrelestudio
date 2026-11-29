/**
 * ElasticSideMenu.jsx
 * ─────────────────────────────────────────────────────────────────
 * Borde lateral orgánico y ondulado fijo en el margen derecho +
 * Control funcional inteligente de Scroll Rápido:
 *  - Al hacer clic:
 *      · Si el usuario está arriba (scrollY < 320px), baja suavemente a la siguiente sección.
 *      · Si ya bajó (scrollY >= 320px), sube suavemente al inicio de la página.
 *  - Al arrastrar verticalmente (mouse o touch):
 *      · Desplaza la página proporcionalmente en tiempo real por todo el documento.
 *  - Posición vertical acotada (18% - 72%) para no chocar nunca con el Asistente IA.
 */
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp, ArrowDown } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

const SECTION_IDS = ['hero', 'portfolio', 'services', 'lab', 'contact']

export default function ElasticSideMenu() {
  const pathRef = useRef(null)
  const triggerBtnRef = useRef(null)
  const draggingRef = useRef(false)
  const dragMovedRef = useRef(false)
  const startYRef = useRef(0)

  const [isScrolledDown, setIsScrolledDown] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)

  useEffect(() => {
    const pathEl = pathRef.current
    const btnEl = triggerBtnRef.current
    if (!pathEl) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const state = {
      scrollVel: 0,
      targetVel: 0,
      cursorY: 0.45,
      targetCursorY: 0.45,
      hoverPull: 0,
      targetHoverPull: 0,
      phase: 0,
    }

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const vel = gsap.utils.clamp(-1800, 1800, self.getVelocity())
        state.targetVel = vel / 1800
        const sy = window.scrollY
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        setIsScrolledDown(sy >= 320)
        setScrollPct(Math.round((sy / maxScroll) * 100))
      },
    })

    const onPointerMove = (e) => {
      const vw = window.innerWidth || 1
      const vh = window.innerHeight || 1
      state.targetCursorY = gsap.utils.clamp(0.18, 0.72, e.clientY / vh)

      const distFromRight = vw - e.clientX
      state.targetHoverPull = distFromRight < 150
        ? gsap.utils.clamp(0, 1, (150 - distFromRight) / 150)
        : 0

      // Arrastre vertical para scroll rápido por toda la página
      if (draggingRef.current) {
        if (Math.abs(e.clientY - startYRef.current) > 5) {
          dragMovedRef.current = true
        }
        const ratio = gsap.utils.clamp(0, 1, (e.clientY - vh * 0.14) / (vh * 0.62))
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)
        window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' })
      }
    }

    const onPointerUp = () => {
      draggingRef.current = false
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })

    const renderTick = () => {
      if (!prefersReduced) state.phase += 0.035
      state.targetVel *= 0.9
      state.scrollVel += (state.targetVel - state.scrollVel) * 0.14
      state.cursorY += (state.targetCursorY - state.cursorY) * 0.12
      state.hoverPull += (state.targetHoverPull - state.hoverPull) * 0.14

      const H = 1000
      const R = 120
      const baseStrip = 10

      const cy = state.cursorY * H
      const pull = 28 + state.hoverPull * 38 + Math.abs(state.scrollVel) * 24
      const skew = state.scrollVel * 110
      const wave = prefersReduced ? 0 : Math.sin(state.phase) * 3.5

      const topX = R - baseStrip + wave * 0.4
      const botX = R - baseStrip - wave * 0.4
      const peakX = Math.max(18, R - baseStrip - pull)

      const y1 = Math.max(40, cy - 170 + skew * 0.45)
      const y2 = Math.min(H - 40, cy + 170 + skew * 0.45)

      const d = [
        `M ${R} 0`,
        `L ${topX.toFixed(1)} 0`,
        `C ${(topX - Math.abs(state.scrollVel) * 14).toFixed(1)} ${(y1 * 0.55).toFixed(1)},`,
        `  ${topX.toFixed(1)} ${(y1 - 45).toFixed(1)},`,
        `  ${(topX - pull * 0.32).toFixed(1)} ${(y1 + 20).toFixed(1)}`,
        `C ${peakX.toFixed(1)} ${(cy - 75 + skew * 0.2).toFixed(1)},`,
        `  ${peakX.toFixed(1)} ${(cy + 75 + skew * 0.2).toFixed(1)},`,
        `  ${(botX - pull * 0.32).toFixed(1)} ${(y2 - 20).toFixed(1)}`,
        `C ${botX.toFixed(1)} ${(y2 + 45).toFixed(1)},`,
        `  ${(botX - Math.abs(state.scrollVel) * 14).toFixed(1)} ${(y2 + (H - y2) * 0.45).toFixed(1)},`,
        `  ${botX.toFixed(1)} ${H}`,
        `L ${R} ${H}`,
        'Z',
      ].join(' ')

      pathEl.setAttribute('d', d)

      if (btnEl && !draggingRef.current) {
        const pct = gsap.utils.clamp(18, 72, (cy / H) * 100)
        btnEl.style.top = `${pct}%`
        btnEl.style.transform = `translate3d(${(-state.hoverPull * 10).toFixed(1)}px, -50%, 0)`
      }
    }

    gsap.ticker.add(renderTick)

    return () => {
      gsap.ticker.remove(renderTick)
      st.kill()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  const handlePointerDown = (e) => {
    draggingRef.current = true
    dragMovedRef.current = false
    startYRef.current = e.clientY
  }

  const handleSmartScroll = () => {
    // Si el usuario arrastró el botón, no disparar el clic de salto
    if (dragMovedRef.current) {
      dragMovedRef.current = false
      return
    }

    if (window.scrollY >= 320) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // Buscar la siguiente sección debajo del viewport actual
    const nextEl = SECTION_IDS
      .map(id => document.getElementById(id))
      .find(el => el && el.getBoundingClientRect().top > 120)

    if (nextEl) {
      nextEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' })
    }
  }

  return (
    <aside
      aria-label="Control lateral de desplazamiento rápido"
      className="fixed top-0 right-0 h-screen w-[76px] sm:w-[92px] z-40 pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 120 1000"
        preserveAspectRatio="none"
        className="w-full h-full block drop-shadow-[-6px_0_18px_rgba(0,107,255,0.22)]"
      >
        <defs>
          <linearGradient id="elasticSideGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00D9FF" />
            <stop offset="50%" stopColor="#006BFF" />
            <stop offset="100%" stopColor="#7028FF" />
          </linearGradient>
        </defs>
        <path
          ref={pathRef}
          d="M 120 0 L 110 0 L 110 1000 L 120 1000 Z"
          fill="url(#elasticSideGrad)"
        />
      </svg>

      {/* Botón circular funcional: clic = subir/bajar suave, arrastrar = scroll rápido */}
      <button
        ref={triggerBtnRef}
        type="button"
        onPointerDown={handlePointerDown}
        onClick={handleSmartScroll}
        title={
          isScrolledDown
            ? `Volver arriba (${scrollPct}% recorrido · Arrastra para desplazarte)`
            : 'Bajar a la siguiente sección (o arrastra para desplazarte)'
        }
        aria-label={isScrolledDown ? 'Subir al inicio de la página' : 'Bajar a la siguiente sección'}
        style={{ top: '45%', touchAction: 'none' }}
        className="group pointer-events-auto absolute right-2 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md text-[#101633] shadow-[0_10px_25px_-5px_rgba(0,107,255,0.35)] border border-blue-200/80 flex flex-col items-center justify-center hover:scale-110 hover:text-[#006BFF] hover:border-[#006BFF]/50 active:scale-95 transition-all duration-200 cursor-grab active:cursor-grabbing"
      >
        {isScrolledDown ? (
          <ArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" strokeWidth={2.4} />
        ) : (
          <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" strokeWidth={2.4} />
        )}
        <span className="text-[8px] font-mono font-bold leading-none mt-0.5 opacity-75">
          {isScrolledDown ? 'TOP' : 'IR'}
        </span>
      </button>
    </aside>
  )
}
