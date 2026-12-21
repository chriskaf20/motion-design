// Rendu image par image (Playwright) puis encodage H.264 (ffmpeg).
// Usage : node scripts/render.mjs [--at 3.5,12,30] [--src src/fx/showreel.html] [--out out/fx-showreel.mp4]
//   --at  : images fixes de contrôle ; --src : page à rendre (contrat window.seek / DURATION / READY) ; --out : fichier MP4
import { spawnSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Playwright : installation locale, sinon globale (npm root -g)
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(execSync('npm root -g').toString().trim() + '/playwright')); }

const FPS = 30, W = 1080, H = 1920, WORKERS = 4;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const url = pathToFileURL(resolve(arg('--src', 'src/index.html'))).href + '?render';
const OUT = arg('--out', 'out/easyfly-pub-35s.mp4');
const stills = arg('--at') ? arg('--at').split(',').map(Number) : null;
const ALPHA = process.argv.includes('--alpha');     // PNG transparents → ProRes 4444 (calque à superposer)
const EXT = ALPHA ? 'png' : 'jpg';
const dir = resolve(stills ? 'frames/stills' : 'frames/seq');
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
mkdirSync('out', { recursive: true });

const browser = await chromium.launch();
const open = async () => {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
  await page.goto(url);
  await page.waitForFunction('window.READY === true');
  return page;
};

if (stills) {
  const page = await open();
  for (const t of stills) {
    await page.evaluate(t => window.seek(t), t);
    await page.screenshot({ path: `${dir}/t${t.toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 });
  }
  await browser.close();
  console.log('stills →', dir);
} else {
  const probe = await open();
  const total = Math.round((await probe.evaluate(() => window.DURATION || 35)) * FPS);
  await probe.close();
  let next = 0, done = 0;
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const page = await open();
    while (next < total) {
      const f = next++;
      await page.evaluate(t => window.seek(t), f / FPS);
      await page.screenshot(ALPHA ? { path: `${dir}/f${String(f).padStart(5, '0')}.png`, type: 'png', omitBackground: true }
                                  : { path: `${dir}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 97 });
      if (++done % 150 === 0) console.log(`${done}/${total}`);
    }
  }));
  await browser.close();
  const enc = ALPHA ? ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le']
                    : ['-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/f%05d.${EXT}`, ...enc, OUT],
    { stdio: 'inherit' });
  if (r.status !== 0) process.exit(1);
  console.log('vidéo →', OUT);
}
