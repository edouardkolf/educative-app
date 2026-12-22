// Essai du jardin : `npm run preview:hub -- [dossier]` construit la page seule (à ouvrir sur un téléphone).
import { resolve } from 'node:path';
import { build } from 'vite';
import preact from '@preact/preset-vite';

await build({
  configFile: false,
  root: resolve('scripts/hub-preview'),
  publicDir: false,
  base: './',
  plugins: [preact()],
  logLevel: 'warn',
  build: { outDir: resolve(process.argv[2] ?? 'hub-preview-out'), emptyOutDir: true, assetsInlineLimit: 0, modulePreload: false },
});
