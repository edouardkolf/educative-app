// Dessin « cat » : le chat et sa pelote (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, deco, dot, ellipse, eye, ink, mirror, path, rect, zone } from './build';
import { fill, line, nightSky, polka, specks, stripes } from './motifs';

const EAR = 'M29 20 C31 20 35 22 38 25 C34 26 31 28 29.5 31 C28 27 28 23 29 20 Z';

export const cat: Drawing = {
  id: 'cat',
  background: [
    zone('wall', [rect(-3, -3, 106, 106)], { x: 11, y: 46 }, 1, any('blue', 'orange', 'green'), { flat: true, motif: [stripes(4, -2, 100, 70, 12, 3.4, 'light')] }),
    zone('floor', [path('M-3 66 H103 V103 H-3 Z')], { x: 11, y: 72.7 }, 1, any('green'), { flat: true, differentFrom: ['wall'], motif: [line('M-2 74H102M-2 82H102M-2 91H102M28 66V74M74 74V82M20 82V91M90 82V91', 0.8)] }),
    zone('picture', [rect(2, 8, 20, 22, 2)], { x: 12, y: 19 }, 3, any('yellow', 'blue'), { with: 'wall', differentFrom: ['wall'], motif: [fill('M5.5 15 C5.5 13 8 13 9 15.5 C9 13 11.5 13 11.5 15.500Z', 'dark'), fill('M5 24 C8 18.5 15 18.5 18 21.5 L20.5 19 V26.5 L18 24.5 C15 28 8 28 5 24 Z', 'dark')] }),
    zone('window', [rect(77, 7, 21, 27, 2)], { x: 87.5, y: 20.5 }, 2, ['purple', 'blue', 'yellow'], { with: 'wall', differentFrom: ['wall'], motif: [fill(dot(92, 13, 2.8), 'gold'), nightSky([[81, 11, 0.7], [84, 28, 0.7], [94, 25, 0.7]])] }),
    ink('M87.5 7V34M77 20.5H98', 1, { thin: true }),
    ink('M75 35.5H100', 1),
    zone('cushion', [path('M20 84 C9 82 7 100 18 102 H82 C93 100 91 82 80 84 Z')], { x: 50, y: 95 }, 2, any('red'), { with: 'floor', differentFrom: ['floor', 'body'], motif: [polka(14, 90, 90, 102, 7, 1.3, 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'hop',
      layers: [
        zone('tail', [path('M72 89 C80 91 81 82 80 74 C78 62 82 52 90 53 C98 54 99 62 94 65 C92 67 94 74 94 78 C94 90 84 98 70 95 Z')], { x: 87, y: 78 }, 1, any('orange'), { life: 'sway', differentFrom: ['wall', 'floor'], motif: [line('M81 62l13 2M80 71l14-1M80 80l14 2M78 88l10 5', 1.8)] }),
        zone('body', [path('M35 52 C26 62 20 75 22 85 C28 89.5 72 89.5 78 85 C80 75 74 62 65 52 Z')], { x: 30.5, y: 76.5 }, 1, any('orange'), { differentFrom: ['wall', 'floor', 'head'], motif: [line('M24 70l7 2M25 64l7 3M76 70l-7 2M75 64l-7 3', 1.8)] }),
        zone('belly', [path('M50 60 C63 60 66 76 60 88 H40 C34 76 37 60 50 60 Z')], { x: 50, y: 78 }, 2, any('yellow'), { with: 'body', differentFrom: ['body'], motif: [line('M46 82q1.5 2 3 0M52 86q1.5 2 3 0M44 88q1.5 2 3 0', 0.9)] }),
        blank([ellipse(39, 87, 8, 4.5)], 1),
        blank([ellipse(61, 87, 8, 4.5)], 1),
        ink('M36.5 85.500v3M41 85.500v3M59 85.500v3M63.5 85.500v3', 1, { thin: true }),
        zone('head', [path('M25 13 C30 13 37 18 41 22 C46 20.5 54 20.5 59 22 C63 18 70 13 75 13 C78 21 78 28 77 34 C79 50 66 58 50 58 C34 58 21 50 23 34 C22 28 22 21 25 13 Z')], { x: 50, y: 27.7 }, 1, any('yellow'), { differentFrom: ['wall'], motif: [line('M46 21v4M50 20v5M54 21v4', 1.8), line('M24 42l5 .5M24.5 47l5-1M76 42l-5 .5M75.5 47l-5-1', 1.5), fill('M28 47a3 2 0 1 0 6 0a3 2 0 1 0-6 0ZM66 47a3 2 0 1 0 6 0a3 2 0 1 0-6 0Z', 'blush')] }),
        deco('ear-l', [path(EAR)], 'head', 'red', { x: 32, y: 25 }, { differentFrom: ['head'] }),
        deco('ear-r', [path(mirror(EAR))], 'head', 'red', { x: 68, y: 25 }, { differentFrom: ['head'] }),
        ...eye(38, 39, 5.6, 0.4, 0.2),
        ...eye(62, 39, 5.6, -0.4, 0.2),
        ink('M47.5 45 H52.5 L50 48 Z', 1, { filled: true }),
        ink('M50 48 C50 51.5 45 52 43.5 49.5 M50 48 C50 51.5 55 52 56.5 49.5', 1, { thin: true }),
        ink('M33 47L18 45M33 49.500L19 51.500M67 47L82 45M67 49.500L81 51.5', 1, { thin: true }),
        zone('bow', [path('M50 60 C45 53 33 52 33 62.5 C33 73 45 72 50 65 C55 72 67 73 67 62.5 C67 52 55 53 50 60 Z'), circle(50, 62.5, 6.8)], { x: 50, y: 62.5 }, 3, any('red'), { with: 'body', differentFrom: ['head', 'body', 'belly'], motif: [line('M38 58l5 3M37 63h5M38 68l5-3M62 58l-5 3M63 63h-5M62 68l-5-3', 0.9)] }),
      ],
    },
  ],
  foreground: [
    ink('M20 98 C26 101 32 96 38 98 C44 100 48 99 52 98', 1),
    zone('yarn', [circle(12, 90, 9.8)], { x: 12, y: 90 }, 1, any('purple', 'green'), { differentFrom: ['floor', 'cushion'], motif: [line('M4 86C9 82 16 82 21 87M2 91C8 86 17 86 22 92M4 96C10 91 16 92 20 96M9 81C6 87 6 94 10 100M15 81C19 87 19 94 15 100', 1.1)] }),
    zone('mouse', [path('M98 96 C98 88 90 84 83 87 C82 84 77 85 78 89 C75 91 72 94 71.5 97.5 C75 100.5 92 101 98 96 Z')], { x: 86, y: 92.8 }, 3, any('blue', 'red'), { with: 'floor', differentFrom: ['floor', 'cushion'], motif: [fill(dot(81, 88.5, 1.8), 'blush')] }),
    ink(dot(76.5, 94, 0.9), 1, { filled: true }),
    ink('M97.5 95 C101 93 99 88 102 87', 1),
  ],
};
