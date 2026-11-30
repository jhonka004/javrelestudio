/**
 * ParallaxTechScene.jsx
 * ─────────────────────────────────────────────────────────────────
 * Mini-juego Endless Runner de 10 Niveles en HTML5 <canvas> (60 FPS)
 * que reemplaza la escena estática javrel-pipeline.svg conservando
 * su estética vectorial (ciclista, edificios, árboles y paleta Aurora).
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import { Play, RotateCcw, Volume2, VolumeX, Trophy, ArrowUp, ArrowDown } from 'lucide-react'

const W = 1200
const H = 500
const GROUND_Y = 420
const PLAYER_X = 210
const HIGH_SCORE_KEY = 'javrel_pipeline_highscore_v1'

const LEVEL_POINTS = [0, 350, 750, 1200, 1700, 2250, 2850, 3500, 4200, 4950, 5800]

function getWeatherForLevel(level) {
  if (level <= 3) {
    return {
      name: 'Día despejado',
      icon: '☀️',
      mode: 'day',
      skyTop: '#EFF6FF',
      skyMid: '#F5F3FF',
      skyBot: '#FCE7F3',
      bFar: 'rgba(199, 210, 254, 0.55)',
      bMid: 'rgba(221, 214, 254, 0.72)',
      bNear: 'rgba(255, 255, 255, 0.88)',
      bBorder: 'rgba(148, 163, 184, 0.35)',
      road: '#E2E8F0',
      roadLine: '#3B82F6',
      sunColor: '#FDE047',
      dark: false,
    }
  }
  if (level <= 6) {
    return {
      name: 'Atardecer cyberpunk',
      icon: '🌇',
      mode: 'sunset',
      skyTop: '#2E1065',
      skyMid: '#9D174D',
      skyBot: '#FB923C',
      bFar: 'rgba(88, 28, 135, 0.6)',
      bMid: 'rgba(109, 40, 217, 0.55)',
      bNear: 'rgba(49, 16, 66, 0.85)',
      bBorder: 'rgba(244, 114, 182, 0.4)',
      road: '#3B0764',
      roadLine: '#F472B6',
      sunColor: '#FDBA74',
      dark: true,
    }
  }
  if (level <= 8) {
    return {
      name: 'Noche neón',
      icon: '🌙',
      mode: 'night',
      skyTop: '#060919',
      skyMid: '#0F172A',
      skyBot: '#1E1B4B',
      bFar: 'rgba(30, 41, 59, 0.75)',
      bMid: 'rgba(30, 27, 75, 0.85)',
      bNear: 'rgba(15, 23, 42, 0.94)',
      bBorder: 'rgba(0, 217, 255, 0.45)',
      road: '#0F172A',
      roadLine: '#00D9FF',
      sunColor: '#E0F2FE',
      dark: true,
    }
  }
  return {
    name: 'Tormenta',
    icon: '⛈️',
    mode: 'storm',
    skyTop: '#030712',
    skyMid: '#111827',
    skyBot: '#1E293B',
    bFar: 'rgba(17, 24, 39, 0.82)',
    bMid: 'rgba(30, 41, 59, 0.88)',
    bNear: 'rgba(15, 23, 42, 0.96)',
    bBorder: 'rgba(139, 92, 246, 0.55)',
    road: '#0B1120',
    roadLine: '#A855F7',
    sunColor: '#94A3B8',
    dark: true,
  }
}

function getLevelFromScore(score) {
  for (let i = 9; i >= 0; i--) {
    if (score >= LEVEL_POINTS[i]) return i + 1
  }
  return 1
}

// Sintetizador Web Audio ligero (cero archivos externos)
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
      osc.frequency.setValueAtTime(280, now)
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.12)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
      osc.start(now)
      osc.stop(now + 0.15)
    } else if (type === 'pickup') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(587, now)
      osc.frequency.setValueAtTime(880, now + 0.06)
      gain.gain.setValueAtTime(0.09, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
      osc.start(now)
      osc.stop(now + 0.2)
    } else if (type === 'levelup') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523, now)
      osc.frequency.setValueAtTime(659, now + 0.08)
      osc.frequency.setValueAtTime(784, now + 0.16)
      gain.gain.setValueAtTime(0.1, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32)
      osc.start(now)
      osc.stop(now + 0.34)
    } else if (type === 'hit') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(190, now)
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.28)
      gain.gain.setValueAtTime(0.1, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
      osc.start(now)
      osc.stop(now + 0.32)
    }
  } catch {
    // Ignorar si el navegador bloquea audio antes de interacción
  }
}

export default function ParallaxTechScene() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)

  const [gameState, setGameState] = useState('demo') // 'demo' | 'playing' | 'gameover' | 'victory'
  const [hud, setHud] = useState({
    score: 0,
    highScore: 0,
    level: 1,
    weather: getWeatherForLevel(1),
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
      vy: 0,
      jumping: false,
      ducking: false,
      wheelAngle: 0,
      jumpCount: 0,
    },
    obstacles: [],
    collectibles: [],
    particles: [],
    rain: Array.from({ length: 75 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 12 + Math.random() * 14,
      spd: 14 + Math.random() * 8,
    })),
    stars: Array.from({ length: 48 }, () => ({
      x: Math.random() * W,
      y: 25 + Math.random() * 210,
      r: 0.8 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    })),
    clouds: [
      { x: 160, y: 85, w: 110, spd: 0.35 },
      { x: 520, y: 125, w: 135, spd: 0.25 },
      { x: 920, y: 75, w: 100, spd: 0.4 },
    ],
    farBuildings: Array.from({ length: 12 }, (_, i) => ({
      x: i * 130,
      w: 75 + (i % 3) * 28,
      h: 120 + ((i * 53) % 130),
    })),
    midBuildings: Array.from({ length: 9 }, (_, i) => ({
      x: i * 175,
      w: 110 + (i % 2) * 35,
      h: 140 + ((i * 67) % 115),
      hasCheck: i % 3 === 1,
    })),
    trees: Array.from({ length: 10 }, (_, i) => ({
      x: i * 155 + 40,
      r: 22 + (i % 3) * 7,
      pink: i % 2 === 0,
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
      vy: 0,
      jumping: false,
      ducking: false,
      wheelAngle: 0,
      jumpCount: 0,
    }
    s.obstacles = []
    s.collectibles = []
    s.particles = []
    s.spawnTimer = 55
    s.pickupTimer = 70
    s.bannerTimer = 90
    s.bannerText = 'NIVEL 1 · DÍA DESPEJADO'
    setEndlessMode(keepEndless)
    setGameState('playing')
    setHud(h => ({
      ...h,
      score: 0,
      level: 1,
      weather: getWeatherForLevel(1),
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
      p.vy = p.jumpCount === 0 ? -15.5 : -13.2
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
          alpha: 0.8,
          color: '#00D9FF',
        })
      }
    }
  }, [resetAndPlay])

  const setDuck = useCallback((active) => {
    const s = stateRef.current
    if (s.mode !== 'playing') return
    s.player.ducking = active
    if (active && s.player.jumping && s.player.vy < 10) {
      s.player.vy = 11
    }
  }, [])

  // Controles de teclado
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

  // Pausar render cuando la sección sale del viewport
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

  // Bucle principal 60 FPS en Canvas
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
      const types = ['BUG', '404', 'SERVER', 'BARRICADE']
      if (s.level >= 2) types.push('DRONE')
      const type = types[Math.floor(Math.random() * types.length)]

      if (type === 'DRONE') {
        s.obstacles.push({
          type,
          x: W + 60,
          y: GROUND_Y - 76, // Obliga a agacharse o hacer doble salto
          w: 58,
          h: 34,
          bob: Math.random() * Math.PI * 2,
        })
      } else if (type === 'SERVER') {
        s.obstacles.push({
          type,
          x: W + 60,
          y: GROUND_Y - 62,
          w: 44,
          h: 62,
        })
      } else {
        s.obstacles.push({
          type,
          x: W + 60,
          y: GROUND_Y - 46,
          w: 54,
          h: 46,
        })
      }
    }

    function spawnPickup(s) {
      const high = Math.random() > 0.45
      s.collectibles.push({
        x: W + 60,
        y: high ? GROUND_Y - 125 : GROUND_Y - 52,
        r: 18,
        bob: Math.random() * Math.PI * 2,
      })
    }

    function drawCyclist(p, weather, frame) {
      const duck = p.ducking && !p.jumping
      const bodyOffsetY = duck ? 16 : 0
      const bikeY = p.y

      ctx.save()
      ctx.translate(PLAYER_X, bikeY)

      // Faro nocturno en Noche Neón / Tormenta
      if (weather.mode === 'night' || weather.mode === 'storm') {
        const beam = ctx.createLinearGradient(28, -32 + bodyOffsetY, 270, -10)
        beam.addColorStop(0, 'rgba(0, 217, 255, 0.42)')
        beam.addColorStop(1, 'rgba(0, 217, 255, 0)')
        ctx.fillStyle = beam
        ctx.beginPath()
        ctx.moveTo(28, -32 + bodyOffsetY)
        ctx.lineTo(270, -68)
        ctx.lineTo(270, 12)
        ctx.closePath()
        ctx.fill()
      }

      // Sombra en el suelo
      const shadowScale = Math.max(0.35, 1 - (GROUND_Y - bikeY) / 220)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)'
      ctx.beginPath()
      ctx.ellipse(0, GROUND_Y - bikeY + 4, 38 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Ruedas trasera (-28) y delantera (+28)
      const drawWheel = (wx, hubColor) => {
        ctx.save()
        ctx.translate(wx, -18)
        ctx.rotate(p.wheelAngle)
        ctx.strokeStyle = weather.dark ? '#E2E8F0' : '#0F172A'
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

      // Cuadro de bicicleta
      ctx.strokeStyle = weather.dark ? '#F8FAFC' : '#0F172A'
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

      // Ciclista (torso degradado azul-violeta)
      const torsoGrad = ctx.createLinearGradient(-15, -62, 16, -34)
      torsoGrad.addColorStop(0, '#3B82F6')
      torsoGrad.addColorStop(1, '#8B5CF6')

      ctx.save()
      ctx.translate(-4, -42 + bodyOffsetY)
      ctx.rotate(duck ? 0.45 : Math.sin(frame * 0.15) * 0.04)

      // Torso
      ctx.fillStyle = torsoGrad
      ctx.beginPath()
      ctx.roundRect(-8, -22, 24, 15, 7)
      ctx.fill()

      // Cabeza / Casco aerodinámico
      ctx.fillStyle = weather.dark ? '#00D9FF' : '#0F172A'
      ctx.beginPath()
      ctx.arc(10, -29, 8.5, 0, Math.PI * 2)
      ctx.fill()

      // Visor cian
      ctx.fillStyle = '#38BDF8'
      ctx.beginPath()
      ctx.roundRect(12, -32, 7, 4, 2)
      ctx.fill()
      ctx.restore()

      ctx.restore()
    }

    function drawObstacle(ob, weather) {
      ctx.save()
      const y = ob.type === 'DRONE' ? ob.y + Math.sin(ob.bob) * 6 : ob.y

      if (ob.type === 'DRONE') {
        // Dron volador neón
        ctx.fillStyle = '#1E1B4B'
        ctx.strokeStyle = '#EC4899'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 10)
        ctx.fill()
        ctx.stroke()

        // Hélices
        ctx.fillStyle = '#00D9FF'
        ctx.fillRect(ob.x + 4, y - 5, 16, 3)
        ctx.fillRect(ob.x + ob.w - 20, y - 5, 16, 3)

        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 10px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('DRONE', ob.x + ob.w / 2, y + 21)
      } else if (ob.type === 'SERVER') {
        ctx.fillStyle = weather.dark ? '#1E293B' : '#0F172A'
        ctx.strokeStyle = '#EF4444'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 8)
        ctx.fill()
        ctx.stroke()

        // Luces de servidor caído
        ctx.fillStyle = '#EF4444'
        ctx.beginPath()
        ctx.arc(ob.x + 12, y + 15, 3, 0, Math.PI * 2)
        ctx.arc(ob.x + 12, y + 30, 3, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#FCA5A5'
        ctx.font = 'bold 9px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText('DOWN', ob.x + ob.w / 2, y + 50)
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
        ctx.fillText('404', ob.x + ob.w / 2, y + 28)
      } else if (ob.type === 'BARRICADE') {
        ctx.fillStyle = '#7C3AED'
        ctx.beginPath()
        ctx.roundRect(ob.x, y, ob.w, ob.h, 8)
        ctx.fill()
        ctx.fillStyle = '#FDE047'
        ctx.fillRect(ob.x + 6, y + 10, ob.w - 12, 6)
        ctx.fillRect(ob.x + 6, y + 24, ob.w - 12, 6)
      } else {
        // BUG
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
        const weather = getWeatherForLevel(s.level)
        const baseSpeed = 5.4 + (s.level - 1) * 0.72
        const speed = s.mode === 'gameover' || s.mode === 'victory' ? 0 : baseSpeed * dt

        // ── Actualizar mundo ──────────────────────────────────────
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
        for (const t of s.trees) {
          t.x -= speed * 0.78
          if (t.x + t.r < -30) t.x += 10 * 155
        }

        // ── Jugador y física ──────────────────────────────────────
        const p = s.player
        p.wheelAngle += speed * 0.055

        if (s.mode === 'demo') {
          // Auto-demo: salta automáticamente obstáculos cercanos
          const upcoming = s.obstacles.find(o => o.x > PLAYER_X && o.x < PLAYER_X + 165)
          if (upcoming && !p.jumping) {
            if (upcoming.type === 'DRONE') {
              p.ducking = true
            } else {
              p.vy = -15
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

        // ── Obstáculos y Collectibles ─────────────────────────────
        if (s.mode === 'playing' || s.mode === 'demo') {
          s.spawnTimer -= dt
          if (s.spawnTimer <= 0) {
            spawnObstacle(s)
            const minGap = Math.max(40, 88 - s.level * 4.5)
            s.spawnTimer = minGap + Math.random() * 48
          }

          s.pickupTimer -= dt
          if (s.pickupTimer <= 0) {
            spawnPickup(s)
            s.pickupTimer = 95 + Math.random() * 75
          }

          // Puntuación continua y subida de nivel
          if (s.mode === 'playing') {
            s.score += dt * (1.2 + s.level * 0.15)
            const rounded = Math.floor(s.score)
            const nextLevel = s.endless ? Math.min(10, getLevelFromScore(rounded)) : getLevelFromScore(rounded)

            if (nextLevel > s.level) {
              s.level = nextLevel
              const nw = getWeatherForLevel(nextLevel)
              s.bannerTimer = 110
              s.bannerText = `NIVEL ${nextLevel}/10 · ${nw.name.toUpperCase()}`
              playSfx('levelup', s.muted)
            }

            // Victoria al completar Nivel 10 (5800 pts) si no está en endless
            if (!s.endless && rounded >= LEVEL_POINTS[10]) {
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
                weather: getWeatherForLevel(s.level),
              })
            }
          }
        }

        // Hitbox del jugador
        const playerTop = p.y - (p.ducking && !p.jumping ? 46 : 68)
        const playerBox = {
          x: PLAYER_X - 24,
          y: playerTop,
          w: 48,
          h: p.y - playerTop - 4,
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
              playerBox.x < ob.x + ob.w - 6 &&
              playerBox.x + playerBox.w > ob.x + 6 &&
              playerBox.y < oy + ob.h - 4 &&
              playerBox.y + playerBox.h > oy + 4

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
                weather,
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

        // Partículas
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const pt = s.particles[i]
          pt.x += pt.vx * dt
          pt.y += pt.vy * dt
          pt.alpha -= 0.03 * dt
          if (pt.alpha <= 0) s.particles.splice(i, 1)
        }

        // Lluvia y relámpagos en Tormenta (Niveles 9-10)
        if (weather.mode === 'storm') {
          for (const r of s.rain) {
            r.x -= r.spd * 0.32 * dt
            r.y += r.spd * dt
            if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 160) }
            if (r.x < -20) r.x = W + 20
          }
          if (Math.random() < 0.008) s.lightningAlpha = 0.45
          s.lightningAlpha = Math.max(0, s.lightningAlpha - 0.03 * dt)
        }

        if (s.bannerTimer > 0) s.bannerTimer -= dt

        // ── RENDER ────────────────────────────────────────────────
        ctx.save()
        ctx.scale(dpr, dpr)

        // Cielo
        const skyGrad = ctx.createLinearGradient(0, 0, W * 0.4, H)
        skyGrad.addColorStop(0, weather.skyTop)
        skyGrad.addColorStop(0.55, weather.skyMid)
        skyGrad.addColorStop(1, weather.skyBot)
        ctx.fillStyle = skyGrad
        ctx.fillRect(0, 0, W, H)

        // Estrellas en noche/tormenta
        if (weather.mode === 'night' || weather.mode === 'storm') {
          for (const st of s.stars) {
            ctx.fillStyle = `rgba(255,255,255,${0.35 + Math.sin(s.frame * 0.05 + st.phase) * 0.35})`
            ctx.beginPath()
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Sol / Luna
        ctx.save()
        ctx.fillStyle = weather.sunColor
        ctx.shadowColor = weather.sunColor
        ctx.shadowBlur = weather.dark ? 32 : 20
        ctx.beginPath()
        ctx.arc(980, 105, 36, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        // Nubes
        ctx.fillStyle = weather.dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.75)'
        for (const c of s.clouds) {
          ctx.beginPath()
          ctx.roundRect(c.x, c.y, c.w, 26, 13)
          ctx.fill()
        }

        // Edificios lejanos
        ctx.fillStyle = weather.bFar
        for (const b of s.farBuildings) {
          ctx.beginPath()
          ctx.roundRect(b.x, GROUND_Y - b.h, b.w, b.h, [10, 10, 0, 0])
          ctx.fill()
        }

        // Edificios medios + detalles
        for (const b of s.midBuildings) {
          ctx.fillStyle = weather.bMid
          ctx.strokeStyle = weather.bBorder
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.roundRect(b.x, GROUND_Y - b.h, b.w, b.h, [12, 12, 0, 0])
          ctx.fill()
          ctx.stroke()

          // Ventanas / líneas
          ctx.fillStyle = weather.mode === 'night'
            ? 'rgba(0, 217, 255, 0.55)'
            : weather.dark
            ? 'rgba(244, 114, 182, 0.35)'
            : 'rgba(139, 92, 246, 0.25)'
          ctx.fillRect(b.x + 16, GROUND_Y - b.h + 22, b.w - 32, 7)
          ctx.fillRect(b.x + 16, GROUND_Y - b.h + 38, (b.w - 32) * 0.65, 7)

          if (b.hasCheck) {
            ctx.fillStyle = weather.dark ? 'rgba(0, 217, 255, 0.25)' : 'rgba(59, 130, 246, 0.16)'
            ctx.beginPath()
            ctx.arc(b.x + b.w / 2, GROUND_Y - b.h / 2 + 10, 18, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Árboles circulares translúcidos
        for (const t of s.trees) {
          ctx.strokeStyle = weather.dark ? 'rgba(148,163,184,0.4)' : '#94A3B8'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.moveTo(t.x, GROUND_Y)
          ctx.lineTo(t.x, GROUND_Y - 46)
          ctx.stroke()

          ctx.fillStyle = t.pink ? 'rgba(236, 72, 153, 0.28)' : 'rgba(59, 130, 246, 0.28)'
          ctx.beginPath()
          ctx.arc(t.x, GROUND_Y - 58, t.r, 0, Math.PI * 2)
          ctx.fill()
        }

        // Carretera + línea de flujo de datos
        ctx.fillStyle = weather.road
        ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y)
        ctx.strokeStyle = weather.roadLine
        ctx.lineWidth = 3
        ctx.setLineDash([28, 20])
        ctx.lineDashOffset = (s.frame * speed * 0.9) % 48
        ctx.beginPath()
        ctx.moveTo(0, GROUND_Y + 26)
        ctx.lineTo(W, GROUND_Y + 26)
        ctx.stroke()
        ctx.setLineDash([])

        // Ítems DEPLOY OK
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

        // Obstáculos
        for (const ob of s.obstacles) {
          drawObstacle(ob, weather)
        }

        // Ciclista
        drawCyclist(p, weather, s.frame)

        // Partículas
        for (const pt of s.particles) {
          ctx.save()
          ctx.globalAlpha = pt.alpha
          ctx.fillStyle = pt.color
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }

        // Lluvia + relámpagos (Niveles 9-10)
        if (weather.mode === 'storm') {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)'
          ctx.lineWidth = 1.4
          ctx.beginPath()
          for (const r of s.rain) {
            ctx.moveTo(r.x, r.y)
            ctx.lineTo(r.x - r.len * 0.32, r.y + r.len)
          }
          ctx.stroke()

          if (s.lightningAlpha > 0) {
            ctx.fillStyle = `rgba(224, 242, 254, ${s.lightningAlpha})`
            ctx.fillRect(0, 0, W, H)
          }
        }

        // Banner transitorio de subida de nivel
        if (s.bannerTimer > 0 && s.mode === 'playing') {
          const alpha = Math.min(1, s.bannerTimer / 25)
          ctx.save()
          ctx.globalAlpha = alpha
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)'
          ctx.beginPath()
          ctx.roundRect(W / 2 - 185, 58, 370, 40, 20)
          ctx.fill()
          ctx.fillStyle = '#FFFFFF'
          ctx.font = 'bold 13px "JetBrains Mono", monospace'
          ctx.textAlign = 'center'
          ctx.fillText(s.bannerText, W / 2, 83)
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
      {/* Transición Aurora superior suave */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(139,92,246,0.10) 0%, rgba(59,130,246,0.06) 45%, transparent 100%)',
        }}
        aria-hidden
      />

      <div className="max-w-7xl mx-auto">
        {/* Encabezado de sección */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-4 text-xs font-mono font-semibold uppercase tracking-widest bg-white/80 backdrop-blur-md border border-slate-200/80 text-[#3B82F6] shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-pulse" />
              Mini-Juego Interactivo · 10 Niveles · 60 FPS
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
            Esquiva bugs, errores 404 y drones mientras recoges <strong className="text-[#0F172A]">Deploy OK</strong>.
            Supera los 10 niveles con clima dinámico desde día despejado hasta tormenta neón.
          </p>
        </div>

        {/* Contenedor protagonista Glassmorphism */}
        <div className="relative w-full rounded-3xl overflow-hidden bg-white/80 backdrop-blur-xl border border-white/80 shadow-2xl shadow-slate-200/70">
          {/* Barra superior tipo ventana de estudio + HUD minimalista */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]/80" />
              <span className="ml-1.5 font-mono text-[11px] font-semibold text-[#475569] hidden sm:inline">
                javrel-pipeline.game · 60 FPS
              </span>
            </div>

            {/* HUD Central: Nivel, Puntaje, Clima */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] font-bold">
                Nivel {hud.level}/10
              </span>
              <span className="px-2.5 py-1 rounded-full bg-violet-50 text-[#7C3AED] font-bold">
                {String(hud.score).padStart(4, '0')} pts
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold">
                <Trophy className="w-3 h-3" /> Récord: {hud.highScore}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[#334155] font-semibold">
                {hud.weather.icon} {hud.weather.name}
              </span>
            </div>

            {/* Botones Reiniciar y Silenciar */}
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

          {/* Canvas del juego */}
          <div className="relative w-full aspect-[16/7] min-h-[260px] sm:min-h-[360px]">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              onClick={triggerJump}
              onTouchStart={(e) => {
                e.preventDefault()
                triggerJump()
              }}
              aria-label="Mini-juego interactivo Javrel Pipeline Runner"
              className="w-full h-full block cursor-pointer outline-none select-none"
            />

            {/* Overlay Modo Demo */}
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

            {/* Controles táctiles discretos en juego activo (móvil/tablet) */}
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

            {/* Overlay Game Over / Victoria */}
            {(gameState === 'gameover' || gameState === 'victory') && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-sm p-4">
                <div className="w-full max-w-sm rounded-3xl p-6 text-center bg-white/95 backdrop-blur-xl border border-white shadow-2xl">
                  <div className="text-3xl mb-2">
                    {gameState === 'victory' ? '🏆' : '💥'}
                  </div>
                  <h3 className="text-xl font-black text-[#101633] mb-1">
                    {gameState === 'victory'
                      ? '¡Pipeline Completado!'
                      : '¡Bug en Producción!'}
                  </h3>
                  <p className="text-xs text-[#52617F] mb-4">
                    {gameState === 'victory'
                      ? 'Superaste los 10 niveles y llevaste el sistema a producción.'
                      : `Llegaste al Nivel ${hud.level}/10 (${hud.weather.name}).`}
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

          {/* Pie de ventana */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-200/60 bg-white/75 backdrop-blur-md">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-[#475569]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              CI/CD Runner · 10 Niveles · Clima Dinámico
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
