// Vie permanente : montagne.
import type { Life } from '../actor';
import { breathe } from './common';

export const MOUNTAIN: Record<string, Life> = {
  vache: (a) => a.loop(breathe(), 6),
  mouton: (a) => a.loop(breathe(), 6),
  bouquetin: (a) => a.loop(breathe(), 6),
  marmotte: (a) => a.loop(breathe(), 6),
  aigle: (a) => a.loop(breathe(), 6),
  bonhomme: (a) => a.loop(breathe(), 6),
  chalet: (a) => a.loop(breathe(), 6),
  refuge: (a) => a.loop(breathe(), 6),
  luge: (a) => a.loop(breathe(), 6),
};
