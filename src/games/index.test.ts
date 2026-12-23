// Tests de src/games/index.ts (docs/specs/HUB.md §4.2, §8.1).
import { describe, expect, it } from 'vitest';
import { defaultGameIds, getGame, resolveAvailability, visibleGameIds } from './index';
import type { GameDefinition } from './index';

describe('defaultGameIds', () => {
  it("'ms' donne le coloriage, la lecture (juste après) et les jeux de logique", () => {
    expect(defaultGameIds('ms')).toEqual(['coloring', 'drawing', 'reading', 'robot', 'memory', 'order', 'maze']);
  });

  it("'ce1' donne les mots invariables, le dessin, le morpion, le pendu et les jeux de logique", () => {
    expect(defaultGameIds('ce1')).toEqual(['words', 'drawing', 'tictactoe', 'hangman', 'guess-number', 'code-breaker', 'robot']);
  });

  it('un parcours inconnu se replie sur le premier parcours (ms)', () => {
    expect(defaultGameIds('inconnu')).toEqual(['coloring', 'drawing', 'reading', 'robot', 'memory', 'order', 'maze']);
  });
});

describe('visibleGameIds', () => {
  it('profile.games absent : le défaut du parcours', () => {
    expect(visibleGameIds({ trackId: 'ce1', games: undefined })).toEqual([
      'words',
      'drawing',
      'tictactoe',
      'hangman',
      'guess-number',
      'code-breaker',
      'robot',
    ]);
    expect(visibleGameIds({ trackId: 'ms', games: undefined })).toEqual([
      'coloring',
      'drawing',
      'reading',
      'robot',
      'memory',
      'order',
      'maze',
    ]);
  });

  it('[] : aucun jeu', () => {
    expect(visibleGameIds({ trackId: 'ce1', games: [] })).toEqual([]);
  });

  it("l'ordre suit le registre, pas celui de `games`", () => {
    expect(visibleGameIds({ trackId: 'ms', games: ['coloring', 'words'] })).toEqual(['words', 'coloring']);
  });

  it('les ids inconnus et les doublons disparaissent', () => {
    expect(visibleGameIds({ trackId: 'ms', games: ['coloring', 'coloring', 'inconnu'] })).toEqual(['coloring']);
  });
});

describe('getGame', () => {
  it('renvoie la définition connue, undefined sinon', () => {
    expect(getGame('words')?.id).toBe('words');
    expect(getGame('dictation')).toBeUndefined();
    expect(getGame('n-importe-quoi')).toBeUndefined();
  });
});

describe('resolveAvailability', () => {
  const base: Omit<GameDefinition, 'checkAvailability'> = {
    id: 'words',
    route: { name: 'words' },
    parentLabel: 'Mots invariables',
    tileLabel: 'Mots invariables',
    defaultTracks: ['ce1'],
    store: 'puzzles',
  };

  it('sans checkAvailability : toujours disponible', async () => {
    await expect(resolveAvailability(base)).resolves.toEqual({ available: true });
  });

  it('{ available: false } explicite est respecté', async () => {
    const game: GameDefinition = {
      ...base,
      checkAvailability: async () => ({ available: false, parentHint: 'Le téléphone ne peut pas parler.' }),
    };
    await expect(resolveAvailability(game)).resolves.toEqual({
      available: false,
      parentHint: 'Le téléphone ne peut pas parler.',
    });
  });

  it('un rejet donne { available: true } : le jeu vérifie lui-même', async () => {
    const game: GameDefinition = {
      ...base,
      checkAvailability: async () => {
        throw new Error('boom');
      },
    };
    await expect(resolveAvailability(game)).resolves.toEqual({ available: true });
  });

  it('un délai dépassé donne { available: true }', async () => {
    const game: GameDefinition = {
      ...base,
      checkAvailability: () => new Promise(() => {}), // ne se résout jamais
    };
    await expect(resolveAvailability(game, 5)).resolves.toEqual({ available: true });
  });
});
