// Dessin « turtle » : la tortue à la carapace en mosaïque (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, circle, deco, dot, eye, ink, path, rays, rect, ring, zone } from './build';
import { clouds, fill, hills, line, polka, scales, specks, tufts } from './motifs';

const DOME_D = 'M25 67 C24 36 42 19 60 19 C80 19 95 38 95 67 C76 73 44 73 25 67 Z';
const DOME = path(DOME_D);
const LEG = (x: number) => `M${x} 76 C${x - 2} 86 ${x - 2} 92 ${x + 0.5} 97.5 H${x + 18.5} C${x + 20} 90 ${x + 19} 84 ${x + 21} 76 Z`;

export const turtle: Drawing = {
  id: 'turtle',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 30, y: 12 }, 1, ['blue'], { flat: true, motif: [hills(62), clouds([[3, 6, 0.8], [48, 4, 0.6]])] }),
    zone('sun', [circle(89, 11, 10.5)], { x: 89, y: 11 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill(dot(89, 11, 7.5), 'light')] }),
    ink(rays(89, 11, 13, 16, 12), 1),
    zone('grass', [path('M-3 86 C12 80 28 87 46 84 C64 81 84 87 103 82 V103 H-3 Z')], { x: 56, y: 94 }, 1, ['green'], { flat: true, motif: [tufts([[24, 98], [54, 101], [97, 90]]), specks([[52, 90, 0.8], [62, 99, 0.8], [98, 97, 0.8]], 'light')] }),
  ],
  subjects: [
    {
      endAnimation: 'slide-left',
      layers: [
        deco('tail', [path('M92 72 C98 73 100 77 102 82 C96 82 91 80 88 77 Z')], 'head', 'orange', { x: 94, y: 77 }),
        zone('leg-l', [path(LEG(29))], { x: 38.5, y: 89.5 }, 1, any('orange', 'green', 'blue'), { pair: 'legs', differentFrom: ['grass'], motif: [line('M32 95.500q1.5-2.5 3 0M37 95.500q1.5-2.5 3 0M42 95.500q1.5-2.5 3 0', 0.9), specks([[34, 86, 1], [44, 84, 1]])] }),
        zone('leg-r', [path(LEG(70))], { x: 79.5, y: 89.5 }, 2, any('orange', 'green', 'blue'), { with: 'leg-l', pair: 'legs', differentFrom: ['grass'], motif: [line('M73 95.500q1.5-2.5 3 0M78 95.500q1.5-2.5 3 0M83 95.500q1.5-2.5 3 0', 0.9), specks([[75, 86, 1], [85, 84, 1]])] }),
        zone('shell', [DOME], { x: 36, y: 53.5 }, 1, any('green', 'blue'), { differentFrom: ['sky', 'rim'], motif: [scales(22, 36, 50, 70, 6)] }),
        zone('shell-mid', [path('M46 34 C44 46 45 60 48 75 H71 C75 60 75 46 73 34 Z')], { x: 59.7, y: 53.5 }, 2, any('red', 'blue'), { with: 'shell', clip: [DOME], differentFrom: ['shell', 'shell-top', 'rim'], motif: [line('M53 45H66L71 53L66 62H53L48 53Z', 1.1), line('M55 48.500H64L67.5 53L64 58.500H55L51.5 53Z', 0.9, 'light')] }),
        zone('shell-end', [path('M73 34 C75 46 75 60 71 75 H103 V30 Z')], { x: 83.3, y: 53.5 }, 2, any('purple', 'blue'), { with: 'shell', clip: [DOME], differentFrom: ['shell-mid', 'shell-top', 'rim', 'sky'], motif: [polka(74, 38, 98, 72, 6, 1.3, 'light')] }),
        zone('shell-top', [path('M15 10 H103 V37 C80 42 42 42 15 37 Z')], { x: 60, y: 30 }, 3, any('orange', 'blue'), { with: 'shell', clip: [DOME], differentFrom: ['shell', 'sky'], motif: [line('M46 20L43 40M53 18L52 41M60 17V41M67 18L68 41M74 20L77 40', 1.1)] }),
        ink(DOME_D, 1),
        zone('rim', [path('M20 65 C42 72 78 72 100 65 C102 71 100 77 95 79 C76 84.5 44 84.5 25 79 C19 77 18 71 20 65 Z')], { x: 60, y: 76.4 }, 3, any('yellow', 'blue'), { with: 'shell', differentFrom: ['leg-l', 'grass'], motif: [line('M30 69l-1 11M40 71l-1 12M50 71.500v12M70 71.500v12M80 71l1 12M90 69l1 11', 1)] }),
        zone('head', [path('M32 82 C18 83 9 75 5 62 C1 48 7 38 17 38.5 C27 39 30 48 27 56 C26 61 30 66 36 67 Z')], { x: 18, y: 66 }, 1, any('orange', 'green', 'blue'), { pair: 'legs', differentFrom: ['sky', 'grass'], motif: [specks([[24, 74, 1], [28, 71, 0.8], [30, 77, 1], [21, 42.5, 0.8], [24, 45, 0.7]]), fill('M12 58a2.6 1.9 0 1 0 5.2 0a2.6 1.9 0 1 0-5.2 0Z', 'blush')] }),
        ...eye(13.5, 49, 5, -0.6, 0.2),
        ink('M5.5 60 C8 62.5 11 62.5 13 61', 1, { thin: true }),
      ],
    },
  ],
  foreground: [
    zone('flower', ring(13, 91, 5.8, 4.1, 6).concat(circle(13, 91, 4)), { x: 13, y: 91 }, 3, any('red', 'green', 'blue'), { with: 'grass', life: 'sway', motif: [fill(dot(13, 91, 3.5), 'gold')] }),
  ],
};
