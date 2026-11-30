/**
 * ParallaxTechScene.jsx
 * ─────────────────────────────────────────────────────────────────
 * Mini-juego Endless Runner de 20 Niveles en HTML5 <canvas> (60 FPS):
 *  - Colisión mortal instantánea en cualquier punto (frente, arriba, abajo, atrás)
 *  - 9 tipos de obstáculos urbanos y tecnológicos
 *  - 20 niveles con 7 zonas urbanas y transición Mañana → Mediodía → Tarde →
 *    Atardecer → Noche Neón → Lluvia → Tormenta Futurista
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { Play, RotateCcw, Volume2, VolumeX, Trophy, ArrowUp, ArrowDown } from 'lucide-react'

const W = 1200
const H = 500
const GROUND_Y = 420
const PLAYER_X = 210
const HIGH_SCORE_KEY = 'javrel_pipeline_highscore_v2'

// Umbrales de puntaje para niveles 1..20 + Meta Final (índice 20)
const LEVEL_POINTS = [
  0, 240, 500, 790, 1110, 1460, 1840, 2250, 2690, 3160,
  3660, 4190, 4750, 5340, 5960, 6610, 7290, 8000, 8740, 9510, 10320,
]

function getStageTheme(level) {
  if (level <= 3) {
    const names = ['Residencial · Mañana', 'Parque Central · Mañana', 'Alameda · Sol Matinal']
    return {
      zone: names[level - 1],
      icon: '☀️',
      mode: 'day',
      prop: 'park',
      skyTop: '#E0F2FE',
      skyMid: '#EFF6FF',
      skyBot: '#F5F3FF',
      bFar: 'rgba(186, 230, 253, 0.65)',
      bMid: 'rgba(219, 234, 254, 0.82)',
      bBorder: 'rgba(147, 197, 253, 0.5)',
      road: '#E2E8F0',
      roadLine: '#3B82F6',
      sunColor: '#FDE047',
      dark: false,
      rainCount: 0,
    }
  }
  if (level <= 6) {
    const names = ['Colegios · Mediodía', 'Campus Universitario · Mediodía', 'Biblioteca · Luz Plena']
    return {
      zone: names[level - 4],
      icon: '🏫',
      mode: 'noon',
      prop: 'edu',
      skyTop: '#BAE6FD',
      skyMid: '#E0F2FE',
      skyBot: '#FEF9C3',
      bFar: 'rgba(199, 210, 254, 0.65)',
      bMid: 'rgba(254, 243, 199, 0.85)',
      bBorder: 'rgba(251, 191, 36, 0.45)',
      road: '#CBD5E1',
      roadLine: '#2563EB',
      sunColor: '#FACC15',
      dark: false,
      rainCount: 0,
    }
  }
  if (level <= 9) {
    const names = ['Zona Comercial · Tarde', 'Centro Comercial · Tarde', 'Bulevar Vitrinas · Tarde']
    return {
      zone: names[level - 7],
      icon: '🛍️',
      mode: 'afternoon',
      prop: 'mall',
      skyTop: '#FDE68A',
      skyMid: '#FBCFE8',
      skyBot: '#DDD6FE',
      bFar: 'rgba(196, 181, 253, 0.6)',
      bMid: 'rgba(253, 230, 138, 0.45)',
      bBorder: 'rgba(236, 72, 153, 0.4)',
      road: '#CBD5E1',
      roadLine: '#EC4899',
      sunColor: '#FB923C',
      dark: false,
      rainCount: 0,
    }
  }
  if (level <= 12) {
    const names = ['Zona Hospitalaria · Atardecer', 'Clínica Central · Ocaso', 'Urgencias · Crepúsculo']
    return {
      zone: names[level - 10],
      icon: '🏥',
      mode: 'sunset',
      prop: 'hospital',
      skyTop: '#311042',
      skyMid: '#9D174D',
      skyBot: '#FB923C',
      bFar: 'rgba(88, 28, 135, 0.6)',
      bMid: 'rgba(248, 250, 252, 0.22)',
      bBorder: 'rgba(244, 114, 182, 0.45)',
      road: '#3B0764',
      roadLine: '#F472B6',
      sunColor: '#FDBA74',
      dark: true,
      rainCount: 0,
    }
  }
  if (level <= 15) {
    const names = ['Distrito Financiero · Noche Neón', 'Torres Tech · Noche Neón', 'Centro Bursátil · Medianoche']
    return {
      zone: names[level - 13],
      icon: '🌃',
      mode: 'night',
      prop: 'finance',
      skyTop: '#050816',
      skyMid: '#0F172A',
      skyBot: '#1E1B4B',
      bFar: 'rgba(30, 41, 59, 0.8)',
      bMid: 'rgba(15, 23, 42, 0.92)',
      bBorder: 'rgba(0, 217, 255, 0.5)',
      road: '#0F172A',
      roadLine: '#00D9FF',
      sunColor: '#E0F2FE',
      dark: true,
      rainCount: 0,
    }
  }
  if (level <= 18) {
    const names = ['Zona Industrial · Lluvia Neón', 'Data Center Cloud · Lluvia', 'Planta Energía · Chubasco']
    return {
      zone: names[level - 16],
      icon: '🌧️',
      mode: 'rain',
      prop: 'industrial',
      skyTop: '#090D16',
      skyMid: '#1E293B',
      skyBot: '#312E81',
      bFar: 'rgba(15, 23, 42, 0.85)',
      bMid: 'rgba(30, 41, 59, 0.92)',
      bBorder: 'rgba(56, 189, 248, 0.5)',
      road: '#0B1120',
      roadLine: '#38BDF8',
      sunColor: '#94A3B8',
      dark: true,
      rainCount: 55,
    }
  }
  const names = ['Autopista Futurista · Tormenta', 'Meta Final · Tormenta Neón']
  return {
    zone: names[Math.min(1, level - 19)],
    icon: '⛈️',
    mode: 'storm',
    prop: 'future',
    skyTop: '#020617',
    skyMid: '#111827',
    skyBot: '#4C1D95',
    bFar: 'rgba(17, 24, 39, 0.88)',
    bMid: 'rgba(30, 27, 75, 0.94)',
    bBorder: 'rgba(168, 85, 247, 0.65)',
    road: '#09090B',
    roadLine: '#C084FC',
    sunColor: '#CBD5E1',
    dark: true,
    rainCount: 95,
  }
}

function getLevelFromScore(score) {
  for (let i = 19; i >= 0; i--) {
    if (score >= LEVEL_POINTS[i]) return i + 1
  }
  return 1
}

function playSfx(type, muted) {
  if (muted || typeof window === 'undefined') return
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return
  try {
    if (!playSfx.ctx) playSfx.ctx = new AudioCtx()
    const ctx = playSfx.ctx
    if (ctx.state === 'suspended') ctx.resume()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (type === 'jump') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(290, now)
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.11)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13)
      osc.start(now)
      osc.stop(now + 0.14)
    } else if (type === 'pickup') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(587, now)
      osc.frequency.setValueAtTime(880, now + 0.06)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17)
      osc.start(now)
      osc.stop(now + 0.18)
    } else if (type === 'levelup') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523, now)
      osc.frequency.setValueAtTime(659, now + 0.07)
      osc.frequency.setValueAtTime(784, now + 0.14)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      osc.start(now)
      osc.stop(now + 0.3)
    } else if (type === 'hit') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(210, now)
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.26)
      gain.gain.setValueAtTime(0.11, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      osc.start(now)
      osc.stop(now + 0.3)
    }
  } catch {}
}

export default function ParallaxTechScene() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)

  const [gameState, setGameState] = useState('demo')
  const [hud, setHud] = useState({
    score: 0,
    highScore: 0,
    level: 1,
    theme: getStageTheme(1),
  })
  const [muted, setMuted] = useState(false)
  const [endlessMode, setEndlessMode] = useState(false)

  const stateRef = useRef({
    mode: 'demo',
    score: 0,
    highScore: 0,
    level: 1,
    endless: false,
    muted: false,
    visible: true,
    player: {
      y: GROUND_Y,
      prevY: GROUND_Y,
      vy: 0,
      jumping: false,
      ducking: false,
      wheelAngle: 0,
      jumpCount: 0,
    },
    obstacles: [],
    collectibles: [],
    particles: [],
    rain: Array.from({ length: 100 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 12 + Math.random() * 14,
      spd: 14 + Math.random() * 9,
    })),
    stars: Array.from({ length: 55 }, () => ({
      x: Math.random() * W,
      y: 20 + Math.random() * 210,
      r: 0.8 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    })),
    clouds: [
      { x: 160, y: 80, w: 115, spd: 0.35 },
      { x: 520, y: 120, w: 140, spd: 0.25 },
      { x: 920, y: 70, w: 105, spd: 0.4 },
    ],
    farBuildings: Array.from({ length: 12 }, (_, i) => ({
      x: i * 130,
      w: 75 + (i % 3) * 28,
      h: 120 + ((i * 53) % 140),
    })),
    midBuildings: Array.from({ length: 9 }, (_, i) => ({
      x: i * 175,
      w: 115 + (i % 2) * 35,
      h: 145 + ((i * 67) % 120),
      idx: i,
    })),
    props: Array.from({ length: 8 }, (_, i) => ({
      x: i * 210 + 50,
      idx: i,
    })),
    spawnTimer: 65,
    pickupTimer: 95,
    lightningAlpha: 0,
    bannerTimer: 0,
    bannerText: '',
    frame: 0,
  })

  useEffect(() => {
    stateRef.current.muted = muted
  }, [muted])

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0)
      if (saved > 0) {
        stateRef.current.highScore = saved
        setHud(h => ({ ...h, highScore: saved }))
      }
    } catch {}
  }, [])

  const resetAndPlay = useCallback((keepEndless = false) => {
    const s = stateRef.current
    s.mode = 'playing'
    s.score = 0
    s.level = 1
    s.endless = keepEndless
    s.player = {
      y: GROUND_Y,
      prevY: GROUND_Y,
      vy: 0,
      jumping: false,
      ducking: false,
      wheelAngle: 0,
      jumpCount: 0,
    }
    s.obstacles = []
    s.collectibles = []
    s.particles = []
    s.spawnTimer = 52
    s.pickupTimer = 70
    s.bannerTimer = 95
    s.bannerText = 'NIVEL 1/20 · RESIDENCIAL · MAÑANA'
    setEndlessMode(keepEndless)
    setGameState('playing')
    setHud(h => ({
      ...h,
      score: 0,
      level: 1,
      theme: getStageTheme(1),
    }))
  }, [])

  const triggerJump = useCallback(() => {
    const s = stateRef.current
    if (s.mode === 'demo') {
      resetAndPlay(false)
    }
    if (s.mode !== 'playing') return

    const p = s.player
    if (!p.jumping || p.jumpCount < 2) {
      p.vy = p.jumpCount === 0 ? -15.6 : -13.2
      p.jumping = true
      p.ducking = false
      p.jumpCount += 1
      playSfx('jump', s.muted)

      for (let i = 0; i < 6; i++) {
        s.particles.push({
          x: PLAYER_X + (Math.random() - 0.5) * 26,
          y: p.y + 4,
          vx: -2 - Math.random() * 2,
          vy: (Math.random() - 0.5) * 2,
          r: 2.5 + Math.random() * 2.5,
          alpha: 0.85,
          color: '#00D9FF',
        })
      }
    }
  }, [resetAndPlay])

  const setDuck = useCallback((active) => {
    const s = stateRef.current
    if (s.mode !== 'playing') return
    s.player.ducking = active
    if (active && s.player.jumping && s.player.vy < 11) {
      s.player.vy = 11.5
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      const s = stateRef.current
      if (!s.visible) return

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (s.mode === 'playing' || document.activeElement === canvasRef.current) {
          e.preventDefault()
          triggerJump()
        } else if (s.mode === 'gameover' || s.mode === 'victory') {
          e.preventDefault()
          resetAndPlay(false)
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (s.mode === 'playing') {
          e.preventDefault()
          setDuck(true)
        }
      }
    }

    const onKeyUp = (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDuck(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [triggerJump, setDuck, resetAndPlay])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.visible = entry.isIntersecting
      },
      { threshold: 0.05 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = W * dpr
    canvas.height = H * dpr

    let rafId = 0
    let lastTime = performance.now()

    function spawnObstacle(s) {
      const pool = ['BUG', '404', 'CONE', 'HYDRANT', 'FENCE', 'BARRICADE', 'SIGN']
      if (s.level >= 2) pool.push('DRONE')
      if (s.level >= 4) pool.push('SERVER')
      const type = pool[Math.floor(Math.random() * pool.length)]

      const defs = {
        DRONE:     { y: GROUND_Y - 78, w: 60, h: 34, bob: Math.random() * Math.PI * 2 },
        SERVER:    { y: GROUND_Y - 64, w: 46, h: 64 },
        CONE:      { y: GROUND_Y - 42, w: 36, h: 42 },
        HYDRANT:   { y: GROUND_Y - 44, w: 34, h: 44 },
        FENCE:     { y: GROUND_Y - 46, w: 72, h: 46 },
        SIGN:      { y: GROUND_Y - 66, w: 34, h: 66 },
        BARRICADE: { y: GROUND_Y - 44, w: 62, h: 44 },
        '404':     { y: GROUND_Y - 48, w: 54, h: 48 },
        BUG:       { y: GROUND_Y - 46, w: 52, h: 46 },
      }
      const d = defs[type]
      s.obstacles.push({ type, x: W + 60, ...d })
    }

    function spawnPickup(s) {
      const high = Math.random() > 0.45
      s.collectibles.push({
        x: W + 60,
        y: high ? GROUND_Y - 125 : GROUND_Y - 52,
        bob: Math.random() * Math.PI * 2,
      })
    }

    function drawBackgroundProp(pr, theme) {
      const x = pr.x
      const p = theme.prop

      if (p === 'park') {
        // Árbol de parque + banca
        ctx.strokeStyle = '#94A3B8'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(x, GROUND_Y)
        ctx.lineTo(x, GROUND_Y - 52)
        ctx.stroke()
        ctx.fillStyle = pr.idx % 2 === 0 ? 'rgba(52, 211, 153, 0.38)' : 'rgba(59, 130, 246, 0.32)'
        ctx.beginPath()
        ctx.arc(x, GROUND_Y - 68, 28, 0, Math.PI * 2)
        ctx.fill()
        // Banca
        ctx.fillStyle = '#B45309'
        ctx.fillRect(x + 36, GROUND_Y - 18, 42, 6)
        ctx.fillRect(x + 42, GROUND_Y - 12, 5, 12)
        ctx.fillRect(x + 68, GROUND_Y - 12, 5, 12)
      } else if (p === 'edu') {
        // Bus escolar estacionado
        if (pr.idx % 2 === 0) {
          ctx.fillStyle = '#FACC15'
          ctx.beginPath()
          ctx.roundRect(x, GROUND_Y - 48, 95, 38, 8)
          ctx.fill()
          ctx.fillStyle = '#1E293B'
          ctx.fillRect(x + 10, GROUND_Y - 40, 18, 14)
          ctx.fillRect(x + 34, GROUND_Y - 40, 18, 14)
          ctx.fillRect(x + 58, GROUND_Y - 40, 18, 14)
          ctx.beginPath()
          ctx.arc(x + 22, GROUND_Y - 8, 8, 0, Math.PI * 2)
          ctx.arc(x + 74, GROUND_Y - 8, 8, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Reloj de campus
          ctx.fillStyle = '#64748B'
          ctx.fillRect(x + 20, GROUND_Y - 72, 6, 72)
          ctx.fillStyle = '#FFFFFF'
          ctx.strokeStyle = '#2563EB'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.arc(x + 23, GROUND_Y - 78, 14, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
      } else if (p === 'mall') {
        // Letrero luminoso / vitrina
        ctx.fillStyle = '#1E1B4B'
        ctx.fillRect(x + 24, GROUND_Y - 75, 5, 75)
        ctx.fillStyle = pr.idx % 2 === 0 ? '#EC4899' : '#3B82F6'
        ctx.beginPath()
        ctx.roundRect(x, GROUND_Y - 95, 56, 24, 6)
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 9px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText(pr.idx % 2 === 0 ? 'SHOP' : 'MALL', x + 28, GROUND_Y - 79)
      } else if (p === 'hospital') {
        // Ambulancia / Cruz médica
        if (pr.idx % 2 === 0) {
          ctx.fillStyle = '#F8FAFC'
          ctx.strokeStyle = '#CBD5E1'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.roundRect(x, GROUND_Y - 44, 86, 34, 7)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = '#EF4444'
          ctx.fillRect(x + 36, GROUND_Y - 36, 4, 16)
          ctx.fillRect(x + 30, GROUND_Y - 30, 16, 4)
          ctx.fillStyle = '#3B82F6'
          ctx.fillRect(x + 38, GROUND_Y - 49, 10, 5)
          ctx.fillStyle = '#0F172A'
          ctx.beginPath()
          ctx.arc(x + 20, GROUND_Y - 8, 8, 0, Math.PI * 2)
          ctx.arc(x + 66, GROUND_Y - 8, 8, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = '#EF4444'
          ctx.fillRect(x + 20, GROUND_Y - 72, 8, 26)
          ctx.fillRect(x + 11, GROUND_Y - 63, 26, 8)
        }
      } else if (p === 'finance' || p === 'future') {
        // Poste neón futurista
        ctx.strokeStyle = '#00D9FF'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(x + 20, GROUND_Y)
        ctx.lineTo(x + 20, GROUND_Y - 80)
        ctx.lineTo(x + 38, GROUND_Y - 80)
        ctx.stroke()
        ctx.fillStyle = '#00D9FF'
        ctx.beginPath()
        ctx.arc(x + 38, GROUND_Y - 77, 4, 0, Math.PI * 2)
        ctx.fill()
      } else if (p === 'industrial') {
        // Antena / torre cloud
        ctx.strokeStyle = '#64748B'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(x + 10, GROUND_Y)
        ctx.lineTo(x + 25, GROUND_Y - 85)
        ctx.lineTo(x + 40, GROUND_Y)
        ctx.stroke()
        ctx.fillStyle = '#F43F5E'
        ctx.beginPath()
        ctx.arc(x + 25, GROUND_Y - 88, 4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    function drawCyclist(p, theme, frame) {
      const duck = p.ducking && !p.jumping
      const bodyOffsetY = duck ? 16 : 0
      const bikeY = p.y

      ctx.save()
      ctx.translate(PLAYER_X, bikeY)

      if (theme.dark) {
        const beam = ctx.createLinearGradient(28, -32 + bodyOffsetY, 275, -10)
        beam.addColorStop(0, 'rgba(0, 217, 255, 0.44)')
        beam.addColorStop(1, 'rgba(0, 217, 255, 0)')
        ctx.fillStyle = beam
        ctx.beginPath()
        ctx.moveTo(28, -32 + bodyOffsetY)
        ctx.lineTo(275, -70)
        ctx.lineTo(275, 14)
        ctx.closePath()
        ctx.fill()
      }

      const shadowScale = Math.max(0.35, 1 - (GROUND_Y - bikeY) / 220)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)'
      ctx.beginPath()
      ctx.ellipse(0, GROUND_Y - bikeY + 4, 38 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2)
      ctx.fill()

      const drawWheel = (wx, hubColor) => {
        ctx.save()
        ctx.translate(wx, -18)
        ctx.rotate(p.wheelAngle)
        ctx.strokeStyle = theme.dark ? '#E2E8F0' : '#0F172A'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(0, 0, 18, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(-16, 0)
        ctx.lineTo(16, 0)
        ctx.moveTo(0, -16)
        ctx.lineTo(0, 16)
        ctx.stroke()
        ctx.fillStyle = hubColor
        ctx.beginPath()
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      drawWheel(-28, '#3B82F6')
      drawWheel(28, '#EC4899')

      ctx.strokeStyle = theme.dark ? '#F8FAFC' : '#0F172A'
      ctx.lineWidth = 3.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-28, -18)
      ctx.lineTo(-4, -18)
      ctx.lineTo(16, -40 + bodyOffsetY * 0.4)
      ctx.lineTo(-10, -40 + bodyOffsetY * 0.4)
      ctx.closePath()
      ctx.moveTo(16, -40 + bodyOffsetY * 0.4)
      ctx.lineTo(28, -18)
      ctx.moveTo(14, -46 + bodyOffsetY * 0.4)
      ctx.lineTo(23, -46 + bodyOffsetY * 0.4)
      ctx.stroke()

      const torsoGrad = ctx.createLinearGradient(-15, -62, 16, -34)
      torsoGrad.addColorStop(0, '#3B82F6')
      torsoGrad.addColorStop(1, '#8B5CF6')

      ctx.save()
      ctx.translate(-4, -42 + bodyOffsetY)
      ctx.rotate(duck ? 0.45 : Math.sin(frame * 0.15) * 0.04)

      ctx.fillStyle = torsoGrad
      ctx.beginPath()
      ctx.roundRect(-8, -22, 24, 15, 7)
      ctx.fill()

      ctx.fillStyle = theme.dark ? '#00D9FF' : '#0F172A'
      ctx.beginPath()
      ctx.arc(10, -29, 8.5, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#38BDF8'
      ctx.beginPath()
      ctx.roundRect(12, -32, 7, 4, 2)
      ctx.fill()
      ctx.restore()

      ctx.restore()
    }

    function drawObstacle(ob, theme) {
      ctx.save()
      const y = ob.type === 'DRONE' ? ob.y + Math.sin(ob.bob) * 6 : ob.y

      if (ob.type === 'CONE') {
        ctx.fillStyle = '#EA580C'
        ctx.fillRect(ob.x, y + ob.h - 7, ob.w, 7)
        ctx.fillStyle = '#F97316'
        ctx.beginPath()
        ctx.moveTo(ob.x + 4, y + ob.h - 7)
        ctx.lineTo(ob.x + ob.w / 2 - 4, y)
        ctx.lineTo(ob.x + ob.w / 2 + 4, y)
        ctx.lineTo(ob.x + ob.w - 4, y + ob.h - 7)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(ob.x + 9, y + 16, ob.w - 18, 6)
      } else if (ob.type === 'HYDRANT') {
        ctx.fillStyle = '#DC2626'
        ctx.beginPath()
        ctx.roundRect(ob.x + 6, y + 8, ob.w - 12, ob.h - 8, 5)
        ctx.fill()
        ctx.fillStyle = '#991B1B'
        ctx.beginPath()
        ctx.arc(ob.x + ob.w / 2, y + 8, 9, Math.PI, 0)
        ctx.fill()
        ctx.fillStyle = '#CBD5E1'
        ctx.fillRect(ob.x + 1, y + 16, 6, 8)
        ctx.fillRect(ob.x + ob.w - 7, y + 16, 6, 8)
      } else if (ob.type === 'FENCE') {
        ctx.strokeStyle = '#64748B'
        ctx.lineWidth = 3.5
        ctx.strokeRect(ob.x + 3, y + 4, ob.w - 6, ob.h - 4)
        ctx.beginPath()
        for (let sx = ob.x + 15; sx < ob.x + ob.w - 6; sx += 12) {
          ctx.moveTo(sx, y + 4)
          ctx.lineTo(sx, y + ob.h)
        }
        ctx.stroke()
        ctx.fillStyle = '#F59E0B'
        ctx.fillRect(ob.x, y, ob.w, 8)
      } else if (ob.type === 'SIGN') {
        ctx.fillStyle = '#475569'
        ctx.fillRect(ob.x + ob.w / 2 - 2.5, y + 24, 5, ob.h - 24)
        ctx.fillStyle = '#EF4444'
        ctx.beginPath()
        ctx.moveTo(ob.x + ob.w / 2, y)
        ctx.lineTo(ob.x + ob.w, y + 26)
        ctx.lineTo(ob.x, y + 26)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 12px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('!', ob.x + ob.w / 2, y + 22)
      } else if (ob.type === 'DRONE') {
        ctx.fillStyle = '#1E1B4B'
        ctx.strokeStyle = '#EC4899'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 10)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#00D9FF'
        ctx.fillRect(ob.x + 4, y - 5, 16, 3)
        ctx.fillRect(ob.x + ob.w - 20, y - 5, 16, 3)
        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 10px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('DRONE', ob.x + ob.w / 2, y + 21)
      } else if (ob.type === 'SERVER') {
        ctx.fillStyle = theme.dark ? '#1E293B' : '#0F172A'
        ctx.strokeStyle = '#EF4444'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 8)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#EF4444'
        ctx.beginPath()
        ctx.arc(ob.x + 12, y + 15, 3, 0, Math.PI * 2)
        ctx.arc(ob.x + 12, y + 30, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#FCA5A5'
        ctx.font = 'bold 9px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('DOWN', ob.x + ob.w / 2, y + 52)
      } else if (ob.type === '404') {
        const g = ctx.createLinearGradient(ob.x, y, ob.x + ob.w, y + ob.h)
        g.addColorStop(0, '#F59E0B')
        g.addColorStop(1, '#EF4444')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 10)
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = '800 14px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('404', ob.x + ob.w / 2, y + 29)
      } else if (ob.type === 'BARRICADE') {
        ctx.fillStyle = '#7C3AED'
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 8)
        ctx.fill()
        ctx.fillStyle = '#FDE047'
        ctx.fillRect(ob.x + 6, y + 10, ob.w - 12, 6)
        ctx.fillRect(ob.x + 6, y + 24, ob.w - 12, 6)
      } else {
        const g = ctx.createLinearGradient(ob.x, y, ob.x + ob.w, y + ob.h)
        g.addColorStop(0, '#EC4899')
        g.addColorStop(1, '#9333EA')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 10)
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = '800 12px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('BUG', ob.x + ob.w / 2, y + 27)
      }

      ctx.restore()
    }

    function tick(now) {
      const dt = Math.min(2, (now - lastTime) / 16.667)
      lastTime = now
      const s = stateRef.current

      if (s.visible) {
        s.frame += 1
        const theme = getStageTheme(s.level)
        const baseSpeed = 5.2 + (s.level - 1) * 0.38
        const speed = s.mode === 'gameover' || s.mode === 'victory' ? 0 : baseSpeed * dt

        for (const c of s.clouds) {
          c.x -= c.spd * dt + speed * 0.12
          if (c.x + c.w < -40) c.x = W + 60
        }
        for (const b of s.farBuildings) {
          b.x -= speed * 0.25
          if (b.x + b.w < -20) b.x += 12 * 130
        }
        for (const b of s.midBuildings) {
          b.x -= speed * 0.5
          if (b.x + b.w < -20) b.x += 9 * 175
        }
        for (const pr of s.props) {
          pr.x -= speed * 0.78
          if (pr.x < -120) pr.x += 8 * 210
        }

        const p = s.player
        p.prevY = p.y
        p.wheelAngle += speed * 0.055

        if (s.mode === 'demo') {
          const upcoming = s.obstacles.find(o => o.x > PLAYER_X && o.x < PLAYER_X + 165)
          if (upcoming && !p.jumping) {
            if (upcoming.type === 'DRONE') {
              p.ducking = true
            } else {
              p.vy = -15.2
              p.jumping = true
              p.ducking = false
            }
          } else if (!upcoming) {
            p.ducking = false
          }
        }

        if (p.jumping) {
          p.y += p.vy * dt
          p.vy += 0.78 * dt
          if (p.y >= GROUND_Y) {
            p.y = GROUND_Y
            p.vy = 0
            p.jumping = false
            p.jumpCount = 0
          }
        }

        if (s.mode === 'playing' || s.mode === 'demo') {
          s.spawnTimer -= dt
          if (s.spawnTimer <= 0) {
            spawnObstacle(s)
            const minGap = Math.max(34, 86 - s.level * 2.4)
            s.spawnTimer = minGap + Math.random() * 44
          }

          s.pickupTimer -= dt
          if (s.pickupTimer <= 0) {
            spawnPickup(s)
            s.pickupTimer = 90 + Math.random() * 70
          }

          if (s.mode === 'playing') {
            s.score += dt * (1.25 + s.level * 0.11)
            const rounded = Math.floor(s.score)
            const nextLevel = s.endless ? Math.min(20, getLevelFromScore(rounded)) : getLevelFromScore(rounded)

            if (nextLevel > s.level) {
              s.level = nextLevel
              const nt = getStageTheme(nextLevel)
              s.bannerTimer = 105
              s.bannerText = `NIVEL ${nextLevel}/20 · ${nt.zone.toUpperCase()}`
              playSfx('levelup', s.muted)
            }

            if (!s.endless && rounded >= LEVEL_POINTS[20]) {
              s.mode = 'victory'
              if (rounded > s.highScore) {
                s.highScore = rounded
                try { localStorage.setItem(HIGH_SCORE_KEY, String(rounded)) } catch {}
              }
              playSfx('levelup', s.muted)
              setGameState('victory')
            }

            if (s.frame % 6 === 0) {
              setHud({
                score: rounded,
                highScore: Math.max(s.highScore, rounded),
                level: s.level,
                theme: getStageTheme(s.level),
              })
            }
          }
        }

        // Hitbox mortal total (barrido vertical continuo: sin poder pisar bloques!)
        const hCurr = p.ducking && !p.jumping ? 46 : 70
        const minTop = Math.min(p.prevY, p.y) - hCurr
        const maxBot = Math.max(p.prevY, p.y)
        const playerBox = {
          x: PLAYER_X - 30,
          y: minTop,
          w: 60,
          h: maxBot - minTop,
        }

        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const ob = s.obstacles[i]
          ob.x -= speed
          if (ob.bob !== undefined) ob.bob += 0.12 * dt
          if (ob.x + ob.w < -40) {
            s.obstacles.splice(i, 1)
            continue
          }

          if (s.mode === 'playing') {
            const oy = ob.type === 'DRONE' ? ob.y + Math.sin(ob.bob) * 6 : ob.y
            const hit =
              playerBox.x < ob.x + ob.w - 3 &&
              playerBox.x + playerBox.w > ob.x + 3 &&
              playerBox.y < oy + ob.h &&
              playerBox.y + playerBox.h > oy + 2

            if (hit) {
              s.mode = 'gameover'
              const finalScore = Math.floor(s.score)
              if (finalScore > s.highScore) {
                s.highScore = finalScore
                try { localStorage.setItem(HIGH_SCORE_KEY, String(finalScore)) } catch {}
              }
              playSfx('hit', s.muted)
              setHud({
                score: finalScore,
                highScore: s.highScore,
                level: s.level,
                theme,
              })
              setGameState('gameover')
            }
          }
        }

        for (let i = s.collectibles.length - 1; i >= 0; i--) {
          const c = s.collectibles[i]
          c.x -= speed
          c.bob += 0.09 * dt
          if (c.x < -50) {
            s.collectibles.splice(i, 1)
            continue
          }

          const cy = c.y + Math.sin(c.bob) * 5
          if (
            s.mode === 'playing' &&
            Math.abs(PLAYER_X - c.x) < 42 &&
            Math.abs(p.y - 34 - cy) < 42
          ) {
            s.score += 50
            playSfx('pickup', s.muted)
            for (let k = 0; k < 10; k++) {
              const ang = (Math.PI * 2 * k) / 10
              s.particles.push({
                x: c.x,
                y: cy,
                vx: Math.cos(ang) * 3.2,
                vy: Math.sin(ang) * 3.2,
                r: 3,
                alpha: 1,
                color: '#10B981',
              })
            }
            s.collectibles.splice(i, 1)
          }
        }

        for (let i = s.particles.length - 1; i >= 0; i--) {
          const pt = s.particles[i]
          pt.x += pt.vx * dt
          pt.y += pt.vy * dt
          pt.alpha -= 0.03 * dt
          if (pt.alpha <= 0) s.particles.splice(i, 1)
        }

        if (theme.rainCount > 0) {
          for (let i = 0; i < theme.rainCount; i++) {
            const r = s.rain[i]
            r.x -= r.spd * 0.32 * dt
            r.y += r.spd * dt
            if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 160) }
            if (r.x < -20) r.x = W + 20
          }
          if (theme.mode === 'storm' && Math.random() < 0.009) s.lightningAlpha = 0.45
          s.lightningAlpha = Math.max(0, s.lightningAlpha - 0.03 * dt)
        }

        if (s.bannerTimer > 0) s.bannerTimer -= dt

        // ── RENDER ────────────────────────────────────────────────
        ctx.save()
        ctx.scale(dpr, dpr)

        const skyGrad = ctx.createLinearGradient(0, 0, W * 0.4, H)
        skyGrad.addColorStop(0, theme.skyTop)
        skyGrad.addColorStop(0.55, theme.skyMid)
        skyGrad.addColorStop(1, theme.skyBot)
        ctx.fillStyle = skyGrad
        ctx.fillRect(0, 0, W, H)

        if (theme.dark) {
          for (const st of s.stars) {
            ctx.fillStyle = `rgba(255,255,255,${0.35 + Math.sin(s.frame * 0.05 + st.phase) * 0.35})`
            ctx.beginPath()
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        ctx.save()
        ctx.fillStyle = theme.sunColor
        ctx.shadowColor = theme.sunColor
        ctx.shadowBlur = theme.dark ? 32 : 20
        ctx.beginPath()
        ctx.arc(980, 102, 36, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        ctx.fillStyle = theme.dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.75)'
        for (const c of s.clouds) {
          ctx.beginPath()
          ctx.roundRect(c.x, c.y, c.w, 26, 13)
          ctx.fill()
        }

        ctx.fillStyle = theme.bFar
        for (const b of s.farBuildings) {
          ctx.beginPath()
          ctx.roundRect(b.x, GROUND_Y - b.h, b.w, b.h, [10, 10, 0, 0])
          ctx.fill()
        }

        for (const b of s.midBuildings) {
          ctx.fillStyle = theme.bMid
          ctx.strokeStyle = theme.bBorder
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.roundRect(b.x, GROUND_Y - b.h, b.w, b.h, [12, 12, 0, 0])
          ctx.fill()
          ctx.stroke()

          ctx.fillStyle = theme.mode === 'night' || theme.mode === 'storm'
            ? 'rgba(0, 217, 255, 0.5)'
            : theme.dark
            ? 'rgba(244, 114, 182, 0.35)'
            : 'rgba(139, 92, 246, 0.25)'
          ctx.fillRect(b.x + 16, GROUND_Y - b.h + 22, b.w - 32, 7)
          ctx.fillRect(b.x + 16, GROUND_Y - b.h + 38, (b.w - 32) * 0.65, 7)
        }

        for (const pr of s.props) {
          drawBackgroundProp(pr, theme)
        }

        ctx.fillStyle = theme.road
        ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y)
        ctx.strokeStyle = theme.roadLine
        ctx.lineWidth = 3
        ctx.setLineDash([28, 20])
        ctx.lineDashOffset = (s.frame * speed * 0.9) % 48
        ctx.beginPath()
        ctx.moveTo(0, GROUND_Y + 26)
        ctx.lineTo(W, GROUND_Y + 26)
        ctx.stroke()
        ctx.setLineDash([])

        for (const c of s.collectibles) {
          const cy = c.y + Math.sin(c.bob) * 5
          ctx.save()
          ctx.fillStyle = '#ECFDF5'
          ctx.strokeStyle = '#10B981'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.roundRect(c.x - 42, cy - 14, 84, 28, 14)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = '#059669'
          ctx.font = 'bold 10px "JetBrains Mono", monospace'
          ctx.textAlign = 'center'
          ctx.fillText('✓ DEPLOY OK', c.x, cy + 4)
          ctx.restore()
        }

        for (const ob of s.obstacles) {
          drawObstacle(ob, theme)
        }

        drawCyclist(p, theme, s.frame)

        for (const pt of s.particles) {
          ctx.save()
          ctx.globalAlpha = pt.alpha
          ctx.fillStyle = pt.color
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        if (theme.rainCount > 0) {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)'
          ctx.lineWidth = 1.4
          ctx.beginPath()
          for (let i = 0; i < theme.rainCount; i++) {
            const r = s.rain[i]
            ctx.moveTo(r.x, r.y)
            ctx.lineTo(r.x - r.len * 0.32, r.y + r.len)
          }
          ctx.stroke()

          if (s.lightningAlpha > 0) {
            ctx.fillStyle = `rgba(224, 242, 254, ${s.lightningAlpha})`
            ctx.fillRect(0, 0, W, H)
          }
        }

        if (s.bannerTimer > 0 && s.mode === 'playing') {
          const alpha = Math.min(1, s.bannerTimer / 25)
          ctx.save()
          ctx.globalAlpha = alpha
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
          ctx.beginPath()
          ctx.roundRect(W / 2 - 220, 56, 440, 40, 20)
          ctx.fill()
          ctx.fillStyle = '#FFFFFF'
          ctx.font = 'bold 12px "JetBrains Mono", monospace'
          ctx.textAlign = 'center'
          ctx.fillText(s.bannerText, W / 2, 80)
          ctx.restore()
        }

        ctx.restore()
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <section
      ref={sectionRef}
      id="workflow"
      className="relative py-20 sm:py-24 px-6 bg-white overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(139,92,246,0.10) 0%, rgba(59,130,246,0.06) 45%, transparent 100%)',
        }}
        aria-hidden
      />

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-4 text-xs font-mono font-semibold uppercase tracking-widest bg-white/80 backdrop-blur-md border border-slate-200/80 text-[#3B82F6] shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-pulse" />
              Mini-Juego Interactivo · 20 Niveles · 60 FPS
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#0F172A] leading-tight tracking-tight">
              Ingeniería que fluye{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 52%, #EC4899 100%)',
                }}
              >
                a velocidad real
              </span>
            </h2>
          </div>
          <p className="text-[#475569] text-base sm:text-lg max-w-xl">
            Recorre 20 niveles por toda la ciudad esquivando conos, hidrantes, vallas, bugs y drones.
            Cualquier roce es Game Over instantáneo.
          </p>
        </div>

        <div className="relative w-full rounded-3xl overflow-hidden bg-white/80 backdrop-blur-xl border border-white/80 shadow-2xl shadow-slate-200/70">
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]/80" />
              <span className="ml-1.5 font-mono text-[11px] font-semibold text-[#475569] hidden sm:inline">
                javrel-pipeline.game · 20 Niveles
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] font-bold">
                Nivel {hud.level}/20
              </span>
              <span className="px-2.5 py-1 rounded-full bg-violet-50 text-[#7C3AED] font-bold">
                {String(hud.score).padStart(4, '0')} pts
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold">
                <Trophy className="w-3 h-3" /> Récord: {hud.highScore}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[#334155] font-semibold">
                {hud.theme.icon} {hud.theme.zone}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted(m => !m)}
                aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
                title={muted ? 'Activar sonido' : 'Silenciar sonido'}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-[#475569] hover:text-[#006BFF] hover:bg-blue-50 transition-colors"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => resetAndPlay(false)}
                aria-label="Reiniciar juego"
                title="Reiniciar partida"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-[#475569] hover:text-[#006BFF] hover:bg-blue-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative w-full aspect-[16/7] min-h-[260px] sm:min-h-[360px]">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              onClick={triggerJump}
              onTouchStart={(e) => {
                e.preventDefault()
                triggerJump()
              }}
              aria-label="Mini-juego interactivo Javrel Pipeline Runner 20 Niveles"
              className="w-full h-full block cursor-pointer outline-none select-none"
            />

            {gameState === 'demo' && (
              <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-6 sm:pb-8">
                <button
                  type="button"
                  onClick={() => resetAndPlay(false)}
                  className="pointer-events-auto flex items-center gap-2 px-5 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm shadow-xl hover:scale-105 active:scale-95 transition-transform"
                  style={{
                    background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)',
                  }}
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Jugar ahora (Espacio / Clic)</span>
                </button>
              </div>
            )}

            {gameState === 'playing' && (
              <div className="sm:hidden absolute bottom-3 right-3 flex items-center gap-2 z-20">
                <button
                  type="button"
                  onTouchStart={(e) => { e.stopPropagation(); setDuck(true) }}
                  onTouchEnd={(e) => { e.stopPropagation(); setDuck(false) }}
                  className="w-11 h-11 rounded-full bg-white/85 backdrop-blur-md border border-slate-200 shadow-lg flex items-center justify-center text-[#101633] active:scale-90"
                  aria-label="Agacharse"
                >
                  <ArrowDown className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onTouchStart={(e) => { e.stopPropagation(); triggerJump() }}
                  className="w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center active:scale-90"
                  style={{ background: 'linear-gradient(135deg, #006BFF 0%, #7028FF 100%)' }}
                  aria-label="Saltar"
                >
                  <ArrowUp className="w-5 h-5" />
                </button>
              </div>
            )}

            {(gameState === 'gameover' || gameState === 'victory') && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-sm p-4">
                <div className="w-full max-w-sm rounded-3xl p-6 text-center bg-white/95 backdrop-blur-xl border border-white shadow-2xl">
                  <div className="text-3xl mb-2">
                    {gameState === 'victory' ? '🏆' : '💥'}
                  </div>
                  <h3 className="text-xl font-black text-[#101633] mb-1">
                    {gameState === 'victory'
                      ? '¡Ciudad Completada!'
                      : '¡Colisión Fatal!'}
                  </h3>
                  <p className="text-xs text-[#52617F] mb-4">
                    {gameState === 'victory'
                      ? 'Superaste los 20 niveles y cruzaste toda la ciudad.'
                      : `Nivel ${hud.level}/20 · ${hud.theme.zone}.`}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mb-5 text-xs font-mono">
                    <div className="rounded-xl bg-blue-50 p-2.5">
                      <div className="text-[#52617F]">Puntaje</div>
                      <div className="text-base font-extrabold text-[#006BFF]">{hud.score}</div>
                    </div>
                    <div className="rounded-xl bg-violet-50 p-2.5">
                      <div className="text-[#52617F]">Récord</div>
                      <div className="text-base font-extrabold text-[#7028FF]">{hud.highScore}</div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      type="button"
                      onClick={() => resetAndPlay(false)}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white font-bold text-xs sm:text-sm shadow-lg hover:scale-105 transition-transform"
                      style={{
                        background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)',
                      }}
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reintentar</span>
                    </button>
                    {gameState === 'victory' && !endlessMode && (
                      <button
                        type="button"
                        onClick={() => resetAndPlay(true)}
                        className="px-4 py-2.5 rounded-full font-bold text-xs text-[#101633] bg-slate-100 hover:bg-slate-200 transition-colors"
                      >
                        Modo Infinito
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-200/60 bg-white/75 backdrop-blur-md">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-[#475569]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              CI/CD City Runner · 20 Niveles · Colisión Mortal Total
            </span>
            <span className="font-mono text-[11px] text-[#475569]">
              Espacio / ↑ Saltar · ↓ Agacharse · Recoge ✓ Deploy OK (+50)
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
