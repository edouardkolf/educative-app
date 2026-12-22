// Photographie les écrans de l'enfant, pour juger la direction artistique à l'œil :
//   npm run preview:screens -- <dossier> [--only=memory,hub] [--width=412] [--height=860] [--port=5600]
// Sorties : un PNG par écran, puis planche.png (tous côte à côte). Aucune donnée réelle : un profil MS et un CE1 de test.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const opt = (name, def) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? def;
const [width, height] = [Number(opt('width', 412)), Number(opt('height', 860))];
const only = opt('only', '').split(',').filter(Boolean);
const outDir = resolve(args.find((a) => !a.startsWith('--')) ?? 'screens-preview-out');
mkdirSync(outDir, { recursive: true });

/** [nom, parcours, route] ; le nom commence par le jeu, pour --only. */
const SCREENS = [
  ['profils', 'ms', '#/profiles'], ['hub-ms', 'ms', '#/hub'], ['hub-ce1', 'ce1', '#/hub'], ['carte', 'ms', '#/map'],
  // Écrans de passage, montés seuls (route « composant:Nom ») : on ne les atteint qu'en jouant.
  ...['LevelEnd', 'LevelFailed', 'LockScreen', 'map/WorldBanner'].map((c) => [`fin-${c.replace('map/', '')}`, 'ms', `composant:${c}`]),
  ...[['sequence', 'ms-suite-01', 'ms-suite-nature-04'], ['count', 'ms-compte-01', 'ms-compte-08'], ['odd-one-out', 'ms-intrus-01', 'ms-intrus-09'],
    ['color-mix', 'ms-couleurs-01', 'ms-couleurs-04'], ['robot', 'ms-robot-01', 'ms-robot-05'], ['builder', 'ms-formes-01', 'ms-formes-04'], ['sort', 'ms-tri-01', 'ms-tri-04'],
    ['tictactoe', 'ms-morpion-01'], ['memory', 'ms-memoire-01', 'ms-memoire-07'], ['order', 'ms-ranger-01', 'ms-ranger-07'], ['maze', 'ms-labyrinthe-01', 'ms-labyrinthe-06'],
  ].flatMap(([m, ...ids]) => ids.map((id) => [`${m}-${id}`, 'ms', `#/play/${id}`])),
  ...[['calc', 'ce1-add-01', 'ce1-tables-07'], ['compare', 'ce1-compare-01', 'ce1-compare-07'], ['spelling', 'ce1-mots-s1-1', 'ce1-mots-revision'], ['read', 'ce1-lire-01', 'ce1-lire-07'],
    ['guess-number', 'ce1-nombre-01'], ['code-breaker', 'ce1-code-01', 'ce1-code-04'], ['hangman', 'ce1-pendu-01'], ['robot', 'ce1-robot-04'],
  ].flatMap(([m, ...ids]) => ids.map((id) => [`${m}-${id}`, 'ce1', `#/play/${id}`])),
  ...['coloring', 'reading', 'memory', 'order', 'maze', 'robot'].map((g) => [`${g}-libre`, 'ms', `#/${g}`]),
  ...['words', 'tictactoe', 'hangman', 'guess-number', 'code-breaker'].map((g) => [`${g}-libre`, 'ce1', `#/${g}`]),
].filter(([n]) => !only.length || only.some((o) => n.startsWith(o)));

const server = await createServer({ server: { port: Number(opt('port', 5600)), fs: { strict: false }, watch: null }, logLevel: 'error', optimizeDeps: { entries: ['index.html'] }, cacheDir: `node_modules/.vite-${opt('port', 5600)}` });
await server.listen();
const base = server.resolvedUrls.local[0];
const chrome = '/usr/bin/google-chrome';
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome, args: ['--no-sandbox'] } : {});
const shots = [];
try {
  for (const track of ['ms', 'ce1']) {
    const list = SCREENS.filter((s) => s[1] === track);
    if (!list.length) continue;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1.5, hasTouch: true, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', (e) => console.error('Erreur dans la page :', String(e)));
    // Voix française simulée : sans elle, la lecture est indisponible.
    await page.addInitScript(() => {
      const voice = { lang: 'fr-FR', name: 'Test', localService: true, default: true, voiceURI: 'test' };
      const synth = {
        getVoices: () => [voice], cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, speaking: false, pending: false, paused: false, onvoiceschanged: null,
        speak(u) { setTimeout(() => { u.onstart?.({}); u.dispatchEvent?.(new Event('start')); }, 1); setTimeout(() => { u.onend?.({}); u.dispatchEvent?.(new Event('end')); }, 30); },
      };
      Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    });
    await page.goto(base, { timeout: 90_000 });
    await page.getByText('Commencer : espace parent').click();
    for (const d of '12341234') await page.getByTestId(`pin-key-${d}`).click();
    await page.getByTestId('add-child').click();
    await page.locator('input[name=name]').fill('Lou');
    if (track === 'ce1') await page.locator('.pa-track-option', { hasText: 'CE1' }).click();
    await page.getByTestId('save-child').click();
    await page.getByTestId('back-to-game').click();
    await page.getByRole('button', { name: /Lou/ }).click();
    await page.getByTestId('hub').waitFor();
    const seed = (trackId, n) => page.evaluate(async ([id, count]) => {
      const db = await new Promise((ok, ko) => { const q = indexedDB.open('petits-malins'); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); });
      const [profile] = await new Promise((ok) => { const q = db.transaction('profiles').objectStore('profiles').getAll(); q.onsuccess = () => ok(q.result); });
      const { levels } = (await import(`/content/tracks/${id}.json`)).default;
      const tx = db.transaction('runs', 'readwrite');
      levels.slice(0, count).forEach((levelId, i) => tx.objectStore('runs').put({ id: `s${i}`, profileId: profile.id, levelId, trackId: id, startedAt: Date.now() - 9e4, endedAt: Date.now() - 6e4, status: 'completed', endReason: null, replay: false, rounds: [], stars: 3 - (i % 2) }));
      await new Promise((ok) => { tx.oncomplete = ok; });
    }, [trackId, n]);
    // Quelques niveaux réussis : la carte montre ses trois états ; puis tous, pour ouvrir n'importe quel niveau.
    await seed(track, 6);
    let opened = false;
    for (const [name, , route] of list) {
      if (!opened && !['profils', 'hub-ms', 'hub-ce1', 'carte'].includes(name)) { await seed(track, 80); opened = true; }
      await page.evaluate(() => { document.getElementById('seul')?.remove(); location.hash = '#/hub'; });
      await page.waitForTimeout(150);
      // Un rechargement (Vite) fait perdre le profil choisi : on le reprend.
      if (await page.getByRole('button', { name: /Lou/ }).isVisible().catch(() => false)) { await page.getByRole('button', { name: /Lou/ }).click(); await page.getByTestId('hub').waitFor(); }
      if (route.startsWith('composant:')) {
        await page.evaluate(async (path) => {
          const [{ render, h }, mod] = await Promise.all([import('/scripts/preact.js'), import(`/src/screens/${path}.tsx`)]);
          document.getElementById('seul')?.remove();
          const root = Object.assign(document.createElement('div'), { id: 'seul' });
          root.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff';
          document.body.append(root);
          const noop = () => {};
          render(h(Object.values(mod).find((v) => typeof v === 'function'), { stars: 3, world: 'sea', hasNext: true, onNext: noop, onReplay: noop, onToMap: noop, onDone: noop }), root);
        }, route.slice(10));
        await page.waitForTimeout(2200);
      } else await page.evaluate((h) => { location.hash = h; }, route);
      await page.waitForTimeout(900);
      const file = resolve(outDir, `${name}.png`);
      await page.screenshot({ path: file });
      shots.push(name);
    }
    await context.close();
  }
  const cols = Math.min(6, shots.length);
  const sheet = await browser.newPage({ viewport: { width: cols * 250 + 10, height: 400 } });
  writeFileSync(resolve(outDir, 'planche.html'), `<body style="margin:5px;display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;font:13px sans-serif">${shots.map((s) => `<div><img src="${s}.png" style="width:100%;display:block"><b>${s}</b></div>`).join('')}`);
  await sheet.goto(`file://${outDir}/planche.html`);
  await sheet.waitForTimeout(400);
  await sheet.screenshot({ path: resolve(outDir, 'planche.png'), fullPage: true });
  console.log(shots.length, 'écrans →', outDir);
} finally {
  await browser.close();
  await server.close();
}
