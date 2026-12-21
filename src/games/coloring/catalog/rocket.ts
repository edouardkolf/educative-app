// Dessin « rocket » : la fusée décolle entre les planètes (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, circle, dot, ink, mirror, path, rect, star, zone } from './build';
import { fill, halo, line, nightSky, polka, stripes } from './motifs';

const BODY_D = 'M50 4 C63 17 68 36 66 58 C65.5 65 64 71 62 76 H38 C36 71 34.5 65 34 58 C32 36 37 17 50 4 Z';
const BODY = path(BODY_D);
const FIN = 'M34.3 50 C24 55 17 67 18.5 86 C24 79 31 76 38 76 C35.5 68 34.5 60 34.3 50 Z';
const spark = (x: number, y: number) => line(`M${x} ${y - 6}v3.500M${x - 5} ${y - 2}l2.5 1M${x + 5} ${y - 2}l-2.5 1`, 0.9, 'light');

export const rocket: Drawing = {
  id: 'rocket',
  background: [
    zone('night-sky', [rect(-3, -3, 106, 106)], { x: 32, y: 10 }, 1, ['purple', 'blue'], {
      flat: true,
      motif: [...halo(84, 30, 13), nightSky([[6, 34, 0.8], [26, 34, 0.7], [70, 6, 0.8], [94, 8, 0.7], [74, 50, 0.8], [96, 52, 0.8], [30, 92, 0.8], [70, 92, 0.7], [40, 3, 0.6], [6, 66, 0.8], [24, 46, 0.6]])],
    }),
    zone('moon', [circle(9, 88, 14)], { x: 9, y: 88 }, 1, any('yellow', 'purple', 'blue'), {
      motif: [fill(dot(3, 80, 2.2) + dot(15, 81, 1.8) + dot(18, 91, 2.2) + dot(4, 96, 1.8), 'dark')],
    }),
    zone('planet', [circle(84, 30, 13)], { x: 83, y: 26 }, 2, any('orange', 'purple', 'blue'), {
      with: 'night-sky', differentFrom: ['night-sky'], motif: [line('M72 24q12 5 26 0M71 30q13 5 27 0M74 38q10 4 20 0', 1.6, 'light')],
    }),
    ink('M71 35 C64 41 70 44 84 38.5 C97 33 104 24 96.5 25', 1),
    zone('star-a', [star(17, 17, 11, 6)], { x: 17, y: 17.5 }, 2, ['yellow', 'orange', 'red'], { with: 'night-sky', life: 'twinkle', differentFrom: ['night-sky'], motif: [spark(17, 17)] }),
    zone('star-b', [star(12, 51, 11, 6)], { x: 12, y: 51.5 }, 3, ['orange', 'yellow', 'red'], { with: 'night-sky', life: 'twinkle', differentFrom: ['night-sky'], motif: [spark(12, 51)] }),
    zone('star-c', [star(88, 63, 11, 6)], { x: 88, y: 63.5 }, 3, ['yellow', 'red', 'green'], { with: 'night-sky', life: 'twinkle', differentFrom: ['night-sky'], motif: [spark(88, 63)] }),
    zone('star-d', [star(89, 88, 11, 6)], { x: 89, y: 88.5 }, 3, ['red', 'yellow', 'orange'], { with: 'night-sky', life: 'twinkle', differentFrom: ['night-sky'], motif: [spark(89, 88)] }),
  ],
  subjects: [
    {
      endAnimation: 'slide-up',
      layers: [
        zone('flame', [path('M41 74 H59 C66 82 60 92 50 99.5 C40 92 34 82 41 74 Z')], { x: 50, y: 83.5 }, 2, ['orange', 'yellow', 'red'], {
          with: 'body', life: 'twinkle', differentFrom: ['night-sky', 'fin-l'], motif: [fill('M46 74H54C58 82 55 88 50 93C45 88 42 82 46 74Z', 'light')],
        }),
        zone('fin-l', [path(FIN)], { x: 27.3, y: 68.5 }, 1, any('red', 'purple', 'blue'), { pair: 'fins', differentFrom: ['night-sky', 'body'], motif: [line('M33 56C26 62 22 70 21.5 80M35 63C30 67 27 72 26 77', 0.9)] }),
        zone('fin-r', [path(mirror(FIN))], { x: 72.7, y: 68.5 }, 1, any('red', 'purple', 'blue'), { pair: 'fins', differentFrom: ['night-sky', 'body'], motif: [line(mirror('M33 56C26 62 22 70 21.5 80M35 63C30 67 27 72 26 77'), 0.9)] }),
        zone('body', [BODY], { x: 50, y: 54 }, 1, any('blue'), { differentFrom: ['night-sky'], motif: [fill('M42 10C36 24 35 42 37 58H40C38 42 39 26 45 12Z', 'light', 0.7)] }),
        zone('nose', [path('M20 -5 H80 V25 C64 30 36 30 20 25 Z')], { x: 50, y: 21 }, 1, any('red'), { clip: [BODY], differentFrom: ['body', 'night-sky'], motif: [stripes(38, 2, 66, 30, 5, 1.4, 'light', 4)] }),
        zone('band', [path('M20 61 C36 65 64 65 80 61 V85 H20 Z')], { x: 50, y: 69.8 }, 3, any('yellow'), { clip: [BODY], with: 'body', differentFrom: ['body', 'fin-l', 'flame'], motif: [polka(37, 66, 66, 76, 5, 1.1, 'light')] }),
        ink(BODY_D, 1),
        zone('porthole', [circle(50, 39.5, 8.5)], { x: 50, y: 39.5 }, 2, any('yellow'), { with: 'body', differentFrom: ['body'], motif: [line('M45 39l5-5M45.5 43l8.5-8.5', 1.2, 'light')] }),
        ink(dot(50, 39.5, 10.4), 1, { thin: true }),
      ],
    },
  ],
};
