import { describe, expect, it } from 'vitest';
import { createRng } from '../../engine/rng';
import { applyOutcome, computeWeights, MAX_WEIGHT, nextWeight, pickWeighted } from './weights';

describe('nextWeight', () => {
  it('une erreur augmente le poids, plafonné', () => {
    expect(nextWeight(1, true)).toBe(6);
    expect(nextWeight(15, true)).toBe(MAX_WEIGHT);
  });

  it('une réussite le divise par deux, jamais sous 1', () => {
    expect(nextWeight(6, false)).toBe(3);
    expect(nextWeight(3, false)).toBe(2);
    expect(nextWeight(1, false)).toBe(1);
  });
});

describe('computeWeights', () => {
  it('rejoue les résultats dans l’ordre', () => {
    const w = computeWeights([
      { wordId: 'avec', wrong: true },
      { wordId: 'avec', wrong: false },
      { wordId: 'dans', wrong: false },
    ]);
    expect(w.get('avec')).toBe(3);
    expect(w.get('dans')).toBe(1);
    expect(w.has('chez')).toBe(false);
  });

  it('applyOutcome ne modifie pas la table reçue', () => {
    const before = new Map([['avec', 1]]);
    const after = applyOutcome(before, { wordId: 'avec', wrong: true });
    expect(before.get('avec')).toBe(1);
    expect(after.get('avec')).toBe(6);
  });
});

describe('pickWeighted', () => {
  const pool = ['a', 'b', 'c', 'd'];

  it('ne tire jamais le mot à éviter', () => {
    const rng = createRng(3);
    for (let i = 0; i < 200; i++) expect(pickWeighted(pool, new Map(), rng, 'b')).not.toBe('b');
  });

  it('tire le mot seul même s’il est à éviter', () => {
    expect(pickWeighted(['a'], new Map(), createRng(1), 'a')).toBe('a');
  });

  it('un mot raté sort nettement plus souvent', () => {
    const rng = createRng(42);
    const weights = new Map([['a', 6]]);
    const counts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
    for (let i = 0; i < 9000; i++) counts[pickWeighted(pool, weights, rng)]! += 1;
    // a : 6 / 9, les autres : 1 / 9 chacun.
    expect(counts.a! / 9000).toBeGreaterThan(0.6);
    expect(counts.b! / 9000).toBeLessThan(0.14);
  });
});
