// Tranches du décor de la carte, produites par art/carte/assemble.py (voir art/carte/README.md).
import data from './decor.json';

const urls = import.meta.glob<string>('./*.webp', { eager: true, query: '?url', import: 'default' });

export interface DecorTile {
  src: string;
  /** Position et hauteur, en pixels de la carte à sa largeur de référence (MAP_WIDTH). */
  top: number;
  height: number;
  /** Couleurs du haut et du bas : montrées le temps que l'image arrive. */
  from: string;
  to: string;
}

export const DECOR = {
  /** Nombre de niveaux et hauteur de la carte au moment du rendu. */
  count: data.count,
  height: data.height,
  /** Position de chaque niveau au moment du rendu : decor.test.ts vérifie qu'elle n'a pas bougé. */
  nodes: data.nodes as [number, number][],
  /** Haut de chaque monde, dans l'ordre du parcours. */
  tiles: data.tiles.map((t): DecorTile => ({ ...t, src: urls[`./${t.src}`] ?? '' })),
};

/** Vue du chemin dans un monde (tuile « carte » du hub) : la tranche où se trouve son 7e niveau. */
export function decorViewOf(worldIndex: number, levelsPerWorld: number): string {
  const y = DECOR.nodes[Math.min(DECOR.nodes.length - 1, worldIndex * levelsPerWorld + 6)]?.[1] ?? 0;
  return DECOR.tiles.find((t) => y >= t.top && y < t.top + t.height)?.src ?? '';
}
