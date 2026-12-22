// Géométrie de la carte : position des niveaux, tracé du chemin, découpage en mondes, mise à l'échelle.
// Tout est pur (aucun DOM) pour être testé sans navigateur ; les coordonnées sont en pixels CSS.
/**
 * Largeur de référence de la carte. Le décor est une image (art/carte) rendue une fois pour cette largeur : tout
 * l'écran (niveaux, avatar, décor) est ensuite mis à l'échelle ensemble, jamais étiré.
 */
export const MAP_WIDTH = 412;
export const NODE_SIZE = 80;
/** Écart vertical moyen entre deux niveaux ; il varie de ±SPACING_JITTER d'un niveau à l'autre. */
export const SPACING = 168;
export const SPACING_JITTER = 0.15;
/** Écart plus grand autour d'une frontière, pour laisser la place au passage (pont, ponton, col). */
export const BORDER_SPACING = 224;
/** Du dernier niveau de la montagne (au sommet) au premier des nuages : le sommet, du ciel, l'échelle. */
export const SUMMIT_SPACING = 440;
/** Resserrement du chemin en montagne : au sommet, ses virages sont MOUNTAIN_NARROWING fois moins larges. */
const MOUNTAIN_NARROWING = 0.55;
/** Hauteur de la pointe du sommet au-dessus du dernier niveau de la montagne. */
export const SUMMIT_RISE = 150;
export const TOP_PAD = 120;
export const BOTTOM_PAD = 140;
/** Largeur visible du chemin (bordure comprise) : un sentier, plus étroit que les niveaux posés dessus. */
export const PATH_WIDTH = 38;
/** Fin du parcours (hors montagne) : le chemin monte encore END_RISE au-dessus du dernier niveau, jusqu'à sa
 * destination, et END_ROOM laisse la place, au-dessus, au lieu qui l'accueille (château de nuages…). */
export const END_RISE = 190;
export const END_ROOM = 250;

/** Nombre de niveaux d'un monde avant de changer d'univers : 16 de compétence + 4 de raisonnement (docs/specs/JEUX-LOGIQUE.md). */
export const LEVELS_PER_WORLD = 20;

export type WorldId = 'forest' | 'sea' | 'mountain' | 'clouds';
/** Ordre des mondes ; au-delà du dernier, on reboucle. */
export const WORLD_ORDER: readonly WorldId[] = ['forest', 'sea', 'mountain', 'clouds'];

export interface Point {
  x: number;
  y: number;
}

export function trackHeightFor(count: number): number {
  // Parcours qui s'achève en montagne : de la place au-dessus du dernier niveau pour le sommet et le ciel.
  // Ailleurs, le chemin mène à une destination : de la place pour elle au-dessus du dernier niveau.
  const extra = count === 0 ? 0 : isMountainLevel(count - 1) ? SUMMIT_RISE + 70 : END_RISE + END_ROOM - TOP_PAD;
  return TOP_PAD + extra + BOTTOM_PAD + nodeRise(Math.max(0, count - 1));
}

/** Demi-hauteur de la bande frontière (rivière, plage, crête), et demi-longueur du passage rectiligne. */
export const BORDER_HALF = 30;
export const PASSAGE_HALF = 44;

/** Hasard déterministe indexé (sans état) : même carte à chaque visite, quel que soit l'ordre des appels. */
export function hash01(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Écart vertical entre le niveau `i` et le suivant. */
function gapAfter(i: number): number {
  if ((i + 1) % LEVELS_PER_WORLD === 0) return isMountainLevel(i) ? SUMMIT_SPACING : BORDER_SPACING;
  return Math.round(SPACING * (1 - SPACING_JITTER + hash01(i * 7 + 4) * 2 * SPACING_JITTER));
}

const riseCache: number[] = [0];

/** Hauteur du niveau `index` au-dessus du niveau 0, indépendante du nombre de niveaux. */
function nodeRise(index: number): number {
  while (riseCache.length <= index) {
    const i = riseCache.length - 1;
    riseCache.push((riseCache[i] as number) + gapAfter(i));
  }
  return riseCache[index] as number;
}

/** Motifs de 4 niveaux, en fraction de largeur : c'est leur enchaînement qui fait varier les angles. */
const MOTIFS: readonly (readonly number[])[] = [
  [0.28, 0.72, 0.3, 0.7], // zigzag serré
  [0.24, 0.4, 0.58, 0.76], // longue traversée en diagonale
  [0.5, 0.76, 0.66, 0.34], // grand virage
  [0.36, 0.64, 0.74, 0.46], // vague
];
const MOTIF_LEN = 4;

const xCache: number[] = [];

/** Abscisse du passage entre le monde `worldIndex - 1` et `worldIndex`, en fraction de largeur. */
function bridgeFraction(worldIndex: number): number {
  return 0.38 + hash01(worldIndex * 31 + 7) * 0.24;
}

/** Les deux niveaux qui encadrent un passage s'alignent sur lui : on y arrive tout droit. */
function bridgeWorldAt(index: number): number | null {
  const k = index % LEVELS_PER_WORLD;
  if (k === 0 && index > 0) return worldIndexForLevel(index);
  if (k === LEVELS_PER_WORLD - 1) return worldIndexForLevel(index) + 1;
  return null;
}

/** Abscisse (fraction de largeur) du niveau `index`, indépendante du nombre de niveaux. */
function xFraction(index: number): number {
  while (xCache.length <= index) {
    const i = xCache.length;
    const block = Math.floor(i / MOTIF_LEN);
    // Motif du bloc : tiré au hasard, jamais deux fois le même d'affilée ; miroir gauche/droite aléatoire.
    let m = Math.floor(hash01(block * 101 + 3) * MOTIFS.length);
    const prev = block > 0 ? Math.floor(hash01((block - 1) * 101 + 3) * MOTIFS.length) : -1;
    if (m === prev) m = (m + 1) % MOTIFS.length;
    const mirror = hash01(block * 53 + 11) < 0.5;
    const base = (MOTIFS[m] as readonly number[])[i % MOTIF_LEN] as number;
    const jitter = (hash01(i * 17 + 1) - 0.5) * 0.08;
    const bridgeWorld = bridgeWorldAt(i);
    let x = (mirror ? 1 - base : base) + jitter;
    if (isMountainLevel(i)) {
      // Montagne : le chemin serpente de moins en moins large en montant, jusqu'à la pointe.
      const f = (i % LEVELS_PER_WORLD) / (LEVELS_PER_WORLD - 1);
      x = 0.5 + (x - 0.5) * (1 - MOUNTAIN_NARROWING * f);
    }
    xCache.push(bridgeWorld !== null ? bridgeFraction(bridgeWorld) : x);
  }
  return xCache[index] as number;
}

function isMountainLevel(index: number): boolean {
  return worldIdAt(worldIndexForLevel(index)) === 'mountain';
}

/** Niveau 0 en bas ; le chemin monte en enchaînant zigzags, traversées et virages. */
export function nodePosition(index: number, count: number, width: number): Point {
  const height = trackHeightFor(count);
  return {
    x: xFraction(index) * width,
    y: height - BOTTOM_PAD - nodeRise(index),
  };
}

export function worldIdAt(worldIndex: number): WorldId {
  return WORLD_ORDER[worldIndex % WORLD_ORDER.length] as WorldId;
}

export function worldIndexForLevel(levelIndex: number): number {
  return Math.floor(levelIndex / LEVELS_PER_WORLD);
}

/** Ordonnée de la frontière sous le monde `worldIndex` (≥ 1) : à mi-chemin entre deux niveaux. */
function boundaryY(worldIndex: number, count: number): number {
  const first = worldIndex * LEVELS_PER_WORLD;
  return trackHeightFor(count) - BOTTOM_PAD - (nodeRise(first - 1) + nodeRise(first)) / 2;
}

/**
 * Manière de passer d'un monde à l'autre, selon le monde d'arrivée :
 * un ponton qui avance dans la mer, un col rocheux vers la montagne, le sommet qui perce la mer de
 * nuages vers le ciel, un pont sur la rivière vers la forêt.
 */
export type PassageKind = 'pier' | 'pass' | 'summit' | 'bridge';

export const PASSAGE_BY_WORLD: Record<WorldId, PassageKind> = {
  sea: 'pier',
  mountain: 'pass',
  clouds: 'summit',
  forest: 'bridge',
};

export interface Passage {
  /** Monde auquel le passage donne accès. */
  worldIndex: number;
  world: WorldId;
  kind: PassageKind;
  x: number;
  y: number;
}

/** Un passage par frontière entre deux mondes, là où le chemin la franchit. */
export function passages(count: number, width: number): Passage[] {
  const out: Passage[] = [];
  for (let w = 1; w * LEVELS_PER_WORLD < count; w += 1) {
    const world = worldIdAt(w);
    out.push({
      worldIndex: w,
      world,
      kind: PASSAGE_BY_WORLD[world],
      x: bridgeFraction(w) * width,
      y: boundaryY(w, count),
    });
  }
  return out;
}

export interface Route {
  /** Points de passage de la courbe lisse (niveaux, virages, extrémités du pont…). */
  points: Point[];
  /** Indice, dans `points`, du point de chaque niveau. */
  nodeAt: number[];
}

/**
 * Tracé complet : entre deux niveaux proches en abscisse, un virage vient parfois bomber le chemin ;
 * à chaque frontière, deux points alignés rendent le passage (pont, ponton, col) parfaitement droit.
 */
export function buildRoute(count: number, width: number): Route {
  if (count === 0) return { points: [], nodeAt: [] };
  const height = trackHeightFor(count);
  const points: Point[] = [];
  const nodeAt: number[] = [];
  const first = nodePosition(0, count, width);
  points.push({ x: first.x, y: height + 20 });
  for (let i = 0; i < count; i += 1) {
    const a = nodePosition(i, count, width);
    nodeAt.push(points.length);
    points.push(a);
    if (i === count - 1) break;
    const b = nodePosition(i + 1, count, width);
    if ((i + 1) % LEVELS_PER_WORLD === 0) {
      const w = worldIndexForLevel(i + 1);
      const y = boundaryY(w, count);
      points.push({ x: a.x, y: y + PASSAGE_HALF }, { x: a.x, y: y - PASSAGE_HALF });
      continue;
    }
    const dx = Math.abs(b.x - a.x) / width;
    if (dx < 0.22 && hash01(i * 13 + 5) < 0.55) {
      // Virage : le milieu est poussé du côté où il y a le plus de place.
      const mid = (a.x + b.x) / 2 / width;
      const side = mid < 0.5 ? 1 : -1;
      const bulge = 0.16 + hash01(i * 29 + 2) * 0.08;
      const x = Math.min(0.88, Math.max(0.12, mid + side * bulge));
      points.push({ x: x * width, y: (a.y + b.y) / 2 });
    }
  }
  const last = points[points.length - 1] as Point;
  if (isMountainLevel(count - 1)) {
    // Le parcours s'arrête au sommet : le chemin grimpe tout droit jusqu'à la pointe, puis sort
    // (masqué au-dessus de la pointe, dans le ciel).
    points.push({ x: last.x, y: last.y - SUMMIT_RISE / 2 }, { x: last.x, y: -20 });
  } else {
    // Le chemin ne sort pas de la carte : il monte jusqu'à sa destination, un peu vers le milieu.
    const end = trackEnd(count, width);
    points.push({ x: (last.x * 2 + end.x) / 3, y: last.y - END_RISE * 0.55 }, end);
  }
  return { points, nodeAt };
}

/**
 * Bout du chemin : la destination du parcours, au-dessus du dernier niveau (hors montagne, où le chemin
 * finit à la pointe du sommet). C'est là que le monde du dernier niveau dessine son lieu d'arrivée.
 */
export function trackEnd(count: number, width: number): Point {
  const last = nodePosition(Math.max(0, count - 1), count, width);
  return { x: last.x + (width / 2 - last.x) * 0.5, y: last.y - END_RISE };
}

/** Points de passage du chemin : il entre par le bas de l'écran et ressort par le haut. */
export function pathWaypoints(count: number, width: number): Point[] {
  return buildRoute(count, width).points;
}

/** Segment de Catmull-Rom (tension 0,5) converti en courbe de Bézier cubique. */
function bezierControls(p0: Point, p1: Point, p2: Point, p3: Point): [Point, Point] {
  return [
    { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
    { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
  ];
}

function segmentAt(points: Point[], i: number): [Point, Point, Point, Point] {
  const p1 = points[i] as Point;
  const p2 = points[i + 1] as Point;
  const p0 = points[i - 1] ?? p1;
  const p3 = points[i + 2] ?? p2;
  const [c1, c2] = bezierControls(p0, p1, p2, p3);
  return [p1, c1, c2, p2];
}

/** Attribut `d` SVG d'une courbe lisse passant par tous les points. */
export function smoothPathD(points: Point[]): string {
  if (points.length < 2) return '';
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = `M ${r((points[0] as Point).x)} ${r((points[0] as Point).y)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [, c1, c2, p2] = segmentAt(points, i);
    d += ` C ${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(p2.x)} ${r(p2.y)}`;
  }
  return d;
}

/** Point à la fraction `t` (0…1) du segment `i` de la courbe lisse (entre `points[i]` et `points[i + 1]`). */
export function pointOnSegment(points: Point[], i: number, t: number): Point {
  const [a, b, c, d] = segmentAt(points, i);
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}

/** Point à la fraction `t` (0…1), en longueur parcourue, du trajet entre le niveau `from` et le suivant. */
export function pointBetweenNodes(route: Route, from: number, t: number): Point {
  const start = route.nodeAt[from] as number;
  const end = route.nodeAt[from + 1] ?? start;
  const samples: Point[] = [];
  for (let i = start; i < end; i += 1) {
    for (let s = 0; s < 16; s += 1) samples.push(pointOnSegment(route.points, i, s / 16));
  }
  samples.push(route.points[end] as Point);
  const lengths = [0];
  for (let i = 1; i < samples.length; i += 1) {
    const p = samples[i] as Point;
    const q = samples[i - 1] as Point;
    lengths.push((lengths[i - 1] as number) + Math.hypot(p.x - q.x, p.y - q.y));
  }
  const target = Math.max(0, Math.min(1, t)) * (lengths[lengths.length - 1] as number);
  const k = Math.max(
    1,
    lengths.findIndex((l) => l >= target),
  );
  const l0 = lengths[k - 1] as number;
  const l1 = lengths[k] as number;
  const f = l1 > l0 ? (target - l0) / (l1 - l0) : 0;
  const a = samples[k - 1] as Point;
  const b = samples[k] ?? a;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

/** Échantillonne la courbe lisse (pour tenir le décor à distance du chemin). */
export function samplePath(points: Point[], stepsPerSegment = 12): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    for (let s = 0; s < stepsPerSegment; s += 1) out.push(pointOnSegment(points, i, s / stepsPerSegment));
  }
  if (points.length > 0) out.push(points[points.length - 1] as Point);
  return out;
}

export interface WorldBand {
  worldIndex: number;
  world: WorldId;
  /** Bord haut (y plus petit) et bas de la bande, en px. */
  top: number;
  bottom: number;
}

/** Bandes verticales des mondes ; la frontière passe à mi-chemin entre deux niveaux. */
export function worldBands(count: number): WorldBand[] {
  if (count === 0) return [];
  const height = trackHeightFor(count);
  const worldCount = worldIndexForLevel(count - 1) + 1;
  const bands: WorldBand[] = [];
  for (let w = 0; w < worldCount; w += 1) {
    const bottom = w === 0 ? height : boundaryY(w, count);
    const top = w === worldCount - 1 ? 0 : boundaryY(w + 1, count);
    bands.push({ worldIndex: w, world: worldIdAt(w), top, bottom });
  }
  return bands;
}

/**
 * Panneau d'entrée d'un monde : à côté du premier niveau pour le premier monde,
 * sinon sur la berge d'arrivée, juste à côté du pont, du côté où il y a de la place.
 */
export function signPosition(band: WorldBand, width: number, count: number): Point {
  if (band.worldIndex === 0) {
    const first = nodePosition(0, count, width);
    return {
      x: first.x + (first.x < width / 2 ? 84 : -84),
      y: trackHeightFor(count) - 56,
    };
  }
  const x = bridgeFraction(band.worldIndex) * width;
  return {
    x: x + (x < width / 2 ? 80 : -80),
    y: band.bottom - BORDER_HALF - 12,
  };
}

/** Échelle de la carte affichée sur `width` pixels. */
export function mapScale(width: number): number {
  return width / MAP_WIDTH;
}

/** Taille d'un niveau à cette échelle : jamais trop petite pour un doigt d'enfant, ni démesurée sur tablette. */
export function nodeSizeAt(scale: number): number {
  return Math.round(NODE_SIZE * Math.min(1.5, Math.max(0.9, scale)));
}
