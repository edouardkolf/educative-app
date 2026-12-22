// Règles 1 à 5, 7 et 8 du §4.2 de docs/specs/COLORIAGE.md, pour chaque dessin et chaque niveau de détail.
// La règle 6 (assignColors sur le catalogue réel) est testée dans ../variants.test.ts.
import { describe, expect, it } from 'vitest';
import { COLORS, type Color } from '../../../engine/types';
import { ANCHOR_R, MIN_ANCHOR_GAP, ZONES_PER_DETAIL } from '../model';
import type { Detail, Drawing, Layer, Primitive, ZoneLayer } from '../model';
import { flattenPath, pointInLayer } from '../geometry';
import { allLayers as allLayersInOrder, colorsAt, isShown, ownZones, ownersAt } from '../layers';
import { assignColors } from '../variants';
import { ARCHIVED, DRAWINGS } from './index';

const DETAILS: Detail[] = [1, 2, 3];

/** Une forme peut déborder un peu de la feuille : le contour y disparaît, sans cadre autour du dessin. */
const BLEED = 12;

function zonesOf(layers: readonly Layer[]): ZoneLayer[] {
  return layers.filter((l): l is ZoneLayer => l.kind === 'zone');
}

/** Bornes d'une primitive (pour vérifier que ses coordonnées restent sur la feuille, au débord près). */
function primitiveBounds(shape: Primitive): { minX: number; maxX: number; minY: number; maxY: number } {
  switch (shape.kind) {
    case 'rect':
      return { minX: shape.x, maxX: shape.x + shape.w, minY: shape.y, maxY: shape.y + shape.h };
    case 'circle':
      return { minX: shape.cx - shape.r, maxX: shape.cx + shape.r, minY: shape.cy - shape.r, maxY: shape.cy + shape.r };
    case 'ellipse':
      return {
        minX: shape.cx - shape.rx,
        maxX: shape.cx + shape.rx,
        minY: shape.cy - shape.ry,
        maxY: shape.cy + shape.ry,
      };
    case 'polygon': {
      const xs = shape.points.map((p) => p[0]);
      const ys = shape.points.map((p) => p[1]);
      return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
    }
    case 'path': {
      const points = flattenPath(shape.d).flat();
      expect(points.length).toBeGreaterThanOrEqual(3);
      const xs = points.map((p) => p[0]);
      const ys = points.map((p) => p[1]);
      return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
    }
    default:
      throw new Error('primitive inconnue');
  }
}

/** 16 points du cercle d'ancre, plus le centre : les 17 points à tester pour la règle 2. */
function anchorDisk(anchor: { x: number; y: number }): { x: number; y: number }[] {
  const points = [{ x: anchor.x, y: anchor.y }];
  for (let i = 0; i < 16; i += 1) {
    const angle = (2 * Math.PI * i) / 16;
    points.push({ x: anchor.x + ANCHOR_R * Math.cos(angle), y: anchor.y + ANCHOR_R * Math.sin(angle) });
  }
  return points;
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

describe.each([...DRAWINGS, ...ARCHIVED].map((d) => [d.id, d] as const))('dessin %s', (_id, drawing) => {
  const allLayers = allLayersInOrder(drawing);
  const allZoneIds = zonesOf(allLayers).map((z) => z.id);

  it('règle 1 : ids uniques, coordonnées sur la feuille, au moins un sujet', () => {
    expect(drawing.subjects.length).toBeGreaterThanOrEqual(1);
    const seen = new Set<string>();
    for (const id of allZoneIds) {
      expect(seen.has(id)).toBe(false);
      seen.add(id);
    }
    for (const layer of allLayers) {
      if (layer.kind === 'ink') continue; // chemin SVG libre, pas de primitive à borner
      for (const shape of layer.shape) {
        const { minX, maxX, minY, maxY } = primitiveBounds(shape);
        expect(minX).toBeGreaterThanOrEqual(-BLEED);
        expect(maxX).toBeLessThanOrEqual(100 + BLEED);
        expect(minY).toBeGreaterThanOrEqual(-BLEED);
        expect(maxY).toBeLessThanOrEqual(100 + BLEED);
      }
    }
  });

  describe.each(DETAILS)('niveau de détail %i', (detail) => {
    const layers = allLayers.filter((l) => isShown(l, detail));
    const zones = ownZones(drawing, detail);

    it('règle 2 : le disque d’ancre est dans sa case, aucun calque plus haut ne le recouvre', () => {
      zones.forEach((zone) => {
        const disk = anchorDisk(zone.anchor);
        const at = (point: { x: number; y: number }) => `(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`;
        for (const point of disk) {
          expect(pointInLayer(point, zone), `l'ancre de « ${zone.id} » sort de sa case en ${at(point)}`).toBe(true);
        }
        // Calques strictement au-dessus (indices suivants dans l'ordre de peinture), encre exclue.
        const zoneIndex = layers.indexOf(zone);
        for (let i = zoneIndex + 1; i < layers.length; i += 1) {
          const above = layers[i] as Layer;
          if (above.kind === 'ink') continue;
          if (above.kind === 'zone' && above.id === zone.id) continue;
          const aboveName = above.kind === 'zone' ? `« ${above.id} »` : 'un blanc';
          for (const point of disk) {
            expect(pointInLayer(point, above), `l'ancre de « ${zone.id} » est recouverte par ${aboveName} en ${at(point)}`).toBe(
              false,
            );
          }
        }
      });
    });

    it('règle 3 : deux ancres sont à au moins MIN_ANCHOR_GAP l’une de l’autre', () => {
      for (let i = 0; i < zones.length; i += 1) {
        for (let j = i + 1; j < zones.length; j += 1) {
          const a = zones[i] as ZoneLayer;
          const b = zones[j] as ZoneLayer;
          expect(distance(a.anchor, b.anchor)).toBeGreaterThanOrEqual(MIN_ANCHOR_GAP);
        }
      }
    });

    it('règle 4 : le nombre de cases est dans la fourchette du niveau', () => {
      // Dessins proposés : toutes les cases à tous les niveaux. Archivés : fourchette d'origine.
      const [min, max] = ARCHIVED.includes(drawing) ? ZONES_PER_DETAIL[detail] : [11, 17];
      expect(zones.length).toBeGreaterThanOrEqual(min);
      expect(zones.length).toBeLessThanOrEqual(max);
    });

    it('règle 5 : palettes valides', () => {
      const pairPalettes = new Map<string, string[]>();
      for (const zone of zones) {
        expect(zone.palette.length).toBeGreaterThan(0);
        expect(new Set(zone.palette).size).toBe(zone.palette.length);
        for (const color of zone.palette) expect(COLORS).toContain(color);

        if (zone.pair) {
          const sorted = [...zone.palette].sort();
          const existing = pairPalettes.get(zone.pair);
          if (existing) expect(sorted).toEqual(existing);
          else pairPalettes.set(zone.pair, sorted);
        }

        if (zone.differentFrom) {
          for (const otherId of zone.differentFrom) {
            expect(allZoneIds).toContain(otherId);
          }
        }
      }
    });
  });

  it('règle 7 : une case rattachée a une case mère qui porte un code dès le niveau 1', () => {
    const zones = zonesOf(allLayers);
    for (const zone of zones) if (zone.with !== undefined) expect(allZoneIds, `« ${zone.id} »`).toContain(zone.with);
    for (const detail of DETAILS) {
      const own = new Set(ownZones(drawing, detail).map((z) => z.id));
      for (const [id, owner] of ownersAt(drawing, detail)) expect(own.has(owner), `« ${id} » au niveau ${detail}`).toBe(true);
    }
  });

  it('règle 8 : en couleurs naturelles, deux voisines à distinguer ne se confondent jamais', () => {
    if (ARCHIVED.includes(drawing)) return; // plus jamais tirés
    for (const detail of DETAILS) {
      const targets = ownZones(drawing, detail).map((z) => ({ id: z.id, target: z.palette[0] as Color }));
      const colors = colorsAt(drawing, detail, targets);
      for (const zone of zonesOf(allLayers)) {
        for (const other of zone.differentFrom ?? []) {
          if (!colors.has(zone.id) || !colors.has(other)) continue;
          expect(colors.get(zone.id), `« ${zone.id} » et « ${other} » au niveau ${detail}`).not.toBe(colors.get(other));
        }
      }
    }
  });
});

it('règle 7 : un tap, une case, la couleur posée : toute case dessinée porte un code, ou prend la couleur de sa mère', () => {
  for (const drawing of DRAWINGS) {
    for (const zone of zonesOf(allLayersInOrder(drawing))) {
      expect(zone.detail === 1 || (zone.detail === 4 && zone.with !== undefined), `${drawing.id} « ${zone.id} »`).toBe(true);
    }
    for (let seed = 0; seed < 10; seed += 1) {
      const colors = colorsAt(drawing, 1, assignColors(drawing, 1, 1, seed));
      for (const [id, owner] of ownersAt(drawing, 1)) expect(colors.get(id), `${drawing.id} « ${id} »`).toBe(colors.get(owner));
    }
  }
});
