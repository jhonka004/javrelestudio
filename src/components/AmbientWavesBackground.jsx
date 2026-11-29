/**
 * AmbientWavesBackground.jsx
 * Fondo global continuo con:
 *  - Ondas orgánicas SVG y esferas luminosas en azul eléctrico, cian y violeta
 *  - Cubos 3D translúcidos con parallax multicapa reactivo al cursor
 *  - Rastro ligero en canvas de destellos y partículas luminosas en cian/violeta
 *  - Respeto estricto a prefers-reduced-motion y optimizado para móviles
 */
import { useEffect, useRef, useCallback, useState } from 'react'

function CrystalCube3D({ style, colorA = '#3B9BFF', colorB = '#7B2FFF', size = 48 }) {
  const gid = `cg-${colorA.replace('#', '')}-${colorB.replace('#', '')}-${size}`
  return (
    <div
      className="pointer-events-none absolute select-none"
      style={{ ...style, width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" fill="none" width={size} height={size}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colorA} stopOpacity="0.78" />
            <stop offset="100%" stopColor={colorB} stopOpacity="0.52" />
          </linearGradient>
        </defs>
        <polygon points="24,4 44,16 24,28 4,16" fill={`url(#${gid})`} />
        <polygon points="4,16 24,28 24,44 4,32" fill={colorA} fillOpacity="0.32" />
        <polygon points="44,16 24,28 24,44 44,32" fill={colorB} fillOpacity="0.42" />
        <polygon points="24,4 36,11 24,18 12,11" fill="white" fillOpacity="0.22" />
      </svg>
    </div>
  )
}

const SPARKLE_COLORS = ['#00D9FF', '#006BFF', '#7028FF', '#A100FF']
const NODE_COLORS = ['rgba(0,217,255,0.35)', 'rgba(0,107,255,0.3)', 'rgba(112,40,255,0.25)', 'rgba(161,0,255,0.2)']

// Persistent floating nodes that drift and connect
function createFloatingNodes(count) {
  const nodes = []
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * 1920,
      y: Math.random() * 1080,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.25,
      r: 2 + Math.random() * 3,
      color: NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)],
      baseAlpha: 0.2 + Math.random() * 0.3,
    })
  }
  return nodes
}

// Ripple object
function createRipple(x, y) {
  return {
    x, y,
    radius: 0,
    maxRadius: 60 + Math.random() * 50,
    alpha: 0.25,
    speed: 0.8 + Math.random() * 0.6,
    color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
  }
}

// Bubble object
function createBubble(x, y) {
  return {
    x: x + (Math.random() - 0.5) * 60,
    y: y || (Math.random() * (window.innerHeight || 900)),
    r: 4 + Math.random() * 12,
    vy: -(0.15 + Math.random() * 0.35),
    vx: (Math.random() - 0.5) * 0.2,
    alpha: 0.12 + Math.random() * 0.18,
    color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.02 + Math.random() * 0.02,
  }
}

export default function AmbientWavesBackground() {
  const wavesLayerRef = useRef(null)
  const cubesLayerRef = useRef(null)
  const canvasRef     = useRef(null)
  const rafRef        = useRef(0)
  const mouseRef      = useRef({ x: 0.5, y: 0.5, px: -999, py: -999, moved: false })
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    setIsMobile(mq.matches)
    const handler = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const handleMouseMove = useCallback((e) => {
    mouseRef.current.x = e.clientX / (window.innerWidth || 1)
    mouseRef.current.y = e.clientY / (window.innerHeight || 1)
    mouseRef.current.px = e.clientX
    mouseRef.current.py = e.clientY
    mouseRef.current.moved = true
  }, [])

  useEffect(() => {
    if (isMobile) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const particles = []
    const ripples = []
    const bubbles = []
    const nodes = createFloatingNodes(18)
    let lastSpawn = 0
    let lastRipple = 0
    let lastBubble = 0
    let smoothX = 0.5
    let smoothY = 0.5
    let loopActive = false
    let frameCount = 0

    const resize = () => {
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    const wakeLoop = () => {
      if (!loopActive) {
        loopActive = true
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    const onMove = (e) => {
      handleMouseMove(e)
      wakeLoop()
    }
    window.addEventListener('mousemove', onMove, { passive: true })

    function tick(now) {
      frameCount++
      const m = mouseRef.current
      smoothX += (m.x - smoothX) * 0.08
      smoothY += (m.y - smoothY) * 0.08
      const W = window.innerWidth
      const H = window.innerHeight

      // Parallax capa 1 (ondas y esferas)
      if (wavesLayerRef.current) {
        const ox = (smoothX - 0.5) * 24
        const oy = (smoothY - 0.5) * 18
        wavesLayerRef.current.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`
      }

      // Parallax capa 2 (cubos 3D con mayor profundidad)
      if (cubesLayerRef.current) {
        const cx = (smoothX - 0.5) * -38
        const cy = (smoothY - 0.5) * -28
        cubesLayerRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`
      }

      // Canvas effects
      if (ctx && canvas) {
        ctx.clearRect(0, 0, W, H)

        // ── 1. Floating connected nodes ──────────────────────────
        for (const n of nodes) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < 0 || n.x > W) n.vx *= -1
          if (n.y < 0 || n.y > H) n.vy *= -1
          n.x = Math.max(0, Math.min(W, n.x))
          n.y = Math.max(0, Math.min(H, n.y))
        }

        // Draw connections between nearby nodes
        ctx.lineWidth = 0.5
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x
            const dy = nodes[i].y - nodes[j].y
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist < 180) {
              const alpha = (1 - dist / 180) * 0.12
              ctx.strokeStyle = `rgba(0, 107, 255, ${alpha})`
              ctx.beginPath()
              ctx.moveTo(nodes[i].x, nodes[i].y)
              ctx.lineTo(nodes[j].x, nodes[j].y)
              ctx.stroke()
            }
          }
        }

        // Draw nodes
        for (const n of nodes) {
          ctx.save()
          ctx.globalAlpha = n.baseAlpha + Math.sin(frameCount * 0.015 + n.x) * 0.08
          ctx.fillStyle = n.color
          ctx.shadowBlur = 6
          ctx.shadowColor = n.color
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        // ── 2. Ripples from cursor ───────────────────────────────
        if (m.moved && now - lastRipple > 350 && ripples.length < 6) {
          lastRipple = now
          ripples.push(createRipple(m.px, m.py))
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i]
          r.radius += r.speed
          r.alpha -= 0.004
          if (r.alpha <= 0 || r.radius >= r.maxRadius) {
            ripples.splice(i, 1)
            continue
          }
          ctx.save()
          ctx.globalAlpha = r.alpha
          ctx.strokeStyle = r.color
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
          ctx.stroke()
          ctx.restore()
        }

        // ── 3. Translucent bubbles floating up ───────────────────
        if (m.moved && now - lastBubble > 600 && bubbles.length < 10) {
          lastBubble = now
          bubbles.push(createBubble(m.px, m.py))
        }
        // Also spawn ambient bubbles occasionally
        if (frameCount % 90 === 0 && bubbles.length < 12) {
          bubbles.push(createBubble(Math.random() * W, H + 20))
        }

        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i]
          b.wobble += b.wobbleSpeed
          b.x += b.vx + Math.sin(b.wobble) * 0.3
          b.y += b.vy
          b.alpha -= 0.001

          if (b.y < -b.r * 2 || b.alpha <= 0) {
            bubbles.splice(i, 1)
            continue
          }

          ctx.save()
          ctx.globalAlpha = b.alpha
          ctx.strokeStyle = b.color
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
          ctx.stroke()
          // Inner highlight
          const hl = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 0, b.x, b.y, b.r)
          hl.addColorStop(0, `rgba(255, 255, 255, ${b.alpha * 0.5})`)
          hl.addColorStop(1, 'transparent')
          ctx.fillStyle = hl
          ctx.fill()
          ctx.restore()
        }

        // ── 4. Sparkle trail from cursor (existing + micro-sparks) ──
        if (m.moved && now - lastSpawn > 28 && particles.length < 50) {
          lastSpawn = now
          m.moved = false
          for (let i = 0; i < 3; i++) {
            const angle = Math.random() * Math.PI * 2
            const speed = 0.35 + Math.random() * 0.85
            particles.push({
              x: m.px + (Math.random() - 0.5) * 10,
              y: m.py + (Math.random() - 0.5) * 10,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.25,
              r: 1.4 + Math.random() * 2.4,
              alpha: 0.72,
              decay: 0.016 + Math.random() * 0.014,
              color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
              isStar: Math.random() > 0.5,
            })
          }
        }

        // Halo sutil siguiendo el puntero
        if (m.px > 0 && m.py > 0 && (particles.length > 0 || ripples.length > 0)) {
          const halo = ctx.createRadialGradient(m.px, m.py, 0, m.px, m.py, 100)
          halo.addColorStop(0, 'rgba(0, 217, 255, 0.07)')
          halo.addColorStop(0.5, 'rgba(112, 40, 255, 0.04)')
          halo.addColorStop(1, 'rgba(0, 107, 255, 0)')
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(m.px, m.py, 100, 0, Math.PI * 2)
          ctx.fill()
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]
          p.x += p.vx
          p.y += p.vy
          p.alpha -= p.decay
          if (p.alpha <= 0) {
            particles.splice(i, 1)
            continue
          }

          ctx.save()
          ctx.globalAlpha = p.alpha
          ctx.fillStyle = p.color
          ctx.shadowBlur = 10
          ctx.shadowColor = p.color

          if (p.isStar) {
            const s = p.r * 2.1
            ctx.beginPath()
            ctx.moveTo(p.x, p.y - s)
            ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y)
            ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s)
            ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y)
            ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s)
            ctx.fill()
          } else {
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        }
      }

      // Keep loop alive: nodes always drift, so keep running but at lower fps when idle
      const settling = Math.abs(m.x - smoothX) > 0.001 || Math.abs(m.y - smoothY) > 0.001
      const hasActivity = particles.length > 0 || ripples.length > 0 || bubbles.length > 0 || settling || m.moved
      if (hasActivity || frameCount % 3 === 0) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        // Slower idle tick for nodes to keep drifting
        rafRef.current = requestAnimationFrame(tick)
      }
    }

    return () => {
      loopActive = false
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafRef.current)
    }
  }, [isMobile, handleMouseMove])

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden
    >
      {/* Lienzo base lavanda/blanco azulado */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #F5F8FF 0%, #F0EEFF 30%, #F5F8FF 60%, #EEF0FF 100%)',
        }}
      />

      {/* Capa 1: Ondas SVG y esferas luminosas con parallax */}
      <div
        ref={wavesLayerRef}
        className="absolute -inset-6"
        style={{ willChange: 'transform' }}
      >
        {/* Onda izquierda */}
        <svg className="absolute left-0 top-[15%] w-[380px] h-[700px] opacity-55" viewBox="0 0 380 700" fill="none">
          <path d="M-80 0 Q 140 120 40 350 Q -60 580 100 700 L -80 700 Z" fill="url(#wvl)" />
          <defs>
            <linearGradient id="wvl" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#006BFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#7028FF" stopOpacity="0.15" />
            </linearGradient>
          </defs>
        </svg>

        {/* Onda derecha */}
        <svg className="absolute right-0 top-[25%] w-[360px] h-[650px] opacity-50" viewBox="0 0 360 650" fill="none">
          <path d="M440 0 Q 220 130 310 325 Q 400 520 200 650 L 440 650 Z" fill="url(#wvr)" />
          <defs>
            <linearGradient id="wvr" x1="1" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#A100FF" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#7028FF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#006BFF" stopOpacity="0.1" />
            </linearGradient>
          </defs>
        </svg>

        {/* Onda inferior */}
        <svg className="absolute bottom-0 left-0 w-full h-[300px] opacity-45" viewBox="0 0 1440 300" fill="none" preserveAspectRatio="none">
          <path d="M0 200 Q360 80 720 180 Q1080 280 1440 140 L1440 300 L0 300 Z" fill="url(#wvb)" />
          <defs>
            <linearGradient id="wvb" x1="0" y1="0" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#006BFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#A100FF" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>

        {/* Esferas luminosas desenfocadas */}
        <div className="absolute top-[8%] left-[10%] w-[320px] h-[320px] rounded-full opacity-22"
          style={{ background: 'radial-gradient(circle, #00D9FF, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute top-[45%] right-[5%] w-[280px] h-[280px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #7028FF, transparent 70%)', filter: 'blur(90px)' }} />
        <div className="absolute bottom-[15%] left-[20%] w-[250px] h-[250px] rounded-full opacity-16"
          style={{ background: 'radial-gradient(circle, #006BFF, transparent 65%)', filter: 'blur(70px)' }} />
        <div className="absolute top-[70%] right-[30%] w-[200px] h-[200px] rounded-full opacity-14"
          style={{ background: 'radial-gradient(circle, #A100FF, transparent 65%)', filter: 'blur(60px)' }} />
      </div>

      {/* Capa 2: Cubos 3D translúcidos con parallax invertido */}
      <div
        ref={cubesLayerRef}
        className="absolute -inset-6"
        style={{ willChange: 'transform' }}
      >
        <CrystalCube3D style={{ top: '6%', left: '4%', animation: 'floatCube 8s ease-in-out infinite' }} colorA="#00D9FF" colorB="#006BFF" size={44} />
        <CrystalCube3D style={{ top: '12%', right: '6%', animation: 'floatCube 7s ease-in-out 1.2s infinite' }} colorA="#7028FF" colorB="#A100FF" size={36} />
        <CrystalCube3D style={{ top: '38%', left: '2%', animation: 'floatCube 9s ease-in-out 2s infinite' }} colorA="#006BFF" colorB="#00D9FF" size={32} />
        <CrystalCube3D style={{ top: '55%', right: '3%', animation: 'floatCube 7.5s ease-in-out 0.8s infinite' }} colorA="#A100FF" colorB="#7028FF" size={40} />
        <CrystalCube3D style={{ bottom: '18%', left: '6%', animation: 'floatCube 8.5s ease-in-out 3s infinite' }} colorA="#00D9FF" colorB="#7028FF" size={30} />
        <CrystalCube3D style={{ bottom: '10%', right: '8%', animation: 'floatCube 7s ease-in-out 1.5s infinite' }} colorA="#006BFF" colorB="#A100FF" size={38} />
      </div>

      {/* Mallas de micro-puntos en esquinas */}
      <div className="absolute top-20 right-10 opacity-[0.09]"
        style={{ backgroundImage: 'radial-gradient(circle, #006BFF 1px, transparent 1px)', backgroundSize: '18px 18px', width: '180px', height: '180px' }} />
      <div className="absolute bottom-32 left-8 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle, #7028FF 1px, transparent 1px)', backgroundSize: '20px 20px', width: '160px', height: '160px' }} />

      {/* Capa 3: Canvas de destellos siguiendo el puntero */}
      {!isMobile && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}
    </div>
  )
}
