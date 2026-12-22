// Le jardin du hub (docs/specs/JARDIN.md) : où se pose chaque jeu, et ce qui pousse dans le potager. Pur, sans DOM.
// Les coordonnées viennent du rendu 3D (art/carte/jardin.py), dans un repère de 412 × 900.
import type { GameId } from '../../games';
import type { WordState } from '../../games/words/progress';
import scene from './jardin/jardin.json';

export const SCENE_W = scene.largeur;
export const SCENE_H = scene.hauteur;
/** Tout ce qui se touche tient entre ces deux ordonnées : c'est la partie toujours visible du décor. */
export const SAFE_TOP = 92;
export const SAFE_BOTTOM = 824;

export type PlaceId = 'enseigne' | 'est' | 'ouest' | 'centre' | 'sudouest' | 'sudest';
export const PLACES: readonly PlaceId[] = ['enseigne', 'est', 'ouest', 'centre', 'sudouest', 'sudest'];

/** Place attitrée de chaque jeu : un jeu ne change pas d'endroit, c'est ce qui permet de le retrouver. */
const HOME: Record<GameId, PlaceId> = {
  words: 'enseigne',
  reading: 'enseigne',
  maze: 'est',
  tictactoe: 'est',
  coloring: 'ouest',
  hangman: 'ouest',
  robot: 'centre',
  memory: 'sudouest',
  'code-breaker': 'sudouest',
  order: 'sudest',
  'guess-number': 'sudest',
};

/** Jeu posé à chaque place, ou null s'il y a plus de jeux que de places (le hub garde alors ses tuiles). */
export function assignPlaces(games: readonly GameId[]): Partial<Record<PlaceId, GameId>> | null {
  if (games.length > PLACES.length) return null;
  const out: Partial<Record<PlaceId, GameId>> = {};
  const waiting: GameId[] = [];
  for (const id of games) {
    if (out[HOME[id]]) waiting.push(id);
    else out[HOME[id]] = id;
  }
  for (const id of waiting) out[PLACES.find((p) => !out[p])!] = id;
  return out;
}

export type Plant = 'empty' | 'sprout' | 'bud' | 'bloom';
export const HOLES = scene.trous as [number, number][];

/** Un trou par mot invariable : pousse = j'apprends, fleur = je sais, fleur refermée = à revoir. */
const PLANT_OF: Record<WordState, Plant> = { new: 'empty', learning: 'sprout', mastered: 'bloom', review: 'bud' };
export function plantsFromWords(states: Iterable<WordState>): Plant[] {
  return [...states].slice(0, HOLES.length).map((s) => PLANT_OF[s]);
}

/** Lecture : une fleur par niveau gagné, dans l'ordre du parcours, et une pousse pour le niveau en cours. */
export function plantsFromLevels(done: readonly boolean[]): Plant[] {
  const current = done.indexOf(false);
  return HOLES.map((_, i) => (done[i] ? 'bloom' : i === current ? 'sprout' : 'empty'));
}

/** Échelle et décalage du décor : il couvre l'écran d'un téléphone sans jamais couper un objet à toucher. */
export function fitScene(width: number, height: number): { k: number; left: number; top: number } {
  const k = Math.min(Math.max(width / SCENE_W, height / SCENE_H), height / (SAFE_BOTTOM - SAFE_TOP));
  const hidden = Math.max(0, SCENE_H * k - height);
  return { k, left: (width - SCENE_W * k) / 2, top: -hidden * (SAFE_TOP / (SAFE_TOP + SCENE_H - SAFE_BOTTOM)) };
}
