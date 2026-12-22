// Calques des animaux et objets touchables, produits par art/carte/vivants.py (voir art/carte/README.md).
import data from '../vivants/images.json';

const urls = import.meta.glob<string>('../vivants/*.webp', { eager: true, query: '?url', import: 'default' });
const sizes = data as unknown as Record<string, [number, number, number, number]>;

export interface CritterImage {
  src: string;
  /** Taille, puis point d'ancrage (le point posé au sol) depuis le coin haut gauche, en pixels de la carte. */
  w: number;
  h: number;
  ax: number;
  ay: number;
}

export const hasImage = (name: string): boolean => name in sizes;

export function imageOf(name: string): CritterImage {
  const [w, h, ax, ay] = sizes[name] ?? [0, 0, 0, 0];
  return { src: urls[`../vivants/${name}.webp`] ?? '', w, h, ax, ay };
}
