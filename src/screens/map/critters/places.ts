// Où chaque animal peut aller, calculé par art/carte/cachettes.py d'après le décor : promenades, cachettes, sorties.
// Tout est relatif à la place de l'animal, en pixels de la carte. Même ordre que CRITTERS.
import data from '../caches/lieux.json';

const urls = import.meta.glob<string>('../caches/*.webp', { eager: true, query: '?url', import: 'default' });

export type Spot = readonly [number, number];
export interface Way {
  /** « arbre » : caché derrière le décor ; « bord » : sorti de l'écran. */
  type: 'arbre' | 'bord';
  /** Étapes jusqu'à la cachette ; la dernière est l'endroit où l'on ne voit plus rien. */
  pts: Spot[];
  /** Morceau du décor à reposer devant l'animal pendant le trajet. */
  front?: { src: string; x: number; y: number; w: number; h: number };
}
export interface Places {
  /** Endroits proches et dégagés du même terrain, reliés entre eux en ligne droite sans obstacle. */
  walks: Spot[];
  ways: Way[];
}

interface Raw {
  tours: Spot[];
  caches: { type: Way['type']; pts: Spot[]; devant?: { src: string; x: number; y: number; w: number; h: number } }[];
}

export const PLACES: Places[] = (data as unknown as Raw[]).map((l) => ({
  walks: l.tours,
  ways: l.caches.map((c) => ({
    type: c.type,
    pts: c.pts,
    ...(c.devant ? { front: { ...c.devant, src: urls[`../caches/${c.devant.src}`] ?? '' } } : {}),
  })),
}));
