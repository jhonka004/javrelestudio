/**
 * worker/immersive-tools.js — Generadores de código cinematográfico, 3D,
 * tokens de diseño Tailwind v4, pipeline multimedia R2 y auditoría de performance.
 */

export function buildScrollytellingEngine({
  total_frames = 180,
  r2_base_url = 'https://assets.javrelstudio.online/sequences/hero',
  format = 'webp',
  overlay_headlines = ['WAKE THE BEANS', 'LET IT BLOOM', 'PURE EXTRACTION'],
} = {}) {
  const framesCount = Math.min(Math.max(Number(total_frames) || 180, 30), 360)
  const ext = format === 'avif' ? 'avif' : 'webp'
  const cleanBase = String(r2_base_url).replace(/\/+$/, '')
  const headlinesJson = JSON.stringify(
    Array.isArray(overlay_headlines) && overlay_headlines.length > 0
      ? overlay_headlines
      : ['WAKE THE BEANS', 'LET IT BLOOM', 'PURE EXTRACTION']
  )

  const componentTsx = `import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export interface EditorialLayer {
  headline: string
  subline?: string
  startProgress: number
  endProgress: number
  depth: 'behind' | 'front'
}

export interface CanvasScrollSequenceProps {
  totalFrames?: number
  baseUrl?: string
  extension?: 'webp' | 'avif'
  layers?: EditorialLayer[]
  scrollHeightVh?: number
  className?: string
}

const DEFAULT_HEADLINES: string[] = ${headlinesJson}

const DEFAULT_LAYERS: EditorialLayer[] = DEFAULT_HEADLINES.map((headline, idx) => {
  const step = 1 / DEFAULT_HEADLINES.length
  return {
    headline,
    startProgress: Number((idx * step).toFixed(2)),
    endProgress: Number(((idx + 1) * step).toFixed(2)),
    depth: idx % 2 === 0 ? 'behind' : 'front',
  }
})

export const CanvasScrollSequence: React.FC<CanvasScrollSequenceProps> = ({
  totalFrames = ${framesCount},
  baseUrl = '${cleanBase}',
  extension = '${ext}',
  layers = DEFAULT_LAYERS,
  scrollHeightVh = 420,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagesRef = useRef<HTMLImageElement[]>([])
  const frameStateRef = useRef({ frame: 0 })
  const [loadProgress, setLoadProgress] = useState(0)
  const [activeLayerIdx, setActiveLayerIdx] = useState(0)

  const getFrameSrc = (index: number) => {
    const padded = String(index + 1).padStart(4, '0')
    return \`\${baseUrl}/frame_\${padded}.\${extension}\`
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let isDisposed = false
    let rafId = 0

    // 1. Lenis Smooth Scroll sincronizado con GSAP Ticker
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    const onLenisScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onLenisScroll)

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tickerFn)
    gsap.ticker.lagSmoothing(0)

    // 2. Escalado Retina/DPR limitado a 2x para 60 FPS constantes
    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = window.innerWidth
      const height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = \`\${width}px\`
      canvas.style.height = \`\${height}px\`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      renderFrame(Math.round(frameStateRef.current.frame))
    }

    // 3. Renderizado tipo object-fit: cover en <canvas>
    const renderFrame = (frameIndex: number) => {
      const img = imagesRef.current[frameIndex]
      if (!img || !img.complete || img.naturalWidth === 0) return

      const vw = window.innerWidth
      const vh = window.innerHeight
      const imgRatio = img.naturalWidth / img.naturalHeight
      const viewRatio = vw / vh

      let drawWidth = vw
      let drawHeight = vh
      let offsetX = 0
      let offsetY = 0

      if (viewRatio > imgRatio) {
        drawHeight = vw / imgRatio
        offsetY = (vh - drawHeight) / 2
      } else {
        drawWidth = vh * imgRatio
        offsetX = (vw - drawWidth) / 2
      }

      ctx.clearRect(0, 0, vw, vh)
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)
    }

    // 4. Precarga progresiva en memoria (frame 0 prioritario + lotes en segundo plano)
    const images: HTMLImageElement[] = new Array(totalFrames)
    imagesRef.current = images
    let loadedCount = 0

    const loadFrame = (idx: number) =>
      new Promise<void>((resolve) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.decoding = 'async'
        img.src = getFrameSrc(idx)
        img.onload = () => {
          if (isDisposed) return resolve()
          loadedCount += 1
          if (idx === 0) renderFrame(0)
          if (loadedCount % 6 === 0 || loadedCount === totalFrames) {
            setLoadProgress(Math.round((loadedCount / totalFrames) * 100))
          }
          resolve()
        }
        img.onerror = () => resolve()
        images[idx] = img
      })

    const preloadInChunks = async () => {
      await loadFrame(0)
      const chunkSize = 12
      for (let i = 1; i < totalFrames; i += chunkSize) {
        if (isDisposed) break
        const batch: Promise<void>[] = []
        for (let j = i; j < Math.min(i + chunkSize, totalFrames); j++) {
          batch.push(loadFrame(j))
        }
        await Promise.all(batch)
      }
    }

    preloadInChunks()
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas, { passive: true })

    // 5. GSAP ScrollTrigger scrub a 60 FPS
    const gsapCtx = gsap.context(() => {
      gsap.to(frameStateRef.current, {
        frame: totalFrames - 1,
        snap: 'frame',
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          onUpdate: (self) => {
            const p = self.progress
            const nextIdx = layers.findIndex((l) => p >= l.startProgress && p <= l.endProgress)
            if (nextIdx !== -1) setActiveLayerIdx(nextIdx)
            cancelAnimationFrame(rafId)
            rafId = requestAnimationFrame(() => {
              renderFrame(Math.round(frameStateRef.current.frame))
            })
          },
        },
      })
    }, containerRef)

    return () => {
      isDisposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resizeCanvas)
      gsapCtx.revert()
      gsap.ticker.remove(tickerFn)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      imagesRef.current = []
    }
  }, [totalFrames, baseUrl, extension])

  const currentLayer = layers[activeLayerIdx] || layers[0]

  return (
    <section
      ref={containerRef}
      style={{ height: \`\${scrollHeightVh}vh\` }}
      className={\`relative w-full bg-[#090807] text-[#F5EFE6] \${className}\`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Capa Tipográfica Trasera (z-10, detrás del sujeto en canvas con alpha o blend) */}
        <div
          aria-hidden={currentLayer?.depth !== 'behind'}
          className={\`pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 transition-opacity duration-500 \${
            currentLayer?.depth === 'behind' ? 'opacity-100' : 'opacity-20'
          }\`}
        >
          <h2 className="editorial-display-behind select-none text-center font-serif uppercase tracking-[-0.04em]">
            {currentLayer?.headline}
          </h2>
        </div>

        {/* Canvas Principal 60 FPS */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none relative z-20 block h-full w-full will-change-transform"
        />

        {/* Capa Tipográfica Frontal con mix-blend-difference (z-30) */}
        <div
          className={\`pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-end pb-20 px-6 transition-opacity duration-500 \${
            currentLayer?.depth === 'front' ? 'opacity-100' : 'opacity-0'
          }\`}
        >
          <h2 className="editorial-display-front mix-blend-difference select-none text-center font-serif uppercase tracking-[-0.04em] text-white">
            {currentLayer?.headline}
          </h2>
        </div>

        {/* Indicador sutil de precarga */}
        {loadProgress < 100 && (
          <div className="absolute bottom-6 right-6 z-40 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[11px] tracking-widest text-white/75 backdrop-blur-md">
            BUFFERING {loadProgress}%
          </div>
        )}
      </div>
    </section>
  )
}
`

  const cssRules = `/* Reglas CSS Cinematográficas para CanvasScrollSequence (Tailwind CSS v4) */
.editorial-display-behind,
.editorial-display-front {
  font-size: clamp(4rem, 10vw, 12rem);
  line-height: 0.88;
  transform: translate3d(0, 0, 0);
  will-change: transform, opacity;
}

.editorial-display-behind {
  color: rgba(245, 239, 230, 0.88);
  mix-blend-mode: screen;
}

.editorial-display-front {
  mix-blend-mode: difference;
}
`

  return {
    component_name: 'CanvasScrollSequence',
    dependencias_npm: ['gsap', 'lenis', 'react', 'react-dom'],
    codigo_tsx: componentTsx,
    reglas_css: cssRules,
    notas_arquitectura: [
      'Lenis sincronizado directamente al gsap.ticker con lagSmoothing(0) para cero micro-stuttering.',
      'DPR limitado a Math.min(window.devicePixelRatio, 2) para mantener 60 FPS en pantallas 3x/4x.',
      'Precarga progresiva por lotes (chunks de 12 frames) priorizando el frame 0 para First Contentful Paint inmediato.',
      'Capas z-10 (detrás) y z-30 (delante con mix-blend-mode: difference) alrededor del canvas z-20.',
    ],
  }
}

export function buildClonedAestheticTokens({ xrayData = null, descripcion_tecnica = '', url = '' } = {}) {
  const paletteHex = xrayData?.paletteHex?.map((p) => p.hex) || []
  const bgBase = paletteHex[0] || '#09090B'
  const surface = paletteHex[1] || '#141418'
  const primary = paletteHex[2] || '#D4AF37'
  const accent = paletteHex[3] || '#38BDF8'
  const ink = '#F8FAFC'
  const muted = '#94A3B8'

  const detectedFonts = xrayData?.typography?.fontFamilies || []
  const displayFont = detectedFonts[0] || 'Cormorant Garamond, Instrument Serif, Georgia, serif'
  const sansFont = detectedFonts[1] || 'Plus Jakarta Sans, Inter, system-ui, sans-serif'
  const monoFont = 'JetBrains Mono, Space Mono, monospace'

  const tailwindV4Css = `@import "tailwindcss";

@theme {
  /* Paleta Cinematográfica Extraída */
  --color-bg-base: ${bgBase};
  --color-surface: ${surface};
  --color-primary: ${primary};
  --color-accent: ${accent};
  --color-ink: ${ink};
  --color-muted: ${muted};

  /* Escala Tipográfica Fluida (Awwwards Grade) */
  --font-display: ${displayFont};
  --font-sans: ${sansFont};
  --font-mono: ${monoFont};

  --text-hero: clamp(3.5rem, 9vw, 11rem);
  --text-section: clamp(2rem, 5vw, 5.5rem);
  --text-lead: clamp(1.125rem, 1.5vw, 1.5rem);

  /* Curvas de Animación Cinematográficas */
  --ease-expo-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-cinematic: cubic-bezier(0.76, 0, 0.24, 1);
  --ease-spring-soft: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Sombras Glassmorphism */
  --shadow-glass-panel: 0 24px 60px -15px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.14);
  --shadow-glow-accent: 0 0 40px -8px ${primary}66;
}
`

  return {
    source: {
      url: url || null,
      descripcion_tecnica: descripcion_tecnica || null,
      xray_summary: xrayData
        ? {
            title: xrayData.title,
            headings_h1: xrayData.semanticStructure?.headings?.h1 || [],
            googleFonts: xrayData.typography?.googleFonts || [],
          }
        : null,
    },
    tokens: {
      colors: {
        bgBase,
        surface,
        primary,
        accent,
        ink,
        muted,
        extractedPalette: paletteHex,
      },
      typography: {
        display: displayFont,
        sans: sansFont,
        mono: monoFont,
        fluidScale: {
          hero: 'clamp(3.5rem, 9vw, 11rem)',
          section: 'clamp(2rem, 5vw, 5.5rem)',
          lead: 'clamp(1.125rem, 1.5vw, 1.5rem)',
          body: 'clamp(0.95rem, 1.05vw, 1.125rem)',
        },
      },
      motion: {
        expoOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
        cinematic: 'cubic-bezier(0.76, 0, 0.24, 1)',
        springSoft: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      glassmorphism: {
        panel: 'backdrop-filter: blur(20px) saturate(160%); background: rgba(20, 20, 24, 0.58); border: 1px solid rgba(255, 255, 255, 0.12);',
        shadow: '0 24px 60px -15px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.14)',
      },
    },
    tailwind_v4_css: tailwindV4Css,
  }
}

export function buildScene3DBoilerplate({
  model_url = 'https://assets.javrelstudio.online/models/product.glb',
  product_name = 'Producto Estrella 3D',
  theme = 'dark-studio',
  enable_particles = true,
} = {}) {
  const bgMap = {
    'dark-studio': '#08080A',
    'warm-espresso': '#120C08',
    'cyber-glass': '#070B19',
  }
  const bgColor = bgMap[theme] || bgMap['dark-studio']

  const tsx = `import React, { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Float, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

interface ProductModelProps {
  url: string
}

function ProductModel({ url }: ProductModelProps) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => scene.clone(), [scene])

  useEffect(() => {
    return () => {
      cloned.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh
          mesh.geometry?.dispose()
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose())
          } else {
            mesh.material?.dispose()
          }
        }
      })
    }
  }, [cloned])

  return (
    <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.4}>
      <primitive object={cloned} scale={1.35} position={[0, -0.2, 0]} />
    </Float>
  )
}
${
  enable_particles
    ? `
function CursorParticles({ count = 140 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null)
  const { pointer } = useThree()

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 6
      arr[i * 3 + 1] = (Math.random() - 0.5) * 4
      arr[i * 3 + 2] = (Math.random() - 0.5) * 4
    }
    return arr
  }, [count])

  useEffect(() => {
    return () => {
      pointsRef.current?.geometry?.dispose()
      ;(pointsRef.current?.material as THREE.Material)?.dispose()
    }
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = THREE.MathUtils.lerp(
      pointsRef.current.rotation.y,
      pointer.x * 0.35,
      delta * 2.5
    )
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      -pointer.y * 0.25,
      delta * 2.5
    )
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#D4AF37" transparent opacity={0.65} sizeAttenuation />
    </points>
  )
}`
    : ''
}

export function StudioScene3D() {
  return (
    <div
      className="relative h-[80vh] w-full overflow-hidden rounded-3xl border border-white/10"
      style={{ backgroundColor: '${bgColor}' }}
    >
      <div className="pointer-events-none absolute left-6 top-6 z-10">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/60">
          Interactive 3D Stage
        </span>
        <h3 className="mt-1 font-serif text-2xl text-white">${product_name}</h3>
      </div>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.8, 4.2], fov: 40 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      >
        <color attach="background" args={['${bgColor}']} />
        <ambientLight intensity={0.35} />
        <spotLight position={[4, 6, 4]} angle={0.35} penumbra={0.8} intensity={2.2} castShadow />
        <Environment preset="studio" />

        <Suspense fallback={null}>
          <ProductModel url="${model_url}" />
          ${enable_particles ? '<CursorParticles />' : ''}
          <ContactShadows position={[0, -1.25, 0]} opacity={0.55} scale={8} blur={2.4} far={4} />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.75}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.9}
        />
      </Canvas>
    </div>
  )
}
`

  return {
    component_name: 'StudioScene3D',
    dependencias_npm: ['three', '@react-three/fiber', '@react-three/drei', '@types/three'],
    codigo_tsx: tsx,
    notas_uso: [
      `Precarga el modelo con useGLTF.preload('${model_url}') antes de montar la sección.`,
      'Incluye limpieza explícita de geometrías y materiales en useEffect para evitar fugas de memoria WebGL.',
      'dpr={[1, 2]} y ACESFilmicToneMapping garantizan nitidez cinematográfica sin saturar GPUs móviles.',
    ],
  }
}

export function buildMultimediaPipeline({
  input_file = 'hero-cinema.mov',
  target_fps = 30,
  max_width = 1440,
  format = 'webp',
  r2_bucket = 'javrel-assets',
  r2_prefix = 'sequences/hero',
} = {}) {
  const ext = format === 'avif' ? 'avif' : 'webp'
  const fps = Math.min(Math.max(Number(target_fps) || 30, 12), 60)
  const width = Math.min(Math.max(Number(max_width) || 1440, 480), 2560)

  const ffmpegCommand = `mkdir -p frames_raw && ffmpeg -i "${input_file}" -vf "fps=${fps},scale=${width}:-2:flags=lanczos" -vsync 0 "frames_raw/frame_%04d.png"`

  const nodeSharpScript = `// optimize-frames.mjs — Convierte frames PNG a ${ext.toUpperCase()} ultraligero + genera manifest.json
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const INPUT_DIR = './frames_raw'
const OUTPUT_DIR = './frames_optimized'
const FORMAT = '${ext}'
const R2_PREFIX = '${r2_prefix}'

await fs.mkdir(OUTPUT_DIR, { recursive: true })
const files = (await fs.readdir(INPUT_DIR)).filter((f) => f.endsWith('.png')).sort()

const manifest = {
  format: FORMAT,
  totalFrames: files.length,
  fps: ${fps},
  basePath: R2_PREFIX,
  frames: [],
}

for (const file of files) {
  const outName = file.replace(/\\.png$/, '.' + FORMAT)
  const inPath = path.join(INPUT_DIR, file)
  const outPath = path.join(OUTPUT_DIR, outName)

  const pipeline = sharp(inPath).resize({ width: ${width}, withoutEnlargement: true })
  if (FORMAT === 'avif') {
    await pipeline.avif({ quality: 52, effort: 5 }).toFile(outPath)
  } else {
    await pipeline.webp({ quality: 78, effort: 5 }).toFile(outPath)
  }

  const stat = await fs.stat(outPath)
  manifest.frames.push({ file: outName, bytes: stat.size })
}

await fs.writeFile(path.join(OUTPUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log(\`Optimizados \${files.length} frames en \${OUTPUT_DIR}\`)
`

  const r2UploadScript = `# Subida paralela a Cloudflare R2 (${r2_bucket})
for f in ./frames_optimized/*.${ext} ./frames_optimized/manifest.json; do
  name=$(basename "$f")
  npx wrangler r2 object put "${r2_bucket}/${r2_prefix}/$name" --file="$f" --cache-control="public, max-age=31536000, immutable"
done
`

  return {
    pipeline_summary: {
      input_file,
      target_fps: fps,
      max_width: width,
      format: ext,
      r2_bucket,
      r2_prefix,
      target_mobile_load: '< 1.5s (precarga chunked + frame_0001 prioritario)',
    },
    step_1_ffmpeg_extract: ffmpegCommand,
    step_2_node_sharp_script: nodeSharpScript,
    step_3_r2_upload_bash: r2UploadScript,
  }
}

export function auditImmersivePerformance({ code = '', context = 'mixed' } = {}) {
  const issues = []
  let score = 100

  const addIssue = (severity, title, detail, fix, penalty) => {
    issues.push({ severity, title, detail, fix })
    score = Math.max(0, score - penalty)
  }

  const hasThree = /three|@react-three|useFrame|BufferGeometry|WebGLRenderer/i.test(code)
  const hasGsap = /gsap|ScrollTrigger/i.test(code)
  const hasScrollListener = /addEventListener\s*\(\s*['"]scroll['"]/i.test(code)

  // 1. Fugas de memoria WebGL
  if (hasThree && !/\.dispose\s*\(/i.test(code)) {
    addIssue(
      'critical',
      'Posible fuga de memoria WebGL (sin .dispose())',
      'Se detectaron primitivas Three.js / React Three Fiber sin llamadas a geometry.dispose() o material.dispose() en el cleanup de useEffect.',
      'En el return () => { ... } de useEffect, recorre los meshes y llama geometry.dispose() y material.dispose().',
      22
    )
  }

  // 2. setState dentro de useFrame o scroll
  if (/useFrame\s*\([^)]*=>[\s\S]*?\bset[A-Z]\w*\s*\(/.test(code)) {
    addIssue(
      'critical',
      'Re-render de React en cada frame dentro de useFrame()',
      'Llamar setState dentro de useFrame() dispara 60-120 re-renders por segundo en el árbol React.',
      'Muta refs directamente (meshRef.current.rotation.y += delta) en lugar de usar useState.',
      25
    )
  }

  // 3. Scroll listener sin passive ni rAF
  if (hasScrollListener && !/passive\s*:\s*true/i.test(code)) {
    addIssue(
      'warning',
      'Event listener "scroll" sin { passive: true }',
      'Bloquear el hilo principal en eventos scroll degrada el INP y genera jank en dispositivos móviles.',
      'Usa GSAP ScrollTrigger o agrega { passive: true } y agrupa lecturas DOM dentro de requestAnimationFrame.',
      12
    )
  }

  // 4. GSAP sin gsap.context() / revert()
  if (hasGsap && !/gsap\.context\s*\(/i.test(code) && !/\.kill\s*\(/i.test(code)) {
    addIssue(
      'warning',
      'GSAP / ScrollTrigger sin limpieza gsap.context()',
      'En React 18/19 StrictMode los efectos se montan dos veces; sin ctx.revert() quedan triggers huérfanos.',
      'Envuelve tus animaciones en const ctx = gsap.context(() => { ... }, containerRef) y ejecuta return () => ctx.revert().',
      15
    )
  }

  // 5. DPR sin límite
  if (/devicePixelRatio/i.test(code) && !/Math\.min\s*\([^)]*devicePixelRatio/i.test(code)) {
    addIssue(
      'warning',
      'devicePixelRatio sin techo máximo (Math.min(dpr, 2))',
      'En pantallas móviles 3x/4x renderizar un canvas a resolución nativa multiplica por 9-16x los píxeles a dibujar.',
      'Limita el DPR: const dpr = Math.min(window.devicePixelRatio || 1, 2).',
      10
    )
  }

  // 6. Falta de aceleración GPU en capas animadas
  if ((hasGsap || /canvas/i.test(code)) && !/will-change|translate3d|translateZ/i.test(code)) {
    addIssue(
      'info',
      'Sugerencia de promoción a capa GPU',
      'No se detectaron hints explícitos (will-change-transform o transform: translate3d(0,0,0)) para capas superpuestas.',
      'Aplica will-change: transform y transform: translate3d(0,0,0) únicamente en elementos animados de alto impacto.',
      6
    )
  }

  return {
    context,
    score,
    grade: score >= 90 ? 'Awwwards 60 FPS Ready' : score >= 70 ? 'Optimizable' : 'Cuello de botella crítico',
    issues_found: issues.length,
    issues,
  }
}
