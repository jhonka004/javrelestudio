/**
 * capture-previews.mjs
 * Captura vistas previas reales de todos los proyectos de JavrelStudio.
 * - Proyectos LOCALES: inicia su servidor Vite, captura, mata el proceso.
 * - Proyectos LIVE: navega directamente.
 * Guarda en public/previews/{id}.webp (1440x900).
 */

import { chromium } from 'playwright';
import { spawn, execSync } from 'child_process';
import { mkdirSync, existsSync, renameSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, 'public', 'previews');
mkdirSync(OUT_DIR, { recursive: true });

// ── Helper: esperar que un puerto esté abierto ──────────────────────────────
async function waitForPort(port, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const { execSync } = await import('child_process');
      execSync(`node -e "require('net').createConnection(${port},'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"`, { timeout: 1000 });
      return true;
    } catch {
      await new Promise(r => setTimeout(r, 600));
    }
  }
  return false;
}

// ── Helper: capturar una URL con reintentos ──────────────────────────────────
async function capture(browser, url, outPath, { waitFor = 3000, fullPage = false } = {}) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  try {
    console.log(`  → Navegando: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(waitFor);
    // Scroll suave para cargar lazy images
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'smooth' }));
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await page.waitForTimeout(500);
    await page.screenshot({ path: outPath, type: 'png', clip: { x: 0, y: 0, width: 1440, height: 900 } });
    console.log(`  ✓ Guardado: ${outPath}`);
  } catch (err) {
    console.error(`  ✗ Error capturando ${url}: ${err.message}`);
  } finally {
    await page.close();
  }
}

// ── Helper: iniciar proyecto local Vite ──────────────────────────────────────
function startVite(projectDir, port) {
  console.log(`  ⚙ Iniciando Vite en ${projectDir} → puerto ${port}`);
  const child = spawn('cmd', ['/c', `cd /d "${projectDir}" && npx vite --port ${port} --strictPort`], {
    detached: true,
    stdio: 'pipe',
    shell: false,
  });
  child.unref();
  return child;
}

// ── Proyectos a capturar ─────────────────────────────────────────────────────
const LOCAL_PROJECTS = [
  {
    id: 'comercia',
    name: 'ComerCIA POS',
    dir: 'D:\\ARMADO DE SUPER\\crm-supermercado',
    port: 5181,
  },
  {
    id: 'javrelstore',
    name: 'JavrelStore',
    dir: 'D:\\ARMADO DE SUPER\\TIENDA VIRTUAL',
    port: 5182,
  },
  {
    id: 'realpe',
    name: 'Realpe Shoes',
    dir: 'D:\\ARMADO DE SUPER\\REALPESHOES',
    port: 5183,
  },
];

const LIVE_PROJECTS = [
  { id: 'evora',      url: 'https://evoraperfumes.com' },
  { id: 'clones',     url: 'https://clonesyperifericos.com' },
  { id: 'green',      url: 'https://greenesmeraldscol.com/' },
  { id: 'mrpollo',    url: 'https://mrpollosp.com' },
  { id: 'jrcellcity', url: 'https://jrcellcity-demo.pages.dev' },
];

// ── Main ─────────────────────────────────────────────────────────────────────
const browser = await chromium.launch({ headless: true });
const viteProcesses = [];

// 1) Proyectos locales
for (const proj of LOCAL_PROJECTS) {
  console.log(`\n[LOCAL] ${proj.name}`);
  const pngPath = join(OUT_DIR, `${proj.id}.png`);
  const webpPath = join(OUT_DIR, `${proj.id}.webp`);

  // Comprobar si ya existe una captura buena
  if (existsSync(webpPath)) {
    console.log(`  ℹ Ya existe ${proj.id}.webp — recapturando para actualizar`);
  }

  const child = startVite(proj.dir, proj.port);
  viteProcesses.push(child);

  const up = await waitForPort(proj.port, 30000);
  if (!up) {
    console.error(`  ✗ Puerto ${proj.port} no respondió para ${proj.name}`);
    continue;
  }

  await capture(browser, `http://localhost:${proj.port}`, pngPath, { waitFor: 3500 });

  // Convertir a webp con sharp si disponible, si no renombrar png→webp
  try {
    execSync(`npx --yes sharp-cli --input "${pngPath}" --output "${webpPath}" resize 1440 900`, { timeout: 20000 });
    execSync(`del /f "${pngPath.replace(/\//g, '\\')}"`, { shell: 'cmd' });
    console.log(`  ✓ Convertido a WebP: ${proj.id}.webp`);
  } catch {
    // Fallback: usar png directamente como webp (renombrar)
    try { renameSync(pngPath, webpPath); } catch {}
    console.log(`  ℹ Usando PNG renombrado como WebP: ${proj.id}.webp`);
  }
}

// Matar todos los procesos Vite locales
for (const child of viteProcesses) {
  try { process.kill(-child.pid); } catch {}
  try { child.kill('SIGKILL'); } catch {}
}
console.log('\n  ✓ Procesos Vite locales terminados');

// 2) Proyectos live (solo los que no tienen captura buena o para actualizar)
for (const proj of LIVE_PROJECTS) {
  console.log(`\n[LIVE] ${proj.id}`);
  const webpPath = join(OUT_DIR, `${proj.id}.webp`);
  await capture(browser, proj.url, webpPath, { waitFor: 3000 });
}

await browser.close();
console.log('\n✅ Todas las capturas completadas en public/previews/');
