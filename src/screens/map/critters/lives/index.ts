// Comportements permanents, un fichier par monde. Clé : la famille de l'animal.
import type { Life } from '../actor';
import { SEA } from './mer';
import { MOUNTAIN } from './montagne';
import { CLOUDS } from './nuages';
import { FOREST } from './foret';

export const LIVES: Record<string, Life> = { ...FOREST, ...SEA, ...MOUNTAIN, ...CLOUDS };
