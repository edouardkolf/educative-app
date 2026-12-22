// Qui est sur la carte : calques de chaque animal ou objet, mot dit au toucher, zone à toucher.
import data from '../decor/vivants.json';
import { hasImage, imageOf } from './images';

/** Un animal ou un objet posé sur la carte par art/carte (positions à la largeur de référence). */
export interface Critter {
  k: string;
  x: number;
  y: number;
  s: number;
  /** Retourné : il regarde de l'autre côté. */
  f?: number;
  banc?: [number, number, number][];
  agneau?: [number, number, number];
}
export interface Kid {
  image: string;
  x: number;
  y: number;
  s: number;
  flip?: boolean;
}
interface Role {
  /** Calques, du fond vers l'avant (« corps » par défaut). */
  layers?: string[];
  /** Mot dit quand on le touche. Les objets font seulement un bruit. */
  word?: string;
  /** Zone à toucher (gauche, haut, largeur, hauteur) quand l'image ne suffit pas. */
  hit?: [number, number, number, number];
}

const CAST: Record<string, Role> = {
  lapin: { word: 'lapin' }, renard: { word: 'renard' }, herisson: { word: 'hérisson' }, faon: { word: 'faon' },
  ecureuil: { word: 'écureuil' }, chouette: { word: 'chouette' }, cane: { word: 'canard' }, grenouille: { word: 'grenouille' },
  porte: {}, balancoire: {},
  crabe: { word: 'crabe' }, baleine: { word: 'baleine', layers: ['corps', 'jet'] }, dauphin: { word: 'dauphin', layers: ['corps', 'gerbe'] },
  tortue: { word: 'tortue' }, poisson: { word: 'poisson', layers: [] }, poulpe: { word: 'poulpe' }, mouette: { word: 'mouette' },
  voilier: {}, pirate: {}, phare: { layers: [], hit: [-28, -118, 56, 128] }, coffre: {},
  vache: { word: 'vache', layers: ['corps', 'cloche'] }, mouton: { word: 'mouton' }, bouquetin: { word: 'bouquetin' },
  marmotte: { word: 'marmotte' }, aigle: { word: 'aigle' }, bonhomme: { word: 'bonhomme de neige', layers: ['corps', 'tete', 'chapeau'] },
  chalet: {}, refuge: {}, luge: {},
  oiseau: { word: 'oiseau' }, licorne: { word: 'licorne' }, ballon: { layers: ['corps', 'passager'] }, avion: {}, fusee: {},
  soleil: { word: 'soleil', layers: ['rayons', 'corps'], hit: [-54, -54, 108, 88] }, lune: { word: 'lune' }, cerfvolant: { layers: ['queue', 'voile'] },
};
/** Zone à toucher : jamais plus petite qu'un doigt d'enfant. */
const MIN_HIT = 46;

export const CRITTERS = data as unknown as Critter[];

/** Famille : « vache0 » et « vache1 » jouent les mêmes gestes. */
export const familyOf = (kind: string): string => kind.replace(/\d$/, '');
export const wordOf = (kind: string): string | undefined => CAST[familyOf(kind)]?.word;
export const layersOf = (kind: string): string[] => (CAST[familyOf(kind)]?.layers ?? ['corps']).map((l) => `${kind}-${l}`);
/** Ombre d'une image. Retournée, elle a la sienne : la lumière vient toujours du même côté. */
export const shadowOf = (image: string, flip = false): string | null => {
  const name = `${image}-${flip ? 'ombref' : 'ombre'}`;
  return hasImage(name) ? name : null;
};
export const FAMILIES = Object.keys(CAST);

export function kidsOf(c: Critter): Kid[] {
  switch (familyOf(c.k)) {
    case 'cane':
      return [[34, 7], [52, -7], [47, 15]].map(([x, y]) => ({ image: 'caneton', x: x as number, y: y as number, s: 1 }));
    case 'mouton':
      return c.agneau ? [{ image: 'mouton', x: (c.agneau[0] / c.s) * (c.f ? -1 : 1), y: c.agneau[1] / c.s, s: 0.633 / c.s, flip: Boolean(c.agneau[2]) !== Boolean(c.f) }] : [];
    case 'poisson':
      return (c.banc ?? []).map(([x, y, s]) => ({ image: c.k, x: c.f ? -x : x, y, s }));
    case 'soleil':
      return [{ image: 'nuagesoleil', x: -6, y: 58, s: 1 }];
    default:
      return [];
  }
}

export function hitOf(c: Critter): [number, number, number, number] {
  const fixed = CAST[familyOf(c.k)]?.hit;
  if (fixed) return fixed;
  let [l, t, r, b] = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (name: string, x: number, y: number, s: number, flip: boolean) => {
    const { w, h, ax, ay } = imageOf(name);
    const left = flip ? ax - w : -ax;
    l = Math.min(l, x + left * s); r = Math.max(r, x + (left + w) * s);
    t = Math.min(t, y - ay * s); b = Math.max(b, y + (h - ay) * s);
  };
  layersOf(c.k).forEach((name) => add(name, 0, 0, 1, false));
  if (familyOf(c.k) !== 'soleil') kidsOf(c).forEach((k) => add(`${k.image}-corps`, k.x, k.y, k.s, Boolean(k.flip)));
  const padX = Math.max(0, (MIN_HIT - (r - l)) / 2);
  const padY = Math.max(0, (MIN_HIT - (b - t)) / 2);
  return [l - padX, t - padY, r - l + 2 * padX, b - t + 2 * padY];
}
