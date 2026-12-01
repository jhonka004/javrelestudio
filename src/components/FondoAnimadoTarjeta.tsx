/**
 * FondoAnimadoTarjeta.tsx — Fondo animado aislado para /tarjeta
 * Capa 1: HTML5 Canvas 60 FPS (partículas, conexiones, cubos geométricos y destellos)
 * Capa 2: Ondas líquidas SVG superior/inferior + Orbes aurora (GPU translate3d)
 */
import { useEffect, useRef } from 'react'

interface NodeParticle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  color: string
  alpha: number
  phase: number
}

interface GeoShape {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  angle: number
  vAngle: number
  color: string
  kind: 'cube' | 'sparkle'
}

const PALETTE = ['#38BDF8', '#00E5FF', '#A855F7', '#0066FF']

export default function FondoAnimadoTarjeta() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const isMobile = width < 768
    const nodeCount = isMobile ? 28 : 52
    const shapeCount = isMobile ? 8 : 14
    const maxDist = isMobile ? 115 : 145

    const nodes: NodeParticle[] = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.6 + Math.random() * 2.2,
      color: PALETTE[i % PALETTE.length],
      alpha: 0.4 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }))

    const shapes: GeoShape[] = Array.from({ length: shapeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.25,
      size: 9 + Math.random() * 11,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.012,
      color: PALETTE[i % 3],
      kind: i % 2 === 0 ? 'cube' : 'sparkle',
    }))

    let frame = 0

    const drawFrame = () => {
      frame += 1
      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, width, height)

      // Actualizar y dibujar nodos
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        if (!reducedMotion) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < -10) n.x = width + 10
          else if (n.x > width + 10) n.x = -10
          if (n.y < -10) n.y = height + 10
          else if (n.y > height + 10) n.y = -10
        }

        // Conexiones sutiles entre nodos cercanos
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j]
          const dx = n.x - m.x
          const dy = n.y - m.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDist * maxDist) {
            const dist = Math.sqrt(distSq)
            const lineAlpha = (1 - dist / maxDist) * 0.22
            ctx.strokeStyle =
              i % 2 === 0
                ? `rgba(56, 189, 248, ${lineAlpha})`
                : `rgba(168, 85, 247, ${lineAlpha})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(m.x, m.y)
            ctx.stroke()
          }
        }

        // Nodo luminoso
        const pulse = 0.75 + Math.sin(frame * 0.03 + n.phase) * 0.25
        ctx.globalAlpha = n.alpha * pulse
        ctx.fillStyle = n.color
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Cubos y destellos geométricos minimalistas
      for (const s of shapes) {
        if (!reducedMotion) {
          s.x += s.vx
          s.y += s.vy
          s.angle += s.vAngle
          if (s.y < -30) {
            s.y = height + 30
            s.x = Math.random() * width
          }
          if (s.x < -30) s.x = width + 30
          else if (s.x > width + 30) s.x = -30
        }

        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.angle)
        ctx.globalAlpha = 0.28
        ctx.strokeStyle = s.color
        ctx.fillStyle = s.color
        ctx.lineWidth = 1.3

        if (s.kind === 'cube') {
          const half = s.size / 2
          ctx.strokeRect(-half, -half, s.size, s.size)
          ctx.globalAlpha = 0.1
          ctx.fillRect(-half, -half, s.size, s.size)
        } else {
          // Destello de 4 puntas
          const arm = s.size * 0.55
          ctx.beginPath()
          ctx.moveTo(0, -arm)
          ctx.lineTo(arm * 0.22, -arm * 0.22)
          ctx.lineTo(arm, 0)
          ctx.lineTo(arm * 0.22, arm * 0.22)
          ctx.lineTo(0, arm)
          ctx.lineTo(-arm * 0.22, arm * 0.22)
          ctx.lineTo(-arm, 0)
          ctx.lineTo(-arm * 0.22, -arm * 0.22)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }

      ctx.restore()

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    drawFrame()

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #F8FAFF 0%, #EEF2FF 50%, #F4F8FF 100%)',
      }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes fondoWaveTop {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(-4%, 6px, 0); }
        }
        @keyframes fondoWaveBot {
          0%, 100% { transform: translate3d(-3%, 0, 0); }
          50% { transform: translate3d(3%, -6px, 0); }
        }
        @keyframes fondoOrbFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(18px, -18px, 0); }
        }
        .fondo-wave-top { animation: fondoWaveTop 16s ease-in-out infinite; will-change: transform; }
        .fondo-wave-bot { animation: fondoWaveBot 20s ease-in-out infinite; will-change: transform; }
        .fondo-orb { animation: fondoOrbFloat 11s ease-in-out infinite; will-change: transform; }
      `}</style>

      {/* Capa 2A: Orbes Aurora */}
      <div
        className="fondo-orb absolute -top-28 -left-24 w-[440px] h-[440px] rounded-full blur-3xl opacity-45"
        style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
      />
      <div
        className="fondo-orb absolute top-1/3 -right-28 w-[480px] h-[480px] rounded-full blur-3xl opacity-35"
        style={{
          background: 'radial-gradient(circle, #A855F7 0%, transparent 70%)',
          animationDelay: '-4s',
        }}
      />
      <div
        className="fondo-orb absolute -bottom-24 left-1/4 w-[420px] h-[420px] rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, #00E5FF 0%, transparent 70%)',
          animationDelay: '-7s',
        }}
      />

      {/* Capa 2B: Ondas Líquidas SVG Superior */}
      <div className="absolute inset-x-0 top-0 h-28 sm:h-36 overflow-hidden">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[112%] h-full fondo-wave-top">
          <path
            d="M0,45 C300,105 600,10 920,65 C1150,105 1320,30 1440,55 L1440,0 L0,0 Z"
            fill="rgba(56, 189, 248, 0.14)"
          />
        </svg>
      </div>

      {/* Capa 1: Canvas HTML5 Partículas, Nodos y Cubos */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Capa 2C: Ondas Líquidas SVG Inferior */}
      <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 overflow-hidden">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[112%] h-full fondo-wave-bot">
          <path
            d="M0,70 C280,15 580,115 900,52 C1160,8 1310,85 1440,48 L1440,120 L0,120 Z"
            fill="rgba(168, 85, 247, 0.12)"
          />
        </svg>
      </div>
    </div>
  )
}
