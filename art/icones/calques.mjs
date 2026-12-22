// Découpe des SVG en calques (un par forme dessinée), pour les gonfler ensuite (gonfle.py).
//   node art/icones/calques.mjs <sortie> <fichier.svg…>
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
const [out, ...files] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const chrome = '/usr/bin/google-chrome';
const b = await chromium.launch(existsSync(chrome) ? { executablePath: chrome, args: ['--no-sandbox'] } : {});
const p = await b.newPage(); await p.setContent('<canvas id="c"></canvas>');
for (const f of files) {
  const layers = await p.evaluate(async ([src, N]) => {
    const doc = new DOMParser().parseFromString(src, 'image/svg+xml'); const svg = doc.documentElement;
    const leaves = [...svg.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line,use')].filter((e) => !e.closest('defs,clipPath,mask,linearGradient,radialGradient,pattern,symbol'));
    leaves.forEach((e, i) => e.setAttribute('data-k', i));
    const vb = (svg.getAttribute('viewBox') ?? `0 0 ${svg.getAttribute('width')} ${svg.getAttribute('height')}`).split(/[\s,]+/).map(Number);
    svg.setAttribute('width', N); svg.setAttribute('height', N); svg.setAttribute('viewBox', vb.join(' '));
    const c = document.getElementById('c'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); const res = [];
    for (let i = 0; i < leaves.length; i += 1) {
      const one = svg.cloneNode(true); one.querySelectorAll('[data-k]').forEach((e) => { if (Number(e.getAttribute('data-k')) !== i) e.remove(); });
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(one)); await img.decode();
      g.clearRect(0, 0, N, N); g.drawImage(img, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; let n = 0; for (let k = 3; k < d.length; k += 4) n += d[k] > 40; if (n > 12) res.push(c.toDataURL('image/png').slice(22));
    }
    return res;
  }, [readFileSync(f, 'utf8'), 512]);
  writeFileSync(`${out}/${basename(f, '.svg')}.json`, JSON.stringify(layers));
}
await b.close();
