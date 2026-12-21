// Tailles des feuilles de l'écran de choix et du frigo (docs/specs/COLORIAGE.md §2.2, §2.5). Logique pure.
import type { Box } from './useBox';

export const CHOICE_GAP = 14;
export const FRIDGE_GAP = 10;
const CHOICE_MIN = 128;

/** Portrait : une grande feuille, deux petites dessous. Paysage : trois feuilles égales. Cadre compris. */
export function choiceSizes({ width, height }: Box): { wide: boolean; big: number; small: number } {
  if (width > height) {
    const side = Math.max(CHOICE_MIN, Math.floor(Math.min((width - 2 * CHOICE_GAP) / 3, height)));
    return { wide: true, big: side, small: side };
  }
  const small = Math.max(CHOICE_MIN, Math.floor(Math.min((width - CHOICE_GAP) / 2, (height - 2 * CHOICE_GAP) / 3)));
  return { wide: false, big: 2 * small + CHOICE_GAP, small };
}

/** Porte du frigo : 3 colonnes × 4 rangées de tuiles carrées, sans défilement. */
export function fridgeTile({ width, height }: Box): number {
  return Math.max(56, Math.floor(Math.min((width - 2 * FRIDGE_GAP) / 3, (height - 3 * FRIDGE_GAP) / 4)));
}
