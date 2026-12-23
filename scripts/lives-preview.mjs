// Planche de la vie permanente des animaux : `npm run preview:lives -- <dossier> --only=lapin,16 [--seconds=20] [--every=0.7] [--rate=1] [--tall=300]`.
// --only : familles, espèces ou numéros (ordre de vivants.json). Une image par animal : la carte autour de lui, à intervalles réguliers.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const option = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const [seconds, every, rate, tall] = [Number(option('seconds', 20)), Number(option('every', 0.7)), Number(option('rate', 1)), Number(option('tall', 300))];
const outDir = resolve(args.find((a) => !a.startsWith('--')) ?? 'lives-preview-out');
const only = option('only', '').split(',').filter(Boolean);
mkdirSync(outDir, { recursive: true });
const critters = JSON.parse(readFileSync('src/screens/map/decor/vivants.json', 'utf8'));
const chosen = critters.map((c, i) => ({ ...c, i })).filter((c) => only.length === 0 || only.some((o) => o === String(c.i) || o === c.k || o === c.k.replace(/\d$/, '')));
const server = await createServer({ server: { port: 5300 + Math.floor(Math.random() * 2000), hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const chrome = '/usr/bin/google-chrome';
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome, args: ['--no-sandbox'] } : {});
try {
  const context = await browser.newContext({ viewport: { width: 412, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('Erreur dans la page :', String(e)));
  const sheet = await context.newPage();
  for (const c of chosen) {
    await page.goto(`${server.resolvedUrls.local[0]}scripts/map-preview/index.html?width=412&rate=${rate}`);
    await page.waitForSelector('[data-map] img');
    await page.evaluate(([y]) => { document.querySelector('[data-map]').style.marginTop = `${450 - y}px`; }, [c.y]);
    await page.waitForTimeout(700);
    const top = await page.evaluate((i) => document.querySelector(`[data-index="${i}"]`).getBoundingClientRect().top, c.i);
    const shots = [];
    const start = Date.now();
    for (let n = 0; (n * every) < seconds; n += 1) {
      await page.waitForTimeout(Math.max(0, start + (n * every * 1000) / rate - Date.now()));
      const at = (((Date.now() - start) / 1000) * rate).toFixed(1);
      shots.push([at, (await page.screenshot({ type: 'jpeg', quality: 80, clip: { x: 0, y: Math.max(0, top - tall * 0.6), width: 412, height: tall } })).toString('base64')]);
    }
    await sheet.setViewportSize({ width: 1660, height: Math.ceil(shots.length / 6) * Math.round((tall * 274) / 412 + 4) });
    await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:2px;background:#222">${shots.map(([at, b]) => `<div style="position:relative;width:274px"><img style="width:274px;display:block" src="data:image/jpeg;base64,${b}"><b style="position:absolute;left:3px;top:1px;font:12px sans-serif;background:#fffc">${at} s</b></div>`).join('')}`);
    const file = resolve(outDir, `${c.i}-${c.k}.png`);
    await sheet.screenshot({ path: file });
    console.log(file);
  }
} finally {
  await browser.close();
  await server.close();
}
