import { describe, expect, it } from 'vitest';
import { getFigure } from './figures';
import { fitTrayScale, packedHeight } from './tray';

describe('fitTrayScale', () => {
  const castle = getFigure('castle').slots;

  it('garde la taille réelle quand la place suffit', () => {
    expect(fitTrayScale(castle, 2000, 2000, 3.6)).toBe(3.6);
  });

  it('réduit toutes les pièces pour tenir sur un petit écran', () => {
    const pieces = [...castle, { w: 10, h: 10 }, { w: 30, h: 21 }];
    const scale = fitTrayScale(pieces, 316, 190, 2.8);
    expect(scale).toBeLessThan(2.8);
    expect(packedHeight(pieces, scale, 316)).toBeLessThanOrEqual(190);
  });
});
