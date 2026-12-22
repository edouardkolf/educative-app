// Taille des pièces à prendre : une seule échelle pour toute la manche (la taille fait partie de la
// réponse), la plus grande qui laisse tout tenir dans la place disponible. Pur, sans DOM.

/** Cible tactile minimale (§9 ARCHITECTURE.md). */
export const MIN_TARGET_PX = 72;
export const TRAY_GAP_PX = 8;
/** Marge autour d'une pièce dans sa zone tapable, tranche comprise. */
export const PIECE_PAD_PX = 14;

interface Size {
  w: number;
  h: number;
}

/** Hauteur occupée par les rangées (même remplissage que `flex-wrap`) à l'échelle donnée. */
export function packedHeight(pieces: readonly Size[], scale: number, width: number): number {
  let total = 0;
  let rowWidth = 0;
  let rowHeight = 0;
  for (const piece of pieces) {
    const w = Math.max(MIN_TARGET_PX, piece.w * scale + PIECE_PAD_PX);
    const h = Math.max(MIN_TARGET_PX, piece.h * scale + PIECE_PAD_PX);
    if (rowWidth > 0 && rowWidth + TRAY_GAP_PX + w > width) {
      total += rowHeight + TRAY_GAP_PX;
      rowWidth = 0;
      rowHeight = 0;
    }
    rowWidth += (rowWidth > 0 ? TRAY_GAP_PX : 0) + w;
    rowHeight = Math.max(rowHeight, h);
  }
  return total + rowHeight;
}

/** `maxScale` = l'échelle de la figure : une pièce n'est jamais plus grande que son creux. */
export function fitTrayScale(pieces: readonly Size[], width: number, height: number, maxScale: number): number {
  let scale = maxScale;
  while (scale > 0.5 && packedHeight(pieces, scale, width) > height) scale -= 0.05;
  return scale;
}
