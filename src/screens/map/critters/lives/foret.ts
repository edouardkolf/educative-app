// Vie permanente : foret.
import type { Life } from '../actor';
import { breathe, hop, stroll } from './common';

export const FOREST: Record<string, Life> = {
  lapin: (a) => stroll(a, { idle: breathe(), gait: hop(), speed: 62 }),
  renard: (a) => a.loop(breathe(), 6),
  herisson: (a) => a.loop(breathe(), 6),
  faon: (a) => a.loop(breathe(), 6),
  ecureuil: (a) => a.loop(breathe(), 6),
  chouette: (a) => a.loop(breathe(), 6),
  cane: (a) => a.loop(breathe(), 6),
  grenouille: (a) => a.loop(breathe(), 6),
  porte: (a) => a.loop(breathe(), 6),
  balancoire: (a) => a.loop(breathe(), 6),
};
