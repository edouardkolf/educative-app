// Mode « usage » de l'orthographe (jeu « Mots invariables » du hub) : retrouver le bon mot, parmi 4 mots
// de la liste tous bien écrits, d'après une phrase à trou ou une définition.
//
// Règle de contenu : chaque piège doit être impossible dans les trois phrases du mot (grammaire ou sens
// évident pour un CE1). Les mots interchangeables (adverbes entre eux, ceci/cela…) ne se piègent pas
// mutuellement ; les paires à confondre (dans/dedans, dessus/dessous, donc/dont, comme/comment) oui,
// quand les phrases les départagent sans discussion. Les définitions n'existent que pour les mots
// qu'un enfant de 7 ans peut définir simplement.
import type { WordId } from '../../engine/types';

export interface WordUsage {
  /** Trois mots de la liste qui ne vont dans aucune des phrases du mot (ni avec sa définition). */
  distractors: readonly [WordId, WordId, WordId];
  /** Définition courte, sans le mot ni ses pièges. */
  definition?: string;
}

export const WORD_USAGE: Record<WordId, WordUsage> = {
  apres: { distractors: ['cependant', 'aupres', 'dehors'], definition: 'Le contraire d’avant.' },
  aupres: { distractors: ['dans', 'car', 'bientot'], definition: 'Tout près de quelqu’un.' },
  aussi: { distractors: ['envers', 'dont', 'afin'], definition: 'En plus, également.' },
  aussitot: { distractors: ['chez', 'envers', 'car'], definition: 'Tout de suite, sans attendre.' },
  assez: { distractors: ['dans', 'aupres', 'devant'], definition: 'Juste ce qu’il faut.' },
  afin: { distractors: ['autour', 'chez', 'deja'], definition: 'Pour, dans le but de.' },
  aujourdhui: { distractors: ['dans', 'afin', 'comment'], definition: 'Le jour où nous sommes.' },
  autour: { distractors: ['afin', 'beaucoup', 'deja'], definition: 'Tout le tour de quelque chose.' },
  autant: { distractors: ['chez', 'donc', 'dehors'], definition: 'La même quantité.' },
  autrefois: { distractors: ['afin', 'envers', 'dont'], definition: 'Il y a très longtemps.' },
  alors: { distractors: ['chez', 'dans', 'cela'] },
  autrement: { distractors: ['aupres', 'dont', 'entre'], definition: 'D’une autre façon.' },
  avant: { distractors: ['dont', 'car', 'aussi'], definition: 'Le contraire d’après.' },
  avec: { distractors: ['bientot', 'alors', 'dehors'], definition: 'Le contraire de sans.' },
  beaucoup: { distractors: ['devant', 'depuis', 'car'], definition: 'Une grande quantité.' },
  bien: { distractors: ['chez', 'afin', 'durant'] },
  bientot: { distractors: ['aupres', 'dont', 'car'], definition: 'Dans peu de temps.' },
  car: { distractors: ['chez', 'depuis', 'envers'], definition: 'Parce que.' },
  ceci: { distractors: ['entre', 'car', 'depuis'] },
  cela: { distractors: ['durant', 'afin', 'chez'] },
  cependant: { distractors: ['devant', 'dessous', 'dont'], definition: 'Pourtant, mais.' },
  chez: { distractors: ['dans', 'ceci', 'aussitot'], definition: 'À la maison de quelqu’un.' },
  comme: { distractors: ['comment', 'donc', 'cela'] },
  comment: { distractors: ['ceci', 'car', 'entre'], definition: 'De quelle façon ?' },
  dans: { distractors: ['dedans', 'car', 'beaucoup'] },
  dedans: { distractors: ['dans', 'chez', 'afin'] },
  dehors: { distractors: ['aupres', 'dont', 'envers'], definition: 'À l’extérieur, pas à la maison.' },
  deja: { distractors: ['entre', 'car', 'durant'] },
  depuis: { distractors: ['dont', 'alors', 'ceci'] },
  dessous: { distractors: ['chez', 'depuis', 'donc'], definition: 'Sous quelque chose.' },
  dessus: { distractors: ['dessous', 'comme', 'afin'], definition: 'Sur quelque chose.' },
  devant: { distractors: ['dont', 'ensuite', 'assez'], definition: 'Le contraire de derrière.' },
  donc: { distractors: ['dont', 'dans', 'autour'], definition: 'Pour cette raison.' },
  dont: { distractors: ['donc', 'avec', 'bientot'] },
  durant: { distractors: ['comment', 'car', 'ceci'], definition: 'Pendant.' },
  encore: { distractors: ['entre', 'car', 'autour'], definition: 'Une fois de plus.' },
  enfin: { distractors: ['dans', 'afin', 'cela'], definition: 'À la fin, après une longue attente.' },
  ensuite: { distractors: ['dedans', 'comment', 'chez'], definition: 'Juste après, à la suite.' },
  entre: { distractors: ['car', 'assez', 'ceci'], definition: 'Au milieu de deux choses.' },
  envers: { distractors: ['autour', 'donc', 'deja'] },
};
