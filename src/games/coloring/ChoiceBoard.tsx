// Écran de choix (docs/specs/COLORIAGE.md §2.2) : jusqu'à 3 feuilles posées sur la table, au trait et
// sans codes, la première en grand (reprise ou dessin préféré). La carte de reprise montre ses cases déjà peintes.
import { DrawingView } from './DrawingView';
import type { Detail, Drawing } from './model';
import type { Color } from '../../engine/types';
import type { ColoringTier } from '../../storage/colorings';
import { choiceSizes } from './sheet-sizes';
import { useBox } from './useBox';
import './coloring-screen.css';

export interface ChoiceCard {
  drawing: Drawing;
  detail: Detail;
  tier: ColoringTier;
  targets: readonly { id: string; target: Color }[];
  painted: ReadonlySet<string>;
  /** Vrai pour la carte de reprise (docs/specs/COLORIAGE.md §2.2, §3.6). */
  isResume: boolean;
}

/** Marge de papier autour du dessin (coloring-screen.css). */
const FRAME_PX = 8;

export interface ChoiceBoardProps {
  cards: readonly ChoiceCard[];
  onPick: (index: number) => void;
}

export function ChoiceBoard({ cards, onPick }: ChoiceBoardProps) {
  const { ref, box } = useBox();
  const sizes = box && choiceSizes(box);
  return (
    <div class={`clr-choice-board${sizes?.wide ? ' clr-choice-board--wide' : ''}`} ref={ref}>
      {sizes && cards.map((card, index) => (
        <button
          key={card.drawing.id}
          type="button"
          class="clr-choice-card relief"
          data-choice={card.isResume ? 'pick-resume' : `pick-${card.drawing.id}`}
          onClick={() => onPick(index)}
        >
          <DrawingView
            drawing={card.drawing}
            detail={card.detail}
            tier={card.tier}
            targets={card.targets}
            legend={null}
            painted={card.painted}
            hints={{}}
            transient={null}
            celebrating={false}
            reducedMotion={false}
            sizePx={(index === 0 ? sizes.big : sizes.small) - 2 * FRAME_PX}
            interactive={false}
            onZoneTap={() => {}}
            showCodes={false}
          />
        </button>
      ))}
    </div>
  );
}
