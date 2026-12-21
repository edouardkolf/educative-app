// Dessin « robot » : le robot dans sa chambre (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, deco, dot, ink, mirror, path, rect, zone } from './build';
import { fill, line, polka, specks, stripes } from './motifs';

const ARM = 'M27 51 C12 49 2 60 2.5 73 C3 77 17 77 17.5 73 C18 69 21 67.5 26 68.5 Z';
const CLAW = 'M4 75 C-1 80 0 88 5.5 90 C7 86 8 84 10 84 C12 84 13 86 14.5 90 C20 88 21 80 16 75 Z';
const FOOT = 'M25 101 C24 81 49 81 48.5 101 Z';

export const robot: Drawing = {
  id: 'robot',
  background: [
    zone('wall', [rect(-3, -3, 106, 106)], { x: 13, y: 42 }, 1, any('blue', 'red'), { flat: true, motif: [polka(4, 4, 100, 80, 13, 1.3, 'light')] }),
    zone('floor', [path('M-3 85 H103 V103 H-3 Z')], { x: 11, y: 95.5 }, 1, any('orange'), { flat: true, differentFrom: ['wall'], motif: [line('M-2 90H102M-2 96H102M18 85V90M52 85V90M88 85V90M6 90V96M64 90V96M22 96V102M78 96V102', 0.8)] }),
    zone('clock', [circle(14, 18, 10.5)], { x: 14, y: 18 }, 3, any('yellow', 'blue'), { with: 'wall', differentFrom: ['wall'], motif: [fill(dot(14, 18, 7.8), 'white'), line('M14 12.500V18L18 20', 1.2)] }),
    zone('picture', [rect(76, 7, 21, 22, 2)], { x: 86.5, y: 18 }, 3, any('green', 'blue'), { with: 'wall', differentFrom: ['wall'], motif: [fill(dot(91, 13, 2.6), 'gold'), fill('M76 29V22C80 17 84 18 87 23C90 19 94 19 97 22V29Z', 'dark')] }),
    ink('M81 7L86.5 2L92 7', 1, { thin: true }),
  ],
  subjects: [
    {
      endAnimation: 'hop',
      layers: [
        deco('leg-l', [rect(32, 80, 10, 9)], 'body', 'yellow', { x: 37, y: 85 }),
        deco('leg-r', [rect(58, 80, 10, 9)], 'body', 'yellow', { x: 63, y: 85 }),
        zone('foot-l', [path(FOOT)], { x: 36.8, y: 93.2 }, 2, any('red'), { with: 'body', pair: 'feet', differentFrom: ['floor'], motif: [line('M28 95H46', 1.4, 'light')] }),
        zone('foot-r', [path(mirror(FOOT))], { x: 63.2, y: 93.2 }, 2, any('red'), { with: 'body', pair: 'feet', differentFrom: ['floor'], motif: [line('M54 95H72', 1.4, 'light')] }),
        deco('claw-l', [path(CLAW)], 'arm-l', 'yellow', { x: 10, y: 80 }),
        deco('claw-r', [path(mirror(CLAW))], 'arm-r', 'yellow', { x: 90, y: 80 }),
        zone('arm-l', [path(ARM)], { x: 13, y: 63 }, 1, any('purple'), { pair: 'arms', differentFrom: ['wall', 'body'], motif: [line('M8 55l7 5M3 63l9 3M3 70l9 0', 1.1)] }),
        zone('arm-r', [path(mirror(ARM))], { x: 87, y: 63 }, 1, any('purple'), { pair: 'arms', differentFrom: ['wall', 'body'], motif: [line(mirror('M8 55 L15 60 M3 63 L12 66 M3 70 L12 70'), 1.1)] }),
        blank([rect(43, 44, 14, 8)], 1),
        zone('body', [path('M26 51 C38 47 62 47 74 51 C78 61 77 73 72 82 C60 86 40 86 28 82 C23 73 22 61 26 51 Z')], { x: 50, y: 77 }, 1, any('red'), { differentFrom: ['wall'], motif: [specks([[29, 55, 1.1], [71, 55, 1.1], [31, 79, 1.1], [69, 79, 1.1], [27, 67, 1.1], [73, 67, 1.1]])] }),
        zone('screen', [rect(35, 53, 30, 16.5, 4)], { x: 50, y: 61.2 }, 2, any('green'), { with: 'body', differentFrom: ['body'], motif: [line('M36 62H42L45 56L49 67L53 58L56 62H64', 1.3, 'light')] }),
        zone('antenna', [circle(50, 7.3, 6.8)], { x: 50, y: 7.3 }, 2, any('orange'), { with: 'head', life: 'pulse', differentFrom: ['wall', 'head'], motif: [line('M46 6q1-2.5 3.5-3', 1.1, 'light')] }),
        deco('ear-l', [circle(27, 31, 5)], 'head', 'orange', { x: 27, y: 31 }),
        deco('ear-r', [circle(73, 31, 5)], 'head', 'orange', { x: 73, y: 31 }),
        zone('head', [rect(28, 14.5, 44, 33, 12)], { x: 50, y: 41.3 }, 1, any('yellow'), { differentFrom: ['wall', 'body'], motif: [specks([[34, 43, 1], [66, 43, 1]])] }),
        blank([rect(33.5, 19, 33, 16.3, 8)], 1),
        ink(dot(42, 26, 3.2) + dot(58, 26, 3.2), 1, { filled: true }),
        ink(dot(41.2, 25, 1) + dot(57.2, 25, 1), 1, { filled: true, white: true }),
        ink('M46 30.5 C48 32.8 52 32.8 54 30.5', 1, { thin: true }),
      ],
    },
  ],
  foreground: [
    zone('ball', [circle(89, 91, 8.8)], { x: 89, y: 91 }, 3, any('red', 'orange'), { with: 'floor', life: 'bob', differentFrom: ['floor'], motif: [fill('M80 91C84 87 94 87 98 91C94 95 84 95 80 91Z', 'white'), line('M84 86q1.5-2 4-2.5', 1, 'light')] }),
  ],
};
