// Planches des gestes des animaux de la carte : `npm run preview:critters -- [dossier] [--only=lapin,renard]`.
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.slice(7) ?? '';
const outDir = resolve(args.find((a) => !a.startsWith('--')) ?? 'critters-preview-out');
mkdirSync(outDir, { recursive: true });
const server = await createServer({ server: { port: 5300 + Math.floor(Math.random() * 400) }, logLevel: 'error' });
await server.listen();
const chrome = '/usr/bin/google-chrome';
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome, args: ['--no-sandbox'] } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1840 } });
  page.on('pageerror', (e) => console.error('Erreur dans la page :', String(e)));
  await page.goto(`${server.resolvedUrls.local[0]}scripts/critters-preview/index.html?only=${only}`);
  await page.waitForSelector('[data-row]');
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  const rows = await page.locator('[data-row]').count();
  for (let i = 0; i * 8 < rows; i += 1) {
    await page.evaluate((y) => { document.querySelector('#app > div').style.marginTop = `${-y}px`; }, i * 1840);
    await page.waitForTimeout(300);
    await page.screenshot({ path: resolve(outDir, `gestes-${String(i).padStart(2, '0')}.png`), clip: { x: 0, y: 0, width: 1600, height: Math.min(1840, (rows - i * 8) * 230) } });
  }
} finally {
  await browser.close();
  await server.close();
}
