import { describe, expect, it } from 'vitest';
import { INKS, STAMPS, addOp, addPoint, cleanOps, sketchBounds, type SketchOp } from './model';

const line = (ink: 'red' | null = 'red'): SketchOp => ({ k: 'line', ink, pts: [10, 10, 50, 50] });
const star: SketchOp = { k: 'stamp', stamp: 'star', x: 500, y: 500 };

it('un coup de gomme sur une feuille vierge n’est pas retenu', () => {
  expect(addOp([], line(null))).toEqual([]);
  expect([line(), star, line(null)].reduce(addOp, [] as SketchOp[])).toHaveLength(3);
});

describe('addPoint', () => {
  it('ignore un doigt qui tremble sur place, garde un vrai déplacement', () => {
    const pts = [100, 100];
    expect(addPoint(pts, 103, 102)).toBe(false);
    expect(addPoint(pts, 120.4, 100)).toBe(true);
    expect(pts).toEqual([100, 100, 120, 100]);
  });
});

describe('sketchBounds', () => {
  it('entoure ce qui se voit, sans la gomme', () => {
    expect(sketchBounds([])).toBeNull();
    expect(sketchBounds([star])).toEqual([375, 375, 250, 250]);
    expect(sketchBounds([line(), { k: 'line', ink: null, pts: [900, 900] }])).toEqual([-9, -9, 78, 78]);
  });
});

it('cleanOps saute les gestes inconnus ou abîmés', () => {
  expect(cleanOps([{ k: 'line', ink: 'red', pts: [1] }, { k: 'stamp', stamp: 'dragon', x: 1, y: 1 }, null, star])).toEqual([star]);
  expect(cleanOps('oups')).toEqual([]);
});

it('neuf couleurs et neuf tampons : la dixième case du plateau sert à passer des uns aux autres', () => {
  expect(INKS).toHaveLength(9);
  expect(STAMPS).toHaveLength(9);
});
