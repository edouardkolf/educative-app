// Dessin « snail » : l'escargot à la coquille arc-en-ciel (docs/specs/COLORIAGE.md §4.3).
import type { Color } from '../../../engine/types';
import type { Drawing, Motif, ZoneLayer } from '../model';
import { any, blank, circle, dot, eye, ink, path, rect, ring, zone } from './build';
import { clouds, fill, hills, line, scales, specks, tufts } from './motifs';

const CX = 57;
const CY = 47;
const CORE_R = 10.8;
const SHELL_R = 27;
const TWIST = 0.45;
const NATURAL: Color[] = ['blue', 'green', 'purple', 'yellow', 'orange', 'purple'];

const at = (r: number, a: number) => `${(CX + r * Math.cos(a)).toFixed(2)} ${(CY + r * Math.sin(a)).toFixed(2)}`;
const arcs = (radii: number[], tone: 'dark' | 'light'): Motif => line(radii.map((r) => dot(CX, CY, r)).join(''), 1.1, tone);

/** Pois posés sur trois cercles, autour du milieu du quartier. */
function shellDots(middle: number, tone: 'dark' | 'light'): Motif {
  const list: [number, number, number][] = [];
  for (const [r, size, shift] of [[14, 1.1, 0], [19, 1.4, 0.5], [24, 1.6, 0]] as const) {
    for (let k = -3; k <= 3; k += 1) {
      const a = middle + (k + shift) * 0.27;
      list.push([CX + r * Math.cos(a), CY + r * Math.sin(a), size]);
    }
  }
  return specks(list, tone);
}

/** Un des six quartiers de la coquille, en spirale. */
function segment(i: number): ZoneLayer {
  const start = (i / 6) * 2 * Math.PI - 0.5;
  const end = start + Math.PI / 3;
  const half = (CORE_R + SHELL_R) / 2;
  const middle = (start + end) / 2 + TWIST * 0.5;
  const d = `M${at(CORE_R - 2, start)} Q${at(half, start + TWIST * 0.2)} ${at(SHELL_R + 1, start + TWIST)} Q${at(SHELL_R * 1.35, (start + end) / 2 + TWIST)} ${at(SHELL_R + 1, end + TWIST)} Q${at(half, end + TWIST * 0.2)} ${at(CORE_R - 2, end)} Z`;
  const motifs = [shellDots(middle, 'light'), arcs([15, 19, 23], 'dark'), shellDots(middle, 'dark'), arcs([14, 17, 20, 23, 26], 'light'), scales(20, 18, 92, 78, 5.5), arcs([15, 19, 23], 'dark')];
  const anchor = { x: Math.round((CX + 19.4 * Math.cos(middle)) * 10) / 10, y: Math.round((CY + 19.4 * Math.sin(middle)) * 10) / 10 };
  return zone(`shell-${i + 1}`, [path(d)], anchor, 2, any(NATURAL[i] as Color), {
    with: 'core',
    clip: [circle(CX, CY, SHELL_R)],
    differentFrom: ['core', `shell-${((i + 1) % 6) + 1}`],
    motif: [motifs[i] as Motif],
  });
}

export const snail: Drawing = {
  id: 'snail',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 34, y: 10 }, 1, ['blue'], { flat: true, motif: [hills(66), clouds([[41, 4, 0.8], [0, 17, 0.65], [87, 34, 0.5]])] }),
    zone('sun', [circle(90, 11, 12.5)], { x: 89, y: 12 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill(dot(90, 11, 9.5), 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'slide-left',
      layers: [
        ink('M13 41 C12 35 10 31 8.5 28 M21 40 C21 34 22.5 30 24.5 27', 1),
        zone('body', [path('M94 81 C86 82 82 75 74 73 L40 72 C33 70 31 62 30 54 C29 44 24 38 17 38.5 C8 39 5 48 8 57 C10 65 12 71 15 78 C17 83 21 86 28 86 L90 86 C95 86 97 82 94 81 Z')], { x: 18.5, y: 65.3 }, 1, any('yellow', 'blue', 'green'), {
          differentFrom: ['sky', 'grass'], motif: [fill('M10.5 54a2.6 1.9 0 1 0 5.2 0a2.6 1.9 0 1 0-5.2 0Z', 'blush'), line('M24 82C40 84 66 84 86 83.500M22 74C24 79 28 80 33 80', 0.9), specks([[25, 57, 1], [27, 62, 0.8], [23.5, 52, 0.7], [36, 77, 1], [46, 78, 0.8], [76, 79, 1], [66, 78, 0.8]])],
        }),
        ...[0, 1, 2, 3, 4, 5].map(segment),
        ink(dot(CX, CY, SHELL_R), 1),
        zone('core', [circle(CX, CY, CORE_R)], { x: CX, y: CY }, 1, any('red'), { motif: [line('M57 47C58.5 45 61 47 60 49.500C58.5 53 52.5 52.5 51.5 48C50.5 43 55 39 59.5 40C64 41 66.5 45 65.5 50', 1.2)] }),
        ink('M8.5 57 C11 60 15 60 17 57.5', 1, { thin: true }),
        ...eye(8, 26, 4.2, 0.6, 0.6),
        ...eye(25, 25, 4.2, -0.4, 0.6),
      ],
    },
  ],
  foreground: [
    zone('grass', [path('M-3 86 C6 84 8 88 14 85 C24 82 30 89 42 86 C56 83 66 89 78 86 C88 84 94 87 103 83 V103 H-3 Z')], { x: 47, y: 94 }, 1, ['green'], { flat: true, motif: [tufts([[30, 94], [58, 95.5], [38, 100], [66, 92]]), specks([[26, 97, 0.8], [55, 98, 0.8], [64, 99, 0.7]], 'light')] }),
    blank([path('M78 90 C78 94 77 97 75.5 103 H91.5 C89.5 97 89 94 89 90 Z')], 1),
    zone('mushroom', [path('M67 90 C65 79 74 72 83.5 72 C93 72 101 79 100 89.5 C92 93.5 75 94 67 90 Z')], { x: 83.5, y: 83 }, 1, any('red', 'green'), { differentFrom: ['grass', 'body'], motif: [specks([[75, 81, 2.2], [91.5, 79, 2.3], [83, 75.3, 1.5], [93.5, 86.5, 1.7], [75, 88, 1.5]], 'white')] }),
    zone('flower', ring(14, 90, 6, 4.1, 6).concat(circle(14, 90, 4)), { x: 14, y: 90 }, 3, any('purple', 'green'), { with: 'grass', life: 'sway', motif: [fill(dot(14, 90, 3.6), 'gold')] }),
  ],
};
