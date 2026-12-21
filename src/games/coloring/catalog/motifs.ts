// Motifs révélés à la peinture (docs/specs/COLORIAGE.md §4.4) : de petites fonctions qui fabriquent des
// tracés. Un motif est découpé par sa case : il peut déborder sans rien abîmer.
import type { Motif, Tone } from '../model';
import { dot, place } from './build';

const n = (value: number): number => Math.round(value * 100) / 100;

export function line(d: string, width = 0.9, tone: Tone = 'dark'): Motif {
  return { d, tone, width };
}

export function fill(d: string, tone: Tone = 'dark', opacity?: number): Motif {
  return opacity === undefined ? { d, tone } : { d, tone, opacity };
}

/** Écailles, plumes ou tuiles : rangées d'arcs décalées dans le rectangle donné. */
export function scales(x0: number, y0: number, x1: number, y1: number, size: number, tone: Tone = 'dark'): Motif {
  let d = '';
  let row = 0;
  for (let y = y0; y < y1; y += size * 0.75) {
    for (let x = x0 - (row % 2 ? size / 2 : 0); x < x1; x += size) d += `M${n(x)} ${n(y)}q${n(size / 2)} ${n(size * 0.8)} ${n(size)} 0`;
    row += 1;
  }
  return line(d, 0.75, tone);
}

/** Pois : [x, y, rayon]. */
export function specks(list: [number, number, number][], tone: Tone = 'dark'): Motif {
  return fill(list.map(([x, y, r]) => dot(n(x), n(y), r)).join(''), tone);
}

/** Pois réguliers, en quinconce, dans le rectangle donné. */
export function polka(x0: number, y0: number, x1: number, y1: number, step: number, r: number, tone: Tone = 'light'): Motif {
  const list: [number, number, number][] = [];
  let row = 0;
  for (let y = y0; y <= y1; y += step * 0.8) {
    for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) list.push([x, y, r]);
    row += 1;
  }
  return specks(list, tone);
}

/** Rayures parallèles, penchées de `slant`. */
export function stripes(x0: number, y0: number, x1: number, y1: number, step: number, width = 1.2, tone: Tone = 'dark', slant = 0): Motif {
  let d = '';
  for (let x = x0; x <= x1; x += step) d += `M${n(x)} ${y0}L${n(x + slant)} ${y1}`;
  return line(d, width, tone);
}

/** Touffes d'herbe. */
export function tufts(list: [number, number][]): Motif {
  return line(list.map(([x, y]) => `M${x} ${y}q-.6-2.6-2-3.600M${x + 0.8} ${y}v-4.200M${x + 1.6} ${y}q.6-2.6 2-3.6`).join(''), 0.8);
}

const CLOUD = 'M2 10 C-1 10 -1 5 3 5 C3 1 9 -1 11 3 C14 0 20 2 19 6 C23 6 23 10 20 10 Z';

/** Nuages blancs dans le ciel : [x, y, échelle]. */
export function clouds(list: [number, number, number][]): Motif {
  return fill(list.map(([x, y, s]) => place(CLOUD, x, y, s)).join(''), 'white', 0.92);
}

/** Collines lointaines, à peine plus claires que le ciel. */
export function hills(y: number): Motif {
  return fill(`M-3 ${y + 30}V${y}C10 ${y - 10} 22 ${y - 8} 32 ${y}C48 ${y - 14} 70 ${y - 12} 84 ${y - 1}C92 ${y - 6} 98 ${y - 5} 103 ${y}V${y + 30}Z`, 'light', 0.35);
}

/** Nuit étoilée. */
export function nightSky(list: [number, number, number][]): Motif {
  return specks(list, 'white');
}

/** Halo autour d'un astre. */
export function halo(x: number, y: number, r: number): Motif[] {
  return [fill(dot(x, y, r * 1.35), 'light', 0.3), fill(dot(x, y, r * 1.7), 'light', 0.25)];
}

/** Nervures d'une feuille, de la tige (x0, y0) à la pointe (x1, y1). */
export function veins(x0: number, y0: number, x1: number, y1: number, size = 5): Motif {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  let d = `M${x0} ${y0}L${x1} ${y1}`;
  for (const t of [0.22, 0.44, 0.66]) {
    const x = x0 + dx * t;
    const y = y0 + dy * t;
    const s = size * (1.15 - t);
    for (const side of [1, -1]) d += `M${n(x)} ${n(y)}l${n(s * (ux * 0.6 - uy * side * 0.8))} ${n(s * (uy * 0.6 + ux * side * 0.8))}`;
  }
  return line(d, 0.8);
}
