// Vue de la mécanique « calcul ». Aucun texte : chiffres, signes, quadrillage de points.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ChoiceId, MechanicViewProps } from '../../engine/types';
import type { CalcRoundData } from './types';
import { Icon } from '../../ui/icons/Icon';
import './calc.css';

const OP_SYMBOL: Record<CalcRoundData['operation'], string> = { add: '+', sub: '−', mul: '×' };
const MAX_KEYPAD_DIGITS = 3;
const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const SHAKE_MS = 320;

const SIGN_PATHS: Record<string, string> = {
  '+': 'M12 4v16M4 12h16',
  '−': 'M4 12h16',
  '×': 'M6 6l12 12M18 6L6 18',
  '=': 'M4 8h16M4 16h16',
};

/** Signe modelé, posé sur le bois : un boudin crème sur sa tranche foncée. */
function Sign({ symbol }: { symbol: string }) {
  const d = SIGN_PATHS[symbol];
  return (
    <svg class="calc-op__sign" viewBox="0 0 24 26" role="img" aria-label={symbol}>
      <path class="calc-op__sign-edge" d={d} transform="translate(0 1.8)" />
      <path class="calc-op__sign-edge" d={d} />
      <path class="calc-op__sign-clay" d={d} />
    </svg>
  );
}

/** Un nombre de l'opération : jeton épais, ou creux tant qu'il reste à trouver. */
function Num({ value, blank, solved }: { value: string; blank: boolean; solved: boolean }) {
  const hole = blank && !solved;
  const classes = [
    hole ? 'creux' : 'relief',
    'calc-op__num',
    blank ? 'calc-op__num--blank' : '',
    hole && value ? 'calc-op__num--typed' : '',
    blank && solved ? 'calc-op__num--found' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const text = value || '?';
  return (
    <span class={classes} data-digits={Math.min(text.length, 3)}>
      <span class="calc-op__digits">{text}</span>
    </span>
  );
}

/** L'opération sur son enseigne de bois ; la case inconnue affiche ce qui est tapé (keypad) puis la réponse trouvée. */
function OperationDisplay({ data, typed, found }: { data: CalcRoundData; typed: string; found: string | null }) {
  const { operation, a, b, result, unknown } = data;
  const rightIsUnknown = unknown === 'operand';
  const resultIsUnknown = unknown === 'result';
  const hidden = found ?? typed;
  const solved = found !== null;

  return (
    <div class="plateau calc-op">
      <Num value={String(a)} blank={false} solved={solved} />
      <Sign symbol={OP_SYMBOL[operation]} />
      <Num value={rightIsUnknown ? hidden : String(b)} blank={rightIsUnknown} solved={solved} />
      <Sign symbol="=" />
      <Num value={resultIsUnknown ? hidden : String(result)} blank={resultIsUnknown} solved={solved} />
    </div>
  );
}

/** Quadrillage a rangées × b colonnes, uniquement en soutien visuel (data.showArray déjà filtré côté generate). */
function ArrayGrid({ a, b }: { a: number; b: number }) {
  const cells = Array.from({ length: a * b });
  return (
    <div class="plaque calc-array" style={{ '--calc-rows': a, '--calc-cols': b }}>
      {cells.map((_, i) => (
        <span key={i} class="calc-array__dot" />
      ))}
    </div>
  );
}

function ChoicesPad({ round, wrongChoices, solved, onChoose }: MechanicViewProps<CalcRoundData>) {
  const choices = round.data.choices ?? [];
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
    const timer = setTimeout(() => setShaking((current) => (current === justWrong ? null : current)), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [wrongChoices]);

  return (
    <div class={choices.length === 4 ? 'calc-choices calc-choices--grid-4' : 'calc-choices'}>
      {choices.map(({ id, value }) => {
        const isWrong = wrongChoices.has(id);
        const isCorrectAndSolved = solved && id === round.answer;
        const classes = [
          'relief',
          'calc-choice',
          isWrong ? 'calc-choice--wrong' : '',
          shaking === id ? 'calc-choice--shake' : '',
          isCorrectAndSolved ? 'calc-choice--bounce' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <button
            key={id}
            type="button"
            class={classes}
            data-choice={id}
            disabled={isWrong || solved}
            onClick={() => !solved && onChoose(id)}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}

/** Pavé numérique enfant : chiffres, effacer, valider. Faux (même resoumis à l'identique) → tremble puis se vide. */
function Keypad({
  round,
  solved,
  onChoose,
  typed,
  setTyped,
  shaking,
  setShaking,
}: MechanicViewProps<CalcRoundData> & {
  typed: string;
  setTyped: (updater: (current: string) => string) => void;
  shaking: boolean;
  setShaking: (value: boolean) => void;
}) {
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (clearTimer.current !== null) clearTimeout(clearTimer.current);
    },
    [],
  );

  const appendDigit = (digit: string) => {
    if (solved || shaking) return;
    setTyped((current) => {
      if (current.length >= MAX_KEYPAD_DIGITS) return current;
      if (current === '0') return current; // pas de zéro en tête (mais « 0 » seul est une réponse possible)
      return current + digit;
    });
  };

  const removeDigit = () => {
    if (solved || shaking) return;
    setTyped((current) => current.slice(0, -1));
  };

  const submit = () => {
    if (solved || shaking || typed === '') return;
    const value = typed;
    // Faux même resoumis à l'identique : l'animation est locale, indépendante de wrongChoices
    // (le Set ne change pas de contenu quand on retape le même nombre faux).
    if (value !== round.answer) {
      setShaking(true);
      clearTimer.current = setTimeout(() => {
        setShaking(false);
        setTyped(() => '');
      }, SHAKE_MS);
    }
    onChoose(value);
  };

  return (
    <div class="plateau calc-keypad">
      <div class="calc-keypad__grid">
        {KEYPAD_DIGITS.map((digit) => (
          <button
            key={digit}
            type="button"
            class="relief calc-key"
            data-choice={`key-${digit}`}
            disabled={solved}
            onClick={() => appendDigit(digit)}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          class="relief calc-key calc-key--del"
          aria-label="Effacer"
          data-choice="key-del"
          disabled={solved || typed === ''}
          onClick={removeDigit}
        >
          <svg class="calc-key__del-icon" viewBox="0 0 32 24" aria-hidden="true">
            <path class="calc-key__del-shape" d="M11 3h16a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H11L2 12z" />
            <path class="calc-key__del-cross" d="M15 8l8 8M23 8l-8 8" />
          </svg>
        </button>
        <button
          type="button"
          class="relief calc-key calc-key--ok"
          aria-label="Valider"
          data-choice="key-ok"
          disabled={solved || shaking || typed === ''}
          onClick={submit}
        >
          <Icon name="check" size="1.3em" />
        </button>
      </div>
    </div>
  );
}

export function CalcView(props: MechanicViewProps<CalcRoundData>) {
  const { round, data } = { ...props, data: props.round.data };
  const [typed, setTyped] = useState('');
  const [shaking, setShaking] = useState(false);

  // Nouvelle manche : la case repart vide.
  useEffect(() => {
    setTyped('');
    setShaking(false);
  }, [round]);

  return (
    <div class="calc-view" data-answer={round.answer}>
      <div class="calc-stage">
        <div class={`calc-op-wrap${shaking ? ' calc-op-wrap--shake' : ''}`}>
          <OperationDisplay
            data={data}
            typed={data.answerMode === 'keypad' ? typed : ''}
            found={props.solved ? round.answer : null}
          />
        </div>
        {data.showArray && (!data.arrayAfterError || props.wrongChoices.size > 0) ? (
          <ArrayGrid a={data.a} b={data.b} />
        ) : null}
      </div>
      {data.answerMode === 'choices' ? (
        <ChoicesPad {...props} />
      ) : (
        <Keypad {...props} typed={typed} setTyped={setTyped} shaking={shaking} setShaking={setShaking} />
      )}
    </div>
  );
}
