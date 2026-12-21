// Dessin « house » : la chaumière, aussi le premier dessin du tutoriel (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, dot, ink, path, rays, rect, ring, zone } from './build';
import { clouds, fill, hills, line, scales, specks, tufts } from './motifs';

const WINDOW = 'M24.5 57 C24.5 54 26 53.5 28 53.5 H34.5 C36.5 53.5 38 54 38 57 V67.5 H24.5 Z';
const BUSH = [circle(8, 86, 8.5), circle(17, 88.5, 6), circle(1, 89, 6)];

export const house: Drawing = {
  id: 'house',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 7.5, y: 37 }, 1, ['blue'], { flat: true, motif: [hills(64), clouds([[27, 4, 0.8], [84, 40, 0.75]])] }),
    zone('sun', [circle(12, 12, 10.5)], { x: 12, y: 12 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill(dot(12, 12, 7.5), 'light')] }),
    ink(rays(12, 12, 13, 16, 12), 1),
    zone('hill', [path('M-3 74 C10 60 24 60 36 70 C60 54 84 56 103 66 V103 H-3 Z')], { x: 91, y: 68.5 }, 3, any('purple', 'blue', 'green'), {
      with: 'grass', flat: true, differentFrom: ['sky', 'grass'], motif: [line('M4 73q4-3 8 0M84 62q4-3 8 0M94 78q3-2.5 6 0', 0.8, 'light')],
    }),
    zone('grass', [path('M-3 83 C20 78 40 82 60 81 C80 79 90 82 103 79 V103 H-3 Z')], { x: 94.3, y: 93.5 }, 1, ['green'], {
      flat: true, motif: [tufts([[24, 98], [73, 99], [20, 98], [88, 86]]), specks([[30, 92, 0.7], [70, 92, 0.7], [84, 97, 0.7]], 'light')],
    }),
  ],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        blank([circle(75, 7, 3.6), circle(80, 2.5, 2.6)], 1, { endOnly: true, thin: true, life: 'drift' }),
        zone('chimney', [rect(66, 17, 12, 32), rect(63.5, 12.5, 17, 6, 1.5)], { x: 72, y: 24.5 }, 2, any('purple', 'blue'), {
          with: 'roof', differentFrom: ['sky', 'roof'], motif: [line('M66 22h12M66 27h12M66 32h12M66 37h12M70 18v4M75 22v5M70 27v5M75 32v5', 0.7)],
        }),
        zone('wall', [path('M20 50 C36 46 62 46 78 50 L76 84.5 H22 Z')], { x: 67.5, y: 77 }, 1, any('yellow', 'blue', 'green'), {
          differentFrom: ['sky', 'grass', 'roof', 'door', 'window-l'],
          motif: [line('M24 72h5M26 75h5M58 58v0M41 56h5M43 59h5M71 71h4M59 80h4M24 81h5', 0.9)],
        }),
        zone('roof', [path('M48 14 C52 14 55 17 58 20 L85 47 C88 51 85 55 80 54 C60 50.5 36 50.5 16 54 C11 55 8 51 11 47 L38 20 C41 17 44 14 48 14 Z')], { x: 30.5, y: 43 }, 1, any('red', 'blue'), {
          differentFrom: ['sky'], motif: [scales(8, 22, 90, 54, 6)],
        }),
        zone('attic', [circle(48, 32.5, 7.2)], { x: 48, y: 32.5 }, 3, ['blue', 'yellow', 'orange', 'green'], {
          with: 'roof', pair: 'windows', differentFrom: ['roof'], motif: [line('M44 30l5-3M43.5 34l9-5.5', 1, 'light')],
        }),
        zone('window-l', [path(WINDOW)], { x: 31.25, y: 60.6 }, 2, ['blue', 'yellow', 'orange', 'green'], {
          with: 'wall', pair: 'windows', motif: [line('M26 60l5-5M26 65l9-9', 1, 'light')],
        }),
        zone('window-r', [path('M58 57 C58 54 59.5 53.5 61.5 53.5 H68 C70 53.5 71.5 54 71.5 57 V67.5 H58 Z')], { x: 64.75, y: 60.6 }, 2, ['blue', 'yellow', 'orange', 'green'], {
          with: 'wall', pair: 'windows', motif: [line('M59.5 60l5-5M59.5 65l9-9', 1, 'light')],
        }),
        ink('M31.25 53.5V67.5M24.5 60.5H38M64.75 53.5V67.5M58 60.5H71.5', 1, { thin: true }),
        ink('M23 68.7H39.5M56.5 68.7H73', 1),
        zone('door', [path('M40 85 V70 C40 59 56 59 56 70 V85 Z')], { x: 48, y: 74 }, 1, any('blue', 'green'), {
          differentFrom: ['grass'], motif: [line('M44 62V86M48 60V86M52 62V86', 0.8), fill(dot(48, 66, 1.6), 'gold')],
        }),
        ink(dot(53, 76, 0.9), 1, { filled: true }),
      ],
    },
  ],
  foreground: [
    zone('path', [path('M41 85 C41 91 33 95 27 103 H69 C63 95 56 91 55 85 Z')], { x: 48, y: 94 }, 2, any('orange', 'green'), {
      with: 'grass', differentFrom: ['grass', 'door'], motif: [specks([[40, 98, 1.8], [56, 99, 2], [47, 87, 1.3], [48, 100, 1.4], [52, 89, 1]], 'light')],
    }),
    zone('bush-l', BUSH, { x: 8.5, y: 86.5 }, 3, any('green', 'blue'), { with: 'grass', pair: 'bushes', life: 'sway', motif: [specks([[4, 81, 1.2], [12, 82, 1.2], [15, 89, 1.2], [3, 90, 1.2], [9, 93, 1.2]], 'light')] }),
    zone('flower', ring(78, 91, 5.6, 4, 6).concat(circle(78, 91, 4)), { x: 78, y: 91 }, 3, any('red', 'green'), {
      with: 'grass', life: 'sway', differentFrom: ['grass'], motif: [fill(dot(78, 91, 3.4), 'gold')],
    }),
  ],
};
