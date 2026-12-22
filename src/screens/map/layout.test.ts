import { describe, expect, it } from 'vitest';
import {
  BORDER_HALF,
  BORDER_SPACING,
  END_RISE,
  END_ROOM,
  LEVELS_PER_WORLD,
  MAP_WIDTH,
  NODE_SIZE,
  PASSAGE_HALF,
  SPACING,
  SPACING_JITTER,
  buildRoute,
  mapScale,
  nodePosition,
  nodeSizeAt,
  passages,
  pathWaypoints,
  pointBetweenNodes,
  pointOnSegment,
  smoothPathD,
  trackEnd,
  trackHeightFor,
  worldBands,
  worldIdAt,
  worldIndexForLevel,
} from './layout';

const WIDTH = 412;

describe('mondes', () => {
  it('change de monde tous les LEVELS_PER_WORLD niveaux, puis reboucle', () => {
    expect(worldIndexForLevel(0)).toBe(0);
    expect(worldIndexForLevel(LEVELS_PER_WORLD - 1)).toBe(0);
    expect(worldIndexForLevel(LEVELS_PER_WORLD)).toBe(1);
    expect(worldIdAt(0)).toBe('forest');
    expect(worldIdAt(1)).toBe('sea');
    expect(worldIdAt(2)).toBe('mountain');
    expect(worldIdAt(3)).toBe('clouds');
    expect(worldIdAt(4)).toBe('forest');
  });

  it('les bandes couvrent toute la hauteur, sans trou, et contiennent leurs niveaux', () => {
    const count = LEVELS_PER_WORLD * 2 + 3;
    const bands = worldBands(count);
    expect(bands).toHaveLength(3);
    expect(bands[0]?.bottom).toBe(trackHeightFor(count));
    expect(bands[bands.length - 1]?.top).toBe(0);
    for (let i = 1; i < bands.length; i += 1) expect(bands[i]?.bottom).toBe(bands[i - 1]?.top);
    for (let i = 0; i < count; i += 1) {
      const band = bands[worldIndexForLevel(i)]!;
      const { y } = nodePosition(i, count, WIDTH);
      expect(y).toBeGreaterThan(band.top);
      expect(y).toBeLessThan(band.bottom);
    }
  });

  it('aucune bande pour un parcours vide', () => {
    expect(worldBands(0)).toEqual([]);
  });
});

describe('chemin', () => {
  it('passe par chaque niveau, entre par le bas et finit sur sa destination, dans la carte', () => {
    const count = 5;
    const { points, nodeAt } = buildRoute(count, WIDTH);
    expect(nodeAt).toHaveLength(count);
    nodeAt.forEach((k, i) => expect(points[k]).toEqual(nodePosition(i, count, WIDTH)));
    expect(points[0]!.y).toBeGreaterThan(trackHeightFor(count));
    const end = points[points.length - 1]!;
    expect(end).toEqual(trackEnd(count, WIDTH));
    expect(end.y).toBeGreaterThan(0);
    expect(end.y).toBeLessThan(nodePosition(count - 1, count, WIDTH).y - NODE_SIZE);
    // De la place au-dessus pour le lieu d'arrivée.
    expect(end.y).toBeGreaterThanOrEqual(END_ROOM - 1);
    expect(pathWaypoints(count, WIDTH)).toEqual(points);
    const d = smoothPathD(points);
    expect(d.startsWith('M ')).toBe(true);
    expect(d.match(/ C /g)).toHaveLength(points.length - 1);
  });

  it('reste dans la carte et varie : zigzags, traversées et virages', () => {
    const count = LEVELS_PER_WORLD * 3;
    const { points } = buildRoute(count, WIDTH);
    for (const p of points.slice(1, -1)) {
      expect(p.x).toBeGreaterThanOrEqual(WIDTH * 0.1);
      expect(p.x).toBeLessThanOrEqual(WIDTH * 0.9);
    }
    const dx = Array.from(
      { length: count - 1 },
      (_, i) => nodePosition(i + 1, count, WIDTH).x - nodePosition(i, count, WIDTH).x,
    );
    const turns = dx.slice(1).filter((v, i) => Math.sign(v) !== Math.sign(dx[i]!)).length;
    const runs = dx.slice(1).filter((v, i) => Math.abs(v) > 20 && Math.sign(v) === Math.sign(dx[i]!)).length;
    expect(turns).toBeGreaterThan(5); // des zigzags…
    expect(runs).toBeGreaterThan(3); // …et des traversées dans un même sens
    expect(new Set(dx.map((v) => Math.round(Math.abs(v) / 20))).size).toBeGreaterThan(4); // angles variés
    expect(points.length).toBeGreaterThan(count + 2 + 2 * 2); // des virages intercalés entre niveaux
  });

  it('est stable : même tracé quel que soit le nombre de niveaux', () => {
    expect(nodePosition(7, 10, WIDTH).x).toBe(nodePosition(7, 40, WIDTH).x);
  });
});

describe('écart entre niveaux', () => {
  it('varie autour de SPACING, sans jamais serrer les niveaux', () => {
    const count = LEVELS_PER_WORLD * 3;
    const gaps = Array.from(
      { length: count - 1 },
      (_, i) => nodePosition(i, count, WIDTH).y - nodePosition(i + 1, count, WIDTH).y,
    );
    const inner = gaps.filter((_, i) => (i + 1) % LEVELS_PER_WORLD !== 0);
    for (const g of inner) {
      expect(g).toBeGreaterThanOrEqual(Math.floor(SPACING * (1 - SPACING_JITTER)));
      expect(g).toBeLessThanOrEqual(Math.ceil(SPACING * (1 + SPACING_JITTER)));
      expect(g).toBeGreaterThan(NODE_SIZE + 40); // place pour le disque et ses étoiles
    }
    expect(new Set(inner).size).toBeGreaterThan(10);
    // Plus de place autour de chaque frontière, pour le passage.
    expect(gaps[LEVELS_PER_WORLD - 1]).toBe(BORDER_SPACING);
  });

  it('la carte a la bonne hauteur', () => {
    const count = 20;
    // Au-dessus du dernier niveau : la fin du chemin et la place de sa destination.
    expect(nodePosition(count - 1, count, WIDTH).y).toBe(END_RISE + END_ROOM);
    expect(nodePosition(0, count, WIDTH).y).toBe(trackHeightFor(count) - 140);
  });
});

describe('passage entre deux mondes', () => {
  const count = LEVELS_PER_WORLD * 4 + 3;
  const route = buildRoute(count, WIDTH);
  const list = passages(count, WIDTH);

  it('un passage par frontière, adapté au monde d’arrivée', () => {
    expect(list.map((p) => [p.world, p.kind])).toEqual([
      ['sea', 'pier'],
      ['mountain', 'pass'],
      ['clouds', 'summit'],
      ['forest', 'bridge'],
    ]);
    const bands = worldBands(count);
    list.forEach((p) => expect(p.y).toBe(bands[p.worldIndex]!.bottom));
  });

  it('le chemin le franchit en ligne droite, loin des niveaux', () => {
    for (const passage of list) {
      const last = passage.worldIndex * LEVELS_PER_WORLD - 1;
      const start = route.nodeAt[last]!;
      // Le segment qui franchit la frontière est le 2e entre les deux niveaux.
      expect(route.points[start + 1]).toEqual({ x: passage.x, y: passage.y + PASSAGE_HALF });
      for (let t = 0; t <= 1; t += 0.1) expect(pointOnSegment(route.points, start + 1, t).x).toBeCloseTo(passage.x, 6);
      expect(PASSAGE_HALF).toBeGreaterThan(BORDER_HALF);
      const below = nodePosition(last, count, WIDTH);
      expect(below.y - NODE_SIZE / 2).toBeGreaterThan(passage.y + PASSAGE_HALF);
      const above = nodePosition(last + 1, count, WIDTH);
      expect(above.y + NODE_SIZE / 2 + 16).toBeLessThan(passage.y - PASSAGE_HALF); // étoiles comprises
    }
  });

  it("l'avatar va d'un niveau au suivant en franchissant le passage", () => {
    const from = LEVELS_PER_WORLD - 1;
    const a = nodePosition(from, count, WIDTH);
    const b = nodePosition(from + 1, count, WIDTH);
    expect(pointBetweenNodes(route, from, 0)).toEqual(a);
    const end = pointBetweenNodes(route, from, 1);
    expect(end.x).toBeCloseTo(b.x, 6);
    expect(end.y).toBeCloseTo(b.y, 6);
    const mid = pointBetweenNodes(route, from, 0.5);
    expect(mid.x).toBeCloseTo(list[0]!.x, 0);
    expect(Math.abs(mid.y - list[0]!.y)).toBeLessThan(PASSAGE_HALF);
  });
});

describe('mise à l\'échelle', () => {
  it('garde des niveaux assez grands pour un doigt d\'enfant, sans démesure sur tablette', () => {
    expect(mapScale(MAP_WIDTH)).toBe(1);
    expect(nodeSizeAt(1)).toBe(NODE_SIZE);
    expect(nodeSizeAt(mapScale(320))).toBeGreaterThanOrEqual(72);
    expect(nodeSizeAt(mapScale(900))).toBe(NODE_SIZE * 1.5);
  });

  it('les abscisses sont proportionnelles à la largeur : une seule image de décor suffit', () => {
    for (const i of [0, 13, 40, 79]) {
      expect(nodePosition(i, 80, 360).x / 360).toBeCloseTo(nodePosition(i, 80, MAP_WIDTH).x / MAP_WIDTH, 6);
    }
  });
});
