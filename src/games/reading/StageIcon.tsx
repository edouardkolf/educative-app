// Pictos des cinq étapes (LECTURE.md §2) : gonflés en pâte à modeler (sources SVG dans art/).
// L'oreille et la bouche sont dessinées avec leur modelé (dégradés) : leur SVG est rendu tel quel en 224 px, sans `gonfle.py`.
// 1 oreille, 2 bouche qui chante, 3 lettre et serpentin de son, 4 lettre et éclair, 5 livre ouvert.
import bouche from './art/bouche.webp';
import eclair from './art/eclair.webp';
import livre from './art/livre.webp';
import oreille from './art/oreille.webp';
import serpentin from './art/serpentin.webp';
import type { ReadingStage } from './types';

export interface StageColors {
  main: string;
  soft: string;
  dark: string;
}

export const STAGE_COLORS: Record<ReadingStage, StageColors> = {
  1: { main: '#3fa7ee', soft: '#dff1ff', dark: '#1d6fae' },
  2: { main: '#ff6f83', soft: '#ffe3e8', dark: '#c23a54' },
  3: { main: '#4fbd63', soft: '#e0f6e3', dark: '#2b8a40' },
  4: { main: '#9a78e8', soft: '#ece6fb', dark: '#6a47c0' },
  5: { main: '#ffa62b', soft: '#fff0d4', dark: '#c47608' },
};

const DRAWINGS: Record<ReadingStage, string> = { 1: oreille, 2: bouche, 3: serpentin, 4: eclair, 5: livre };

interface StageIconProps {
  stage: ReadingStage;
  size?: number | string;
}

export function StageIcon({ stage, size = '100%' }: StageIconProps) {
  return <img src={DRAWINGS[stage]} width={size} height={size} alt="" draggable={false} class={`rd-stage-icon rd-stage-icon--${stage}`} />;
}
