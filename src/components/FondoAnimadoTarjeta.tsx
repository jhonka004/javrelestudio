/**
 * FondoAnimadoTarjeta.tsx — Fondo animado aislado para /tarjeta (60 FPS)
 * - z-0 sobre body (#F5F8FF), debajo del contenido (z-10)
 * - Canvas limitado a 28 partículas móvil / 50 escritorio, dpr <= 1.5
 * - Pausa automática en visibilitychange (ahorro de batería/GPU)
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

const PALETTE = ['#0066FF', '#00E5FF', '#7C3AED']

export default function FondoAnimadoTarjeta() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let rafId = 0
    let running = !document.hidden

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const isMobile = width < 768
    const nodeCount = isMobile ? 28 : 50
    const shapeCount = isMobile ? 8 : 14
    const maxDist = isMobile ? 125 : 155
    const maxDistSq = maxDist * maxDist

    const nodes: NodeParticle[] = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: 2 + Math.random() * 2.4,
      color: PALETTE[i % PALETTE.length],
      alpha: 0.45 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
    }))

    const shapes: GeoShape[] = Array.from({ length: shapeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.22 - Math.random() * 0.28,
      size: 11 + Math.random() * 12,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.015,
      color: PALETTE[i % PALETTE.length],
      kind: i % 2 === 0 ? 'cube' : 'sparkle',
    }))

    let frame = 0

    const drawFrame = () => {
      if (!running) {
        rafId = 0
        return
      }

      frame += 1
      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, width, height)

      // 1. Partículas y líneas de conexión
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        n.x += n.vx
        n.y += n.vy
        if (n.x < -12) n.x = width + 12
        else if (n.x > width + 12) n.x = -12
        if (n.y < -12) n.y = height + 12
        else if (n.y > height + 12) n.y = -12

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j]
          const dx = n.x - m.x
          const dy = n.y - m.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDistSq) {
            const ratio = 1 - Math.sqrt(distSq) / maxDist
            const lineAlpha = ratio * 0.42
            ctx.strokeStyle =
              i % 3 === 0
                ? `rgba(0, 102, 255, ${lineAlpha})`
                : i % 3 === 1
                ? `rgba(0, 229, 255, ${lineAlpha})`
                : `rgba(124, 58, 237, ${lineAlpha})`
            ctx.lineWidth = 1.15
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(m.x, m.y)
            ctx.stroke()
          }
        }

        const pulse = 0.78 + Math.sin(frame * 0.035 + n.phase) * 0.22
        ctx.globalAlpha = n.alpha * pulse
        ctx.fillStyle = n.color
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 2. Cubos rotatorios y destellos geométricos
      for (const s of shapes) {
        s.x += s.vx
        s.y += s.vy
        s.angle += s.vAngle
        if (s.y < -32) {
          s.y = height + 32
          s.x = Math.random() * width
        }
        if (s.x < -32) s.x = width + 32
        else if (s.x > width + 32) s.x = -32

        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.angle)
        ctx.strokeStyle = s.color
        ctx.fillStyle = s.color
        ctx.lineWidth = 1.6

        if (s.kind === 'cube') {
          const half = s.size / 2
          ctx.globalAlpha = 0.48
          ctx.strokeRect(-half, -half, s.size, s.size)
          ctx.globalAlpha = 0.16
          ctx.fillRect(-half, -half, s.size, s.size)
        } else {
          const arm = s.size * 0.6
          ctx.globalAlpha = 0.55
          ctx.beginPath()
          ctx.moveTo(0, -arm)
          ctx.lineTo(arm * 0.24, -arm * 0.24)
          ctx.lineTo(arm, 0)
          ctx.lineTo(arm * 0.24, arm * 0.24)
          ctx.lineTo(0, arm)
          ctx.lineTo(-arm * 0.24, arm * 0.24)
          ctx.lineTo(-arm, 0)
          ctx.lineTo(-arm * 0.24, -arm * 0.24)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }

      ctx.restore()
      rafId = window.requestAnimationFrame(drawFrame)
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        running = false
        if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      } else if (!running) {
        running = true
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    if (running) {
      rafId = window.requestAnimationFrame(drawFrame)
    }

    return () => {
      running = false
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #F8FAFF 0%, #EEF2FF 50%, #F4F8FF 100%)',
      }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes fondoWaveTop {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(-4%, 8px, 0); }
        }
        @keyframes fondoWaveBot {
          0%, 100% { transform: translate3d(-3%, 0, 0); }
          50% { transform: translate3d(3%, -8px, 0); }
        }
        @keyframes fondoOrbFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(20px, -20px, 0); }
        }
        .fondo-wave-top { animation: fondoWaveTop 15s ease-in-out infinite; will-change: transform; }
        .fondo-wave-bot { animation: fondoWaveBot 18s ease-in-out infinite; will-change: transform; }
        .fondo-orb { animation: fondoOrbFloat 11s ease-in-out infinite; will-change: transform; }
      `}</style>

      {/* Orbes Aurora */}
      <div
        className="fondo-orb absolute -top-28 -left-24 w-[440px] h-[440px] rounded-full blur-3xl opacity-50"
        style={{ background: 'radial-gradient(circle, #00E5FF 0%, transparent 70%)' }}
      />
      <div
        className="fondo-orb absolute top-1/3 -right-28 w-[480px] h-[480px] rounded-full blur-3xl opacity-40"
        style={{
          background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)',
          animationDelay: '-4s',
        }}
      />
      <div
        className="fondo-orb absolute -bottom-24 left-1/4 w-[420px] h-[420px] rounded-full blur-3xl opacity-35"
        style={{
          background: 'radial-gradient(circle, #0066FF 0%, transparent 70%)',
          animationDelay: '-7s',
        }}
      />

      {/* Ondas Líquidas SVG Superior */}
      <div className="absolute inset-x-0 top-0 h-28 sm:h-36 overflow-hidden">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[112%] h-full fondo-wave-top">
          <path
            d="M0,45 C300,105 600,10 920,65 C1150,105 1320,30 1440,55 L1440,0 L0,0 Z"
            fill="rgba(0, 102, 255, 0.20)"
          />
        </svg>
      </div>

      {/* Canvas HTML5 Partículas, Nodos y Cubos */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Ondas Líquidas SVG Inferior */}
      <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 overflow-hidden">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-[112%] h-full fondo-wave-bot">
          <path
            d="M0,70 C280,15 580,115 900,52 C1160,8 1310,85 1440,48 L1440,120 L0,120 Z"
            fill="rgba(124, 58, 237, 0.22)"
          />
        </svg>
      </div>
    </div>
  )
}
