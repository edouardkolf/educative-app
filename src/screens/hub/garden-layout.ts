// Le jardin du hub (docs/specs/JARDIN.md) : où se pose chaque jeu, et ce qui pousse dans le potager. Pur, sans DOM.
// Les coordonnées viennent du rendu 3D (art/carte/jardin.py), dans un repère de 412 × 900.
import type { GameId } from '../../games';
import type { WordsProgress } from '../../games/words/progress';
import scene from './jardin/jardin.json';

export const SCENE_W = scene.largeur;
export const SCENE_H = scene.hauteur;
/** Tout ce qui se touche tient entre ces deux ordonnées : c'est la partie toujours visible du décor. */
export const SAFE_TOP = 92;
export const SAFE_BOTTOM = 824;

export type PlaceId = 'enseigne' | 'est' | 'ouest' | 'est2' | 'centre' | 'sudouest' | 'sudest';
export const PLACES: readonly PlaceId[] = ['enseigne', 'est', 'ouest', 'centre', 'est2', 'sudouest', 'sudest'];

/** Place attitrée de chaque jeu : un jeu ne change pas d'endroit, c'est ce qui permet de le retrouver. */
const HOME: Record<GameId, PlaceId> = {
  words: 'enseigne',
  reading: 'enseigne',
  maze: 'est',
  tictactoe: 'est',
  coloring: 'ouest',
  hangman: 'ouest',
  drawing: 'est2',
  robot: 'centre',
  memory: 'sudouest',
  'code-breaker': 'sudouest',
  order: 'sudest',
  'guess-number': 'sudest',
};

/** Jeu posé à chaque place, ou null s'il y a plus de jeux que de places (le hub garde alors ses tuiles). */
export function assignPlaces(games: readonly GameId[]): Partial<Record<PlaceId, GameId>> | null {
  const out: Partial<Record<PlaceId, GameId>> = {};
  const waiting: GameId[] = [];
  for (const id of games) {
    if (out[HOME[id]]) waiting.push(id);
    else out[HOME[id]] = id;
  }
  // Au fil à linge, entre le labyrinthe et les lapins, un objet plus grand déborderait : la place reste au dessin.
  for (const id of waiting) {
    const free = PLACES.find((p) => !out[p] && p !== 'est2');
    if (!free) return null;
    out[free] = id;
  }
  return out;
}

/** Du plus petit au plus grand ; `closed` : une fleur refermée, le mot est à revoir. */
export type Plant = 'empty' | 'sprout' | 'bud' | 'closed' | 'bloom';
const GROWTH: readonly Plant[] = ['empty', 'sprout', 'bud', 'closed', 'bloom'];
export const HOLES = scene.trous as [number, number][];

/**
 * Un trou par mot invariable : pousse dès la première partie, bouton au deuxième jour réussi, fleur au troisième (je sais).
 * Une erreur ne fait jamais rapetisser une plante ; un mot su puis raté referme sa fleur.
 */
export function plantsFromWords(progress: Pick<WordsProgress, 'states' | 'bestDays'>): Plant[] {
  return [...progress.states].slice(0, HOLES.length).map(([id, state]) => {
    if (state === 'mastered') return 'bloom';
    if (state === 'review') return 'closed';
    if (state === 'new') return 'empty';
    return (progress.bestDays.get(id) ?? 0) >= 2 ? 'bud' : 'sprout';
  });
}

/** Trous où la plante a grandi depuis la dernière visite (`seen` : ce que l'enfant avait vu). */
export function grownSince(seen: readonly string[], now: readonly Plant[]): Set<number> {
  return new Set(now.flatMap((p, i) => (GROWTH.indexOf(p) > Math.max(0, GROWTH.indexOf(seen[i] as Plant)) ? [i] : [])));
}

/** Lecture : une fleur par niveau gagné, dans l'ordre du parcours. Niveau en cours : une pousse, puis un bouton dès qu'il a été essayé. */
export function plantsFromLevels(done: readonly boolean[], currentTried = false): Plant[] {
  const current = done.indexOf(false);
  return HOLES.map((_, i) => (done[i] ? 'bloom' : i === current ? (currentTried ? 'bud' : 'sprout') : 'empty'));
}

/** Échelle et décalage du décor : il couvre l'écran d'un téléphone sans jamais couper un objet à toucher. */
export function fitScene(width: number, height: number): { k: number; left: number; top: number } {
  const k = Math.min(Math.max(width / SCENE_W, height / SCENE_H), height / (SAFE_BOTTOM - SAFE_TOP));
  const hidden = Math.max(0, SCENE_H * k - height);
  return { k, left: (width - SCENE_W * k) / 2, top: -hidden * (SAFE_TOP / (SAFE_TOP + SCENE_H - SAFE_BOTTOM)) };
}
