// Dessin « ufo » : l'extraterrestre dans sa soucoupe (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, circle, eye, ink, path, rect, star, zone } from './build';
import { fill, halo, line, nightSky, specks, stripes } from './motifs';

const spark = (x: number, y: number) => line(`M${x} ${y - 6}v3.500M${x - 5} ${y - 2}l2.5 1M${x + 5} ${y - 2}l-2.5 1`, 0.9, 'light');

export const ufo: Drawing = {
  id: 'ufo',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 9, y: 40 }, 1, ['purple', 'blue'], { flat: true, motif: [...halo(14, 16, 12), nightSky([[34, 6, 0.8], [66, 8, 0.7], [92, 34, 0.8], [6, 62, 0.8], [95, 58, 0.8], [30, 80, 0.6], [74, 66, 0.7], [42, 12, 0.5], [72, 14, 0.5]])] }),
    zone('planet', [circle(14, 16, 12)], { x: 14, y: 13.5 }, 1, any('orange', 'purple', 'blue'), { differentFrom: ['sky'], motif: [line('M3 10q11 5 23 0M2 17q12 5 25 0M5 24q9 4 18 0', 1.6, 'light')] }),
    ink('M2.5 20 C-4 25 2 28 15 23.5 C28 19 34 11 26 12', 1),
    zone('star-a', [star(86, 15, 11, 6)], { x: 86, y: 15.5 }, 2, ['yellow', 'red', 'orange'], { with: 'sky', life: 'twinkle', differentFrom: ['sky'], motif: [spark(86, 15)] }),
    zone('star-b', [star(13, 74, 11, 6)], { x: 13, y: 74.5 }, 3, ['yellow', 'orange', 'red'], { with: 'sky', life: 'twinkle', differentFrom: ['sky'], motif: [spark(13, 74)] }),
    zone('star-c', [star(88, 76, 11, 6)], { x: 88, y: 76.5 }, 3, ['orange', 'yellow', 'red'], { with: 'sky', life: 'twinkle', differentFrom: ['sky'], motif: [spark(88, 76)] }),
    zone('ground', [path('M-3 92 C14 84 30 90 50 88 C70 86 88 90 103 86 V103 H-3 Z')], { x: 12, y: 95 }, 2, any('red', 'purple'), { with: 'sky', flat: true, differentFrom: ['sky'], motif: [fill('M80 95a5 1.8 0 1 0 10 0a5 1.8 0 1 0-10 0ZM22 98a4 1.5 0 1 0 8 0a4 1.5 0 1 0-8 0ZM92 91a3 1.1 0 1 0 6 0a3 1.1 0 1 0-6 0Z', 'dark')] }),
  ],
  subjects: [
    {
      endAnimation: 'slide-up',
      layers: [
        zone('beam', [path('M36 66 H64 L77 95 C62 100 38 100 23 95 Z')], { x: 50, y: 84.5 }, 1, ['yellow', 'orange', 'green'], { life: 'twinkle', differentFrom: ['sky', 'ground'], motif: [stripes(38, 66, 66, 100, 7, 2.2, 'light', 0), specks([[36, 86, 1.2], [63, 82, 1.2], [43, 93, 1], [58, 93, 1.2], [47, 75, 0.9]], 'white')] }),
        zone('dome', [path('M19 53 C16 4 84 4 81 53 Z')], { x: 28.5, y: 41 }, 1, any('blue', 'purple'), { differentFrom: ['sky', 'alien'], motif: [line('M25 37C27 28 32 23 38 20.5', 2, 'light')] }),
        ink('M43 32 C43 28 42.5 27 42 25 M57 32 C57 28 57.5 27 58 25', 1),
        ...eye(41, 24.5, 5, 0.6, 0.6),
        ...eye(59, 24.5, 5, -0.6, 0.6),
        zone('alien', [path('M36 54 C33 38 39 30.5 50 30.5 C61 30.5 67 38 64 54 Z')], { x: 50, y: 37 }, 1, any('green'), { differentFrom: ['dome'], motif: [specks([[41, 41, 1.1], [59, 40, 1.1], [57, 35, 0.8]]), fill('M39.5 45a2.3 1.6 0 1 0 4.6 0a2.3 1.6 0 1 0-4.6 0ZM55.9 45a2.3 1.6 0 1 0 4.6 0a2.3 1.6 0 1 0-4.6 0Z', 'blush')] }),
        ink('M46 44.5 C48 47 52 47 54 44.5', 1),
        zone('saucer', [path('M5 57 C18 46 82 46 95 57 C98 60 94 64 88 66 C66 73 34 73 12 66 C6 64 2 60 5 57 Z')], { x: 39, y: 57 }, 1, any('red'), { differentFrom: ['sky', 'dome', 'alien', 'beam'], motif: [fill('M4 60C20 66 80 66 96 60C97 63 93 65 88 67C66 73 34 73 12 67C7 65 3 63 4 60Z', 'dark', 0.6)] }),
        zone('light-l', [circle(25, 59.5, 6.7)], { x: 25, y: 59.5 }, 2, any('yellow'), { with: 'saucer', pair: 'lights', differentFrom: ['saucer'], motif: [line('M21.5 58q1-2.5 3.5-3', 1.1, 'light')] }),
        zone('light-c', [circle(54, 62, 6.7)], { x: 54, y: 62 }, 2, any('orange'), { with: 'saucer', differentFrom: ['saucer', 'light-l'], motif: [line('M50.5 60.500q1-2.5 3.5-3', 1.1, 'light')] }),
        zone('light-r', [circle(77, 59.5, 6.7)], { x: 77, y: 59.5 }, 2, any('yellow'), { with: 'saucer', pair: 'lights', differentFrom: ['saucer'], motif: [line('M73.5 58q1-2.5 3.5-3', 1.1, 'light')] }),
      ],
    },
  ],
};
