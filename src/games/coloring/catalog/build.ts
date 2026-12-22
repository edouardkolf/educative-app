// Aides de construction d'un dessin (docs/specs/COLORIAGE.md §4.4-4.5). Pures, sans état : elles ne
// font que fabriquer les objets du modèle (`model.ts`). Utilisées par chaque `catalog/<id>.ts`.
import type { BlankLayer, Detail, InkLayer, Layer, LifeAnimation, Motif, Primitive, ZoneLayer } from '../model';
import { COLORS } from '../../../engine/types';
import type { Color } from '../../../engine/types';

export function rect(x: number, y: number, w: number, h: number, r?: number): Primitive {
  return r === undefined ? { kind: 'rect', x, y, w, h } : { kind: 'rect', x, y, w, h, r };
}

export function circle(cx: number, cy: number, r: number): Primitive {
  return { kind: 'circle', cx, cy, r };
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): Primitive {
  return { kind: 'ellipse', cx, cy, rx, ry };
}

export function poly(...points: [number, number][]): Primitive {
  return { kind: 'polygon', points };
}

/** Forme libre : chemin SVG fermé (M L H V C S Q T Z, sans arc). */
export function path(d: string): Primitive {
  return { kind: 'path', d };
}

/** Étoile à `branches` pointes (rayon extérieur R, intérieur r), la première pointe en haut. */
export function star(cx: number, cy: number, R: number, r: number, branches = 5): Primitive {
  const points: [number, number][] = [];
  for (let i = 0; i < branches * 2; i += 1) {
    const radius = i % 2 === 0 ? R : r;
    const angle = (Math.PI / branches) * i - Math.PI / 2;
    points.push([round2(cx + radius * Math.cos(angle)), round2(cy + radius * Math.sin(angle))]);
  }
  return { kind: 'polygon', points };
}

/** `count` cercles de rayon `r` répartis à `distance` du centre (pétales d'une fleur). */
export function ring(cx: number, cy: number, distance: number, r: number, count = 5): Primitive[] {
  const shapes: Primitive[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    shapes.push(circle(round2(cx + distance * Math.cos(angle)), round2(cy + distance * Math.sin(angle)), r));
  }
  return shapes;
}

/** Chemin d'encre d'un petit rond (œil, poignée, grain de sable) : à passer à `ink`, souvent `filled`. */
export function dot(cx: number, cy: number, r: number): string {
  return `M${round2(cx - r)} ${cy} a${r} ${r} 0 1 0 ${round2(r * 2)} 0 a${r} ${r} 0 1 0 ${round2(-r * 2)} 0 Z`;
}

/** Chemin d'encre de `count` rayons autour d'un centre, du rayon `from` au rayon `to` (soleil). */
export function rays(cx: number, cy: number, from: number, to: number, count = 12): string {
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const angle = (2 * Math.PI * i) / count;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    d += `M${round2(cx + from * cos)} ${round2(cy + from * sin)} L${round2(cx + to * cos)} ${round2(cy + to * sin)} `;
  }
  return d.trim();
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface ZoneOptions {
  life?: LifeAnimation;
  pair?: string;
  differentFrom?: string[];
  with?: string;
  clip?: Primitive[];
  motif?: Motif[];
  flat?: true;
}

export function zone(
  id: string,
  shape: Primitive[],
  anchor: { x: number; y: number },
  detail: Detail | 4,
  palette: Color[],
  options: ZoneOptions = {},
): ZoneLayer {
  return { kind: 'zone', id, shape, anchor, detail, palette, ...options };
}

/** Morceau d'une case trop petit pour un code (bec, pattes, oreilles) : peint avec `mother`, de la même couleur. */
export function deco(
  id: string,
  shape: Primitive[],
  mother: string,
  anchor: { x: number; y: number },
  options: Pick<ZoneOptions, 'life' | 'motif' | 'clip'> = {},
): ZoneLayer {
  return { kind: 'zone', id, shape, anchor, detail: 4, palette: [], with: mother, ...options };
}

/** Toutes les couleurs, la naturelle d'abord, sauf celles citées ensuite. */
export function any(natural: Color, ...except: Color[]): Color[] {
  return [natural, ...COLORS.filter((c) => c !== natural && !except.includes(c))];
}

/** Œil rond : blanc, pupille et deux reflets. (dx, dy) : direction du regard. */
export function eye(x: number, y: number, r: number, dx = 0, dy = 0): Layer[] {
  const px = x + dx;
  const py = y + dy;
  return [
    blank([circle(x, y, r)], 1, { thin: true }),
    ink(dot(px, py, round2(r * 0.64)), 1, { filled: true }),
    ink(dot(round2(px - r * 0.2), round2(py - r * 0.24), round2(r * 0.23)) + dot(round2(px + r * 0.22), round2(py + r * 0.22), round2(r * 0.1)), 1, {
      filled: true,
      white: true,
    }),
  ];
}

/** Symétrique d'un chemin (commandes absolues M L H V C Q Z) par rapport à la verticale x = axis. */
export function mirror(d: string, axis = 50): string {
  return remap(d, (x, y) => [2 * axis - x, y]);
}

/** Chemin (commandes absolues M L H V C Q Z) agrandi de `scale`, puis déplacé en (dx, dy). */
export function place(d: string, dx: number, dy: number, scale = 1): string {
  return remap(d, (x, y) => [x * scale + dx, y * scale + dy]);
}

function remap(d: string, move: (x: number, y: number) => [number, number]): string {
  if (/[^MLHVCQZ\d\s.,-]/.test(d)) throw new Error(`chemin absolu en M L H V C Q Z attendu : ${d}`);
  return d.replace(/([MLHVCQZ])([^MLHVCQZ]*)/g, (_, command: string, args: string) => {
    const values = (args.match(/-?[\d.]+/g) ?? []).map(Number);
    if (command === 'H') return `H${values.map((x) => round2(move(x, 0)[0])).join(' ')} `;
    if (command === 'V') return `V${values.map((y) => round2(move(0, y)[1])).join(' ')} `;
    const points: string[] = [];
    for (let i = 0; i + 1 < values.length; i += 2) points.push(move(values[i] as number, values[i + 1] as number).map(round2).join(' '));
    return `${command}${points.join(' ')} `;
  });
}

export interface BlankOptions {
  life?: LifeAnimation;
  endOnly?: true;
  thin?: true;
}

export function blank(shape: Primitive[], detail: Detail = 1, options: BlankOptions = {}): BlankLayer {
  return {
    kind: 'blank',
    shape,
    detail,
    ...(options.life !== undefined ? { life: options.life } : {}),
    ...(options.endOnly !== undefined ? { endOnly: options.endOnly } : {}),
    ...(options.thin !== undefined ? { thin: options.thin } : {}),
  };
}

export interface InkOptions {
  filled?: true;
  white?: true;
  thin?: true;
  life?: LifeAnimation;
  endOnly?: true;
}

export function ink(d: string, detail: Detail = 1, options: InkOptions = {}): InkLayer {
  return {
    kind: 'ink',
    d,
    detail,
    ...(options.filled !== undefined ? { filled: options.filled } : {}),
    ...(options.white !== undefined ? { white: options.white } : {}),
    ...(options.thin !== undefined ? { thin: options.thin } : {}),
    ...(options.life !== undefined ? { life: options.life } : {}),
    ...(options.endOnly !== undefined ? { endOnly: options.endOnly } : {}),
  };
}
