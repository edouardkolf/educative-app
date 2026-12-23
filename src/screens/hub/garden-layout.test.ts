import { describe, expect, it } from 'vitest';
import { GAMES, defaultGameIds } from '../../games';
import { HOLES, SAFE_BOTTOM, SAFE_TOP, SCENE_H, SCENE_W, assignPlaces, fitScene, grownSince, plantsFromLevels, plantsFromWords } from './garden-layout';

describe('jardin du hub', () => {
  it('pose tous les jeux par défaut de chaque parcours', () => {
    for (const track of ['ms', 'ce1']) {
      const ids = defaultGameIds(track);
      expect(Object.values(assignPlaces(ids)!).sort()).toEqual([...ids].sort());
    }
  });
  it('déplace un jeu dont la place est prise, sans en perdre', () => {
    expect(assignPlaces(['words', 'reading', 'robot'])).toEqual({ enseigne: 'words', centre: 'robot', est: 'reading' });
  });
  it('garde le fil à linge pour le dessin : aucun autre jeu n’y déborde', () => {
    expect(assignPlaces(defaultGameIds('ce1'))?.est2).toBe('drawing');
    const ce1 = defaultGameIds('ce1').filter((id) => id !== 'drawing');
    expect(assignPlaces([...ce1, 'maze'])).toBeNull();
    expect(assignPlaces(ce1)?.est2).toBeUndefined();
  });
  it('rend la main aux tuiles au-delà de six jeux', () => {
    expect(assignPlaces(GAMES.map((g) => g.id))).toBeNull();
  });
  it('fait pousser un trou par mot', () => {
    expect(HOLES).toHaveLength(40);
    const states = new Map([['a', 'new'], ['b', 'learning'], ['c', 'learning'], ['d', 'mastered'], ['e', 'review']]);
    const bestDays = new Map([['a', 0], ['b', 1], ['c', 2], ['d', 3], ['e', 3]]);
    expect(plantsFromWords({ states, bestDays } as unknown as Parameters<typeof plantsFromWords>[0])).toEqual(['empty', 'sprout', 'bud', 'bloom', 'closed']);
  });
  it('repère ce qui a grandi depuis la dernière visite, jamais ce qui se referme', () => {
    expect([...grownSince(['sprout', 'sprout', 'bloom', 'closed'], ['sprout', 'bud', 'closed', 'bloom', 'sprout'])]).toEqual([1, 3, 4]);
  });
  it('fait pousser une fleur par niveau de lecture gagné', () => {
    expect(plantsFromLevels([true, true, false, false]).slice(0, 4)).toEqual(['bloom', 'bloom', 'sprout', 'empty']);
    expect(plantsFromLevels([true, false, false], true).slice(0, 3)).toEqual(['bloom', 'bud', 'empty']);
  });
  it.each([[360, 640], [360, 800], [412, 915], [390, 844], [800, 1200], [1000, 600]])('garde tous les objets à l’écran en %i × %i', (w, h) => {
    const { k, left, top } = fitScene(w, h);
    expect(top + SAFE_TOP * k).toBeGreaterThanOrEqual(-0.5);
    expect(top + SAFE_BOTTOM * k).toBeLessThanOrEqual(h + 0.5);
    expect(left + 12 * k).toBeGreaterThanOrEqual(-0.5);
    expect(left + (SCENE_W - 12) * k).toBeLessThanOrEqual(w + 0.5);
    expect(top + SCENE_H * k).toBeGreaterThanOrEqual(h - 0.5);
  });
});
