// Vie permanente : nuages.
import type { Life } from '../actor';
import { breathe } from './common';

export const CLOUDS: Record<string, Life> = {
  oiseau: (a) => a.loop(breathe(), 6),
  licorne: (a) => a.loop(breathe(), 6),
  ballon: (a) => a.loop(breathe(), 6),
  avion: (a) => a.loop(breathe(), 6),
  fusee: (a) => a.loop(breathe(), 6),
  soleil: (a) => a.loop(breathe(), 6),
  lune: (a) => a.loop(breathe(), 6),
  cerfvolant: (a) => a.loop(breathe(), 6),
};
