import { describe, expect, it } from 'vitest';
import { COLORS, type Color } from '../../engine/types';
import { ARCHIVED, DRAWINGS, findDrawing } from './catalog';
import { zone } from './catalog/build';
import { resolveTap } from './geometry';
import { colorsAt, isShown, allLayers, ownZones, ownersAt, paintedAt } from './layers';
import { mixHex, toneOf } from './tones';
import type { Detail, Drawing } from './model';

const square = (x: number) => [{ kind: 'rect' as const, x, y: 0, w: 30, h: 30 }];

// Une aile (mère), une plume rattachée au niveau 1, et le bout de la plume, qui n'a jamais de code.
const BIRD: Drawing = {
  id: 'bird',
  background: [zone('sky', [{ kind: 'rect', x: 0, y: 0, w: 100, h: 100 }], { x: 90, y: 90 }, 1, ['blue'])],
  subjects: [
    {
      endAnimation: 'pop',
      layers: [
        zone('wing', square(0), { x: 15, y: 15 }, 1, ['red', 'green']),
        zone('feather', square(35), { x: 50, y: 15 }, 2, ['red', 'yellow'], { with: 'wing', differentFrom: ['wing'] }),
        zone('tip', square(70), { x: 85, y: 15 }, 4, ['orange'], { with: 'feather' }),
      ],
    },
  ],
};
const target = (id: string, color: Color) => ({ id, target: color });

describe('cases rattachées', () => {
  it('seules les cases du niveau portent un code, mais tout est dessiné', () => {
    expect(ownZones(BIRD, 1).map((z) => z.id)).toEqual(['sky', 'wing']);
    expect(ownZones(BIRD, 2).map((z) => z.id)).toEqual(['sky', 'wing', 'feather']);
    expect(allLayers(BIRD).every((l) => isShown(l, 1))).toBe(true);
  });

  it('ownersAt remonte jusqu’à une case qui porte un code', () => {
    expect(ownersAt(BIRD, 1).get('tip')).toBe('wing');
    expect(ownersAt(BIRD, 2).get('tip')).toBe('feather');
  });

  it('une case rattachée se peint avec sa mère, d’une couleur différente de ses voisines', () => {
    const targets = [target('sky', 'blue'), target('wing', 'red')];
    expect(paintedAt(BIRD, 1, targets, new Set(['wing']))).toEqual(new Set(['wing', 'feather', 'tip']));
    expect(colorsAt(BIRD, 1, targets).get('feather')).toBe('yellow');
    expect(colorsAt(BIRD, 1, targets).get('tip')).toBe('orange');
  });

  it('un tap sur une case rattachée vaut un tap sur sa mère, une seule fois', () => {
    const owners = ownersAt(BIRD, 1);
    const layers = allLayers(BIRD);
    expect(resolveTap({ x: 72, y: 3 }, layers, new Set(), 10, owners)).toBe('wing');
    expect(resolveTap({ x: 72, y: 3 }, layers, new Set(['wing']), 10, owners)).toBe(null);
  });

  it('une case découpée ne répond que dans sa découpe', () => {
    const clipped = zone('c', square(0), { x: 5, y: 5 }, 1, ['red'], { clip: [{ kind: 'rect', x: 0, y: 0, w: 10, h: 10 }] });
    expect(resolveTap({ x: 25, y: 25 }, [clipped], new Set(), 1000)).toBe(null);
    expect(resolveTap({ x: 9, y: 9 }, [clipped], new Set(), 1000)).toBe('c');
  });
});

describe('dessins finis avant la refonte (cases d’origine, enregistrées sur le téléphone)', () => {
  // Cases du niveau 3 avant la refonte, telles qu'elles figurent dans les enregistrements.
  const BEFORE: Record<string, string[]> = {
    house: ['sky', 'sun', 'grass', 'chimney', 'roof', 'wall', 'window-l', 'window-r', 'door', 'path', 'bush-l', 'bush-r', 'flower-l', 'flower-r'],
    tree: ['night-sky', 'moon', 'hill', 'trunk', 'foliage', 'star', 'bauble-l', 'bauble-r', 'bauble2-l', 'bauble2-r', 'gift-l', 'gift-r'],
    fish: ['water', 'sand', 'seaweed-3', 'seaweed-2', 'seaweed-1', 'shell', 'tail', 'fin', 'body', 'stripe', 'starfish', 'pebble-l', 'pebble-r'],
    garden: ['sky', 'sun', 'grass', 'chimney', 'wall', 'roof', 'door', 'window', 'trunk', 'foliage', 'bauble-l', 'bauble-r', 'star', 'flower-l', 'flower-r'],
  };

  it.each(Object.entries(BEFORE))('%s : aucun trou blanc sur le frigo', (id, zones) => {
    const drawing = findDrawing(id) as Drawing;
    const targets = zones.map((z) => target(z, 'red'));
    const shown = [...ownersAt(drawing, 3).keys()];
    expect(paintedAt(drawing, 3, targets, new Set(zones)).size).toBe(shown.length);
    expect(shown.every((z) => colorsAt(drawing, 3, targets).has(z))).toBe(true);
  });

  it('un dessin en cours ne montre pas ses cases inconnues peintes', () => {
    const drawing = findDrawing('house') as Drawing;
    const targets = [target('sky', 'blue'), target('roof', 'red')];
    expect(paintedAt(drawing, 3, targets, new Set(['sky'])).has('attic')).toBe(false);
  });

  it('les anciennes scènes restent trouvables, sans être proposées', () => {
    for (const drawing of ARCHIVED) {
      expect(findDrawing(drawing.id)).toBe(drawing);
      expect(DRAWINGS).not.toContain(drawing);
    }
  });
});

it('vignette sans cible (écran de choix) : rien n’est peint, chaque case a pourtant une couleur', () => {
  for (const drawing of DRAWINGS) {
    for (const detail of [1, 2, 3] as Detail[]) {
      expect(paintedAt(drawing, detail, [], new Set()).size).toBe(0);
      for (const color of colorsAt(drawing, detail, []).values()) expect(COLORS).toContain(color);
    }
  }
});

it('tons : bornes du mélange et accents fixes', () => {
  expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
  expect(mixHex('#e63946', '#ffffff', 0)).toBe('#e63946');
  expect(toneOf('#1D7FD8', 'white')).toBe('#ffffff');
});
