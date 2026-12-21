// Dessin « owl » : le hibou sur sa branche (docs/specs/COLORIAGE.md §4.3).
import type { Drawing } from '../model';
import { any, blank, circle, deco, eye, ink, mirror, path, rect, star, zone } from './build';
import { fill, halo, line, nightSky, scales, veins } from './motifs';

const BELLY = 'M48 46 C61 46 65 55 64.5 63 C64 74 57 80 48 80 C39 80 32 74 31.5 63 C31 55 35 46 48 46 Z';
const WING = 'M22 38 C12 48 11 66 23 79 C32 74 35 62 32.5 51 C31 45 27 41 22 38 Z';
const FOOT = 'M36 78.5 C33.5 78.5 33 83 34.5 84 C36 85 37 83.5 37 82.5 C37 84 39.5 85 40.5 83.5 C41.3 85 44 84.5 44 82.5 C44.5 80 43.5 78.5 41.5 78.5 Z';

export const owl: Drawing = {
  id: 'owl',
  background: [
    zone('sky', [rect(-3, -3, 106, 106)], { x: 92.5, y: 43 }, 1, ['blue', 'purple'], {
      flat: true,
      motif: [...halo(79, 21, 15), fill('M-2 100V74C6 70 8 78 14 74C20 66 26 74 32 78C44 70 52 80 62 76C70 66 78 76 84 72C92 66 96 72 102 70V100Z', 'dark', 0.32), nightSky([[29, 5, 0.8], [50, 7, 0.6], [92, 52, 0.7], [60, 6, 0.5], [3, 27, 0.6], [26, 27, 0.6], [96, 6, 0.7]])],
    }),
    zone('moon', [circle(79, 21, 15.5)], { x: 84, y: 21 }, 1, ['yellow', 'orange'], { life: 'pulse', motif: [fill('M71.5 12a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0ZM88 11.500a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0ZM89 29a2 2 0 1 0 4 0a2 2 0 1 0-4 0ZM76.5 32a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0Z')] }),
    zone('star-a', [star(13, 13, 11, 6)], { x: 13, y: 13.5 }, 2, ['orange', 'yellow', 'red'], { with: 'moon', life: 'twinkle', differentFrom: ['sky'], motif: [line('M13 7v3.500M8 11l2.5 1M18 11l-2.5 1', 0.9, 'light')] }),
    zone('star-b', [star(10, 38.5, 11, 6)], { x: 10, y: 39 }, 3, ['yellow', 'orange', 'red'], { with: 'moon', life: 'twinkle', differentFrom: ['sky'], motif: [line('M10 32.500v3.500M5 36.500l2.5 1M15 36.500l-2.5 1', 0.9, 'light')] }),
    zone('leaf-l', [path('M12 80 C1 75 -1 61 8 52 C19 56 22 70 12 80 Z')], { x: 9.2, y: 66 }, 2, any('green', 'blue'), { with: 'branch', pair: 'leaves', differentFrom: ['branch', 'sky'], motif: [veins(11.8, 79, 8.3, 54, 6)] }),
    zone('leaf-r', [path('M85 78 C75 71 77 57 90 49 C100 57 98 72 85 78 Z')], { x: 88, y: 64 }, 3, any('green', 'blue'), { with: 'branch', pair: 'leaves', differentFrom: ['branch', 'sky'], motif: [veins(85.3, 77, 89.7, 51, 6)] }),
  ],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        zone('body', [path('M27 10 C31 13.5 38 14.5 48 14.5 C58 14.5 65 13.5 69 10 C70 17 70 21 73 28 C80 42 80 62 72 74 C65 84 31 84 24 74 C16 62 16 42 23 28 C26 21 26 17 27 10 Z')], { x: 48, y: 22.3 }, 1, any('purple', 'blue'), { differentFrom: ['sky'], motif: [line('M30 15C31 18 33 20 35 21M66 15C65 18 63 20 61 21M44 17l1 3M48 16v2M52 17l-1 3', 0.9, 'light'), scales(20, 60, 78, 82, 5)] }),
        zone('belly', [path(BELLY)], { x: 48, y: 56.5 }, 1, any('yellow'), { differentFrom: ['body'], motif: [scales(30, 49, 66, 64, 5.5)] }),
        zone('belly-low', [path('M20 64 Q24.7 68 29.4 64 Q34 68 38.7 64 Q43.4 68 48 64 Q52.7 68 57.3 64 Q62 68 66.6 64 Q71.3 68 76 64 V90 H20 Z')], { x: 48, y: 72.7 }, 2, any('orange'), { clip: [path(BELLY)], with: 'belly', differentFrom: ['belly', 'body'], motif: [scales(28, 69, 68, 82, 5.5, 'light')] }),
        ink(BELLY, 1),
        zone('wing-l', [path(WING)], { x: 24.3, y: 58 }, 1, any('red', 'blue'), { pair: 'wings', differentFrom: ['body', 'sky', 'belly'], motif: [scales(10, 45, 36, 60, 4.8), line('M16 63C18 69 21 73 24 76M21 62C22 67 24 71 27 74M26 62C27 66 28 69 29 71', 0.8)] }),
        zone('wing-r', [path(mirror(WING, 48))], { x: 71.7, y: 58 }, 2, any('red', 'blue'), { with: 'wing-l', pair: 'wings', differentFrom: ['body', 'sky', 'belly'], motif: [scales(60, 45, 86, 60, 4.8), line(mirror('M16 63 C18 69 21 73 24 76 M21 62 C22 67 24 71 27 74 M26 62 C27 66 28 69 29 71', 48), 0.8)] }),
        blank([path('M48 32 C44 25 29 25 28 37 C28 46 40 49 48 42 C56 49 68 46 68 37 C67 25 52 25 48 32 Z')], 1),
        ink('M31 32l2 1.500M30 37h2.500M31.5 42l2-1.500M65 32l-2 1.500M66 37h-2.500M64.5 42l-2-1.5', 1, { thin: true }),
        ...eye(39.5, 36.5, 6, 0.6, 0.4),
        ...eye(56.5, 36.5, 6, -0.6, 0.4),
        deco('beak', [path('M48 38.5 C50.5 39.5 51.5 41.5 51 43 C50 46 49 47.5 48 48.5 C47 47.5 46 46 45 43 C44.5 41.5 45.5 39.5 48 38.5 Z')], 'belly', 'orange', { x: 48, y: 43 }),
      ],
    },
  ],
  foreground: [
    zone('branch', [path('M-3 80 C16 77 36 83 58 80 C74 78 88 81 103 75 V89 C90 94 76 91 60 94 C40 97 18 95 -3 97 Z')], { x: 12, y: 88 }, 1, any('orange', 'blue', 'green'), { differentFrom: ['sky', 'body', 'belly'], motif: [line('M18 83C30 84 40 87 54 85M22 90C34 91 44 93 56 90M64 85C74 84 84 87 96 82M68 90C78 88 86 90 95 87M0 84.500C3 84 5 84 7 84', 0.8), fill('M77.4 86.500a2.6 1.5 0 1 0 5.2 0a2.6 1.5 0 1 0-5.2 0Z')] }),
    deco('foot-l', [path(FOOT)], 'belly', 'yellow', { x: 39, y: 81 }, { differentFrom: ['branch'] }),
    deco('foot-r', [path(mirror(FOOT, 48))], 'belly', 'yellow', { x: 57, y: 81 }, { differentFrom: ['branch'] }),
  ],
};
