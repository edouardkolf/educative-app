// Dessin « flowers » : les fleurs géantes et la coccinelle (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, deco, dot, ellipse, ink, path, rays, rect, ring, zone } from './build';
import { clouds, fill, hills, line, specks, tufts, veins } from './motifs';

const petals = Array.from({ length: 8 }, (_, i) => {
  const a = (Math.PI / 4) * i - Math.PI / 2;
  return `M${(28 + 10 * Math.cos(a)).toFixed(1)} ${(30 + 10 * Math.sin(a)).toFixed(1)}L${(28 + 19 * Math.cos(a)).toFixed(1)} ${(30 + 19 * Math.sin(a)).toFixed(1)}`;
}).join('');
const smallFlower = (x: number, y: number) => ring(x, y, 5.6, 4, 6).concat(circle(x, y, 4));

export const flowers: Drawing = {
  id: 'flowers',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 7, y: 8 }, 1, ['blue'], { flat: true, motif: [hills(72), clouds([[44, 4, 0.7], [1, 50, 0.6]])] }),
    zone('sun', [circle(92, 9, 11)], { x: 92, y: 9 }, 2, ['yellow', 'orange'], { with: 'sky', life: 'pulse', motif: [fill(dot(92, 9, 8), 'light')] }),
    ink(rays(92, 9, 13.5, 16.5, 12), 1),
    zone('grass', [path('M-3 80 C16 74 34 78 50 76 C68 73 86 78 103 74 V103 H-3 Z')], { x: 25.5, y: 89 }, 1, ['green'], { flat: true, motif: [tufts([[30, 98], [72, 97], [22, 79], [94, 82]]), specks([[36, 82, 0.8], [66, 81, 0.8], [76, 88, 0.8]], 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        deco('stem-l', [path('M26 46 H30 C29 60 30 72 32 82 H27.5 C26 72 25.5 60 26 46 Z')], 'grass', 'green', { x: 28, y: 64 }),
        deco('stem-r', [path('M71 46 H75 C75.5 60 75 70 73 80 H68.5 C70.5 70 71.5 60 71 46 Z')], 'grass', 'green', { x: 73, y: 62 }),
        zone('leaf-l', [path('M27.5 76 C16 78 5 71 3 56 C16 55 27 63 27.5 76 Z')], { x: 15.3, y: 65.8 }, 2, any('green', 'blue'), { with: 'grass', pair: 'leaves', motif: [veins(27, 75, 5, 58, 6)] }),
        zone('leaf-r', [path('M72 74 C72 61 83 53 97 54 C95 69 84 77 72 74 Z')], { x: 84.5, y: 64 }, 2, any('green', 'blue'), { with: 'grass', pair: 'leaves', motif: [veins(72.5, 73, 95, 56, 6)] }),
        zone('petals', ring(28, 30, 14, 8, 8), { x: 28, y: 14.5 }, 1, any('orange', 'blue', 'green'), { differentFrom: ['sky'], life: 'sway', motif: [line(petals, 1)] }),
        zone('heart', [circle(28, 30, 9.5)], { x: 28, y: 30 }, 1, any('yellow', 'blue', 'green'), { differentFrom: ['petals'], motif: [specks([[23, 26, 1], [28, 23.5, 1], [33, 26, 1], [21.5, 31, 1], [34.5, 31, 1], [24, 36, 1], [28, 37.5, 1], [32, 36, 1]])] }),
        zone('tulip-back', [path('M73 13 C81 20 85 30 82 42 H64 C61 30 65 20 73 13 Z')], { x: 73, y: 24.5 }, 3, any('red', 'blue', 'green'), { with: 'tulip', differentFrom: ['sky', 'tulip'], motif: [line('M73 17V34M68 22q-1 6 0 12M78 22q1 6 0 12', 0.9)] }),
        zone('tulip', [path('M55 24 C62 25 69 31 73 38 C77 31 84 25 91 24 C94 40 87 53 73 53 C59 53 52 40 55 24 Z')], { x: 73, y: 45.8 }, 1, any('purple', 'blue', 'green'), { differentFrom: ['sky'], motif: [line('M58 29C60 38 64 45 69 49M88 29C86 38 82 45 77 49', 0.9)] }),
      ],
    },
    {
      endAnimation: 'hop',
      layers: [
        ink('M44 71 C42 67 40 66 38 66 M56 71 C58 67 60 66 62 66', 1),
        blank([ellipse(50, 74, 8.5, 6.5)], 1),
        ink('M41.5 74 C41.5 65.5 58.5 65.5 58.5 74 Z', 1, { filled: true }),
        ink(dot(46.5, 72, 1.6) + dot(53.5, 72, 1.6), 1, { filled: true, white: true }),
        ink('M34 82l-4-2M34 89l-4.5 1M66 82l4-2M66 89l4.5 1', 1),
        zone('ladybug', [ellipse(50, 87, 17, 13.3)], { x: 41, y: 87 }, 1, any('red', 'green', 'blue'), { pair: 'ladybug', differentFrom: ['grass'], motif: [specks([[39, 79.5, 2], [45, 95, 1.8], [61, 79.5, 2], [55, 95, 1.8]]), line('M36.5 82q1.5-3.5 4.5-5', 1.1, 'light')] }),
        zone('ladybug-r', [path('M50 60 H80 V103 H50 Z')], { x: 59, y: 87 }, 3, any('red', 'green', 'blue'), { with: 'ladybug', pair: 'ladybug', clip: [ellipse(50, 87, 17, 13.3)], differentFrom: ['grass'], motif: [specks([[61, 79.5, 2], [55, 95, 1.8]])] }),
        ink('M50 73.7V100', 1),
      ],
    },
  ],
  foreground: [
    zone('flower-l', smallFlower(10, 90), { x: 10, y: 90 }, 3, any('purple', 'green'), { with: 'grass', pair: 'small-flowers', life: 'sway', motif: [fill(dot(10, 90, 3.4), 'gold')] }),
    zone('flower-r', smallFlower(89, 91), { x: 89, y: 91 }, 3, any('purple', 'green'), { with: 'grass', pair: 'small-flowers', life: 'sway', motif: [fill(dot(89, 91, 3.4), 'gold')] }),
  ],
};
