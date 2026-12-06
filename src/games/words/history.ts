// Jeu « Mots invariables » : historique d'un profil → résultats par mot (pur).
import type { PuzzleRecord } from '../../storage/puzzles';
import type { WordOutcome } from './weights';

/**
 * Une manche compte faux dès qu'elle a reçu une erreur (même abandonnée ensuite), juste si elle est
 * résolue sans erreur ; une manche quittée sans réponse ne compte pas. `records` triés par `startedAt`.
 */
export function outcomesFromRecords(records: readonly PuzzleRecord[]): WordOutcome[] {
  const outcomes: WordOutcome[] = [];
  for (const r of records) {
    if (r.game !== 'words' || !r.wordId) continue;
    if (r.misses > 0) outcomes.push({ wordId: r.wordId, wrong: true });
    else if (r.outcome === 'solved') outcomes.push({ wordId: r.wordId, wrong: false });
  }
  return outcomes;
}
