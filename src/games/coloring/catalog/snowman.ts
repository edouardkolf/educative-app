// Dessin « snowman » : le bonhomme de neige et son oiseau (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, deco, dot, ink, mirror, path, rays, rect, zone } from './build';
import { clouds, fill, line, scales } from './motifs';

const PINE = 'M13 57 C15 65 19 69 24 72 C22 74.5 20 75 18 74.5 C21 81 25 84 30 87 C24 92 2 92 -4 87 C1 84 5 81 8 74.5 C6 75 4 74.5 2 72 C7 69 11 65 13 57 Z';
const MITTEN = [circle(9, 52, 7.6), circle(16, 47.5, 3.6)];

export const snowman: Drawing = {
  id: 'snowman',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 79, y: 31 }, 1, ['blue', 'purple'], { flat: true, motif: [clouds([[60, 2, 0.8], [2, 32, 0.6]])] }),
    zone('sun', [circle(89, 12, 10)], { x: 89, y: 12 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill(dot(89, 12, 7), 'light')] }),
    ink(rays(89, 12, 12.5, 15.5, 12), 1),
    ...([[30, 6, 1.1], [27, 38, 1], [5, 38, 1.1], [73, 42, 1], [96, 34, 1.1]] as [number, number, number][]).map(([x, y, r]) => blank([circle(x, y, r)], 1, { thin: true, life: 'drift' })),
    zone('hill', [path('M-3 70 C14 58 32 66 50 68 C66 54 84 50 103 57 V103 H-3 Z')], { x: 79.3, y: 61.5 }, 1, any('purple', 'blue'), { flat: true, differentFrom: ['sky'], motif: [line('M34 74q4-3 8 0M70 80q4-3 8 0M94 62q3-2.5 6 0', 1, 'light')] }),
    zone('tree2', [path(PINE)], { x: 12.5, y: 82.3 }, 2, ['green'], { with: 'tree', motif: [scales(-3, 62, 32, 92, 5)] }),
    zone('tree', [path(mirror(PINE, 50.5))], { x: 88.5, y: 82.3 }, 1, ['green'], { motif: [scales(72, 62, 106, 92, 5)] }),
    blank([path('M-3 91 C20 85 40 92 60 90 C80 86 92 90 103 88 V103 H-3 Z')], 1),
  ],
  subjects: [
    {
      endAnimation: 'hop',
      layers: [
        ink('M33 58 L14 54 M69 56 L88 50', 1),
        zone('mitten-l', MITTEN, { x: 9, y: 52 }, 2, any('red', 'blue'), { with: 'scarf', pair: 'mittens', differentFrom: ['sky'], motif: [line('M4 58l11-2', 2, 'light')] }),
        zone('mitten-r', [circle(92, 48, 7.6), circle(85, 43.5, 3.6)], { x: 92, y: 48 }, 2, any('red', 'blue'), { with: 'scarf', pair: 'mittens', differentFrom: ['sky'], motif: [line('M87 52.500l11 2', 2, 'light')] }),
        blank([circle(50, 77, 23)], 1),
        blank([circle(50, 40, 18.5)], 1),
        ink('M34 90q6 6 14 6.5M36 45q2 4 5 6', 1, { thin: true }),
        zone('heart', [path('M43 92.5 C34 87 31 80.5 33.5 76 C36 72 41 72.5 43 75.5 C45 72.5 50 72 52.5 76 C55 80.5 52 87 43 92.5 Z')], { x: 43, y: 81.8 }, 3, any('yellow', 'red'), { with: 'scarf', differentFrom: ['scarf'], motif: [line('M37 80q0-3 3-3.5', 1.1, 'light')] }),
        zone('scarf-tail', [path('M56 62 C66 64 73 76 72 90 C67 92.5 60 92 56.5 90 C58 80 56 73 50 68 Z')], { x: 64.3, y: 80 }, 2, any('orange', 'blue'), { with: 'scarf', motif: [line('M58 72l10-3M60 79l11-2M59.5 86l12-.5', 1.8, 'light')] }),
        zone('scarf', [path('M31 52 C40 59 60 59 69 51.5 C73 56 73 62 69 65.5 C58 72 42 72.5 31 66 C27 62 27 56 31 52 Z')], { x: 48, y: 63.7 }, 1, any('red', 'blue'), { differentFrom: ['sky', 'scarf-tail'], motif: [line('M36 54l-2 14M44 57l-1 14M53 57l0 14M61 55l2 13', 1.8, 'light')] }),
        zone('hat', [path('M35 20 L34 5 C43 1.5 57 1.5 66 5 L65 20 C72 20 75 22 75 24 C75 28 25 28 25 24 C25 22 28 20 35 20 Z')], { x: 50, y: 9.5 }, 1, any('purple', 'blue'), { differentFrom: ['sky'], motif: [line('M34.5 17.500C44 20 56 20 65.5 17.5', 4, 'gold'), line('M39 6v8', 1.2, 'light')] }),
        ink(dot(43, 34, 2.2) + dot(57, 34, 2.2) + dot(41, 47.5, 0.9) + dot(45, 50, 0.9) + dot(50, 51, 0.9) + dot(55, 50, 0.9), 1, { filled: true }),
        ink(dot(42.4, 33.3, 0.7) + dot(56.4, 33.3, 0.7), 1, { filled: true, white: true }),
        deco('nose', [path('M49 39 C56 37 66 41 72 45.5 C64 46.5 54 47 49 45 C46.5 43.5 46.5 40.5 49 39 Z')], 'scarf', 'orange', { x: 56, y: 42 }, { motif: [line('M55 39.500l1 2.500M61 41.500l.8 2M53 46l.5-2', 0.8)] }),
      ],
    },
  ],
  foreground: [
    zone('bird', [path('M6 19 C6 10 13 5 20 7 C24 8 26 11 26 14 L30 15.5 L26 17.5 C25 25 18 29 12 27 C8 26 4 28 -1 31 C0 26 2 22 6 19 Z')], { x: 15.5, y: 18.5 }, 3, any('red', 'blue', 'purple'), { with: 'hat', life: 'bob', differentFrom: ['sky'], motif: [fill('M12 27C14 21 20 20 25 20C23 26 17 29 12 27Z', 'gold'), line('M7 20c3 3 7 3 10 0', 1)] }),
    ink(dot(21, 11.5, 1.1), 1, { filled: true }),
  ],
};
