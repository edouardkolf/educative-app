// Dessin « tree » : le sapin de Noël sous la neige (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, dot, ink, path, rect, star, zone } from './build';
import { fill, halo, line, nightSky, polka, scales, stripes } from './motifs';

const TREE = path(
  'M50 14 C53 22 60 29 68 34 C65 36.5 62 37 59 36.5 C64 45 71 51 80 55 C76 58.5 72 59 68 58 C73 67 80 73 90 77 C78 85 62 86 50 86 C38 86 22 85 10 77 C20 73 27 67 32 58 C28 59 24 58.5 20 55 C29 51 36 45 41 36.5 C38 37 35 36.5 32 34 C40 29 47 22 50 14 Z',
);
const flakes: [number, number, number][] = [[14, 32, 0.9], [27, 22, 1.1], [30, 46, 0.8], [8, 60, 1], [70, 26, 1], [82, 38, 1.1], [94, 52, 0.9], [88, 66, 0.8], [38, 6, 0.8], [65, 6, 0.9], [5, 8, 0.8]];

export const tree: Drawing = {
  id: 'tree',
  background: [
    zone('night-sky', [rect(-3, -3, 106, 106)], { x: 15, y: 45 }, 1, ['purple', 'blue'], { flat: true, motif: [...halo(85, 15, 11), nightSky(flakes)] }),
    ink(flakes.map(([x, y, r]) => dot(x, y, r)).join(''), 1, { thin: true }),
    zone('moon', [circle(85, 15, 11)], { x: 85, y: 15 }, 1, ['yellow', 'orange'], {
      life: 'pulse', motif: [fill(dot(79, 11, 1.8) + dot(91, 19, 2) + dot(83, 22.5, 1.4) + dot(90, 9, 1.2), 'dark')],
    }),
    zone('hill', [path('M-3 80 C16 72 34 86 54 82 C74 77 88 82 103 76 V103 H-3 Z')], { x: 90, y: 90 }, 1, any('blue', 'purple'), {
      flat: true, differentFrom: ['night-sky'], motif: [line('M2 94q6-4 12 0M32 97q5-3 10 0M62 99q5-3 10 0M72 84q5-3 9-1', 1, 'light')],
    }),
  ],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        zone('trunk', [rect(42, 82, 16, 16, 1.5)], { x: 50, y: 91.8 }, 1, any('orange', 'green'), {
          differentFrom: ['hill', 'foliage'], motif: [stripes(45, 84, 57, 98, 4, 0.9)],
        }),
        zone('foliage', [TREE], { x: 50, y: 34 }, 1, ['green', 'blue', 'red'], { differentFrom: ['hill', 'night-sky'], motif: [scales(8, 20, 92, 86, 6)] }),
        zone('garland-top', [path('M14 40 C35 50 60 48 86 35 V48 C62 61 36 63 14 53 Z')], { x: 50, y: 52.7 }, 2, any('yellow', 'green'), {
          clip: [TREE], with: 'foliage', differentFrom: ['foliage'], motif: [polka(28, 46, 74, 60, 6, 1.2, 'light')],
        }),
        zone('garland-low', [path('M4 62 C30 74 65 72 96 58 V72 C65 87 30 88 4 76 Z')], { x: 50, y: 76.3 }, 2, any('orange', 'green'), {
          clip: [TREE], with: 'foliage', differentFrom: ['foliage', 'garland-top'], motif: [stripes(10, 60, 96, 90, 6, 1.6, 'light', -6)],
        }),
        ink(TREE.kind === 'path' ? TREE.d : '', 1),
        zone('bauble-l', [circle(33, 67, 7)], { x: 33, y: 67 }, 3, any('red', 'green'), { with: 'foliage', pair: 'baubles', differentFrom: ['foliage', 'garland-low'], motif: [line('M29 65q1-3 4-3.5', 1.1, 'light')] }),
        zone('bauble-r', [circle(67, 65.5, 7)], { x: 67, y: 65.5 }, 3, any('red', 'green'), { with: 'foliage', pair: 'baubles', differentFrom: ['foliage', 'garland-low'], motif: [line('M63 63.500q1-3 4-3.5', 1.1, 'light')] }),
        ink('M31.5 60.3h3M65.5 58.8h3', 1),
        zone('star', [star(50, 11.5, 11, 6)], { x: 50, y: 12 }, 1, ['yellow', 'orange', 'red'], { life: 'twinkle', differentFrom: ['foliage', 'night-sky'], motif: [line('M50 4v4M43 9l3 1.500M57 9l-3 1.5', 0.9, 'light')] }),
      ],
    },
  ],
  foreground: [
    zone('gift-l', [rect(10, 83, 21, 15, 1.5), rect(8.5, 79, 24, 6, 1.5)], { x: 20.5, y: 90 }, 2, any('red', 'blue'), { with: 'hill', differentFrom: ['hill'], motif: [line('M20.5 79V98', 3.4, 'light')] }),
    ink('M20.5 79 C15 71 11 77 20.5 79 C30 77 26 71 20.5 79', 1),
    zone('gift-r', [rect(66, 86, 17, 13, 1.5), rect(64.5, 82.5, 20, 5.5, 1.5)], { x: 74.5, y: 92.7 }, 2, any('purple', 'blue'), { with: 'hill', differentFrom: ['hill', 'gift-l'], motif: [polka(66, 85, 84, 99, 5, 1.1, 'light')] }),
    ink('M74.5 82.5 C69.5 75.5 66 81 74.5 82.5 C83 81 79.5 75.5 74.5 82.5', 1),
    blank([circle(4, 97, 3), circle(38, 98, 2.2)], 1, { thin: true }),
  ],
};
