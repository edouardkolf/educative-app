// CONTRAT (local au coloriage) — modèle d'un dessin (docs/specs/COLORIAGE.md §4.1).
// Repère 100 × 100, origine en haut à gauche, comme les figures du constructeur.
import type { Color, Shape } from '../../engine/types';
import type { EndAnimation } from '../../mechanics/builder/figures';
import type { ColoringTier } from '../../storage/colorings';

export type Primitive =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number } // (x, y) = coin haut-gauche
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'polygon'; points: [number, number][] } // triangles, toits, étoiles
  // Forme libre (collines, buissons, algues) : un chemin SVG fermé, en commandes M L H V C S Q T Z
  // (absolues ou relatives, pas d'arc). Le tap et les règles du §4.2 l'aplatissent en polygone.
  | { kind: 'path'; d: string };

export type Detail = 1 | 2 | 3;
export type LifeAnimation = 'pulse' | 'drift' | 'bob' | 'sway' | 'twinkle';

/** Ton d'un motif : dérivé de la couleur posée (`dark`, `light`), ou fixe (blanc, rose des joues, doré). */
export type Tone = 'dark' | 'light' | 'white' | 'blush' | 'gold';

/** Détail révélé quand la case est peinte (écailles, veines, pois) : jamais tapable, découpé par la case. */
export interface Motif {
  d: string;
  tone: Tone;
  /** Épaisseur du trait, en unités du dessin. Absente : le tracé est rempli. */
  width?: number;
  opacity?: number;
}

interface LayerBase {
  /** Union : nuage = ellipse + cercles ; contour extérieur seul (trait, puis remplissage par-dessus). */
  shape: Primitive[];
  /** Mouvement quand le dessin prend vie. */
  life?: LifeAnimation;
}

export interface ZoneLayer extends LayerBase {
  kind: 'zone';
  /** Stable : clé des enregistrements. Ne jamais renommer une case publiée. */
  id: string;
  /** À partir de ce niveau de détail, la case porte son propre code. 4 : jamais (bec, pattes : voir `deco`). */
  detail: Detail | 4;
  /**
   * Case mère : sous le niveau `detail`, la case se peint avec elle et de la même couleur. Réservé aux morceaux
   * trop petits pour un code. Sans `with`, la case est absente sous `detail` (dessins archivés).
   */
  with?: string;
  /** Centre du code magique. */
  anchor: { x: number; y: number };
  /** Couleurs possibles ; palette[0] = couleur naturelle. */
  palette: Color[];
  /** Cases jumelles, toujours de la même couleur (roues, fenêtres). */
  pair?: string;
  /** Voisines jamais de la même couleur (toit et ciel). */
  differentFrom?: string[];
  /** Découpe : la case s'arrête à cette silhouette (rayure d'un poisson, étage d'une voile). */
  clip?: Primitive[];
  motif?: Motif[];
  /** Grand fond (ciel, sol) : aplat sans ombre. */
  flat?: true;
}

/** Reste blanc (nuage, neige, œil). Occulte les calques du dessous. */
export interface BlankLayer extends LayerBase {
  kind: 'blank';
  detail: Detail;
  endOnly?: true;
  /** Contour fin (flocons, bulles, cœur de fleur). */
  thin?: true;
}

/** Trait d'encre (yeux, rayons, tirets) : jamais tapable, laisse passer le tap à la case du dessous. */
export interface InkLayer {
  kind: 'ink';
  d: string;
  detail: Detail;
  filled?: true;
  /** Rempli de blanc au lieu d'encre : le reflet d'un œil. */
  white?: true;
  /** Trait fin, pour les détails (croisillons, tuiles, rubans). */
  thin?: true;
  life?: LifeAnimation;
  endOnly?: true;
}

/** Ordre du tableau = ordre de peinture (fond d'abord). */
export type Layer = ZoneLayer | BlankLayer | InkLayer;

export interface Subject {
  endAnimation: EndAnimation;
  layers: Layer[];
}

export interface Drawing {
  id: string;
  background: Layer[];
  subjects: [Subject] | [Subject, Subject];
  foreground?: Layer[];
}

/** Symbole d'une case aux paliers 3 (forme) et 4 (face de dé). */
export type CodeSymbol = Shape | `dice-${1 | 2 | 3 | 4 | 5 | 6}`;

export const DETAIL_FOR_TIER: Record<ColoringTier, Detail> = { 1: 1, 2: 2, 3: 2, 4: 3 };
export const ZONES_PER_DETAIL: Record<Detail, [number, number]> = { 1: [6, 9], 2: [9, 13], 3: [12, 17] };
/** Disque du code, en unités (≥ 33 px au pire). */
export const ANCHOR_R = 5.5;
/** Entre deux ancres : 36 px au pire, le rayon tapable. */
export const MIN_ANCHOR_GAP = 12;
export const HIT_RADIUS_PX = 36;
export const WORST_DRAWING_PX = 300;
