// Dessin « fish » : le poisson rayé sur son récif (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, eye, ink, path, rect, zone } from './build';
import { fill, line, scales, specks } from './motifs';

const BODY_D = 'M12 44 C18 28 38 19 56 25 C65 28 71 35 75 42 C71 50 64 58 55 61 C38 66 18 59 12 44 Z';
const BODY = path(BODY_D);

export const fish: Drawing = {
  id: 'fish',
  background: [
    zone('water', [rect(-3, -3, 106, 106)], { x: 10, y: 13 }, 1, ['blue'], {
      flat: true,
      motif: [
        fill('M20 0L34 0L14 100L-14 100ZM52 0L62 0L58 100L38 100ZM80 0L96 0L104 100L78 100Z', 'light', 0.32),
        fill('M-2 86C4 70 14 72 20 78C28 62 40 66 46 76C54 70 62 72 68 79C76 64 90 62 102 72V100H-2Z', 'dark', 0.32),
        line('M20 9q3-2.4 6 0t6 0M78 13q3-2.4 6 0t6 0M4 34q2.5-2 5 0t5 0', 0.8, 'light'),
      ],
    }),
    zone('sand', [path('M-3 87 C16 80 34 90 56 86 C74 82 86 84 103 81 V103 H-3 Z')], { x: 44, y: 94 }, 1, ['yellow', 'orange'], {
      flat: true, motif: [line('M2 93q8-4 16 0M26 92q6-2.5 12 0M54 97q8-3 16 0M74 89q8-3 16-.5', 0.8), specks([[30, 97, 0.7], [35, 89, 0.6], [52, 91, 0.7], [90, 95, 0.8], [94, 88, 0.6], [6, 97, 0.7]])],
    }),
    zone('seaweed', [path('M5 93 C-3 85 7 80 3 73 C-1 66 5 60 10 55 C12 61 21 62 18.5 70 C16 76 24 82 17 93 C16 97 7 97 5 93 Z')], { x: 10.5, y: 71.5 }, 2, any('green', 'blue'), {
      with: 'water', life: 'sway', differentFrom: ['sand', 'water'], motif: [line('M11 92C6 83 14 78 10.5 70C9 66 10 62 10.5 59', 1), line('M10.5 86q4-1 6-4M10 76q-3 0-4-3M11 72q4-1 5-4M10 66q-3-1-4-2', 0.7)],
    }),
    zone('coral', [path('M80 93 C82 87 81 85 77 83 C69 80 67 71 71 67 C74 65 77 68 76 71 C76 75 78 76 80 75 C81 71 78 64 80 58 C82 54 87 55 87 59 C87 63 86 66 87 69 C90 68 90 64 91 61 C93 57 98 59 98 63 C98 71 95 76 94 81 C94 85 95 89 96 93 C92 96 84 96 80 93 Z')], { x: 87, y: 79 }, 1, any('red', 'blue'), {
      differentFrom: ['sand', 'water'], motif: [specks([[73, 70, 0.9], [75, 77, 1], [83, 59, 0.9], [83.5, 66, 1], [94, 64, 0.9], [92.5, 71, 1], [80, 82, 1], [85, 88, 1.2], [91, 90, 1], [93, 85, 0.8]], 'light')],
    }),
  ],
  subjects: [
    {
      endAnimation: 'slide-left',
      layers: [
        zone('fin', [path('M31 26 C33 14 48 6 69 9 C64 14 64 22 71 33 C60 25 45 23 31 26 Z')], { x: 51, y: 16.5 }, 1, any('purple', 'blue'), { pair: 'fins', differentFrom: ['water'], motif: [line('M39 25C42 17 48 13 55 10M47 25C49 18 55 14 61 11M55 26C57 20 60 16 64 13M63 29C62 24 62 19 65 15', 0.8)] }),
        zone('fin-low', [path('M41 60 C39 70 46 78 59 80 C56 74 58 68 62 57 Z')], { x: 51, y: 69 }, 2, any('purple', 'blue'), { with: 'fin', pair: 'fins', differentFrom: ['water'], motif: [line('M46 62C46 69 50 74 55 77M52 62C51 68 53 72 56 75M57 60C55 65 55 68 56 71', 0.8)] }),
        zone('tail', [path('M71 42 C78 37 82 27 95 21 C97 21 97 23 96 25 C92 31 91 37 92 43 C92 50 94 56 98 62 C98 64 97 65 95 64 C83 60 78 48 71 42 Z')], { x: 83.5, y: 43 }, 1, any('orange', 'blue'), { differentFrom: ['water'], motif: [line('M78 40C84 36 88 30 93 25M78 45C84 50 88 56 94 61M80 42.500H90M79 41C84 39 87 36 90 33M79 44C84 46 87 49 90 53', 0.8)] }),
        zone('stripe-b', [BODY], { x: 64.8, y: 42 }, 3, any('orange', 'blue'), { with: 'body', differentFrom: ['stripe', 'water'], motif: [scales(54, 28, 78, 62, 5)] }),
        zone('stripe', [path('M36 0 C44 30 44 52 36 80 H53 C61 55 61 28 53 0 Z')], { x: 49, y: 35 }, 2, any('blue'), { clip: [BODY], with: 'body', differentFrom: ['body'], motif: [scales(40, 26, 62, 64, 5, 'light')] }),
        zone('body', [path('M0 0 H36 C44 30 44 52 36 80 H0 Z')], { x: 31, y: 53 }, 1, any('yellow', 'blue'), { clip: [BODY], differentFrom: ['water'], motif: [fill('M19 51.500a3 2 0 1 0 6 0a3 2 0 1 0-6 0Z', 'blush'), specks([[31, 28, 0.8], [35, 31, 0.8], [30.5, 32, 0.6]])] }),
        ink(BODY_D, 1),
        ink('M13 46.5 C15 50 19 50 21 47.5', 1, { thin: true }),
        ...eye(27, 40, 6.2, -0.8, 0.3),
        zone('fin-side', [path('M45 47 C50 43 58 45 64 52 C61 53 62 56 59 59 C53 60 46 55 45 47 Z')], { x: 54, y: 52 }, 4, any('yellow'), { with: 'body', differentFrom: ['stripe', 'stripe-b'], motif: [line('M48 49C52 51 56 54 58 57M49 47.500C54 48 58 50 61 53', 0.7)] }),
        blank([circle(9, 33, 2.6)], 1, { thin: true }),
        blank([circle(5, 25.5, 1.7)], 1, { thin: true }),
        blank([circle(11, 23, 1.2)], 1, { thin: true }),
      ],
    },
  ],
  foreground: [
    zone('starfish', [path('M25 80.5 C27 80.5 28 86 29.5 86.5 C31 87 36 86 36.5 88 C37 90 32.5 91.5 32 93 C31.5 95 34 99 32 100 C30 101 27.5 97 25.5 97 C23.5 97 20 101 18.5 99.5 C17 98 20 94.5 19.5 93 C19 91.5 14 89.5 14.5 87.5 C15 85.5 20 87 21.5 86.5 C23 86 23 80.5 25 80.5 Z')], { x: 25.5, y: 91.3 }, 3, any('red', 'yellow'), { with: 'sand', differentFrom: ['sand', 'seaweed'], motif: [specks([[25.3, 84, 0.7], [32.5, 88.7, 0.7], [18.5, 89, 0.7], [30, 97, 0.7], [21, 97, 0.7]], 'light')] }),
    zone('shell', [path('M59.5 99 C52 97 50.5 90 53 86 C53 83 57 83 58 81.5 C60 79.5 63 79.5 64.5 81 C66.5 79.5 69 80.5 70 82.5 C73 83 74.5 85 74 87.5 C75.5 92 72 97.5 66.5 99 C65 100.5 61 100.5 59.5 99 Z')], { x: 63, y: 91 }, 3, any('orange', 'yellow'), { with: 'sand', differentFrom: ['sand'], motif: [line('M62 98C58 94 56 90 55 86M62.5 98C61 93 60 88 60 83M63 98C64 93 64.5 88 65 82.500M64 98C67.5 94 69.5 90 71 86', 0.9)] }),
  ],
};
