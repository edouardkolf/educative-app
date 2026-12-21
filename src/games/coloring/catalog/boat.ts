// Dessin « boat » : le voilier et ses voiles gonflées (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, dot, ink, path, rays, rect, zone } from './build';
import { clouds, fill, hills, line, polka, scales, specks } from './motifs';

const SAIL = path('M51 14 C70 17 85 32 85 53 C74 59.5 62 60.5 51 58 C57 42 57 28 51 14 Z');
const HULL = path('M9 60 C22 64 36 65 50 65 C64 65 79 62 92 55 C90 72 80 90 66 90 H34 C21 90 12 76 9 60 Z');

export const boat: Drawing = {
  id: 'boat',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 9, y: 38 }, 1, ['blue'], { flat: true, motif: [hills(62), clouds([[78, 3, 0.9], [80, 24, 0.6]])] }),
    zone('sun', [circle(12, 13, 10.5)], { x: 12, y: 13 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill(dot(12, 13, 7.5), 'light')] }),
    ink(rays(12, 13, 13, 16, 12), 1),
    zone('sea', [path('M-3 68 C10 64 20 71 34 68 C54 63 70 70 82 67 C90 65 96 67 103 65 V103 H-3 Z')], { x: 93.5, y: 75 }, 1, ['purple', 'green', 'blue'], {
      flat: true, differentFrom: ['sky'], motif: [line('M2 76q3-2.5 6 0t6 0M80 86q3-2.5 6 0t6 0', 0.9, 'light')],
    }),
    ink('M80 34q2.5-3 5 0q2.5-3 5 0M64 7q2-2.5 4 0q2-2.5 4 0', 1),
  ],
  subjects: [
    {
      endAnimation: 'slide-right',
      layers: [
        blank([rect(46.7, 3, 3, 62, 1)], 1),
        zone('flag', [path('M46.5 2.5 C40 -1 35 7 26 3 C27.5 8 27 13 25 17.5 C34 21.5 40 12.5 46.5 17 Z')], { x: 37, y: 9.8 }, 2, any('red', 'blue'), {
          with: 'sail', differentFrom: ['sky', 'sail'], motif: [fill(dot(37, 10, 3.2), 'light')],
        }),
        zone('sail2', [path('M45 21 C42 37 31 50 14 56 C25 60.5 36 60.5 45 58.5 Z')], { x: 37, y: 51.3 }, 1, any('yellow', 'blue'), {
          differentFrom: ['sky', 'hull'], motif: [line('M43 34C38 46 30 53 20 57M44.5 44C41 51 36 56 30 59', 1)],
        }),
        zone('sail', [SAIL], { x: 68.5, y: 39.5 }, 1, any('orange', 'blue'), { differentFrom: ['sky', 'sail2'], motif: [scales(50, 34, 90, 48, 5)] }),
        zone('sail-top', [path('M48 5 H95 V32 C80 35 66 35 48 31 Z')], { x: 63.3, y: 26.3 }, 3, any('red', 'blue'), {
          clip: [SAIL], with: 'sail', differentFrom: ['sail', 'sky'], motif: [polka(54, 18, 84, 34, 5, 1, 'light')],
        }),
        zone('sail-low', [path('M46 45 C62 49 76 48 95 43 V70 H46 Z')], { x: 69, y: 53 }, 3, any('green', 'blue'), {
          clip: [SAIL], with: 'sail', differentFrom: ['sail', 'hull', 'sky'], motif: [line('M54 52C64 54 74 53 86 48M53 56C64 58 74 57 86 53', 1.1, 'light')],
        }),
        ink('M51 14 C70 17 85 32 85 53 C74 59.5 62 60.5 51 58 C57 42 57 28 51 14 Z', 1),
        zone('hull', [HULL], { x: 50, y: 74.5 }, 1, any('red'), {
          differentFrom: ['sea'], motif: [fill('M8 60C22 64 36 65 50 65C64 65 79 62 92 55L91.5 60C79 67 64 70 50 70C36 70 22 69 9.5 65Z', 'light'), line('M14 77C36 84 66 84 86 76', 0.9)],
        }),
        zone('porthole-l', [circle(31.5, 75.5, 7)], { x: 31.5, y: 75.5 }, 2, any('blue', 'red'), { with: 'hull', pair: 'portholes', differentFrom: ['hull'], motif: [line('M27.5 75l4-4M28 78.500l7-7', 1, 'light')] }),
        zone('porthole-r', [circle(68.5, 75, 7)], { x: 68.5, y: 75 }, 2, any('blue', 'red'), { with: 'hull', pair: 'portholes', differentFrom: ['hull'], motif: [line('M64.5 74.500l4-4M65 78l7-7', 1, 'light')] }),
      ],
    },
  ],
  foreground: [
    zone('wave', [path('M-3 88 C3 80 9 80 14 86 C20 91 25 82 32 84 C38 86 41 92 48 87 C54 82 60 83 65 87 C71 91 76 83 83 84 C90 85 94 88 103 82 V103 H-3 Z')], { x: 56, y: 94 }, 2, ['blue', 'green', 'purple'], {
      with: 'sea', flat: true, differentFrom: ['hull', 'sea'], motif: [line('M4 94q3-2.5 6 0t6 0M36 96q3-2.5 6 0M66 97q3-2.5 6 0t6 0', 0.9, 'light'), specks([[30, 89, 0.9], [62, 90, 0.9], [92, 90, 0.9]], 'white')],
    }),
    zone('fish', [path('M94 91 C88 82 74 82 69 90.5 C66 87 63 85.5 61.5 86.5 C63 90 63 94 61.5 97.5 C63 98.5 66 97 69 93.5 C74 101.5 88 101 94 91 Z')], { x: 78, y: 91.8 }, 3, any('orange', 'blue'), {
      with: 'wave', life: 'bob', differentFrom: ['wave'], motif: [line('M84 86C82 90 82 94 84 98', 0.9), specks([[72, 88, 0.8], [73, 95, 0.8]], 'light')],
    }),
    ink(dot(88, 89.5, 1), 1, { filled: true }),
    zone('buoy', [circle(16, 91, 8.5)], { x: 16, y: 91 }, 3, any('red', 'blue'), { with: 'wave', life: 'bob', differentFrom: ['wave'], motif: [fill('M16 91L8 84L12 81ZM16 91L24 84L20 81ZM16 91L8 98L12 101ZM16 91L24 98L20 101Z', 'white')] }),
  ],
};
