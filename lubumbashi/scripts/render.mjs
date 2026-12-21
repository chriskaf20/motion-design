// Rendu image par image (Playwright + Chromium, WebGL logiciel) puis encodage H.264 (ffmpeg).
// Usage :
//   node scripts/render.mjs                    → out/lubumbashi-3d.mp4
//   node scripts/render.mjs --at 3,40,90       → images fixes dans frames/stills
//   node scripts/render.mjs --workers 2 --from 0 --to 60   (reprise possible : les images déjà rendues sont gardées)
import { spawnSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright')); }

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const FPS = 30, W = 1920, H = 1080;
const WORKERS = parseInt(arg('--workers', '2'));
const stills = arg('--at') ? arg('--at').split(',').map(Number) : null;
const dir = resolve(ROOT, stills ? 'frames/stills' : 'frames/seq');
if (stills) rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true }); mkdirSync(resolve(ROOT, 'out'), { recursive: true });

const { srv, url } = await serve(resolve(ROOT, 'public'));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-watchdog'] });
const open = async () => {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
  page.on('console', (m) => { if (m.type() === 'error') console.error('console', m.text().slice(0, 300)); });
  await page.goto(url + 'index.html?render', { timeout: 300000 });
  await page.waitForFunction('window.READY === true', null, { timeout: 300000 });
  return page;
};

if (stills) {
  const page = await open();
  for (const t of stills) {
    const t0 = Date.now();
    await page.evaluate((t) => window.seek(t), t);
    await page.screenshot({ path: `${dir}/t${t.toFixed(2).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 85 });
    console.log(`t=${t}s  ${Date.now() - t0} ms`);
  }
} else {
  const page0 = await open();
  const DUR = await page0.evaluate(() => window.DUR);
  await page0.close();
  const from = Math.round(parseFloat(arg('--from', '0')) * FPS), to = Math.round(parseFloat(arg('--to', String(DUR))) * FPS);
  const todo = [];
  for (let f = from; f < to; f++) if (!existsSync(`${dir}/f${String(f).padStart(5, '0')}.jpg`)) todo.push(f);
  console.log(`${todo.length} images à rendre (${WORKERS} processus)`);
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    // chaque processus prend un bloc contigu (les tweens restent cohérents en avançant)
    const per = Math.ceil(todo.length / WORKERS), mine = todo.slice(w * per, (w + 1) * per);
    if (!mine.length) return;
    const page = await open();
    for (const f of mine) {
      await page.evaluate((t) => window.seek(t), f / FPS);
      await page.screenshot({ path: `${dir}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 94 });
      if (++done % 60 === 0) {
        const el = (Date.now() - t0) / 1000;
        console.log(`${done}/${todo.length}  ${(el / done).toFixed(2)} s/image  reste ~${Math.round((todo.length - done) * el / done / 60)} min`);
      }
    }
    await page.close();
  }));
  if (!arg('--from') && !arg('--to')) {
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/f%05d.jpg`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      resolve(ROOT, 'out/lubumbashi-3d.mp4')], { stdio: 'inherit' });
    if (r.status !== 0) process.exitCode = 1; else console.log('vidéo → out/lubumbashi-3d.mp4');
  }
}
await browser.close(); srv.close();
