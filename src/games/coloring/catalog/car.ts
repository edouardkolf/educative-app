// Dessin « car » : la petite voiture part en vacances (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, deco, dot, ink, path, rays, rect, ring, zone } from './build';
import { clouds, fill, hills, line, specks, tufts } from './motifs';

const wheel = (x: number) => [fill(dot(x, 80, 7), 'light'), line(`M${x} 73v14M${x - 7} 80h14M${x - 5} 75l10 10M${x + 5} 75l-10 10`, 1), fill(dot(x, 80, 2.4), 'dark')];

export const car: Drawing = {
  id: 'car',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 31, y: 11 }, 1, ['blue'], { flat: true, motif: [hills(50), clouds([[40, 5, 0.7], [62, 22, 0.6]])] }),
    zone('sun', [circle(87, 13, 10.5)], { x: 87, y: 13 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill(dot(87, 13, 7.5), 'light')] }),
    ink(rays(87, 13, 13, 16, 12), 1),
    zone('grass', [path('M-3 60 C12 48 26 52 42 57 C58 44 82 37 103 43 V103 H-3 Z')], { x: 91.5, y: 49.8 }, 1, ['green'], { flat: true, motif: [tufts([[5, 76], [80, 49], [97, 82], [50, 87]])] }),
    deco('tree-trunk', [path('M8 46 H15 C14.5 54 15 60 17 65 H6 C8 60 8.5 54 8 46 Z')], 'tree-top', 'orange', { x: 11.5, y: 58 }),
    zone('tree-top', [circle(11, 33, 11), circle(3, 41, 7), circle(19, 41, 7), circle(11, 44, 7)], { x: 11, y: 36 }, 2, any('green', 'blue'), {
      with: 'grass', life: 'sway', motif: [specks([[7, 27, 1.5], [16, 31, 1.5], [3, 40, 1.5], [20, 42, 1.5], [12, 46, 1.5], [10, 37, 1.5]], 'light')],
    }),
    zone('road', [path('M-3 87 C30 84 70 86 103 85 V103 H-3 Z')], { x: 50, y: 95 }, 1, any('purple', 'green'), { flat: true, differentFrom: ['grass'], motif: [fill('M2 93h11v2.600H2ZM24 93h11v2.600H24ZM66 93h11v2.600H66ZM87 93h11v2.600H87ZM45 93h11v2.600H45Z', 'white')] }),
  ],
  subjects: [
    {
      endAnimation: 'slide-right',
      layers: [
        blank([circle(4, 76, 2.4), circle(0, 71, 3.2)], 1, { endOnly: true, thin: true }),
        zone('suitcase', [rect(38, 15, 27, 15, 2.5)], { x: 51.5, y: 22.5 }, 3, any('orange', 'blue'), {
          with: 'body', differentFrom: ['sky', 'body'], motif: [line('M43 15V30M60 15V30', 2, 'light')],
        }),
        ink('M47 15 C47 10.5 56 10.5 56 15', 1),
        ink('M34 31.5H69M40 31.5V35M63 31.5V35', 1),
        zone('body', [path('M7 73 C6 60 13 54 25 53 C29 40 40 34 53 34 C68 34 76 42 80 53 C91 55 96 61 95 73 C95 78 92 80 88 80 H14 C9 80 7 78 7 73 Z')], { x: 65.5, y: 63 }, 1, any('red', 'blue', 'green'), {
          differentFrom: ['sky', 'grass', 'wheel-l'], motif: [fill('M7 71C36 74 66 74 95 71V82H7Z', 'light', 0.7), line('M14 59q4-3 9-3', 1.2, 'light')],
        }),
        zone('windshield', [path('M56 38.5 C66 39 72 44.5 74.5 53 H56 Z')], { x: 63, y: 46.8 }, 2, ['blue', 'yellow', 'green', 'purple'], { with: 'body', pair: 'windows', differentFrom: ['body'], motif: [line('M58 48l6-6M59 51l9-9', 1.1, 'light')] }),
        zone('window', [path('M51.5 38.5 C41 39.5 35 44.5 32.5 53 H51.5 Z')], { x: 44.8, y: 46.8 }, 2, ['blue', 'yellow', 'green', 'purple'], { with: 'body', pair: 'windows', differentFrom: ['body'], motif: [line('M36 51l6-6M41 52l9-9', 1.1, 'light')] }),
        zone('door', [path('M34 56 H54 V78 H42 C40 70 38 66 34 63 Z')], { x: 47, y: 66 }, 3, any('orange', 'blue'), { with: 'body', differentFrom: ['body'], motif: [line('M40 60h11', 1, 'light')] }),
        ink('M49 60.2h3', 1),
        zone('headlight', [circle(87, 64, 6.8)], { x: 87, y: 64 }, 2, ['yellow', 'orange', 'blue'], { with: 'body', differentFrom: ['body'], motif: [line('M83.5 62q1-2.5 3.5-3', 1.1, 'light')] }),
        ink('M91 76H97M5 76H10', 1),
        zone('wheel-l', [circle(26, 80, 12)], { x: 26, y: 80 }, 1, any('yellow', 'green'), { pair: 'wheels', differentFrom: ['road'], motif: wheel(26) }),
        zone('wheel-r', [circle(74, 80, 12)], { x: 74, y: 80 }, 1, any('yellow', 'green'), { pair: 'wheels', differentFrom: ['road'], motif: wheel(74) }),
      ],
    },
  ],
  foreground: [
    zone('flower', ring(9, 88, 5.6, 4, 6).concat(circle(9, 88, 4)), { x: 9, y: 88 }, 3, any('red', 'green'), { with: 'grass', life: 'sway', differentFrom: ['road'], motif: [fill(dot(9, 88, 3.4), 'gold')] }),
  ],
};
