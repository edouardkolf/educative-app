// Vue « Devine le nombre » : réglette de bois, indice plus grand / plus petit, tuiles ou pavé de pâte.
import { useState } from 'preact/hooks';
import { MISS } from '../../engine/types';
import type { MechanicViewProps } from '../../engine/types';
import { Icon } from '../../ui/icons/Icon';
import { applyGuess, createGuessState, isPossible } from './logic';
import type { GuessState } from './logic';
import type { GuessNumberRoundData } from './types';
import './guess-number.css';

const KEYPAD_ORDER = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'] as const;

function percent(value: number, state: GuessState): number {
  return (value / (state.max - state.min + 1)) * 100;
}

/** Réglette de bois : la pâte vive remplit la rainure là où le nombre peut encore être, entre deux drapeaux. */
function NumberLine({ state }: { state: GuessState }) {
  const left = percent(state.low - state.min, state);
  const right = percent(state.high - state.min + 1, state);

  return (
    <div class="plateau gn-line">
      <div class="gn-line__track">
        <div class="creux gn-line__groove" />
        <div class="gn-line__scale">
          <div class="gn-line__zone" style={{ left: `${left}%`, width: `${right - left}%` }} />
          {state.guesses.map((n, i) => {
            const pos = Math.min(100, Math.max(0, percent(n - state.min + 0.5, state)));
            const last = i === state.guesses.length - 1;
            return (
              <span
                key={i}
                class={`gn-mark${last ? ' gn-mark--last' : ''}${n === state.secret ? ' gn-mark--found' : ''}`}
                style={{ left: `${pos}%` }}
              />
            );
          })}
          <div class="gn-line__bounds" aria-live="polite">
            <span class="gn-flag gn-flag--low" style={{ left: `${left}%` }}>
              <span class="relief gn-bound">{state.low}</span>
            </span>
            <span class="gn-flag gn-flag--high" style={{ left: `${right}%` }}>
              <span class="relief gn-bound">{state.high}</span>
            </span>
          </div>
        </div>
      </div>
      <div class="gn-line__ends" aria-hidden="true">
        <span>{state.min}</span>
        <span>{state.max}</span>
      </div>
    </div>
  );
}

/** Flèche modelée : vers la droite (plus grand) ou la gauche (plus petit), comme sur la réglette. */
function Arrow({ higher }: { higher: boolean }) {
  const d = higher ? 'M5 12h14M12 5l7 7-7 7' : 'M19 12H5M12 5l-7 7 7 7';
  return (
    <svg class="gn-arrow" viewBox="0 0 24 26" aria-hidden="true">
      <path class="gn-arrow__edge" d={d} transform="translate(0 1.8)" />
      <path class="gn-arrow__clay" d={d} />
    </svg>
  );
}

/** L'indice : un gros jeton (flèche, ou « ? » avant la première proposition) et sa plaque. */
function Feedback({ state, solved }: { state: GuessState; solved: boolean }) {
  const last = state.guesses[state.guesses.length - 1];
  if (state.found || solved) {
    return (
      <div class="gn-feedback gn-feedback--found" key="found">
        <span class="relief gn-token">
          <Icon name="check" size="52px" />
        </span>
        <span class="plaque gn-feedback__text">
          <span class="gn-feedback__num">{state.secret}</span>
          <span class="gn-feedback__word">Trouvé !</span>
        </span>
      </div>
    );
  }
  if (last === undefined || state.lastHint === null) {
    return (
      <div class="gn-feedback gn-feedback--idle" aria-hidden="true">
        <span class="relief gn-token">?</span>
      </div>
    );
  }
  const higher = state.lastHint === 'higher';
  return (
    <div class={`gn-feedback ${higher ? 'gn-feedback--up' : 'gn-feedback--down'}`} key={state.guesses.length}>
      <span class="relief gn-token">
        <Arrow higher={higher} />
      </span>
      <span class="plaque gn-feedback__text">
        <span class="gn-feedback__num">{last}</span>
        <span class="gn-feedback__word">{higher ? 'Plus grand' : 'Plus petit'}</span>
      </span>
    </div>
  );
}

function Pips({ state }: { state: GuessState }) {
  const used = state.guesses.length;
  return (
    <div class={`creux gn-pips${state.missed ? ' gn-pips--over' : ''}`} aria-hidden="true">
      {Array.from({ length: state.maxGuesses }, (_, i) => (
        <span key={i} class={`gn-pip${i < used ? ' gn-pip--used' : ''}`} />
      ))}
    </div>
  );
}

function DelIcon() {
  return (
    <svg class="gn-key__del-icon" viewBox="0 0 32 24" aria-hidden="true">
      <path class="gn-key__del-shape" d="M11 3h16a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H11L2 12z" />
      <path class="gn-key__del-cross" d="M15 8l8 8M23 8l-8 8" />
    </svg>
  );
}

export function GuessNumberView({ round, solved, onChoose }: MechanicViewProps<GuessNumberRoundData>) {
  const { secret, min, max, maxGuesses, input } = round.data;
  const fresh = () => createGuessState(secret, min, max, maxGuesses);
  // L'état est lié à la manche : une nouvelle manche repart de zéro même si la vue n'est pas remontée.
  const [box, setBox] = useState<{ round: typeof round; state: GuessState }>(() => ({ round, state: fresh() }));
  const [typed, setTyped] = useState('');
  const state = box.round === round ? box.state : fresh();
  const typedOfRound = box.round === round ? typed : '';
  const locked = solved || state.found;

  const guess = (n: number) => {
    if (locked) return;
    const result = applyGuess(state, n);
    setBox({ round, state: result.state });
    setTyped('');
    if (result.hint === 'found') onChoose(round.answer);
    else if (result.justMissed) onChoose(MISS);
  };

  const maxDigits = String(max).length;
  const press = (key: (typeof KEYPAD_ORDER)[number]) => {
    if (locked) return;
    if (key === 'del') setTyped(typedOfRound.slice(0, -1));
    else if (key === 'ok') {
      if (typedOfRound !== '') guess(Number(typedOfRound));
    } else if (typedOfRound.length < maxDigits && typedOfRound !== '0') {
      setTyped(typedOfRound + key);
    }
  };

  const tiles = [];
  if (input === 'tiles') {
    for (let n = min; n <= max; n += 1) {
      const out = !isPossible(state, n);
      tiles.push(
        <button
          key={n}
          type="button"
          class={`relief gn-tile${out ? ' gn-tile--out' : ''}${locked && n === secret ? ' gn-tile--found' : ''}`}
          data-choice={`num-${n}`}
          disabled={out || locked}
          onClick={() => guess(n)}
        >
          {n}
        </button>,
      );
    }
  }

  return (
    <div class="gn-view" data-answer={round.answer}>
      <div class="gn-stage">
        <NumberLine state={state} />
        <Feedback state={state} solved={solved} />
        <Pips state={state} />
      </div>
      {input === 'tiles' ? (
        <div class={`plateau gn-tiles${max - min + 1 > 20 ? ' gn-tiles--dense' : ''}`}>{tiles}</div>
      ) : (
        <div class="plateau gn-keypad">
          <div class={`creux gn-field${typedOfRound ? ' gn-field--typed' : ''}`}>{typedOfRound || '?'}</div>
          <div class="gn-keypad__grid">
            {KEYPAD_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                class={`relief gn-key${key === 'ok' || key === 'del' ? ` gn-key--${key}` : ''}`}
                data-choice={`key-${key}`}
                aria-label={key === 'ok' ? 'Valider' : key === 'del' ? 'Effacer' : undefined}
                disabled={locked || ((key === 'ok' || key === 'del') && typedOfRound === '')}
                onClick={() => press(key)}
              >
                {key === 'ok' ? <Icon name="check" size="1.3em" /> : key === 'del' ? <DelIcon /> : key}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
