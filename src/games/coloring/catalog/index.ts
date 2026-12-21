// Catalogue des dessins (docs/specs/COLORIAGE.md §4.3). Ajouter un dessin : voir §4.5.
import type { Drawing } from '../model';
import { garden } from './archive/garden';
import { sea } from './archive/sea';
import { space } from './archive/space';
import { boat } from './boat';
import { butterfly } from './butterfly';
import { car } from './car';
import { castle } from './castle';
import { cat } from './cat';
import { fish } from './fish';
import { flowers } from './flowers';
import { house } from './house';
import { owl } from './owl';
import { robot } from './robot';
import { rocket } from './rocket';
import { snail } from './snail';
import { snowman } from './snowman';
import { tree } from './tree';
import { turtle } from './turtle';
import { ufo } from './ufo';
import { unicorn } from './unicorn';
import { whale } from './whale';

/** Les dessins proposés. Le premier sert de tutoriel. */
export const DRAWINGS: Drawing[] = [
  house, owl, snail, fish, unicorn, castle, butterfly, cat, rocket, turtle, whale, flowers, car, ufo, boat, robot, snowman, tree,
];

/** Anciens dessins, plus jamais proposés : gardés pour le frigo et les coloriages commencés avant la refonte. */
export const ARCHIVED: Drawing[] = [garden, sea, space];

export function findDrawing(id: string): Drawing | undefined {
  return DRAWINGS.find((d) => d.id === id) ?? ARCHIVED.find((d) => d.id === id);
}
