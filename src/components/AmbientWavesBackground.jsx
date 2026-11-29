/**
 * AmbientWavesBackground.jsx
 * Global continuous background with organic waves, floating cubes,
 * luminous spheres, and subtle cursor-reactive parallax.
 */
import { useEffect, useRef, useCallback, useState } from 'react'

function CrystalCube3D({ style, colorA = '#3B9BFF', colorB = '#7B2FFF', size = 48 }) {
  return (
    <div
      className="pointer-events-none absolute select-none"
      style={{ ...style, width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" fill="none" width={size} height={size}>
        <defs>
          <linearGradient id={`cg-${colorA.replace('#','')}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colorA} stopOpacity="0.75" />
            <stop offset="100%" stopColor={colorB} stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <polygon points="24,4 44,16 24,28 4,16" fill={`url(#cg-${colorA.replace('#','')})`} />
        <polygon points="4,16 24,28 24,44 4,32" fill={colorA} fillOpacity="0.30" />
        <polygon points="44,16 24,28 24,44 44,32" fill={colorB} fillOpacity="0.40" />
        <polygon points="24,4 36,11 24,18 12,11" fill="white" fillOpacity="0.18" />
      </svg>
    </div>
  )
}

export default function AmbientWavesBackground() {
  const layerRef = useRef(null)
  const rafRef = useRef(0)
  const mouseRef = useRef({ x: 0.5, y: 0.5 })
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    setIsMobile(mq.matches)
    const handler = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  const handleMouseMove = useCallback((e) => {
    mouseRef.current = {
      x: e.clientX / window.innerWidth,
      y: e.clientY / window.innerHeight,
    }
  }, [])

  useEffect(() => {
    if (isMobile) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    const tick = () => {
      const el = layerRef.current
      if (el) {
        const { x, y } = mouseRef.current
        const ox = (x - 0.5) * 20
        const oy = (y - 0.5) * 14
        el.style.setProperty('--px', `${ox.toFixed(1)}px`)
        el.style.setProperty('--py', `${oy.toFixed(1)}px`)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      cancelAnimationFrame(rafRef.current)
    }
  }, [isMobile, handleMouseMove])

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden
    >
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #F5F8FF 0%, #F0EEFF 30%, #F5F8FF 60%, #EEF0FF 100%)',
        }}
      />

      {/* Reactive layer */}
      <div
        ref={layerRef}
        className="absolute inset-0 transition-transform duration-[1200ms] ease-out"
        style={{
          '--px': '0px',
          '--py': '0px',
          transform: 'translate(var(--px), var(--py))',
          willChange: 'transform',
        }}
      >
        {/* Left wave SVG */}
        <svg className="absolute left-0 top-[15%] w-[380px] h-[700px] opacity-50" viewBox="0 0 380 700" fill="none">
          <path d="M-80 0 Q 140 120 40 350 Q -60 580 100 700 L -80 700 Z" fill="url(#wvl)" />
          <defs>
            <linearGradient id="wvl" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#006BFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#7028FF" stopOpacity="0.15" />
            </linearGradient>
          </defs>
        </svg>

        {/* Right wave SVG */}
        <svg className="absolute right-0 top-[25%] w-[360px] h-[650px] opacity-45" viewBox="0 0 360 650" fill="none">
          <path d="M440 0 Q 220 130 310 325 Q 400 520 200 650 L 440 650 Z" fill="url(#wvr)" />
          <defs>
            <linearGradient id="wvr" x1="1" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#A100FF" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#7028FF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#006BFF" stopOpacity="0.1" />
            </linearGradient>
          </defs>
        </svg>

        {/* Bottom wave */}
        <svg className="absolute bottom-0 left-0 w-full h-[300px] opacity-40" viewBox="0 0 1440 300" fill="none" preserveAspectRatio="none">
          <path d="M0 200 Q360 80 720 180 Q1080 280 1440 140 L1440 300 L0 300 Z" fill="url(#wvb)" />
          <defs>
            <linearGradient id="wvb" x1="0" y1="0" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#006BFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#A100FF" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>

        {/* Luminous blurred spheres */}
        <div className="absolute top-[8%] left-[10%] w-[320px] h-[320px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #00D9FF, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute top-[45%] right-[5%] w-[280px] h-[280px] rounded-full opacity-18"
          style={{ background: 'radial-gradient(circle, #7028FF, transparent 70%)', filter: 'blur(90px)' }} />
        <div className="absolute bottom-[15%] left-[20%] w-[250px] h-[250px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #006BFF, transparent 65%)', filter: 'blur(70px)' }} />
        <div className="absolute top-[70%] right-[30%] w-[200px] h-[200px] rounded-full opacity-12"
          style={{ background: 'radial-gradient(circle, #A100FF, transparent 65%)', filter: 'blur(60px)' }} />
      </div>

      {/* Floating crystal cubes (not affected by mouse) */}
      <CrystalCube3D style={{ top: '6%', left: '4%', animation: 'floatCube 8s ease-in-out infinite' }} colorA="#00D9FF" colorB="#006BFF" size={42} />
      <CrystalCube3D style={{ top: '12%', right: '6%', animation: 'floatCube 7s ease-in-out 1.2s infinite' }} colorA="#7028FF" colorB="#A100FF" size={34} />
      <CrystalCube3D style={{ top: '38%', left: '2%', animation: 'floatCube 9s ease-in-out 2s infinite' }} colorA="#006BFF" colorB="#00D9FF" size={30} />
      <CrystalCube3D style={{ top: '55%', right: '3%', animation: 'floatCube 7.5s ease-in-out 0.8s infinite' }} colorA="#A100FF" colorB="#7028FF" size={38} />
      <CrystalCube3D style={{ bottom: '18%', left: '6%', animation: 'floatCube 8.5s ease-in-out 3s infinite' }} colorA="#00D9FF" colorB="#7028FF" size={28} />
      <CrystalCube3D style={{ bottom: '10%', right: '8%', animation: 'floatCube 7s ease-in-out 1.5s infinite' }} colorA="#006BFF" colorB="#A100FF" size={36} />

      {/* Micro-dot mesh in corners */}
      <div className="absolute top-20 right-10 opacity-[0.08]"
        style={{ backgroundImage: 'radial-gradient(circle, #006BFF 1px, transparent 1px)', backgroundSize: '18px 18px', width: '180px', height: '180px' }} />
      <div className="absolute bottom-32 left-8 opacity-[0.06]"
        style={{ backgroundImage: 'radial-gradient(circle, #7028FF 1px, transparent 1px)', backgroundSize: '20px 20px', width: '160px', height: '160px' }} />
    </div>
  )
}
