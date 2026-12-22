import { describe, expect, it } from 'vitest';
import type { PuzzleRecord } from '../../storage/puzzles';
import { computeProgress, countStates, medalFor, mondayOf, nextMedal } from './progress';

let n = 0;
function rec(wordId: string, day: string, opts: { misses?: number; solved?: boolean } = {}): PuzzleRecord {
  const solved = opts.solved ?? true;
  const misses = opts.misses ?? 0;
  n += 1;
  return {
    id: `r${n}`,
    profileId: 'p',
    startedAt: new Date(`${day}T10:00:00`).getTime() + n,
    endedAt: null,
    status: solved ? 'completed' : 'abandoned',
    endReason: null,
    activeMs: 1000,
    game: 'words',
    preset: 'easy',
    misses,
    firstTry: solved ? misses === 0 : null,
    outcome: solved ? 'solved' : null,
    wordId,
  } as PuzzleRecord;
}

describe('computeProgress — états des mots', () => {
  it('pas encore vu par défaut', () => {
    const { states } = computeProgress([]);
    expect(states.get('avec')).toBe('new');
    expect(countStates(states).new).toBe(40);
  });

  it('j’apprends dès la première réponse, je sais après 3 jours justes du premier coup', () => {
    const p1 = computeProgress([rec('avec', '2026-11-23'), rec('avec', '2026-11-23')]);
    expect(p1.states.get('avec')).toBe('learning');
    const p2 = computeProgress([rec('avec', '2026-11-23'), rec('avec', '2026-11-24'), rec('avec', '2026-11-26')]);
    expect(p2.states.get('avec')).toBe('mastered');
    expect(p2.days.get('2026-11-26')?.mastered).toEqual(['avec']);
  });

  it('retient la meilleure suite de jours réussis, même après une erreur', () => {
    expect(computeProgress([rec('avec', '2026-11-23'), rec('avec', '2026-11-23')]).bestDays.get('avec')).toBe(1);
    const p = computeProgress([rec('avec', '2026-11-23'), rec('avec', '2026-11-24'), rec('avec', '2026-11-25', { misses: 1 })]);
    expect(p.states.get('avec')).toBe('learning');
    expect(p.bestDays.get('avec')).toBe(2);
  });

  it('une erreur remet le compte de jours à zéro', () => {
    const p = computeProgress([
      rec('avec', '2026-11-23'),
      rec('avec', '2026-11-24', { misses: 1 }),
      rec('avec', '2026-11-25'),
      rec('avec', '2026-11-26'),
    ]);
    expect(p.states.get('avec')).toBe('learning');
  });

  it('su puis raté : à revoir, puis de nouveau su après 3 jours justes', () => {
    const base = [rec('chez', '2026-11-20'), rec('chez', '2026-11-21'), rec('chez', '2026-11-22')];
    const missed = [...base, rec('chez', '2026-11-23', { misses: 2 })];
    expect(computeProgress(missed).states.get('chez')).toBe('review');
    const back = [...missed, rec('chez', '2026-11-24'), rec('chez', '2026-11-25'), rec('chez', '2026-11-26')];
    const p = computeProgress(back);
    expect(p.states.get('chez')).toBe('mastered');
    expect(p.days.get('2026-11-26')?.mastered).toEqual(['chez']);
  });

  it('une manche quittée sans réponse ne compte pas', () => {
    const p = computeProgress([rec('avec', '2026-11-23', { solved: false })]);
    expect(p.states.get('avec')).toBe('new');
    expect(p.days.get('2026-11-23')?.solved ?? 0).toBe(0);
  });

  it('compte les questions réussies par jour, avec ou sans erreur', () => {
    const p = computeProgress([
      rec('avec', '2026-11-23'),
      rec('chez', '2026-11-23', { misses: 1 }),
      rec('dans', '2026-11-24'),
    ]);
    expect(p.days.get('2026-11-23')?.solved).toBe(2);
    expect(p.days.get('2026-11-24')?.solved).toBe(1);
  });
});

describe('médailles', () => {
  it('10 bronze, 20 argent, 30 or', () => {
    expect(medalFor(9)).toBeNull();
    expect(medalFor(10)).toBe('bronze');
    expect(medalFor(25)).toBe('silver');
    expect(medalFor(31)).toBe('gold');
  });

  it('prochaine médaille', () => {
    expect(nextMedal(0)).toEqual({ medal: 'bronze', target: 10 });
    expect(nextMedal(10)).toEqual({ medal: 'silver', target: 20 });
    expect(nextMedal(30)).toBeNull();
  });
});

describe('mondayOf', () => {
  it('ramène au lundi de la semaine', () => {
    expect(mondayOf(new Date('2026-11-29T12:00:00')).getDate()).toBe(23);
    expect(mondayOf(new Date('2026-11-30T12:00:00')).getDate()).toBe(30);
  });
});
