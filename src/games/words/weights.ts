// Jeu « Mots invariables » du hub : tirage pondéré par les erreurs (pur, sans DOM ni stockage).
// Chaque mot part d'un poids 1. Une erreur l'augmente de WRONG_BONUS (plafonné à MAX_WEIGHT) ;
// une réussite du premier coup le divise par deux (jamais sous 1). Un mot raté revient donc plus
// souvent, puis redescend dès qu'elle le réussit.
import type { Rng } from '../../engine/types';

export const BASE_WEIGHT = 1;
export const WRONG_BONUS = 5;
export const MAX_WEIGHT = 16;

/** Résultat d'une manche sur un mot : faux = au moins une erreur avant de trouver. */
export interface WordOutcome {
  wordId: string;
  wrong: boolean;
}

export type WordWeights = ReadonlyMap<string, number>;

export function nextWeight(current: number, wrong: boolean): number {
  if (wrong) return Math.min(MAX_WEIGHT, current + WRONG_BONUS);
  return Math.max(BASE_WEIGHT, Math.ceil(current / 2));
}

/** Rejoue les résultats dans l'ordre chronologique. */
export function computeWeights(outcomes: readonly WordOutcome[]): Map<string, number> {
  const weights = new Map<string, number>();
  for (const { wordId, wrong } of outcomes) {
    weights.set(wordId, nextWeight(weights.get(wordId) ?? BASE_WEIGHT, wrong));
  }
  return weights;
}

export function applyOutcome(weights: WordWeights, outcome: WordOutcome): Map<string, number> {
  const next = new Map(weights);
  next.set(outcome.wordId, nextWeight(weights.get(outcome.wordId) ?? BASE_WEIGHT, outcome.wrong));
  return next;
}

/**
 * Tire un mot de `pool` avec une probabilité proportionnelle à son poids. `avoid` (le mot précédent)
 * n'est jamais tiré deux fois de suite, sauf s'il est seul.
 */
export function pickWeighted(pool: readonly string[], weights: WordWeights, rng: Rng, avoid?: string | null): string {
  const candidates = pool.length > 1 && avoid ? pool.filter((id) => id !== avoid) : [...pool];
  if (candidates.length === 0) throw new Error('pickWeighted : réservoir vide');
  const total = candidates.reduce((sum, id) => sum + (weights.get(id) ?? BASE_WEIGHT), 0);
  let target = rng.next() * total;
  for (const id of candidates) {
    target -= weights.get(id) ?? BASE_WEIGHT;
    if (target < 0) return id;
  }
  return candidates[candidates.length - 1]!;
}
