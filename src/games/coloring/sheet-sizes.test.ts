import { describe, expect, it } from 'vitest';
import { CHOICE_GAP, FRIDGE_GAP, choiceSizes, fridgeTile } from './sheet-sizes';

describe('feuilles de l’écran de choix', () => {
  it.each([[328, 500], [380, 780], [736, 900]])('portrait %i × %i : tout tient, cibles ≥ 128 px', (width, height) => {
    const { wide, big, small } = choiceSizes({ width, height });
    expect(wide).toBe(false);
    expect(small).toBeGreaterThanOrEqual(128);
    expect(big).toBeLessThanOrEqual(width);
    expect(big + CHOICE_GAP + small).toBeLessThanOrEqual(height);
  });

  it('paysage : trois feuilles égales côte à côte', () => {
    const { wide, big, small } = choiceSizes({ width: 800, height: 300 });
    expect(wide).toBe(true);
    expect(big).toBe(small);
    expect(3 * big + 2 * CHOICE_GAP).toBeLessThanOrEqual(800);
  });
});

it('frigo : 12 tuiles sans défilement', () => {
  const tile = fridgeTile({ width: 290, height: 480 });
  expect(3 * tile + 2 * FRIDGE_GAP).toBeLessThanOrEqual(290);
  expect(4 * tile + 3 * FRIDGE_GAP).toBeLessThanOrEqual(480);
});
