// Vie permanente : mer.
import type { Life } from '../actor';
import { breathe } from './common';

export const SEA: Record<string, Life> = {
  crabe: (a) => a.loop(breathe(), 6),
  baleine: (a) => a.loop(breathe(), 6),
  dauphin: (a) => a.loop(breathe(), 6),
  tortue: (a) => a.loop(breathe(), 6),
  poisson: (a) => a.loop(breathe(), 6),
  poulpe: (a) => a.loop(breathe(), 6),
  mouette: (a) => a.loop(breathe(), 6),
  voilier: (a) => a.loop(breathe(), 6),
  pirate: (a) => a.loop(breathe(), 6),
  phare: (a) => a.loop(breathe(), 6),
  coffre: (a) => a.loop(breathe(), 6),
};
