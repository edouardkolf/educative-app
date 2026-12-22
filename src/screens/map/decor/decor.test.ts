// Le décor de la carte est une image : si le tracé change, il faut refaire le rendu (art/carte/README.md).
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { getTracks } from '../../../engine';
import { MAP_WIDTH, nodePosition, trackHeightFor } from '../layout';
import data from './decor.json';

describe('décor de la carte', () => {
  it('chaque parcours a le nombre de niveaux du rendu (sinon : refaire le rendu, art/carte/README.md)', () => {
    for (const track of getTracks()) expect(track.levels.length, track.id).toBe(data.count);
  });

  it('les niveaux sont là où le décor les attend', () => {
    expect(data.height).toBe(trackHeightFor(data.count));
    data.nodes.forEach(([x, y], i) => {
      const p = nodePosition(i, data.count, MAP_WIDTH);
      expect(Math.hypot(p.x - (x as number), p.y - (y as number)), `niveau ${i + 1}`).toBeLessThan(1);
    });
  });

  it('les tranches se suivent sans trou et existent toutes', () => {
    let y = 0;
    for (const t of data.tiles) {
      expect(t.top).toBe(y);
      y += t.height;
      expect(existsSync(new URL(t.src, import.meta.url)), t.src).toBe(true);
    }
    expect(y).toBe(data.height);
  });
});
