// Planche de contrôle de la carte : `npm run preview:map -- [dossier] [--width=412]`.
// Écrit des vues de téléphone (carte-00.png en bas … en haut) avec des niveaux terminés, en cours et verrouillés,
// puis backdrops.png (les fonds d'écran des mondes).
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const width = Number(args.find((a) => a.startsWith('--width='))?.slice(8) ?? 412);
const outDir = resolve(args.find((a) => !a.startsWith('--')) ?? 'map-preview-out');
mkdirSync(outDir, { recursive: true });
const server = await createServer({ server: { port: 5300 + Math.floor(Math.random() * 400) }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const chrome = '/usr/bin/google-chrome';
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome, args: ['--no-sandbox'] } : {});
try {
  const page = await browser.newPage({ viewport: { width, height: 1500 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('Erreur dans la page :', String(e)));
  await page.goto(`${base}scripts/map-preview/index.html?width=${width}`);
  await page.waitForSelector('[data-map] img');
  const height = await page.evaluate(() => document.querySelector('[data-map]').getBoundingClientRect().height);
  for (let i = 0, y = height - 1500; y > -1500; i += 1, y -= 1500) {
    await page.evaluate((top) => { document.querySelector('[data-map]').style.marginTop = `${-Math.max(0, top)}px`; }, y);
    await page.waitForFunction(() => [...document.querySelectorAll('[data-map] .map-scenery img')].every((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom < 0 || r.top > innerHeight || (el.complete && el.naturalWidth > 0);
    }));
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(outDir, `carte-${String(i).padStart(2, '0')}.png`) });
  }
  await page.setViewportSize({ width: 1300, height: 640 });
  await page.goto(`${base}scripts/map-preview/index.html?backdrops=1`);
  await page.waitForTimeout(800);
  await page.screenshot({ path: resolve(outDir, 'backdrops.png') });
} finally {
  await browser.close();
  await server.close();
}
