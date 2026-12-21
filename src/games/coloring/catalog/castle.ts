// Dessin « castle » : le château de conte (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, circle, dot, ink, mirror, path, rays, rect, zone } from './build';
import { clouds, fill, hills, line, scales, specks, stripes, tufts } from './motifs';

const ROOF = 'M20 15 C23 27 29 36 36 43 C26 46.5 14 46.5 4 43 C11 36 17 27 20 15 Z';
const TOWER = 'M9 43 C16 45 24 45 31 43 L30 87 H10 Z';
const WINDOW = 'M13 63.5 V56 C13 47.5 27 47.5 27 56 V63.5 Z';
const flag = (x: number) => `M${x + 0.5} 1 C${x + 6} -1.5 ${x + 11} 4.5 ${x + 18.5} 2 C${x + 17} 7 ${x + 17.5} 11 ${x + 19} 16 C${x + 11.5} 18.5 ${x + 6} 12.5 ${x + 0.5} 16 Z`;
const bricks = (x: number, y: number) => `M${x} ${y}h4.500v2.600h-4.500Z`;

export const castle: Drawing = {
  id: 'castle',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 7, y: 24 }, 1, ['blue'], { flat: true, motif: [hills(70), clouds([[0, 8, 0.7], [62, 33, 0.5]])] }),
    zone('sun', [circle(67, 13, 9.5)], { x: 67, y: 13 }, 2, ['yellow', 'orange'], { with: 'sky', life: 'pulse', motif: [fill(dot(67, 13, 6.5), 'light')] }),
    ink(rays(67, 13, 11.5, 14, 12), 1, { thin: true }),
    zone('hill', [path('M-3 80 C12 72 30 78 50 78 C70 78 88 72 103 80 V103 H-3 Z')], { x: 13, y: 94.5 }, 1, ['green'], { flat: true, motif: [tufts([[24, 97], [6, 84], [78, 98], [96, 86], [72, 92]]), specks([[30, 93, 0.8], [88, 95, 0.8], [82, 91, 0.8]], 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        zone('tower-c', [rect(39, 26, 22, 30)], { x: 50, y: 39 }, 2, any('yellow', 'blue'), { with: 'wall', differentFrom: ['sky', 'roof-c', 'wall'], motif: [fill(bricks(42, 33) + bricks(54, 45) + bricks(41, 46) + bricks(55, 34), 'dark')] }),
        zone('roof-c', [path('M50 2 C54 12 60 19 68 25.5 C57 29.5 43 29.5 32 25.5 C40 19 46 12 50 2 Z')], { x: 50, y: 20.3 }, 1, any('purple', 'blue'), { differentFrom: ['sky'], motif: [scales(30, 8, 72, 30, 5.5)] }),
        zone('wall', [path('M29 87 V51 H35 V56 H40 V51 H46 V56 H54 V51 H60 V56 H65 V51 H71 V87 Z')], { x: 36.8, y: 64 }, 1, any('orange', 'blue', 'green'), { differentFrom: ['sky', 'hill', 'door', 'tower-l'], motif: [fill(bricks(33, 74) + bricks(62, 62) + bricks(64, 78) + bricks(48, 58.5) + bricks(33, 82), 'dark')] }),
        zone('tower-l', [path(TOWER)], { x: 20, y: 75.5 }, 1, any('yellow', 'blue', 'green'), { pair: 'towers', differentFrom: ['sky', 'hill', 'roof-l'], motif: [fill(bricks(12, 67.5) + bricks(24, 83) + bricks(12, 82) + bricks(25, 69), 'dark')] }),
        zone('tower-r', [path(mirror(TOWER))], { x: 80, y: 75.5 }, 1, any('yellow', 'blue', 'green'), { pair: 'towers', differentFrom: ['sky', 'hill', 'roof-r'], motif: [fill(bricks(72, 67.5) + bricks(84, 83) + bricks(72, 82) + bricks(85, 69), 'dark')] }),
        zone('window-l', [path(WINDOW)], { x: 20, y: 57 }, 3, any('blue'), { with: 'tower-l', pair: 'windows', differentFrom: ['tower-l'], motif: [line('M15 59l5-5M15 63l10-10', 1, 'light')] }),
        zone('window-r', [path(mirror(WINDOW))], { x: 80, y: 57 }, 3, any('blue'), { with: 'tower-r', pair: 'windows', differentFrom: ['tower-r'], motif: [line('M75 59l5-5M75 63l10-10', 1, 'light')] }),
        ink('M11.5 64H28.5M71.5 64H88.5', 1),
        zone('roof-l', [path(ROOF)], { x: 20, y: 35.8 }, 2, any('red', 'blue'), { with: 'roof-c', pair: 'roofs', differentFrom: ['sky'], motif: [scales(2, 20, 40, 46, 5.5)] }),
        zone('roof-r', [path(mirror(ROOF))], { x: 80, y: 35.8 }, 2, any('red', 'blue'), { with: 'roof-c', pair: 'roofs', differentFrom: ['sky'], motif: [scales(62, 20, 100, 46, 5.5)] }),
        ink('M20 17V1M80 17V1', 1),
        zone('flag-l', [path(flag(20))], { x: 29, y: 8.5 }, 3, any('orange', 'blue'), { with: 'roof-c', pair: 'flags', differentFrom: ['sky', 'roof-l'], motif: [stripes(22, -2, 40, 20, 5, 1.6, 'light')] }),
        zone('flag-r', [path(flag(80))], { x: 89, y: 8.5 }, 3, any('orange', 'blue'), { with: 'roof-c', pair: 'flags', differentFrom: ['sky', 'roof-r'], motif: [stripes(82, -2, 100, 20, 5, 1.6, 'light')] }),
        zone('door', [path('M40.5 87 V74 C40.5 61.5 59.5 61.5 59.5 74 V87 Z')], { x: 50, y: 76 }, 1, any('red', 'green'), { differentFrom: ['hill'], motif: [line('M44.5 65V87M50 63V87M55.5 65V87', 0.9), line('M41 70H59M41 82H59', 1.3)] }),
        ink(dot(56.5, 77, 1), 1, { filled: true }),
      ],
    },
  ],
  foreground: [
    zone('path', [path('M40 86.5 C41 92 32 96 27 103 H73 C68 96 59 92 60 86.5 Z')], { x: 50, y: 94.5 }, 3, any('yellow', 'green'), { with: 'hill', differentFrom: ['hill', 'door'], motif: [specks([[40, 98, 1.8], [60, 98.5, 2], [47, 88.5, 1.1], [56, 90, 1.2], [50, 101, 1.6]], 'dark')] }),
  ],
};
