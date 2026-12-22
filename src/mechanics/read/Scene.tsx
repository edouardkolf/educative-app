// Dessine une scène « Lis et montre » : un petit diorama (ciel, pré) avec un support (table, chaise, boîte,
// lit, arbre) et un sujet (1 ou 3 exemplaires) posé selon une relation spatiale (sur, sous, à côté, devant —
// voir ANCHOR_RELATIONS). Chaque position doit se distinguer sans ambiguïté des autres, à 140 px.
import type { AnchorId, Relation } from '../../engine/types';
import bedUrl from '../../ui/icons/relief/read-bed.webp';
import boxUrl from '../../ui/icons/relief/read-box.webp';
import chairUrl from '../../ui/icons/relief/read-chair.webp';
import tableUrl from '../../ui/icons/relief/read-table.webp';
import { emojiUrl } from '../../ui/emoji';
import type { Placement, Scene as SceneData } from './types';

/** Un exemplaire du sujet : centre horizontal, hauteur de son point d'appui, taille. */
interface Slot {
  x: number;
  y: number;
  size: number;
}

/** Hauteur du sol sous les pieds des meubles, dans le repère 100 × 100 de la scène. */
const FLOOR = 86;
/** « Devant » : sol plus proche de l'enfant, donc plus bas. */
const FRONT = 97;
const SIZE = 31;

// Meubles de face (art/icones/pictos/read-*.svg), dessinés dans ce même repère sur le cadre 14..86 × 18..90.
const FURNITURE: Record<Exclude<AnchorId, 'tree'>, string> = {
  table: tableUrl,
  chair: chairUrl,
  box: boxUrl,
  bed: bedUrl,
};

/** Point d'appui « sur » chaque meuble : plateau, assise, couvercle, matelas. */
const ON: Record<Exclude<AnchorId, 'tree'>, { x: number; y: number }> = {
  table: { x: 50, y: 53 },
  chair: { x: 50, y: 63 },
  box: { x: 50, y: 54 },
  bed: { x: 57, y: 63 },
};

/** « À côté » : le support se range à gauche pour laisser un vrai vide entre lui et le sujet. */
const BESIDE_SHIFT = -17;

// Marge transparente sous le dessin (fraction de l'image), pour que chaque sujet touche vraiment son appui.
const BOTTOM_MARGIN: Record<string, number> = {
  '🐱': 0.098, '🎩': 0.094, '🐟': 0.156, '🐞': 0.054, '⛸️': 0.054, '🐷': 0.058,
  '🐌': 0.058, '🐻': 0.067, '🐢': 0.062, '🐝': 0.049, '🐓': 0.045, '🦆': 0.018, '🎂': 0.009,
};

// 3 exemplaires : alignés, ou en petit triangle (2 devant, 1 derrière) quand ils sont à côté du support.
const CLUSTER = [
  { dx: 0, dy: -15 },
  { dx: -8, dy: 2 },
  { dx: 8, dy: 2 },
];

function slotsFor(anchor: AnchorId, relation: Relation, count: 1 | 3): Slot[] {
  const row = (x: number, y: number, size: number, groupSize: number, spacing: number): Slot[] =>
    count === 1 ? [{ x, y, size }] : [-1, 0, 1].map((i) => ({ x: x + i * spacing, y, size: groupSize }));

  switch (relation) {
    case 'on': {
      if (anchor === 'tree') return [];
      return row(ON[anchor].x, ON[anchor].y, anchor === 'chair' ? 28 : SIZE, anchor === 'chair' ? 17 : 20, 14.5);
    }
    case 'under':
      return row(50, FLOOR, 28, 18, 14);
    case 'in-front':
      return row(50, FRONT, 34, 23, 20);
    case 'beside':
      return count === 1
        ? [{ x: 83, y: 89, size: SIZE }]
        : CLUSTER.map((o) => ({ x: 81.5 + o.dx, y: 89 + o.dy, size: 19 }));
  }
}

/** Ombre au sol (ou sur le meuble) : c'est elle qui dit où l'objet est posé. */
function GroundShadow({ x, y, width }: { x: number; y: number; width: number }) {
  return <ellipse cx={x} cy={y} rx={width / 2} ry={Math.max(1.6, width / 11)} class="rd-shadow" />;
}

function Picture({ href, x, y, size }: { href: string; x: number; y: number; size: number }) {
  return <image href={href} x={x} y={y} width={size} height={size} class="rd-emoji" aria-hidden="true" />;
}

function Support({ anchor, shift }: { anchor: AnchorId; shift: number }) {
  if (anchor === 'tree') {
    const size = 64;
    return (
      <g>
        <GroundShadow x={50 + shift} y={FLOOR} width={34} />
        <Picture href={emojiUrl('🌳')} x={50 + shift - size / 2} y={FLOOR - size * 0.969} size={size} />
      </g>
    );
  }
  return (
    <g>
      <GroundShadow x={50 + shift} y={FLOOR} width={anchor === 'box' ? 58 : 66} />
      <Picture href={FURNITURE[anchor]} x={14 + shift} y={18} size={72} />
    </g>
  );
}

/** Hauteur visible de la scène : en mode compact (2 phrases empilées), moins de ciel pour des objets plus grands. */
const VIEWBOX = '0 20 100 81';
const COMPACT_VIEWBOX = '0 22 100 78';

/** Une mini-scène (un support + son sujet), pour un placement. */
function PlacementScene({ placement, compact }: { placement: Placement; compact: boolean }) {
  const { emoji, count, relation, anchor } = placement;
  const slots = slotsFor(anchor, relation, count);
  const margin = BOTTOM_MARGIN[emoji] ?? 0.035;
  return (
    <svg viewBox={compact ? COMPACT_VIEWBOX : VIEWBOX} class="rd-scene" preserveAspectRatio="xMidYMid meet">
      {/* Ciel et pré débordent largement le viewBox : ils remplissent la fenêtre quelle que soit sa forme. */}
      <rect x={-200} y={-200} width={500} height={500} class="rd-sky" />
      <path d="M-200 76 Q-60 70 0 76 Q30 70 55 75 T100 74 Q180 70 300 76 V300 H-200 Z" class="rd-ground" />
      <Support anchor={anchor} shift={relation === 'beside' ? BESIDE_SHIFT : 0} />
      {slots.map((slot, i) => (
        <g key={i}>
          <GroundShadow x={slot.x} y={slot.y} width={slot.size * 0.8} />
          <Picture
            href={emojiUrl(emoji)}
            x={slot.x - slot.size / 2}
            y={slot.y - slot.size * (1 - margin)}
            size={slot.size}
          />
        </g>
      ))}
    </svg>
  );
}

/** Une scène complète : 1 placement = une fenêtre pleine carte ; 2 placements = deux fenêtres l'une au-dessus
 * de l'autre, chacune recadrée pour rester lisible. */
export function Scene({ scene }: { scene: SceneData }) {
  const split = scene.placements.length > 1;
  return (
    <div class="rd-scene-frame">
      {scene.placements.map((placement, i) => (
        <div class="rd-window" key={i}>
          <PlacementScene placement={placement} compact={split} />
        </div>
      ))}
    </div>
  );
}
