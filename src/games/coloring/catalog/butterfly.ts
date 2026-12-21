// Dessin « butterfly » : le papillon symétrique, chaque aile a sa jumelle (docs/specs/COLORIAGE.md §4.3).
import type { Color } from '../../../engine/types';
import type { Drawing, Motif, ZoneLayer } from '../model';
import { any, circle, dot, ellipse, eye, ink, mirror, path, rect, ring, zone } from './build';
import { clouds, fill, hills, line, scales, specks, tufts } from './motifs';

const UPPER = 'M48 47 C46 24 28 5 11 8 C-3 11 -2 38 11 48 C22 55 39 54 48 49 Z';
const LOWER = 'M48 51 C36 52 18 52 13 64 C9 77 20 91 32 88 C43 84 48 68 48.5 54 Z';

/** Une aile et sa jumelle : même palette, même couleur, tracé en miroir. */
function wings(id: string, d: string, anchor: { x: number; y: number }, detail: 1 | 2, natural: Color, options: { with?: string; differentFrom: string[]; motif: (side: (d: string) => string) => Motif[] }): ZoneLayer[] {
  return (['l', 'r'] as const).map((side) => {
    const flip = (value: string) => (side === 'l' ? value : mirror(value));
    return zone(`${id}-${side}`, [path(flip(d))], { x: side === 'l' ? anchor.x : 100 - anchor.x, y: anchor.y }, detail, any(natural, 'blue'), {
      pair: id,
      ...(options.with ? { with: `${options.with}-${side}` } : {}),
      differentFrom: options.differentFrom.map((other) => (other.endsWith('-') ? `${other}${side}` : other)),
      motif: options.motif(flip),
    });
  });
}

export const butterfly: Drawing = {
  id: 'butterfly',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 50, y: 11 }, 1, ['blue'], { flat: true, motif: [hills(70), clouds([[27, 2, 0.5], [62, 3, 0.55], [0, 54, 0.5], [90, 52, 0.5]])] }),
    zone('grass', [path('M-3 84 C14 78 32 86 50 82 C68 78 86 86 103 80 V103 H-3 Z')], { x: 50, y: 95 }, 1, ['green'], { flat: true, motif: [tufts([[26, 98], [40, 97], [62, 99], [74, 97]]), specks([[32, 95, 0.8], [68, 94, 0.8], [56, 90, 0.8]], 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'hop',
      layers: [
        ...wings('wing-low', LOWER, { x: 38, y: 61 }, 1, 'purple', { differentFrom: ['sky', 'grass'], motif: (side) => [line(side('M46 56 C38 58 24 58 18 66 M46 60 C42 70 38 80 31 84'), 0.9)] }),
        ...wings('wing-up', UPPER, { x: 35, y: 42 }, 1, 'orange', { differentFrom: ['sky', 'wing-low-'], motif: (side) => [line(side('M46 46 C38 32 28 18 14 13 M46 48 C34 44 18 46 9 42'), 0.9), specks([[6, 15, 1.2], [4, 24, 1.2], [5, 33, 1.2], [94, 15, 1.2], [96, 24, 1.2], [95, 33, 1.2]], 'light')] }),
        ...wings('spot-up', 'M27 33 C31 25 26 13 17 13 C7 13 5 26 11 32 C16 37 24 38 27 33 Z', { x: 17, y: 24.5 }, 2, 'yellow', { with: 'wing-up', differentFrom: ['wing-up-'], motif: () => [scales(2, 16, 98, 38, 5)] }),
        ...wings('spot-low', 'M35 78 C37 70 31 64 24 65 C16 66 14 76 18 81 C23 87 33 86 35 78 Z', { x: 25.3, y: 75 }, 2, 'red', { with: 'wing-low', differentFrom: ['wing-low-'], motif: (side) => [fill(side('M26 81 C22 78 21 75 22.5 73.5 C24 72 25.5 73 26 74.5 C26.5 73 28 72 29.5 73.5 C31 75 30 78 26 81 Z'), 'light')] }),
        ink('M48 26 C46 18 42 12 37 10 M52 26 C54 18 58 12 63 10', 1),
        ink(dot(36.5, 9.5, 1.7) + dot(63.5, 9.5, 1.7), 1, { filled: true }),
        zone('body', [ellipse(50, 58, 4.8, 21), circle(50, 32, 8)], { x: 50, y: 50 }, 4, any('red', 'blue'), { with: 'wing-up-l', differentFrom: ['wing-up-l', 'wing-low-l', 'sky'], motif: [line('M44 48h12M44 55h12M44 62h12M44 69h12', 1.6), fill('M44 34.500a1.8 1.3 0 1 0 3.6 0a1.8 1.3 0 1 0-3.6 0ZM52.4 34.500a1.8 1.3 0 1 0 3.6 0a1.8 1.3 0 1 0-3.6 0Z', 'blush')] }),
        ...eye(47, 30, 2.7, 0.2, 0.2),
        ...eye(53, 30, 2.7, -0.2, 0.2),
        ink('M48 35.5 C49 36.8 51 36.8 52 35.5', 1, { thin: true }),
      ],
    },
  ],
  foreground: [
    zone('flower-l', ring(11, 91, 6, 4.1, 6).concat(circle(11, 91, 4)), { x: 11, y: 91 }, 3, any('red', 'green', 'blue'), { with: 'grass', pair: 'flowers', life: 'sway', motif: [fill(dot(11, 91, 3.6), 'gold')] }),
    zone('flower-r', ring(89, 91, 6, 4.1, 6).concat(circle(89, 91, 4)), { x: 89, y: 91 }, 3, any('red', 'green', 'blue'), { with: 'grass', pair: 'flowers', life: 'sway', motif: [fill(dot(89, 91, 3.6), 'gold')] }),
  ],
};
