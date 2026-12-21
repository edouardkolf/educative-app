// Dessin « unicorn » : la licorne à la crinière arc-en-ciel (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, circle, deco, dot, ink, path, rect, ring, star, zone } from './build';
import { clouds, fill, hills, line, polka, specks, stripes } from './motifs';

const MANE_D = 'M58 29 C61 11 90 5 97 22 C105 33 96 42 99 53 C104 65 95 72 99 84 C101 92 98 99 95 104 H72 C77 91 70 82 74 70 C78 58 68 50 71 42 C71 36 66 32 58 29 Z';
const MANE = path(MANE_D);
const spark = (x: number, y: number) => line(`M${x} ${y - 6}v3.500M${x - 5} ${y - 2}l2.5 1M${x + 5} ${y - 2}l-2.5 1`, 0.9, 'light');

export const unicorn: Drawing = {
  id: 'unicorn',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 11, y: 58 }, 1, ['blue', 'purple'], { flat: true, motif: [hills(84), clouds([[62, 1, 0.4], [1, 68, 0.6]])] }),
    zone('star-a', [star(13, 14, 11, 6)], { x: 13, y: 14.5 }, 2, ['yellow', 'orange', 'red'], { with: 'horn', life: 'twinkle', differentFrom: ['sky'], motif: [spark(13, 14)] }),
    zone('star-b', [star(18, 39, 11, 6)], { x: 18, y: 39.5 }, 3, ['orange', 'yellow', 'red'], { with: 'horn', life: 'twinkle', differentFrom: ['sky'], motif: [spark(18, 39)] }),
    zone('grass', [path('M-3 90 C10 84 26 90 42 88 C62 86 84 90 103 86 V103 H-3 Z')], { x: 12, y: 95 }, 1, ['green'], { flat: true, motif: [specks([[24, 97, 1], [32, 93, 1], [4, 91, 1], [38, 98, 1]], 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        zone('horn', [path('M40 38 C36 26 32 14 30 2.5 C31 0.5 33 0.5 34 2 C42 11 50 19 58 28 Z')], { x: 45.2, y: 25.5 }, 1, ['yellow', 'orange', 'red'], { differentFrom: ['sky'], motif: [line('M33 12L40 8M35 20L47 14M38 28L54 21M40 35L58 27', 1.6)] }),
        zone('head', [path('M58 28 C48 28 41 34 38 43 C33 53 24 59 17 67 C11 75 15 84 25 85 C34 86 39 80 48 79 C52 86 51 95 47 104 H93 C94 80 92 50 80 37 C74 31 66 28 58 28 Z')], { x: 35, y: 66 }, 1, any('purple', 'blue', 'green'), { differentFrom: ['sky', 'grass'], motif: [fill('M42 63a4 2.8 0 1 0 8 0a4 2.8 0 1 0-8 0Z', 'blush'), fill('M17 67C11 75 15 84 25 85C31 85.5 34 83 38 81C30 79 24 74 21 63Z', 'light', 0.7)] }),
        ink(dot(20, 73, 1.2), 1, { filled: true }),
        ink('M19 80.5 C23 82 28 80.5 30 77.5', 1, { thin: true }),
        ink('M43 51 C46 55.5 52 55.5 55.5 51 M44.5 53.5 L42 56 M48 55.3 L47 58.3 M52 54.8 L53 57.8', 1),
        deco('ear', [path('M60 36 C56 24 60 13 67 9 C73 17 74 28 70 38 Z')], 'head', 'yellow', { x: 66, y: 24 }, { differentFrom: ['head', 'sky'] }),
        zone('mane-1', [MANE], { x: 84, y: 21.5 }, 1, any('red', 'blue'), { differentFrom: ['sky', 'head'], motif: [line('M66 28C70 18 82 12 92 20M72 31C76 22 86 20 94 29', 1, 'light')] }),
        zone('mane-2', [path('M60 34 C74 40 84 24 106 31 V103 H60 Z')], { x: 85, y: 41 }, 2, any('orange', 'blue'), { with: 'mane-1', clip: [MANE], differentFrom: ['mane-1', 'head', 'sky'], motif: [polka(70, 34, 102, 52, 6, 1.2, 'light')] }),
        zone('mane-3', [path('M60 50 C74 57 86 42 106 50 V103 H60 Z')], { x: 86.5, y: 58.5 }, 1, any('yellow', 'blue'), { clip: [MANE], differentFrom: ['mane-2', 'mane-1', 'head', 'sky'], motif: [line('M72 60C80 62 88 52 100 57M74 65C82 66 90 57 102 63', 1.1)] }),
        zone('mane-4', [path('M60 69 C74 75 86 60 106 68 V103 H60 Z')], { x: 86.3, y: 75.5 }, 2, any('green', 'blue'), { with: 'mane-3', clip: [MANE], differentFrom: ['mane-3', 'head', 'sky'], motif: [stripes(70, 60, 110, 92, 5, 1.3, 'light', -8)] }),
        zone('mane-5', [path('M60 86 C74 91 86 77 106 85 V106 H60 Z')], { x: 86.5, y: 92.3 }, 2, any('red', 'blue'), { with: 'mane-3', clip: [MANE], differentFrom: ['mane-4', 'mane-3', 'head', 'sky'], motif: [polka(72, 84, 102, 104, 6, 1.2, 'dark')] }),
        ink(MANE_D, 1),
        zone('flower', ring(61, 32, 6, 4.1, 6).concat(circle(61, 32, 4)), { x: 61, y: 32 }, 3, any('orange', 'blue'), { with: 'horn', differentFrom: ['horn', 'mane-1', 'head'], motif: [fill(dot(61, 32, 3.6), 'gold')] }),
      ],
    },
  ],

};
