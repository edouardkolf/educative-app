// Dessin « whale » : la baleine et son jet d'eau (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, dot, eye, ink, path, rays, rect, zone } from './build';
import { clouds, fill, hills, line, scales, specks } from './motifs';

const BODY_D = 'M7 55 C7 37 26 29 46 30 C64 31 75 42 83 50 C86 44 84 37 79 33 C85 31 90 34 92 38 C94 34 98 31 103 33 C101 45 96 57 86 67 C76 79 58 84 40 83 C20 82 7 72 7 55 Z';
const BODY = path(BODY_D);

export const whale: Drawing = {
  id: 'whale',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 11, y: 24 }, 1, ['orange', 'yellow', 'blue'], { flat: true, motif: [hills(54), clouds([[4, 5, 0.8], [30, 1, 0.5]])] }),
    zone('sun', [circle(92, 9, 10.5)], { x: 92, y: 9 }, 1, ['yellow', 'red', 'orange'], { life: 'pulse', differentFrom: ['sky'], motif: [fill(dot(92, 9, 7.5), 'light')] }),
    ink(rays(92, 9, 13, 16, 12), 1),
    zone('sea', [path('M-3 58 C8 53 18 60 30 57 C50 52 68 60 82 56 C90 54 96 56 103 54 V103 H-3 Z')], { x: 93, y: 72 }, 1, ['blue', 'green', 'purple'], { flat: true, differentFrom: ['sky'], motif: [line('M84 82q3-2.5 6 0t6 0M0 82q3-2.5 6 0t6 0', 0.9, 'light')] }),
    zone('balloon', [path('M70 9.5 C75.5 9.5 78.5 13.5 78.5 18 C78.5 23 74.5 26 72.5 29 H67.5 C65.5 26 61.5 23 61.5 18 C61.5 13.5 64.5 9.5 70 9.5 Z')], { x: 70, y: 17.8 }, 3, any('red', 'blue'), { with: 'sun', life: 'bob', differentFrom: ['sky', 'spout'], motif: [fill('M70 9.500C66 14 66 23 69 29H71C74 23 74 14 70 9.500Z', 'white', 0.85)] }),
    blank([rect(67.8, 31, 4.4, 3.6, 0.8)], 1, { thin: true }),
    ink('M68 29v2M72 29v2M5 41q2-2.5 4 0q2-2.5 4 0', 1, { thin: true }),
  ],
  subjects: [
    {
      endAnimation: 'slide-left',
      layers: [
        zone('spout', [path('M37.5 33 C38 22 36 17 31 17 C28 17 27 21 24.5 20 C19 12 28 3 37 4.5 C40 5 42.5 7 43.5 9 C44.5 7 47 5 50 4.5 C56 3.5 62.5 11 59 19.5 C57 20.5 56.5 17 55 17 C51 17 49 22 49.5 33 Z')], { x: 43.5, y: 17 }, 1, any('blue'), { life: 'bob', differentFrom: ['sky'], motif: [line('M43.5 31V13M40.5 31C41 20 38 12 31 12M46.5 31C46 20 49 12 56 12', 1, 'light')] }),
        zone('body', [BODY], { x: 55, y: 45 }, 1, any('purple'), { differentFrom: ['sea', 'spout', 'sky'], motif: [fill('M29.5 58a3 2.1 0 1 0 6 0a3 2.1 0 1 0-6 0Z', 'blush'), specks([[36, 36, 1.2], [42, 34, 0.9], [31, 39, 0.9], [66, 43, 1.1], [71, 48, 0.9], [62, 38, 0.8]], 'light')] }),
        zone('tail', [path('M76 20 H112 V72 L83.5 55 L80 44 Z')], { x: 91.7, y: 47.7 }, 3, any('red', 'blue'), { with: 'body', clip: [BODY], differentFrom: ['body', 'sky', 'sea'], motif: [line('M88 56C90 48 88 41 84 36M90 55C94 48 97 41 100 36', 0.9)] }),
        zone('belly', [path('M-5 58 C16 68 44 64 60 71 C68 74 76 74 90 66 V103 H-5 Z')], { x: 26, y: 72 }, 1, any('yellow'), { clip: [BODY], differentFrom: ['body', 'sea'], motif: [line('M10 66C28 72 46 70 60 76M14 71.500C30 77 44 75 56 80M22 78C32 81 40 80 48 83', 0.9)] }),
        ink(BODY_D, 1),
        zone('flipper', [path('M42 59 C54 61 63 72 62 87 C52 89 41 80 39.5 67 C39 62 40 59 42 59 Z')], { x: 51.5, y: 74 }, 2, any('red'), { with: 'body', life: 'sway', differentFrom: ['body', 'belly'], motif: [line('M46 64C52 69 56 76 58 84M43 66C47 73 51 79 55 83', 0.9)] }),
        ...eye(24, 51, 5.2, -0.6, 0.3),
        ink('M8.5 60.5 C12 64 17 64.5 21 62', 1),
      ],
    },
  ],
  foreground: [
    zone('wave', [path('M-3 88 C3 80 9 80 14 86 C20 91 25 83 32 85 C38 87 41 92 48 88 C54 84 60 85 65 88 C71 91 76 83 83 84 C90 85 94 88 103 82 V103 H-3 Z')], { x: 49, y: 95.5 }, 2, ['green', 'blue', 'purple'], { with: 'sea', flat: true, differentFrom: ['sea', 'body'], motif: [line('M30 95q3-2.5 6 0M92 96q3-2.5 6 0', 0.9, 'light'), specks([[27, 89, 0.9], [38, 90, 0.9], [92, 90, 0.9]], 'white')] }),
    zone('fish', [path('M96 91 C90 82 76 82 71 90.5 C68 87 65 85.5 63.5 86.5 C65 90 65 94 63.5 97.5 C65 98.5 68 97 71 93.5 C76 101.5 90 101 96 91 Z')], { x: 80, y: 91.8 }, 3, any('orange', 'blue'), { with: 'wave', life: 'bob', differentFrom: ['wave'], motif: [scales(66, 84, 86, 100, 4.5)] }),
    ink(dot(90, 89.5, 1), 1, { filled: true }),
    zone('ball', [circle(13, 89, 8.8)], { x: 13, y: 89 }, 2, any('red', 'blue'), { with: 'wave', life: 'bob', differentFrom: ['wave'], motif: [fill('M13 80C6 84 6 94 13 98C10 92 10 86 13 80ZM13 80C20 84 20 94 13 98C16 92 16 86 13 80Z', 'white')] }),
  ],
};
