/**
 * ParallaxTechScene.jsx — Javrel Studio City Runner
 * ─────────────────────────────────────────────────────────────────
 * Endless Runner 20 Niveles en HTML5 <canvas> (60 FPS puro):
 *  - Colisión mortal instantánea barrido vertical (sin poder pisar bloques)
 *  - 9 tipos de obstáculos urbanos y tecnológicos
 *  - 20 niveles × 7 zonas urbanas con props ultra-detallados por zona
 *  - Efectos de lluvia, tormenta, relámpagos, hologramas, cables y neón
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { Play, RotateCcw, Volume2, VolumeX, Trophy, ArrowUp, ArrowDown } from 'lucide-react'

const W = 1200
const H = 500
const GROUND_Y = 420
const PLAYER_X = 210
const HIGH_SCORE_KEY = 'javrel_pipeline_highscore_v3'

// Umbrales de puntaje para niveles 1..20 + Meta Final (índice 20)
const LEVEL_POINTS = [
  0, 240, 500, 790, 1110, 1460, 1840, 2250, 2690, 3160,
  3660, 4190, 4750, 5340, 5960, 6610, 7290, 8000, 8740, 9510, 10320,
]

function getStageTheme(level) {
  if (level <= 3) {
    const names = ['Residencial · Mañana', 'Parque Central · Mañana', 'Alameda · Sol Matinal']
    return {
      zone: names[level - 1], icon: '☀️', mode: 'day', prop: 'park',
      skyTop: '#93C5FD', skyMid: '#BFDBFE', skyBot: '#EDE9FE',
      bFar: 'rgba(186,230,253,0.70)', bMid: 'rgba(255,255,255,0.72)',
      bBorder: 'rgba(147,197,253,0.60)', bWin: 'rgba(254,240,138,0.6)',
      road: '#E2E8F0', roadLine: '#3B82F6', roadSide: '#CBD5E1',
      sunColor: '#FDE047', dark: false, rainCount: 0,
    }
  }
  if (level <= 6) {
    const names = ['Colegios · Mediodía', 'Campus Universitario · Mediodía', 'Biblioteca · Luz Plena']
    return {
      zone: names[level - 4], icon: '🏫', mode: 'noon', prop: 'edu',
      skyTop: '#7DD3FC', skyMid: '#BAE6FD', skyBot: '#FEF9C3',
      bFar: 'rgba(199,210,254,0.65)', bMid: 'rgba(255,255,255,0.80)',
      bBorder: 'rgba(251,191,36,0.50)', bWin: 'rgba(254,215,170,0.5)',
      road: '#CBD5E1', roadLine: '#2563EB', roadSide: '#B0BAC9',
      sunColor: '#FACC15', dark: false, rainCount: 0,
    }
  }
  if (level <= 9) {
    const names = ['Zona Comercial · Tarde', 'Centro Comercial · Tarde', 'Bulevar Vitrinas · Tarde']
    return {
      zone: names[level - 7], icon: '🛍️', mode: 'afternoon', prop: 'mall',
      skyTop: '#FDE68A', skyMid: '#FBCFE8', skyBot: '#DDD6FE',
      bFar: 'rgba(196,181,253,0.65)', bMid: 'rgba(253,230,138,0.50)',
      bBorder: 'rgba(236,72,153,0.45)', bWin: 'rgba(252,165,165,0.55)',
      road: '#CBD5E1', roadLine: '#EC4899', roadSide: '#A8B4C8',
      sunColor: '#FB923C', dark: false, rainCount: 0,
    }
  }
  if (level <= 12) {
    const names = ['Zona Hospitalaria · Atardecer', 'Clínica Central · Ocaso', 'Urgencias · Crepúsculo']
    return {
      zone: names[level - 10], icon: '🏥', mode: 'sunset', prop: 'hospital',
      skyTop: '#1E0938', skyMid: '#7C1D52', skyBot: '#FB923C',
      bFar: 'rgba(76,20,100,0.65)', bMid: 'rgba(15,8,30,0.85)',
      bBorder: 'rgba(244,114,182,0.50)', bWin: 'rgba(251,146,60,0.45)',
      road: '#2C0A42', roadLine: '#F472B6', roadSide: '#3B0764',
      sunColor: '#FDBA74', dark: true, rainCount: 0,
    }
  }
  if (level <= 15) {
    const names = ['Distrito Financiero · Noche Neón', 'Torres Tech · Medianoche', 'Centro Bursátil · Neón']
    return {
      zone: names[level - 13], icon: '🌃', mode: 'night', prop: 'finance',
      skyTop: '#02040E', skyMid: '#080F20', skyBot: '#0D1535',
      bFar: 'rgba(5,15,45,0.92)', bMid: 'rgba(10,20,55,0.95)',
      bBorder: 'rgba(0,217,255,0.60)', bWin: 'rgba(0,217,255,0.75)',
      road: '#060A18', roadLine: '#00D9FF', roadSide: '#0C1428',
      sunColor: '#00D9FF', dark: true, rainCount: 0,
    }
  }
  if (level <= 18) {
    const names = ['Zona Industrial · Lluvia Neón', 'Data Center · Chubasco', 'Planta Energía · Tormenta']
    return {
      zone: names[level - 16], icon: '🌧️', mode: 'rain', prop: 'industrial',
      skyTop: '#030810', skyMid: '#0F1A30', skyBot: '#1A1050',
      bFar: 'rgba(5,15,40,0.90)', bMid: 'rgba(15,25,55,0.95)',
      bBorder: 'rgba(56,189,248,0.55)', bWin: 'rgba(56,189,248,0.70)',
      road: '#080E1C', roadLine: '#38BDF8', roadSide: '#0B1424',
      sunColor: '#94A3B8', dark: true, rainCount: 55,
    }
  }
  const names = ['Autopista Futurista · Tormenta', 'Meta Final · Apocalipsis Neón']
  return {
    zone: names[Math.min(1, level - 19)], icon: '⛈️', mode: 'storm', prop: 'future',
    skyTop: '#010308', skyMid: '#060A1A', skyBot: '#1A0840',
    bFar: 'rgba(5,5,20,0.95)', bMid: 'rgba(15,10,45,0.98)',
    bBorder: 'rgba(168,85,247,0.70)', bWin: 'rgba(192,132,252,0.80)',
    road: '#05030F', roadLine: '#C084FC', roadSide: '#0D0520',
    sunColor: '#D8B4FE', dark: true, rainCount: 95,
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
      osc.start(now); osc.stop(now + 0.14)
    } else if (type === 'pickup') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(587, now)
      osc.frequency.setValueAtTime(880, now + 0.06)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17)
      osc.start(now); osc.stop(now + 0.18)
    } else if (type === 'levelup') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523, now)
      osc.frequency.setValueAtTime(659, now + 0.07)
      osc.frequency.setValueAtTime(784, now + 0.14)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      osc.start(now); osc.stop(now + 0.3)
    } else if (type === 'hit') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(210, now)
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.26)
      gain.gain.setValueAtTime(0.11, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
      osc.start(now); osc.stop(now + 0.3)
    }
  } catch {}
}

export default function ParallaxTechScene() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)

  const [gameState, setGameState] = useState('demo')
  const [hud, setHud] = useState({
    score: 0, highScore: 0, level: 1, theme: getStageTheme(1),
  })
  const [muted, setMuted] = useState(false)
  const [endlessMode, setEndlessMode] = useState(false)

  const stateRef = useRef({
    mode: 'demo',
    score: 0, highScore: 0, level: 1, endless: false, muted: false, visible: true,
    player: { y: GROUND_Y, prevY: GROUND_Y, vy: 0, jumping: false, ducking: false, wheelAngle: 0, jumpCount: 0 },
    obstacles: [], collectibles: [], particles: [],
    rain: Array.from({ length: 100 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      len: 12 + Math.random() * 14, spd: 14 + Math.random() * 9,
    })),
    stars: Array.from({ length: 80 }, () => ({
      x: Math.random() * W, y: 15 + Math.random() * 240,
      r: 0.6 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2,
    })),
    clouds: [
      { x: 160, y: 70, w: 130, h: 32, spd: 0.35 },
      { x: 500, y: 110, w: 160, h: 28, spd: 0.25 },
      { x: 900, y: 60, w: 115, h: 25, spd: 0.42 },
    ],
    farBuildings: Array.from({ length: 14 }, (_, i) => ({
      x: i * 115, w: 70 + (i % 3) * 30, h: 110 + ((i * 53) % 155),
      winRows: 3 + Math.floor((i * 7) % 4), winCols: 2 + Math.floor((i * 3) % 3),
    })),
    midBuildings: Array.from({ length: 10 }, (_, i) => ({
      x: i * 165, w: 110 + (i % 2) * 40, h: 150 + ((i * 67) % 130),
      idx: i, winRows: 4 + Math.floor((i * 5) % 4), winCols: 2 + Math.floor((i * 4) % 3),
    })),
    props: Array.from({ length: 9 }, (_, i) => ({ x: i * 200 + 50, idx: i })),
    spawnTimer: 65, pickupTimer: 95,
    lightningAlpha: 0, bannerTimer: 0, bannerText: '', frame: 0,
    holoOffset: 0,
  })

  useEffect(() => { stateRef.current.muted = muted }, [muted])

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
    s.mode = 'playing'; s.score = 0; s.level = 1; s.endless = keepEndless
    s.player = { y: GROUND_Y, prevY: GROUND_Y, vy: 0, jumping: false, ducking: false, wheelAngle: 0, jumpCount: 0 }
    s.obstacles = []; s.collectibles = []; s.particles = []
    s.spawnTimer = 52; s.pickupTimer = 70
    s.bannerTimer = 110; s.bannerText = 'NIVEL 1/20 · RESIDENCIAL · MAÑANA'
    setEndlessMode(keepEndless)
    setGameState('playing')
    setHud(h => ({ ...h, score: 0, level: 1, theme: getStageTheme(1) }))
  }, [])

  const triggerJump = useCallback(() => {
    const s = stateRef.current
    if (s.mode === 'demo') { resetAndPlay(false) }
    if (s.mode !== 'playing') return
    const p = s.player
    if (!p.jumping || p.jumpCount < 2) {
      p.vy = p.jumpCount === 0 ? -15.6 : -13.2
      p.jumping = true; p.ducking = false; p.jumpCount += 1
      playSfx('jump', s.muted)
      for (let i = 0; i < 7; i++) {
        s.particles.push({
          x: PLAYER_X + (Math.random() - 0.5) * 28,
          y: p.y + 4,
          vx: -2.5 - Math.random() * 2, vy: (Math.random() - 0.5) * 2.5,
          r: 2.5 + Math.random() * 2.5, alpha: 0.9,
          color: '#00D9FF',
        })
      }
    }
  }, [resetAndPlay])

  const setDuck = useCallback((active) => {
    const s = stateRef.current
    if (s.mode !== 'playing') return
    s.player.ducking = active
    if (active && s.player.jumping && s.player.vy < 11) s.player.vy = 11.5
  }, [])

  useEffect(() => {
    const isEditableTarget = (e) => {
      for (const node of [e?.target, document.activeElement]) {
        if (!node || !node.tagName) continue
        const tag = node.tagName.toLowerCase()
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || node.isContentEditable) {
          return true
        }
      }
      return false
    }
    const onKeyDown = (e) => {
      if (isEditableTarget(e)) return
      const s = stateRef.current
      if (!s.visible) return

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (s.mode === 'playing' || document.activeElement === canvasRef.current) {
          e.preventDefault(); triggerJump()
        } else if (s.mode === 'gameover' || s.mode === 'victory') {
          e.preventDefault(); resetAndPlay(false)
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (s.mode === 'playing') { e.preventDefault(); setDuck(true) }
      }
    }
    const onKeyUp = (e) => {
      if (isEditableTarget(e)) return
      if (e.code === 'ArrowDown' || e.code === 'KeyS') setDuck(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp) }
  }, [triggerJump, setDuck, resetAndPlay])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { stateRef.current.visible = entry.isIntersecting },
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
        DRONE:     { y: GROUND_Y - 80, w: 60, h: 34, bob: Math.random() * Math.PI * 2 },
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

    // ── BACKGROUND PROPS POR ZONA ─────────────────────────────────
    function drawBackgroundProp(pr, theme, frame) {
      const x = pr.x
      const p = theme.prop
      ctx.save()

      if (p === 'park') {
        // Árbol frondoso + bancas + flores
        const trunkH = 55 + (pr.idx % 2) * 10
        ctx.fillStyle = '#92400E'
        ctx.fillRect(x + 18, GROUND_Y - trunkH, 7, trunkH)
        // Copa doble
        ctx.fillStyle = pr.idx % 3 === 0 ? '#34D399' : pr.idx % 3 === 1 ? '#4ADE80' : '#6EE7B7'
        ctx.beginPath(); ctx.arc(x + 22, GROUND_Y - trunkH - 20, 24, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = pr.idx % 2 === 0 ? '#10B981' : '#059669'
        ctx.beginPath(); ctx.arc(x + 36, GROUND_Y - trunkH - 10, 18, 0, Math.PI * 2); ctx.fill()
        // Banca de parque
        ctx.fillStyle = '#A16207'
        ctx.fillRect(x + 50, GROUND_Y - 18, 46, 6)
        ctx.fillRect(x + 56, GROUND_Y - 12, 5, 12)
        ctx.fillRect(x + 86, GROUND_Y - 12, 5, 12)
        ctx.fillStyle = '#92400E'
        ctx.fillRect(x + 50, GROUND_Y - 25, 46, 5)
        // Flores
        if (pr.idx % 2 === 0) {
          for (let f = 0; f < 4; f++) {
            ctx.fillStyle = ['#FCD34D','#F9A8D4','#86EFAC','#60A5FA'][f]
            ctx.beginPath(); ctx.arc(x + 100 + f * 10, GROUND_Y - 7, 4, 0, Math.PI * 2); ctx.fill()
          }
        }

      } else if (p === 'edu') {
        if (pr.idx % 3 === 0) {
          // Bus escolar amarillo
          ctx.fillStyle = '#FDE047'
          ctx.beginPath(); ctx.roundRect(x, GROUND_Y - 50, 100, 40, 9); ctx.fill()
          ctx.fillStyle = '#1E293B'
          ctx.fillRect(x + 8, GROUND_Y - 42, 20, 15)
          ctx.fillRect(x + 34, GROUND_Y - 42, 20, 15)
          ctx.fillRect(x + 60, GROUND_Y - 42, 20, 15)
          ctx.fillStyle = '#38BDF8'
          ctx.fillRect(x + 8, GROUND_Y - 42, 20, 15)
          ctx.fillRect(x + 34, GROUND_Y - 42, 20, 15)
          // Ruedas
          ctx.fillStyle = '#0F172A'
          ctx.beginPath(); ctx.arc(x + 20, GROUND_Y - 8, 9, 0, Math.PI * 2); ctx.fill()
          ctx.beginPath(); ctx.arc(x + 78, GROUND_Y - 8, 9, 0, Math.PI * 2); ctx.fill()
          ctx.fillStyle = '#475569'
          ctx.beginPath(); ctx.arc(x + 20, GROUND_Y - 8, 4, 0, Math.PI * 2); ctx.fill()
          ctx.beginPath(); ctx.arc(x + 78, GROUND_Y - 8, 4, 0, Math.PI * 2); ctx.fill()
          // Letrero
          ctx.fillStyle = '#0F172A'
          ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'
          ctx.fillText('ESCUELA', x + 50, GROUND_Y - 55)
        } else if (pr.idx % 3 === 1) {
          // Reloj de campus
          ctx.fillStyle = '#475569'
          ctx.fillRect(x + 24, GROUND_Y - 85, 8, 85)
          ctx.fillStyle = '#F8FAFC'
          ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 3
          ctx.beginPath(); ctx.arc(x + 28, GROUND_Y - 90, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
          // Agujas
          const ang = (frame * 0.008) % (Math.PI * 2)
          ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'
          ctx.beginPath(); ctx.moveTo(x + 28, GROUND_Y - 90)
          ctx.lineTo(x + 28 + Math.cos(ang - Math.PI / 2) * 11, GROUND_Y - 90 + Math.sin(ang - Math.PI / 2) * 11)
          ctx.stroke()
          ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.moveTo(x + 28, GROUND_Y - 90)
          ctx.lineTo(x + 28 + Math.cos(ang * 12 - Math.PI / 2) * 15, GROUND_Y - 90 + Math.sin(ang * 12 - Math.PI / 2) * 15)
          ctx.stroke()
        } else {
          // Cancha de básquetbol (miniatura)
          ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2
          ctx.strokeRect(x + 5, GROUND_Y - 32, 80, 32)
          ctx.beginPath(); ctx.arc(x + 45, GROUND_Y - 16, 12, 0, Math.PI * 2); ctx.stroke()
          // Tablero y aro
          ctx.fillStyle = '#475569'; ctx.fillRect(x + 70, GROUND_Y - 55, 3, 23)
          ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2
          ctx.beginPath(); ctx.arc(x + 75, GROUND_Y - 32, 7, 0, Math.PI); ctx.stroke()
        }

      } else if (p === 'mall') {
        // Letrero luminoso animado + vitrina
        const neonColor = pr.idx % 2 === 0 ? '#EC4899' : '#8B5CF6'
        const glow = Math.sin(frame * 0.08 + pr.idx) * 0.3 + 0.7
        ctx.fillStyle = '#0F172A'
        ctx.fillRect(x + 24, GROUND_Y - 90, 6, 90)
        // Panel del cartel
        ctx.fillStyle = neonColor
        ctx.globalAlpha = glow
        ctx.beginPath(); ctx.roundRect(x, GROUND_Y - 110, 72, 28, 8); ctx.fill()
        ctx.globalAlpha = 1
        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
        ctx.fillText(pr.idx % 3 === 0 ? 'SHOP' : pr.idx % 3 === 1 ? 'CAFÉ' : 'MALL', x + 36, GROUND_Y - 90)
        // Vitrina
        ctx.fillStyle = `rgba(${pr.idx % 2 === 0 ? '236,72,153' : '139,92,246'},0.18)`
        ctx.beginPath(); ctx.roundRect(x, GROUND_Y - 55, 90, 55, [0, 0, 6, 6]); ctx.fill()
        ctx.strokeStyle = neonColor; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.roundRect(x, GROUND_Y - 55, 90, 55, [0, 0, 6, 6]); ctx.stroke()
        // Maniquí simple
        ctx.fillStyle = '#6366F1'
        ctx.beginPath(); ctx.arc(x + 45, GROUND_Y - 40, 7, 0, Math.PI * 2); ctx.fill()
        ctx.fillRect(x + 41, GROUND_Y - 32, 8, 20)

      } else if (p === 'hospital') {
        if (pr.idx % 2 === 0) {
          // Ambulancia detallada
          ctx.fillStyle = '#F8FAFC'
          ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.roundRect(x, GROUND_Y - 48, 90, 38, 8); ctx.fill(); ctx.stroke()
          // Franja naranja emergencia
          ctx.fillStyle = '#FB923C'
          ctx.fillRect(x, GROUND_Y - 48, 90, 7)
          // Cruz roja
          ctx.fillStyle = '#EF4444'
          ctx.fillRect(x + 38, GROUND_Y - 36, 5, 18)
          ctx.fillRect(x + 31, GROUND_Y - 29, 19, 5)
          // Texto ambulancia
          ctx.fillStyle = '#3B82F6'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'
          ctx.fillText('AMBULANCIA', x + 45, GROUND_Y - 50)
          // Sirenas
          const sirenOn = Math.floor(frame * 0.08) % 2 === 0
          ctx.fillStyle = sirenOn ? '#EF4444' : '#3B82F6'
          ctx.beginPath(); ctx.roundRect(x + 25, GROUND_Y - 55, 15, 7, 3); ctx.fill()
          ctx.fillStyle = sirenOn ? '#3B82F6' : '#EF4444'
          ctx.beginPath(); ctx.roundRect(x + 50, GROUND_Y - 55, 15, 7, 3); ctx.fill()
          // Ruedas
          ctx.fillStyle = '#0F172A'
          ctx.beginPath(); ctx.arc(x + 20, GROUND_Y - 8, 9, 0, Math.PI * 2); ctx.fill()
          ctx.beginPath(); ctx.arc(x + 70, GROUND_Y - 8, 9, 0, Math.PI * 2); ctx.fill()
        } else {
          // Cruz médica con poste
          ctx.fillStyle = '#475569'; ctx.fillRect(x + 25, GROUND_Y - 85, 7, 85)
          ctx.fillStyle = '#EF4444'
          ctx.fillRect(x + 10, GROUND_Y - 70, 37, 10)
          ctx.fillRect(x + 24, GROUND_Y - 85, 10, 37)
          // Destellos
          ctx.fillStyle = `rgba(239,68,68,${0.3 + Math.sin(frame * 0.12) * 0.3})`
          ctx.beginPath(); ctx.arc(x + 28, GROUND_Y - 70, 22, 0, Math.PI * 2); ctx.fill()
        }

      } else if (p === 'finance') {
        // Poste neón con holograma flotante y ticker de bolsa
        const neonGlow = 0.6 + Math.sin(frame * 0.07 + pr.idx) * 0.4
        // Poste
        ctx.strokeStyle = `rgba(0,217,255,${neonGlow})`
        ctx.lineWidth = 2.5; ctx.shadowColor = '#00D9FF'; ctx.shadowBlur = 14
        ctx.beginPath(); ctx.moveTo(x + 20, GROUND_Y); ctx.lineTo(x + 20, GROUND_Y - 95); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x + 20, GROUND_Y - 95); ctx.lineTo(x + 46, GROUND_Y - 95); ctx.stroke()
        ctx.shadowBlur = 0
        // Orbe en punta
        ctx.fillStyle = `rgba(0,217,255,${neonGlow})`
        ctx.beginPath(); ctx.arc(x + 46, GROUND_Y - 92, 5, 0, Math.PI * 2); ctx.fill()
        // Panel holograma
        if (pr.idx % 2 === 0) {
          ctx.fillStyle = 'rgba(0,217,255,0.08)'
          ctx.strokeStyle = `rgba(0,217,255,${neonGlow * 0.7})`
          ctx.lineWidth = 1
          ctx.beginPath(); ctx.roundRect(x + 50, GROUND_Y - 110, 55, 32, 4); ctx.fill(); ctx.stroke()
          ctx.fillStyle = `rgba(0,217,255,${neonGlow})`
          ctx.font = 'bold 9px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
          ctx.fillText('NASDAQ', x + 77, GROUND_Y - 94)
          ctx.fillStyle = `rgba(52,211,153,${neonGlow})`
          ctx.fillText('▲ 2.4%', x + 77, GROUND_Y - 83)
        } else {
          // Ticker LED
          ctx.fillStyle = 'rgba(10,20,55,0.9)'
          ctx.beginPath(); ctx.roundRect(x + 48, GROUND_Y - 70, 70, 20, 4); ctx.fill()
          ctx.fillStyle = `rgba(0,255,153,${neonGlow})`
          ctx.font = 'bold 8px "JetBrains Mono", monospace'; ctx.textAlign = 'left'
          ctx.fillText('BTC ▲ $98k', x + 52, GROUND_Y - 56)
        }

      } else if (p === 'industrial') {
        // Torre / antena con cables y luz parpadeante
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(x + 15, GROUND_Y); ctx.lineTo(x + 28, GROUND_Y - 95); ctx.lineTo(x + 42, GROUND_Y)
        ctx.stroke()
        // Brazos cruzados
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x + 20, GROUND_Y - 50); ctx.lineTo(x + 36, GROUND_Y - 50)
        ctx.moveTo(x + 22, GROUND_Y - 70); ctx.lineTo(x + 34, GROUND_Y - 70)
        ctx.stroke()
        // Luz de advertencia parpadeante
        const blinking = Math.floor(frame * 0.09) % 3 !== 0
        ctx.fillStyle = blinking ? '#EF4444' : '#7F1D1D'
        ctx.shadowColor = '#EF4444'; ctx.shadowBlur = blinking ? 12 : 0
        ctx.beginPath(); ctx.arc(x + 28, GROUND_Y - 98, 5, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
        // Cables hacia el suelo
        ctx.strokeStyle = 'rgba(100,116,139,0.6)'; ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x + 28, GROUND_Y - 50); ctx.bezierCurveTo(x + 60, GROUND_Y - 20, x + 80, GROUND_Y - 10, x + 90, GROUND_Y - 25)
        ctx.stroke()
        // Cilindro depósito
        if (pr.idx % 2 === 0) {
          ctx.fillStyle = '#374151'; ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.roundRect(x + 55, GROUND_Y - 55, 32, 55, 5); ctx.fill(); ctx.stroke()
          ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'
          ctx.fillText('DATA', x + 71, GROUND_Y - 32)
        }

      } else if (p === 'future') {
        // Portal holográfico + arco de tormenta
        const futurePulse = 0.5 + Math.sin(frame * 0.1 + pr.idx * 1.5) * 0.5
        // Arco neón
        ctx.strokeStyle = `rgba(192,132,252,${futurePulse})`
        ctx.lineWidth = 3; ctx.shadowColor = '#C084FC'; ctx.shadowBlur = 20
        ctx.beginPath(); ctx.arc(x + 40, GROUND_Y, 70, Math.PI, 0); ctx.stroke()
        ctx.shadowBlur = 0
        // Columnas del arco
        ctx.lineWidth = 4
        ctx.beginPath(); ctx.moveTo(x - 30, GROUND_Y); ctx.lineTo(x - 30, GROUND_Y - 55); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x + 110, GROUND_Y); ctx.lineTo(x + 110, GROUND_Y - 55); ctx.stroke()
        // Partícula orbitando
        const orbAng = frame * 0.06 + pr.idx * 2
        ctx.fillStyle = `rgba(216,180,254,${futurePulse})`
        ctx.beginPath(); ctx.arc(x + 40 + Math.cos(orbAng) * 50, GROUND_Y - 35 + Math.sin(orbAng) * 20, 4, 0, Math.PI * 2); ctx.fill()
        // Texto holográfico
        ctx.fillStyle = `rgba(192,132,252,${futurePulse * 0.9})`
        ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
        ctx.fillText('PORTAL', x + 40, GROUND_Y - 78)
      }

      ctx.restore()
    }

    // ── VENTANAS ILUMINADAS EN EDIFICIOS ──────────────────────────
    function drawBuildingWindows(bx, bGroundY, bw, bh, winRows, winCols, theme, frame) {
      const colW = (bw - 20) / winCols
      const rowH = (bh - 30) / winRows
      for (let r = 0; r < winRows; r++) {
        for (let c = 0; c < winCols; c++) {
          const wx = bx + 10 + c * colW + 2
          const wy = bGroundY - bh + 18 + r * rowH + 2
          const ww = colW - 6; const wh = rowH - 5
          if (ww < 4 || wh < 4) continue
          const lit = ((r * winCols + c + Math.floor(frame * 0.005 + bx)) % 7) !== 0
          if (theme.dark) {
            ctx.fillStyle = lit
              ? (theme.mode === 'night' || theme.mode === 'storm' ? `rgba(0,217,255,0.75)` : `rgba(251,146,60,0.60)`)
              : 'rgba(5,10,25,0.8)'
          } else {
            ctx.fillStyle = lit ? 'rgba(254,240,138,0.70)' : 'rgba(200,220,255,0.30)'
          }
          ctx.fillRect(wx, wy, ww, wh)
        }
      }
    }

    function drawCyclist(p, theme, frame) {
      const duck = p.ducking && !p.jumping
      const bodyOffsetY = duck ? 16 : 0
      const bikeY = p.y

      ctx.save()
      ctx.translate(PLAYER_X, bikeY)

      if (theme.dark) {
        const beam = ctx.createLinearGradient(28, -32 + bodyOffsetY, 290, -10)
        beam.addColorStop(0, 'rgba(0,217,255,0.42)')
        beam.addColorStop(1, 'rgba(0,217,255,0)')
        ctx.fillStyle = beam
        ctx.beginPath()
        ctx.moveTo(28, -32 + bodyOffsetY)
        ctx.lineTo(290, -75); ctx.lineTo(290, 18); ctx.closePath()
        ctx.fill()
      }

      const shadowScale = Math.max(0.35, 1 - (GROUND_Y - bikeY) / 220)
      ctx.fillStyle = 'rgba(15,23,42,0.18)'
      ctx.beginPath()
      ctx.ellipse(0, GROUND_Y - bikeY + 5, 40 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2)
      ctx.fill()

      const drawWheel = (wx, hubColor) => {
        ctx.save()
        ctx.translate(wx, -18)
        ctx.rotate(p.wheelAngle)
        ctx.strokeStyle = theme.dark ? '#E2E8F0' : '#0F172A'
        ctx.lineWidth = 4
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke()
        ctx.strokeStyle = 'rgba(148,163,184,0.65)'; ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(-16, 0); ctx.lineTo(16, 0)
        ctx.moveTo(0, -16); ctx.lineTo(0, 16)
        ctx.moveTo(-11, -11); ctx.lineTo(11, 11)
        ctx.moveTo(11, -11); ctx.lineTo(-11, 11)
        ctx.stroke()
        ctx.fillStyle = hubColor
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
      drawWheel(-28, '#3B82F6')
      drawWheel(28, '#EC4899')

      ctx.strokeStyle = theme.dark ? '#F8FAFC' : '#0F172A'
      ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-28, -18); ctx.lineTo(-4, -18)
      ctx.lineTo(16, -40 + bodyOffsetY * 0.4); ctx.lineTo(-10, -40 + bodyOffsetY * 0.4); ctx.closePath()
      ctx.moveTo(16, -40 + bodyOffsetY * 0.4); ctx.lineTo(28, -18)
      ctx.moveTo(14, -46 + bodyOffsetY * 0.4); ctx.lineTo(23, -46 + bodyOffsetY * 0.4)
      ctx.stroke()

      const torsoGrad = ctx.createLinearGradient(-15, -62, 16, -34)
      torsoGrad.addColorStop(0, '#3B82F6'); torsoGrad.addColorStop(1, '#8B5CF6')

      ctx.save()
      ctx.translate(-4, -42 + bodyOffsetY)
      ctx.rotate(duck ? 0.45 : Math.sin(frame * 0.15) * 0.04)
      ctx.fillStyle = torsoGrad
      ctx.beginPath(); ctx.roundRect(-8, -22, 24, 15, 7); ctx.fill()
      ctx.fillStyle = theme.dark ? '#00D9FF' : '#0F172A'
      ctx.beginPath(); ctx.arc(10, -29, 8.5, 0, Math.PI * 2); ctx.fill()
      // Casco con visera
      ctx.fillStyle = '#1E3A8A'
      ctx.beginPath(); ctx.arc(10, -31, 8, Math.PI, 0); ctx.fill()
      ctx.fillStyle = '#38BDF8'
      ctx.beginPath(); ctx.roundRect(12, -33, 7, 4, 2); ctx.fill()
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
        ctx.moveTo(ob.x + 4, y + ob.h - 7); ctx.lineTo(ob.x + ob.w / 2 - 4, y); ctx.lineTo(ob.x + ob.w / 2 + 4, y); ctx.lineTo(ob.x + ob.w - 4, y + ob.h - 7)
        ctx.closePath(); ctx.fill()
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ob.x + 9, y + 16, ob.w - 18, 6)
        ctx.fillRect(ob.x + 11, y + 28, ob.w - 22, 5)

      } else if (ob.type === 'HYDRANT') {
        ctx.fillStyle = '#DC2626'
        ctx.beginPath(); ctx.roundRect(ob.x + 6, y + 8, ob.w - 12, ob.h - 8, 5); ctx.fill()
        ctx.fillStyle = '#991B1B'
        ctx.beginPath(); ctx.arc(ob.x + ob.w / 2, y + 8, 10, Math.PI, 0); ctx.fill()
        ctx.fillStyle = '#CBD5E1'
        ctx.fillRect(ob.x, y + 16, 7, 8); ctx.fillRect(ob.x + ob.w - 7, y + 16, 7, 8)
        ctx.fillStyle = '#FBBF24'
        ctx.fillRect(ob.x + 10, y + 4, ob.w - 20, 5)

      } else if (ob.type === 'FENCE') {
        ctx.strokeStyle = '#64748B'; ctx.lineWidth = 3.5
        ctx.strokeRect(ob.x + 3, y + 4, ob.w - 6, ob.h - 4)
        ctx.beginPath()
        for (let sx = ob.x + 15; sx < ob.x + ob.w - 6; sx += 12) {
          ctx.moveTo(sx, y + 4); ctx.lineTo(sx, y + ob.h)
        }
        ctx.stroke()
        ctx.fillStyle = '#F59E0B'; ctx.fillRect(ob.x, y, ob.w, 8)
        ctx.strokeStyle = '#000000'; ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(ob.x, y + 4); ctx.lineTo(ob.x + ob.w, y + 4)
        ctx.stroke()

      } else if (ob.type === 'SIGN') {
        ctx.fillStyle = '#475569'; ctx.fillRect(ob.x + ob.w / 2 - 2.5, y + 24, 5, ob.h - 24)
        ctx.fillStyle = '#EF4444'
        ctx.beginPath()
        ctx.moveTo(ob.x + ob.w / 2, y); ctx.lineTo(ob.x + ob.w, y + 26); ctx.lineTo(ob.x, y + 26); ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'
        ctx.fillText('!', ob.x + ob.w / 2, y + 22)
        ctx.font = 'bold 7px monospace'; ctx.fillText('PELIGRO', ob.x + ob.w / 2, y + 36)

      } else if (ob.type === 'DRONE') {
        ctx.fillStyle = '#1E1B4B'; ctx.strokeStyle = '#EC4899'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.roundRect(ob.x, y, ob.w, ob.h, 10); ctx.fill(); ctx.stroke()
        // Hélices
        ctx.strokeStyle = '#00D9FF'; ctx.lineWidth = 2.5
        ctx.beginPath(); ctx.moveTo(ob.x + 4, y - 8); ctx.lineTo(ob.x + 20, y - 8); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(ob.x + ob.w - 20, y - 8); ctx.lineTo(ob.x + ob.w - 4, y - 8); ctx.stroke()
        ctx.fillStyle = '#EC4899'; ctx.beginPath(); ctx.arc(ob.x + 12, y - 8, 3, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(ob.x + ob.w - 12, y - 8, 3, 0, Math.PI * 2); ctx.fill()
        // Ojo LED
        ctx.fillStyle = '#FF0040'
        ctx.beginPath(); ctx.arc(ob.x + ob.w / 2, y + 12, 5, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
        ctx.fillText('DRONE', ob.x + ob.w / 2, y + 29)

      } else if (ob.type === 'SERVER') {
        ctx.fillStyle = theme.dark ? '#0F172A' : '#1E293B'; ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.roundRect(ob.x, y, ob.w, ob.h, 8); ctx.fill(); ctx.stroke()
        // LEDs
        ctx.fillStyle = '#EF4444'
        ctx.beginPath(); ctx.arc(ob.x + 10, y + 12, 3.5, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(ob.x + 10, y + 26, 3.5, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(ob.x + 10, y + 40, 3.5, 0, Math.PI * 2); ctx.fill()
        // Líneas de rack
        ctx.strokeStyle = 'rgba(239,68,68,0.3)'; ctx.lineWidth = 1
        for (let rl = 0; rl < 4; rl++) {
          ctx.beginPath(); ctx.moveTo(ob.x + 18, y + 8 + rl * 14); ctx.lineTo(ob.x + ob.w - 6, y + 8 + rl * 14); ctx.stroke()
        }
        ctx.fillStyle = '#FCA5A5'; ctx.font = 'bold 9px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
        ctx.fillText('DOWN', ob.x + ob.w / 2, y + 57)

      } else if (ob.type === '404') {
        const g = ctx.createLinearGradient(ob.x, y, ob.x + ob.w, y + ob.h)
        g.addColorStop(0, '#F59E0B'); g.addColorStop(1, '#EF4444')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.roundRect(ob.x, y, ob.w, ob.h, 10); ctx.fill()
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 15px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
        ctx.fillText('404', ob.x + ob.w / 2, y + 29)
        ctx.font = 'bold 8px monospace'; ctx.fillText('NOT FOUND', ob.x + ob.w / 2, y + 42)

      } else if (ob.type === 'BARRICADE') {
        ctx.fillStyle = '#7C3AED'
        ctx.beginPath(); ctx.roundRect(ob.x, y, ob.w, ob.h, 8); ctx.fill()
        ctx.fillStyle = '#FDE047'
        ctx.fillRect(ob.x + 6, y + 8, ob.w - 12, 7)
        ctx.fillRect(ob.x + 6, y + 23, ob.w - 12, 7)
        ctx.fillStyle = '#6D28D9'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'
        ctx.fillText('BLOQUEADO', ob.x + ob.w / 2, y + 40)

      } else {
        // BUG
        const g = ctx.createLinearGradient(ob.x, y, ob.x + ob.w, y + ob.h)
        g.addColorStop(0, '#EC4899'); g.addColorStop(1, '#9333EA')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.roundRect(ob.x, y, ob.w, ob.h, 10); ctx.fill()
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
        ctx.fillText('🐛 BUG', ob.x + ob.w / 2, y + 22)
        ctx.font = 'bold 8px monospace'; ctx.fillText('CRITICAL', ob.x + ob.w / 2, y + 38)
      }

      ctx.restore()
    }

    function tick(now) {
      const dt = Math.min(2, (now - lastTime) / 16.667)
      lastTime = now
      const s = stateRef.current

      if (s.visible) {
        s.frame += 1
        s.holoOffset = (s.holoOffset + 0.4 * dt) % W
        const theme = getStageTheme(s.level)
        const baseSpeed = 5.2 + (s.level - 1) * 0.38
        const speed = s.mode === 'gameover' || s.mode === 'victory' ? 0 : baseSpeed * dt

        for (const c of s.clouds) {
          c.x -= c.spd * dt + speed * 0.1
          if (c.x + c.w < -50) c.x = W + 70
        }
        for (const b of s.farBuildings) {
          b.x -= speed * 0.22
          if (b.x + b.w < -20) b.x += 14 * 115
        }
        for (const b of s.midBuildings) {
          b.x -= speed * 0.48
          if (b.x + b.w < -20) b.x += 10 * 165
        }
        for (const pr of s.props) {
          pr.x -= speed * 0.75
          if (pr.x < -130) pr.x += 9 * 200
        }

        const p = s.player
        p.prevY = p.y
        p.wheelAngle += speed * 0.055

        if (s.mode === 'demo') {
          const upcoming = s.obstacles.find(o => o.x > PLAYER_X && o.x < PLAYER_X + 170)
          if (upcoming && !p.jumping) {
            if (upcoming.type === 'DRONE') {
              p.ducking = true
            } else {
              p.vy = -15.2; p.jumping = true; p.ducking = false
            }
          } else if (!upcoming) { p.ducking = false }
        }

        if (p.jumping) {
          p.y += p.vy * dt
          p.vy += 0.78 * dt
          if (p.y >= GROUND_Y) {
            p.y = GROUND_Y; p.vy = 0; p.jumping = false; p.jumpCount = 0
          }
        }

        if (s.mode === 'playing' || s.mode === 'demo') {
          s.spawnTimer -= dt
          if (s.spawnTimer <= 0) {
            spawnObstacle(s)
            const minGap = Math.max(32, 86 - s.level * 2.4)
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
              s.bannerTimer = 110; s.bannerText = `NIVEL ${nextLevel}/20 · ${nt.zone.toUpperCase()}`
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
              setHud({ score: rounded, highScore: Math.max(s.highScore, rounded), level: s.level, theme: getStageTheme(s.level) })
            }
          }
        }

        // ── HITBOX MORTAL (barrido vertical continuo) ─────────────
        const hCurr = p.ducking && !p.jumping ? 46 : 70
        const minTop = Math.min(p.prevY, p.y) - hCurr
        const maxBot = Math.max(p.prevY, p.y)
        const playerBox = { x: PLAYER_X - 30, y: minTop, w: 60, h: maxBot - minTop }

        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const ob = s.obstacles[i]
          ob.x -= speed
          if (ob.bob !== undefined) ob.bob += 0.12 * dt
          if (ob.x + ob.w < -50) { s.obstacles.splice(i, 1); continue }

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
              // Explosión de partículas
              for (let k = 0; k < 18; k++) {
                const ang = (Math.PI * 2 * k) / 18
                s.particles.push({
                  x: PLAYER_X, y: p.y - 35,
                  vx: Math.cos(ang) * (3 + Math.random() * 4),
                  vy: Math.sin(ang) * (3 + Math.random() * 4) - 2,
                  r: 3 + Math.random() * 4, alpha: 1,
                  color: ['#EF4444','#F59E0B','#EC4899','#FFFFFF'][Math.floor(Math.random() * 4)],
                })
              }
              setHud({ score: finalScore, highScore: s.highScore, level: s.level, theme })
              setGameState('gameover')
            }
          }
        }

        for (let i = s.collectibles.length - 1; i >= 0; i--) {
          const c = s.collectibles[i]
          c.x -= speed; c.bob += 0.09 * dt
          if (c.x < -60) { s.collectibles.splice(i, 1); continue }
          const cy = c.y + Math.sin(c.bob) * 5
          if (s.mode === 'playing' && Math.abs(PLAYER_X - c.x) < 42 && Math.abs(p.y - 34 - cy) < 42) {
            s.score += 50; playSfx('pickup', s.muted)
            for (let k = 0; k < 12; k++) {
              const ang = (Math.PI * 2 * k) / 12
              s.particles.push({ x: c.x, y: cy, vx: Math.cos(ang) * 3.5, vy: Math.sin(ang) * 3.5, r: 3, alpha: 1, color: '#10B981' })
            }
            s.collectibles.splice(i, 1)
          }
        }

        for (let i = s.particles.length - 1; i >= 0; i--) {
          const pt = s.particles[i]
          pt.x += pt.vx * dt; pt.y += pt.vy * dt
          pt.vy += 0.12 * dt; pt.alpha -= 0.028 * dt
          if (pt.alpha <= 0) s.particles.splice(i, 1)
        }

        if (theme.rainCount > 0) {
          for (let i = 0; i < theme.rainCount; i++) {
            const r = s.rain[i]
            r.x -= r.spd * 0.32 * dt; r.y += r.spd * dt
            if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 180) }
            if (r.x < -20) r.x = W + 20
          }
          if (theme.mode === 'storm' && Math.random() < 0.009) s.lightningAlpha = 0.55
          s.lightningAlpha = Math.max(0, s.lightningAlpha - 0.028 * dt)
        }

        if (s.bannerTimer > 0) s.bannerTimer -= dt

        // ── RENDER ────────────────────────────────────────────────
        ctx.save()
        ctx.scale(dpr, dpr)

        // Cielo gradiente
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H)
        skyGrad.addColorStop(0, theme.skyTop)
        skyGrad.addColorStop(0.5, theme.skyMid)
        skyGrad.addColorStop(1, theme.skyBot)
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, W, H)

        // Estrellas (modo oscuro)
        if (theme.dark) {
          for (const st of s.stars) {
            const alpha = 0.3 + Math.sin(s.frame * 0.05 + st.phase) * 0.3
            ctx.fillStyle = `rgba(255,255,255,${alpha})`
            ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill()
          }
        }

        // Sol / Luna
        ctx.save()
        ctx.fillStyle = theme.sunColor
        ctx.shadowColor = theme.sunColor
        ctx.shadowBlur = theme.dark ? 40 : 22
        const isMoon = theme.dark && theme.mode !== 'storm'
        if (isMoon) {
          ctx.beginPath(); ctx.arc(960, 90, 28, 0, Math.PI * 2); ctx.fill()
          ctx.fillStyle = theme.skyTop
          ctx.beginPath(); ctx.arc(970, 82, 20, 0, Math.PI * 2); ctx.fill()
        } else if (!theme.dark) {
          // Rayos del sol
          ctx.globalAlpha = 0.18
          for (let r = 0; r < 8; r++) {
            const ang = (r * Math.PI) / 4 + s.frame * 0.004
            ctx.strokeStyle = theme.sunColor; ctx.lineWidth = 4
            ctx.beginPath(); ctx.moveTo(970 + Math.cos(ang) * 38, 92 + Math.sin(ang) * 38)
            ctx.lineTo(970 + Math.cos(ang) * 65, 92 + Math.sin(ang) * 65); ctx.stroke()
          }
          ctx.globalAlpha = 1
          ctx.beginPath(); ctx.arc(970, 92, 32, 0, Math.PI * 2); ctx.fill()
        }
        ctx.restore()

        // Nubes
        const cloudAlpha = theme.dark ? 0.12 : 0.82
        ctx.fillStyle = theme.dark ? 'rgba(200,220,255,0.10)' : 'rgba(255,255,255,0.88)'
        for (const c of s.clouds) {
          if (theme.dark && theme.rainCount > 0) {
            ctx.fillStyle = 'rgba(30,50,90,0.75)'
          }
          ctx.globalAlpha = cloudAlpha
          ctx.beginPath(); ctx.roundRect(c.x, c.y, c.w, c.h, c.h / 2); ctx.fill()
          if (!theme.dark) {
            ctx.fillStyle = 'rgba(255,255,255,0.95)'
            ctx.beginPath(); ctx.roundRect(c.x + 12, c.y - 10, c.w * 0.6, c.h * 0.7, 12); ctx.fill()
          }
          ctx.globalAlpha = 1
        }

        // Edificios lejanos con ventanas
        for (const b of s.farBuildings) {
          ctx.fillStyle = theme.bFar
          ctx.beginPath(); ctx.roundRect(b.x, GROUND_Y - b.h, b.w, b.h, [8, 8, 0, 0]); ctx.fill()
          if (theme.dark) {
            drawBuildingWindows(b.x, GROUND_Y, b.w, b.h, b.winRows, b.winCols, theme, s.frame)
          }
        }

        // Edificios intermedios con ventanas
        for (const b of s.midBuildings) {
          ctx.fillStyle = theme.bMid
          ctx.strokeStyle = theme.bBorder; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.roundRect(b.x, GROUND_Y - b.h, b.w, b.h, [14, 14, 0, 0]); ctx.fill(); ctx.stroke()
          drawBuildingWindows(b.x, GROUND_Y, b.w, b.h, b.winRows, b.winCols, theme, s.frame)

          // Antenas en noche/tormenta
          if (theme.dark && b.idx % 3 === 0) {
            ctx.strokeStyle = theme.bBorder; ctx.lineWidth = 1.5
            ctx.beginPath(); ctx.moveTo(b.x + b.w / 2, GROUND_Y - b.h); ctx.lineTo(b.x + b.w / 2, GROUND_Y - b.h - 22); ctx.stroke()
            ctx.fillStyle = `rgba(239,68,68,${0.5 + Math.sin(s.frame * 0.09 + b.idx) * 0.5})`
            ctx.beginPath(); ctx.arc(b.x + b.w / 2, GROUND_Y - b.h - 24, 3, 0, Math.PI * 2); ctx.fill()
          }
        }

        // Props de zona
        for (const pr of s.props) {
          drawBackgroundProp(pr, theme, s.frame)
        }

        // Suelo / carretera
        const roadGrad = ctx.createLinearGradient(0, GROUND_Y, 0, H)
        roadGrad.addColorStop(0, theme.road)
        roadGrad.addColorStop(1, theme.roadSide || theme.road)
        ctx.fillStyle = roadGrad; ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y)

        // Línea de acera
        ctx.fillStyle = theme.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
        ctx.fillRect(0, GROUND_Y, W, 3)

        // Líneas punteadas de carretera
        ctx.strokeStyle = theme.roadLine; ctx.lineWidth = 2.8
        ctx.setLineDash([28, 20])
        ctx.lineDashOffset = -(s.frame * baseSpeed * 0.9) % 48
        ctx.beginPath(); ctx.moveTo(0, GROUND_Y + 28); ctx.lineTo(W, GROUND_Y + 28); ctx.stroke()
        ctx.setLineDash([])

        // Coleccionables
        for (const c of s.collectibles) {
          const cy = c.y + Math.sin(c.bob) * 5
          ctx.save()
          ctx.fillStyle = '#ECFDF5'; ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2
          ctx.shadowColor = '#10B981'; ctx.shadowBlur = 8
          ctx.beginPath(); ctx.roundRect(c.x - 44, cy - 15, 88, 30, 15); ctx.fill(); ctx.stroke()
          ctx.shadowBlur = 0
          ctx.fillStyle = '#059669'; ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
          ctx.fillText('✓ DEPLOY OK', c.x, cy + 5)
          ctx.restore()
        }

        // Obstáculos
        for (const ob of s.obstacles) drawObstacle(ob, theme)

        // Ciclista
        drawCyclist(p, theme, s.frame)

        // Partículas
        for (const pt of s.particles) {
          ctx.save(); ctx.globalAlpha = pt.alpha; ctx.fillStyle = pt.color
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.restore()
        }

        // Lluvia
        if (theme.rainCount > 0) {
          ctx.strokeStyle = theme.mode === 'storm' ? 'rgba(192,132,252,0.45)' : 'rgba(186,230,253,0.55)'
          ctx.lineWidth = 1.4
          ctx.beginPath()
          for (let i = 0; i < theme.rainCount; i++) {
            const r = s.rain[i]
            ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.len * 0.32, r.y + r.len)
          }
          ctx.stroke()

          // Relámpago
          if (s.lightningAlpha > 0) {
            ctx.fillStyle = `rgba(224,242,254,${s.lightningAlpha})`
            ctx.fillRect(0, 0, W, H)
            // Rayo en zigzag
            if (s.lightningAlpha > 0.3) {
              ctx.strokeStyle = `rgba(192,132,252,${s.lightningAlpha * 1.5})`
              ctx.lineWidth = 2.5; ctx.shadowColor = '#C084FC'; ctx.shadowBlur = 20
              const lx = 400 + Math.random() * 400
              ctx.beginPath(); ctx.moveTo(lx, 0)
              for (let zy = 0; zy < 200; zy += 25) {
                ctx.lineTo(lx + (Math.random() - 0.5) * 40, zy + 25)
              }
              ctx.stroke(); ctx.shadowBlur = 0
            }
          }
        }

        // Banner de nivel
        if (s.bannerTimer > 0 && s.mode === 'playing') {
          const alpha = Math.min(1, s.bannerTimer / 28)
          ctx.save(); ctx.globalAlpha = alpha
          ctx.fillStyle = 'rgba(10,15,35,0.88)'
          ctx.beginPath(); ctx.roundRect(W / 2 - 230, 48, 460, 44, 22); ctx.fill()
          ctx.strokeStyle = 'rgba(0,217,255,0.5)'; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.roundRect(W / 2 - 230, 48, 460, 44, 22); ctx.stroke()
          ctx.fillStyle = '#00D9FF'; ctx.font = 'bold 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center'
          ctx.fillText('▶ ' + s.bannerText, W / 2, 76)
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
      className="relative py-20 sm:py-24 px-6 bg-transparent overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-48 opacity-60"
        style={{ background: 'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(139,92,246,0.10) 0%, rgba(59,130,246,0.06) 45%, transparent 100%)' }}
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
                style={{ backgroundImage: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 52%, #EC4899 100%)' }}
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
          {/* Barra superior HUD */}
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

          {/* Canvas */}
          <div className="relative w-full aspect-[16/7] min-h-[260px] sm:min-h-[360px]">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              onClick={triggerJump}
              onTouchStart={(e) => { e.preventDefault(); triggerJump() }}
              aria-label="Mini-juego interactivo Javrel Pipeline Runner 20 Niveles"
              className="w-full h-full block cursor-pointer outline-none select-none"
            />

            {gameState === 'demo' && (
              <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-6 sm:pb-8">
                <button
                  type="button"
                  onClick={() => resetAndPlay(false)}
                  className="pointer-events-auto flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold text-xs sm:text-sm shadow-xl hover:scale-105 active:scale-95 transition-transform"
                  style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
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
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0F172A]/50 backdrop-blur-sm p-4">
                <div className="w-full max-w-sm rounded-3xl p-6 text-center bg-white/95 backdrop-blur-xl border border-white shadow-2xl">
                  <div className="text-4xl mb-2">
                    {gameState === 'victory' ? '🏆' : '💥'}
                  </div>
                  <h3 className="text-xl font-black text-[#101633] mb-1">
                    {gameState === 'victory' ? '¡Ciudad Completada!' : '¡Colisión Fatal!'}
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
                      style={{ background: 'linear-gradient(135deg, #00D9FF 0%, #006BFF 50%, #7028FF 100%)' }}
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

          {/* Barra inferior */}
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
