// Vue du Code secret. Aucun texte : coffre en bois, billes de pâte, indices, touches, ✓.
import { useRef, useState } from 'preact/hooks';
import { MISS } from '../../engine/types';
import type { Color, MechanicViewProps } from '../../engine/types';
import { Icon } from '../../ui/icons/Icon';
import { Shape } from '../../ui/Shape';
import { COLOR_SHAPE, isCracked, scoreGuess, shouldEmitMiss } from './logic';
import type { GuessScore } from './logic';
import type { CodeBreakerRoundData } from './types';
import './code-breaker.css';

interface PlayedGuess {
  colors: Color[];
  score: GuessScore;
}

/** Au-delà, les rangées libres sortiraient de toute façon par le haut du coffre. */
const BOARD_ROWS = 12;

function Peg({ color }: { color: Color }) {
  return (
    <span class="cb-peg">
      <Shape shape={COLOR_SHAPE[color]} color={color} />
    </span>
  );
}

/** Bille d'indice : pleine et cochée = bien placé ; anneau = mal placé. */
function Bead({ mark }: { mark: 'exact' | 'present' }) {
  return <span class={`cb-bead cb-bead--${mark}`} />;
}

/** Une rangée déjà jouée, ou une rangée encore libre (sans `guess`). */
function BoardRow({ guess, length, feedback, lit }: { guess?: PlayedGuess; length: number; feedback: CodeBreakerRoundData['feedback']; lit?: boolean }) {
  const beads = guess
    ? [...Array<'exact'>(guess.score.exact).fill('exact'), ...Array<'present'>(guess.score.present).fill('present')]
    : [];
  return (
    <div class={`cb-row ${guess ? 'cb-row--played' : 'cb-row--free'}${lit ? ' is-lit' : ''}`}>
      <div class="cb-row__pegs">
        {Array.from({ length }, (_, i) => {
          const mark = guess?.score.marks[i];
          return (
            <div class="cb-hole creux" key={i}>
              {guess && <Peg color={guess.colors[i]!} />}
              {feedback === 'positional' && mark && mark !== 'absent' && <Bead mark={mark} />}
            </div>
          );
        })}
      </div>
      {feedback === 'counts' && (
        <div class="cb-counts creux">
          {Array.from({ length }, (_, i) => (
            <span key={i} class="cb-counts__spot">
              {beads[i] && <Bead mark={beads[i]} />}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function CodeBreakerView({ round, solved, onChoose }: MechanicViewProps<CodeBreakerRoundData>) {
  const { code, colors, feedback, maxGuesses } = round.data;
  const length = code.length;
  const [history, setHistory] = useState<PlayedGuess[]>([]);
  const [slots, setSlots] = useState<(Color | null)[]>(() => Array.from({ length }, () => null));
  const [cracked, setCracked] = useState(false);
  const missSent = useRef(false);

  const locked = solved || cracked;
  const complete = slots.every((s) => s !== null);
  const empty = slots.every((s) => s === null);

  function pick(color: Color) {
    if (locked) return;
    const free = slots.indexOf(null);
    if (free === -1) return;
    setSlots(slots.map((s, i) => (i === free ? color : s)));
  }

  function clear(index: number) {
    if (locked || slots[index] === null) return;
    setSlots(slots.map((s, i) => (i === index ? null : s)));
  }

  function submit() {
    if (locked || !complete) return;
    const guess = slots as Color[];
    const score = scoreGuess(code, guess);
    const found = isCracked(score, length);
    const next = [...history, { colors: guess, score }];
    setHistory(next);
    setSlots(Array.from({ length }, () => null));
    if (found) {
      setCracked(true);
      onChoose(round.answer);
    } else if (shouldEmitMiss(next.length, maxGuesses, false, missSent.current)) {
      missSent.current = true;
      onChoose(MISS);
    }
  }

  const potCols = colors.length === 4 ? 2 : 3;

  return (
    <div class="cb-view" data-length={length}>
      <div class="cb-safe plateau">
        <div class={`cb-secret${cracked ? ' is-open' : ''}`} aria-hidden="true">
          {code.map((color, i) => (
            <span key={i} class="cb-secret__lid">
              {cracked ? <Peg color={color} /> : '?'}
            </span>
          ))}
        </div>

        <div class="cb-history">
          {/* Rangées de bas en haut : les essais les plus anciens sortent par le haut, rien ne défile. */}
          <div class="cb-rows">
            {history
              .map((guess, i) => (
                <BoardRow key={i} guess={guess} length={length} feedback={feedback} lit={cracked && i === history.length - 1} />
              ))
              .reverse()}
            {Array.from({ length: Math.max(0, BOARD_ROWS - history.length) }, (_, i) => (
              <BoardRow key={`free-${i}`} length={length} feedback={feedback} />
            ))}
          </div>
        </div>

        <div class="cb-row cb-row--current">
          <div class="cb-row__pegs">
            {slots.map((color, i) => (
              <button
                key={i}
                type="button"
                class={`cb-slot creux${color ? ' is-filled' : ''}`}
                data-choice={`slot-${i}`}
                aria-label={color ? `Retirer la bille ${i + 1}` : `Case vide ${i + 1}`}
                onClick={() => clear(i)}
              >
                {color && <Peg color={color} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div class="cb-controls">
        <div class={`cb-pots${empty && !locked ? ' is-hint' : ''}`} style={{ '--cols': potCols }}>
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              class="cb-pot relief"
              data-choice={`color-${color}`}
             
              onClick={() => pick(color)}
            >
              <Shape shape={COLOR_SHAPE[color]} color={color} />
            </button>
          ))}
        </div>
        <button
          type="button"
          class={`cb-submit relief${complete && !locked ? ' is-ready' : ''}`}
          data-choice="submit"
          aria-label="Valider"
          disabled={!complete || locked}
          onClick={submit}
        >
          <Icon name="check" size={48} />
        </button>
      </div>
    </div>
  );
}
