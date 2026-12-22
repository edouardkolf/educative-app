// Jeu « Mots invariables » : progression lue dans l'historique (pur, sans DOM ni stockage).
// - État de chaque mot pour le tableau : pas encore vu / j'apprends / je sais / à revoir.
// - Médaille du jour selon le nombre de questions réussies ce jour-là (10 bronze, 20 argent, 30 or).
// - Mots devenus « je sais » chaque jour (calendrier).
import { WORD_IDS, type WordId } from '../../engine/types';
import { dayKey } from '../../storage/day';
import type { PuzzleRecord } from '../../storage/puzzles';

/** new = pas encore vu ; learning = j'apprends ; mastered = je sais ; review = à revoir (su, puis raté). */
export type WordState = 'new' | 'learning' | 'mastered' | 'review';

/** Un mot est su après des réussites du premier coup sur ce nombre de jours différents, sans erreur entre. */
export const MASTERY_DAYS = 3;

/** Questions réussies dans la journée pour chaque médaille ; une mission = un palier de 10. */
export const MISSION_SIZE = 10;
export type Medal = 'bronze' | 'silver' | 'gold';
export const MEDAL_THRESHOLDS: ReadonlyArray<readonly [Medal, number]> = [
  ['bronze', 10],
  ['silver', 20],
  ['gold', 30],
];
export const MEDAL_LABEL: Record<Medal, string> = { bronze: 'bronze', silver: 'argent', gold: 'or' };

export function medalFor(solvedToday: number): Medal | null {
  let medal: Medal | null = null;
  for (const [m, n] of MEDAL_THRESHOLDS) if (solvedToday >= n) medal = m;
  return medal;
}

/** Prochaine médaille à gagner et son palier ; null une fois l'or gagné. */
export function nextMedal(solvedToday: number): { medal: Medal; target: number } | null {
  for (const [medal, target] of MEDAL_THRESHOLDS) if (solvedToday < target) return { medal, target };
  return null;
}

export interface DayProgress {
  /** Questions réussies ce jour-là (manches résolues, avec ou sans erreur). */
  solved: number;
  /** Mots passés à « je sais » ce jour-là, dans l'ordre. */
  mastered: WordId[];
}

export interface WordsProgress {
  states: Map<WordId, WordState>;
  /** Plus longue suite de jours réussis atteinte par chaque mot (0 à MASTERY_DAYS) : elle ne redescend jamais. */
  bestDays: Map<WordId, number>;
  days: Map<string, DayProgress>;
}

const WORD_SET = new Set<string>(WORD_IDS);

interface WordTrack {
  state: WordState;
  /** Jours de réussite du premier coup depuis la dernière erreur. */
  goodDays: Set<string>;
  bestDays: number;
}

/** Rejoue l'historique (manches du jeu « words » triées par `startedAt`). */
export function computeProgress(records: readonly PuzzleRecord[]): WordsProgress {
  const tracks = new Map<WordId, WordTrack>();
  const days = new Map<string, DayProgress>();
  const dayOf = (key: string): DayProgress => {
    let d = days.get(key);
    if (!d) {
      d = { solved: 0, mastered: [] };
      days.set(key, d);
    }
    return d;
  };

  for (const r of records) {
    if (r.game !== 'words' || !r.wordId || !WORD_SET.has(r.wordId)) continue;
    const wordId = r.wordId as WordId;
    const day = dayKey(new Date(r.startedAt));
    if (r.outcome === 'solved') dayOf(day).solved += 1;

    const wrong = r.misses > 0;
    const right = !wrong && r.outcome === 'solved';
    if (!wrong && !right) continue; // quittée sans répondre : ne compte pas

    const track = tracks.get(wordId) ?? { state: 'learning' as WordState, goodDays: new Set<string>(), bestDays: 0 };
    if (wrong) {
      track.goodDays = new Set();
      track.state = track.state === 'mastered' || track.state === 'review' ? 'review' : 'learning';
    } else {
      track.goodDays.add(day);
      track.bestDays = Math.min(MASTERY_DAYS, Math.max(track.bestDays, track.goodDays.size));
      if (track.state !== 'mastered' && track.goodDays.size >= MASTERY_DAYS) {
        track.state = 'mastered';
        dayOf(day).mastered.push(wordId);
      }
    }
    tracks.set(wordId, track);
  }

  const states = new Map<WordId, WordState>();
  const bestDays = new Map<WordId, number>();
  for (const id of WORD_IDS) {
    states.set(id, tracks.get(id)?.state ?? 'new');
    bestDays.set(id, tracks.get(id)?.bestDays ?? 0);
  }
  return { states, bestDays, days };
}

export function countStates(states: ReadonlyMap<WordId, WordState>): Record<WordState, number> {
  const counts: Record<WordState, number> = { new: 0, learning: 0, mastered: 0, review: 0 };
  for (const s of states.values()) counts[s] += 1;
  return counts;
}

/** Lundi (jour local) de la semaine de `date`. */
export function mondayOf(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const shift = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - shift);
  return d;
}

/** Les 7 jours (lundi → dimanche) de la semaine qui commence `monday`. */
export function weekDays(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
}
