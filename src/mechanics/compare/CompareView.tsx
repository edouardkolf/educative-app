// Vue de la mécanique « comparer » (CE1) : une enseigne de bois (deux blocs, un creux pour le signe), trois touches < = >.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ChoiceId, MechanicViewProps } from '../../engine/types';
import type { CompareRoundData, Side } from './types';
import './compare.css';

const SYMBOLS: Record<'lt' | 'eq' | 'gt', string> = { lt: '<', eq: '=', gt: '>' };
const BUTTON_ORDER = ['lt', 'eq', 'gt'] as const;

/** Traits de chaque signe, dans un carré de 100. */
const SIGN_PATHS: Record<keyof typeof SYMBOLS, string> = {
  lt: 'M70 22 L30 50 L70 78',
  eq: 'M25 36 H75 M25 64 H75',
  gt: 'M30 22 L70 50 L30 78',
};

/** Signe modelé : un boudin de pâte (tranche, corps, reflet) plutôt qu'un caractère de police. */
function Sign({ id }: { id: keyof typeof SYMBOLS }) {
  const d = SIGN_PATHS[id];
  return (
    <svg class="cmp-sign" viewBox="0 0 100 100" aria-hidden="true">
      <path class="cmp-sign__edge" d={d} />
      <path class="cmp-sign__body" d={d} />
      <path class="cmp-sign__shine" d={d} />
    </svg>
  );
}

function SideCard({ side, bigger }: { side: Side; bigger: boolean }) {
  const [first, second] = side.terms;
  return (
    <div class={`relief cmp-card${bigger ? ' cmp-card--bigger' : ''}`}>
      {second === undefined ? (
        <span class="cmp-card__value" data-digits={Math.min(String(first).length, 3)}>
          {first}
        </span>
      ) : (
        <span class="cmp-card__value cmp-card__value--sum">
          {first} + {second}
        </span>
      )}
    </div>
  );
}

export function CompareView({ round, wrongChoices, solved, onChoose }: MechanicViewProps<CompareRoundData>) {
  const { left, right } = round.data;

  // Ne fait trembler que le bouton qui VIENT d'être marqué faux (comme SequenceView/CountView).
  const [shaking, setShaking] = useState<ChoiceId | null>(null);
  const previousWrong = useRef<ReadonlySet<ChoiceId>>(new Set());

  useEffect(() => {
    let justWrong: ChoiceId | null = null;
    for (const id of wrongChoices) {
      if (!previousWrong.current.has(id)) {
        justWrong = id;
        break;
      }
    }
    previousWrong.current = wrongChoices;
    if (justWrong === null) return undefined;
    setShaking(justWrong);
    const timer = setTimeout(() => setShaking((current) => (current === justWrong ? null : current)), 320);
    return () => clearTimeout(timer);
  }, [wrongChoices]);

  const handleChoose = (id: ChoiceId) => {
    if (solved) return;
    onChoose(id);
  };

  // Indice visuel à la réussite : le côté le plus grand ressort un peu (jamais à égalité).
  const leftBigger = solved && round.answer === 'gt';
  const rightBigger = solved && round.answer === 'lt';

  return (
    <div class="cmp-view" data-answer={round.answer}>
      <div class="plateau cmp-row">
        <SideCard side={left} bigger={leftBigger} />
        <div class={`creux cmp-slot${solved ? ' cmp-slot--filled' : ''}`}>
          {solved && (
            <span class="relief cmp-token" role="img" aria-label={SYMBOLS[round.answer as keyof typeof SYMBOLS]}>
              <Sign id={round.answer as keyof typeof SYMBOLS} />
            </span>
          )}
        </div>
        <SideCard side={right} bigger={rightBigger} />
      </div>

      <div class="cmp-choices">
        {BUTTON_ORDER.map((id) => {
          const isWrong = wrongChoices.has(id);
          const isCorrectAndSolved = solved && id === round.answer;
          const classes = [
            'relief',
            'cmp-choice',
            `cmp-choice--${id}`,
            isWrong ? 'cmp-choice--wrong' : '',
            shaking === id ? 'cmp-choice--shake' : '',
            isCorrectAndSolved ? 'cmp-choice--bounce' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={id}
              type="button"
              class={classes}
              data-choice={id}
              aria-label={SYMBOLS[id]}
              disabled={isWrong || solved}
              onClick={() => handleChoose(id)}
            >
              <Sign id={id} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
