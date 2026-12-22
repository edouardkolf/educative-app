// Picto d'un niveau du parcours : la lettre elle-même pour les niveaux « lettres », un dessin par jeu sinon.
import { Emoji } from '../../ui/Emoji';
import { getGrapheme, keywordPicture } from './curriculum';
import { DrumArt } from './views/DrumArt';
import type { LevelTrack, ReadingLevel } from './levels';
import { STAGE_COLORS, StageIcon, type StageColors } from './StageIcon';

/** Une couleur par piste : bleu = j'écoute, rose = les lettres, vert = j'assemble, orange = je lis. */
export const TRACK_COLORS: Record<LevelTrack, StageColors> = {
  ear: STAGE_COLORS[1],
  letters: STAGE_COLORS[2],
  blend: STAGE_COLORS[3],
  read: STAGE_COLORS[5],
};

export function LevelIcon({ level }: { level: ReadingLevel }) {
  switch (level.game) {
    case 'letter-sound':
    case 'first-sound': {
      const id = level.item.slice(2);
      const glyph = getGrapheme(id)?.upper ?? id.toUpperCase();
      const emoji = level.game === 'first-sound' ? keywordPicture(id)?.emoji : undefined;
      return (
        <span class={`rd-glyph${glyph.length > 1 ? ' rd-glyph--wide' : ''}${emoji ? ' rd-glyph--pic' : ''}`}>
          <span class="rd-glyph__text">{glyph}</span>
          {emoji && <Emoji char={emoji} class="rd-glyph__emoji" />}
        </span>
      );
    }
    case 'syllable-drum':
      return <DrumArt class="rd-stage-icon" />;
    case 'same-start':
      return <StageIcon stage={1} />;
    case 'same-end':
      return <StageIcon stage={2} />;
    case 'syllable-machine':
      return <StageIcon stage={3} />;
    case 'mystery-word':
      return <StageIcon stage={5} />;
    case 'letter-twins':
      return (
        <span class="rd-glyph rd-glyph--wide">
          <span class="rd-glyph__text">Aa</span>
        </span>
      );
  }
}
