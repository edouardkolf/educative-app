// Dessin libre (docs/specs/DESSIN.md) : le contenu d'une feuille, sans DOM ni stockage.
// Une feuille est la liste de ses gestes, dans l'ordre. Annuler = retirer le dernier geste et tout redessiner : c'est
// exact même quand la gomme est passée dessus, ce qu'une pile d'images coûterait bien plus cher à garantir.
import type { Color } from '../../engine/types';
import { COLOR_HEX } from '../../ui/palette';

/** Largeur de la feuille en unités ; la hauteur suit la forme de l'écran. */
export const SHEET_W = 1000;
export const LINE_W = 38;
export const ERASER_W = 110;
export const STAMP_W = 250;
/** Distance minimale entre deux points gardés : le trait reste lisse, la feuille reste légère. */
const MIN_STEP = 8;

export type InkId = Color | 'pink' | 'brown' | 'black';
export const INKS: readonly { id: InkId; hex: string; label: string }[] = [
  { id: 'red', hex: COLOR_HEX.red, label: 'Rouge' },
  { id: 'orange', hex: COLOR_HEX.orange, label: 'Orange' },
  { id: 'yellow', hex: COLOR_HEX.yellow, label: 'Jaune' },
  { id: 'green', hex: COLOR_HEX.green, label: 'Vert' },
  { id: 'blue', hex: COLOR_HEX.blue, label: 'Bleu' },
  { id: 'purple', hex: COLOR_HEX.purple, label: 'Violet' },
  { id: 'pink', hex: '#FF7EB6', label: 'Rose' },
  { id: 'brown', hex: '#8A5630', label: 'Marron' },
  { id: 'black', hex: '#2B2622', label: 'Noir' },
];

export const STAMPS = [
  { id: 'star', char: '⭐', label: 'Étoile' },
  { id: 'heart', char: '❤️', label: 'Cœur' },
  { id: 'flower', char: '🌸', label: 'Fleur' },
  { id: 'butterfly', char: '🦋', label: 'Papillon' },
  { id: 'unicorn', char: '🦄', label: 'Licorne' },
  { id: 'cat', char: '🐱', label: 'Chat' },
  { id: 'sun', char: '☀️', label: 'Soleil' },
  { id: 'house', char: '🏠', label: 'Maison' },
  { id: 'tree', char: '🌳', label: 'Arbre' },
] as const;
export type StampId = (typeof STAMPS)[number]['id'];

/** Un trait ; `ink: null` = la gomme. `pts` : x, y, x, y… en unités de feuille. */
export interface LineOp {
  k: 'line';
  ink: InkId | null;
  pts: number[];
}
export interface StampOp {
  k: 'stamp';
  stamp: StampId;
  x: number;
  y: number;
}
export type SketchOp = LineOp | StampOp;

/** Ajoute un geste, sauf un coup de gomme sur une feuille vierge : « annuler » semblerait ne rien faire. */
export function addOp(ops: readonly SketchOp[], op: SketchOp): SketchOp[] {
  return op.k === 'line' && op.ink === null && ops.length === 0 ? [] : [...ops, op];
}

/** Ajoute un point au trait s'il est assez loin du précédent ; `true` s'il est gardé. */
export function addPoint(pts: number[], x: number, y: number): boolean {
  const n = pts.length;
  if (n >= 2 && Math.hypot(x - (pts[n - 2] as number), y - (pts[n - 1] as number)) < MIN_STEP) return false;
  pts.push(Math.round(x), Math.round(y));
  return true;
}

/** Le cadre [x, y, largeur, hauteur] du dessin, traits et tampons compris ; null sur une feuille vierge. La gomme ne compte pas. */
export function sketchBounds(ops: readonly SketchOp[]): [number, number, number, number] | null {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (x: number, y: number, r: number) => {
    x0 = Math.min(x0, x - r);
    y0 = Math.min(y0, y - r);
    x1 = Math.max(x1, x + r);
    y1 = Math.max(y1, y + r);
  };
  for (const op of ops) {
    if (op.k === 'stamp') grow(op.x, op.y, STAMP_W / 2);
    else if (op.k === 'line' && op.ink !== null) {
      for (let i = 0; i < op.pts.length; i += 2) grow(op.pts[i] as number, op.pts[i + 1] as number, LINE_W / 2);
    }
  }
  return x0 === Infinity ? null : [x0, y0, x1 - x0, y1 - y0];
}

function isOp(value: unknown): value is SketchOp {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  if (v.k === 'stamp') return STAMPS.some((s) => s.id === v.stamp) && Number.isFinite(v.x) && Number.isFinite(v.y);
  if (v.k !== 'line' || !(v.ink === null || INKS.some((i) => i.id === v.ink))) return false;
  return Array.isArray(v.pts) && v.pts.length >= 2 && v.pts.length % 2 === 0 && v.pts.every((n) => Number.isFinite(n));
}

/** Relit les gestes d'une feuille gardée. Un geste inconnu ou abîmé est sauté. */
export function cleanOps(value: unknown): SketchOp[] {
  return Array.isArray(value) ? value.filter(isOp) : [];
}
