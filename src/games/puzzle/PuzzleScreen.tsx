// Écran générique des jeux libres de logique (docs/specs/JEUX-LOGIQUE.md §4) : devine le nombre, code secret,
// robot. Phase `choose` (difficulté à 1, 2 ou 3 étoiles, ★ présélectionné), puis `play` : une manche = une
// partie, jouée par la vue de la mécanique avec le même contrat que le moteur de niveaux (LevelPlayer).
// La partie est créée au premier tap de l'enfant (A9), jamais à l'affichage.
import { useEffect, useRef, useState } from 'preact/hooks';
import { returnTo } from '../../app/routes';
import { useProfile } from '../../app/context';
import { createRng } from '../../engine/rng';
import { MISS, type ChoiceId, type Round, type SpellingParams } from '../../engine/types';
import { getMechanic } from '../../mechanics';
import {
  abandonPuzzle,
  completePuzzle,
  listPuzzles,
  PUZZLE_PRESETS,
  recordPuzzleMiss,
  startPuzzle,
  type PuzzleGameId,
  type PuzzlePreset,
} from '../../storage/puzzles';
import type { GameEndReason } from '../../storage/types';
import { GameIcon } from '../../ui/icons/GameIcon';
import { Icon } from '../../ui/icons/Icon';
import { IconButton } from '../../ui/IconButton';
import { playError, playSuccess, playTap } from '../../ui/sound';
import { useActiveClock } from '../useActiveClock';
import { useSoftEnd } from '../useSoftEnd';
import { PUZZLE_MECHANIC, PUZZLE_PRESET_PARAMS } from './presets';
import { outcomesFromRecords } from '../words/history';
import { applyOutcome, computeWeights, pickWeighted, type WordWeights } from '../words/weights';
import './puzzle.css';

export interface PuzzleScreenProps {
  game: PuzzleGameId;
}

const DEFAULT_SOLVED_DELAY_MS = 900;
/** Pastilles affichées au plus (le compteur exact reste dans `data-count`). */
const MAX_DOTS = 8;

interface RecordSlot {
  id: string | null;
  /** Premier tap reçu : la création de la partie est en file. */
  started: boolean;
  /** Résolue ou close : plus rien à écrire. */
  closed: boolean;
}

const STAR_COUNT: Record<PuzzlePreset, number> = { easy: 1, medium: 2, hard: 3 };

export function PuzzleScreen({ game }: PuzzleScreenProps) {
  const { profile } = useProfile();
  const mechanic = getMechanic(PUZZLE_MECHANIC[game]);
  const [phase, setPhase] = useState<'choose' | 'play'>('choose');
  const [preset, setPreset] = useState<PuzzlePreset>('easy');
  const [round, setRound] = useState<Round<unknown> | null>(null);
  const [roundKey, setRoundKey] = useState(0);
  const [wrongChoices, setWrongChoices] = useState<ReadonlySet<ChoiceId>>(new Set());
  const [solved, setSolved] = useState(false);
  const [started, setStarted] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);

  const presetRef = useRef<PuzzlePreset>('easy');
  const roundRef = useRef<Round<unknown> | null>(null);
  const solvedRef = useRef(false);
  const slotRef = useRef<RecordSlot>({ id: null, started: false, closed: true });
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const timersRef = useRef(new Set<number>());
  const unmountedRef = useRef(false);
  const clock = useActiveClock();
  // Jeu « words » : poids de tirage par mot (src/games/words/weights.ts), chargés depuis l'historique.
  const weightsRef = useRef<WordWeights>(new Map());
  const lastWordRef = useRef<string | null>(null);
  /** Manches lancées : une manche d'orthographe, puis une d'usage (phrase ou définition), en alternance. */
  const wordRoundsRef = useRef(0);
  /** Résultat de la manche en cours déjà compté dans les poids (une erreur suffit). */
  const outcomeCountedRef = useRef(false);

  useEffect(() => {
    if (game !== 'words' || !profile) return;
    let cancelled = false;
    listPuzzles(profile.id, 'words')
      .then((records) => {
        if (!cancelled) weightsRef.current = computeWeights(outcomesFromRecords(records));
      })
      .catch((err) => console.error('words history failed', err));
    return () => {
      cancelled = true;
    };
  }, [game, profile]);

  function countOutcome(wrong: boolean) {
    const current = roundRef.current;
    const wordId = currentWordId(current);
    if (!wordId || outcomeCountedRef.current) return;
    outcomeCountedRef.current = true;
    weightsRef.current = applyOutcome(weightsRef.current, { wordId, wrong });
  }

  // Une manche commencée et pas encore remplacée (animation de réussite comprise) est une unité en cours.
  const softEnd = useSoftEnd({
    busy: started,
    onTimeUp: async () => {
      await closeRecord('time-up');
    },
  });

  useEffect(() => {
    unmountedRef.current = false;
    const timers = timersRef.current;
    return () => {
      unmountedRef.current = true;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      if (softEnd.endedRef.current) return;
      void closeRecord(softEnd.exitReason());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  }

  function enqueue(task: () => Promise<void>): Promise<void> {
    writeQueueRef.current = writeQueueRef.current.then(task, task).catch((err) => {
      console.error('puzzle write failed', err);
    });
    return writeQueueRef.current;
  }

  /** Abandon ou interruption de la manche en cours ; sans effet si rien n'a été tapé ou si elle est résolue. */
  function closeRecord(reason: GameEndReason): Promise<void> {
    const slot = slotRef.current;
    const activeMs = clock.elapsed();
    return enqueue(async () => {
      if (slot.closed) return;
      slot.closed = true;
      if (slot.id) await abandonPuzzle(slot.id, reason, activeMs);
    });
  }

  /** Premier tap de la manche : crée la partie (arbitrage A9). */
  function ensureStarted() {
    const slot = slotRef.current;
    if (slot.started || slot.closed || !profile) return;
    slot.started = true;
    setStarted(true);
    enqueue(async () => {
      const wordId = currentWordId(roundRef.current) ?? undefined;
      const created = await startPuzzle(profile.id, { game, preset: presetRef.current, wordId });
      slot.id = created.id;
    });
  }

  /** Début d'une unité : point de contrôle de la fin douce, puis nouvelle manche (graine nouvelle). */
  function startRound() {
    if (softEnd.checkpoint() || !mechanic) return;
    const seed = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
    const rng = createRng(seed);
    let params: unknown = PUZZLE_PRESET_PARAMS[game][presetRef.current];
    if (game === 'words') {
      // Un seul mot par manche, tiré au hasard ; un mot raté a plus de chances de revenir.
      // Une manche sur deux : le mot parmi 4 mots bien écrits, d'après une phrase à trou ou une définition.
      const base = params as SpellingParams;
      const word = pickWeighted(base.words, weightsRef.current, rng, lastWordRef.current);
      lastWordRef.current = word;
      const usage = wordRoundsRef.current % 2 === 1;
      wordRoundsRef.current += 1;
      params = usage
        ? { words: [word], mode: 'usage', sentence: true, choices: 4 }
        : { ...base, words: [word] };
    }
    const [next] = mechanic.generateRounds(params as never, 1, rng);
    if (!next) return;
    outcomeCountedRef.current = false;
    slotRef.current = { id: null, started: false, closed: false };
    roundRef.current = next;
    solvedRef.current = false;
    clock.reset();
    setRound(next);
    setRoundKey((k) => k + 1);
    setWrongChoices(new Set());
    setSolved(false);
    setStarted(false);
    setPhase('play');
  }

  function backToChoose() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    void closeRecord(softEnd.exitReason());
    roundRef.current = null;
    setRound(null);
    setSolved(false);
    setStarted(false);
    setPhase('choose');
  }

  function onChoose(choice: ChoiceId) {
    const current = roundRef.current;
    if (!current || solvedRef.current) return;
    ensureStarted();
    const slot = slotRef.current;
    const activeMs = clock.elapsed();
    if (choice === current.answer) {
      solvedRef.current = true;
      setSolved(true);
      setSolvedCount((n) => n + 1);
      countOutcome(false);
      playSuccess();
      enqueue(async () => {
        if (slot.closed) return;
        slot.closed = true;
        if (slot.id) await completePuzzle(slot.id, activeMs);
      });
      const delay = mechanic?.solvedDelayMs;
      later(startRound, (typeof delay === 'function' ? delay(current) : delay) ?? DEFAULT_SOLVED_DELAY_MS);
      return;
    }
    // MISS (budget de coups épuisé) ou tout autre choix : erreur douce, la manche continue.
    playError();
    countOutcome(true);
    if (choice !== MISS) setWrongChoices((prev) => new Set(prev).add(choice));
    enqueue(async () => {
      if (slot.closed || !slot.id) return;
      await recordPuzzleMiss(slot.id, activeMs);
    });
  }

  const goHome = () => returnTo('hub');

  if (!profile || !mechanic) return null;

  const homeButton = (
    <IconButton size={56} onClick={goHome} aria-label="Retour à l'accueil" data-testid="to-hub">
      <Icon name="home" size={36} />
    </IconButton>
  );

  if (phase === 'choose') {
    return (
      <div class="screen screen--puzzle" data-testid="puzzle" data-game={game} data-phase="choose" data-preset={preset}>
        <div class="puzzle-topbar">{homeButton}</div>
        <div class="puzzle-choose">
          <button
            type="button"
            class={`puzzle-play puzzle-play--${game}`}
            data-testid="puzzle-play"
            aria-label="Jouer"
            onClick={() => {
              playTap();
              startRound();
            }}
          >
            <GameIcon id={game} size={150} />
          </button>
          <div class="puzzle-presets" role="group" aria-label="Difficulté">
            {PUZZLE_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                class={`puzzle-preset${preset === p ? ' puzzle-preset--on' : ''}`}
                aria-pressed={preset === p}
                aria-label={`${STAR_COUNT[p]} étoile${STAR_COUNT[p] > 1 ? 's' : ''}`}
                data-testid={`puzzle-preset-${p}`}
                onClick={() => {
                  playTap();
                  presetRef.current = p;
                  setPreset(p);
                }}
              >
                <Stars count={STAR_COUNT[p]} size={26} />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div class="screen screen--puzzle" data-testid="puzzle" data-game={game} data-phase="play" data-preset={preset}>
      <div class="puzzle-topbar">
        {homeButton}
        <div class="puzzle-dots" data-testid="puzzle-solved" data-count={solvedCount}>
          {Array.from({ length: Math.min(solvedCount, MAX_DOTS) }, (_, i) => (
            <span key={i} class="puzzle-dot" />
          ))}
        </div>
        <button
          type="button"
          class="puzzle-level"
          aria-label="Changer de difficulté"
          data-testid="puzzle-level"
          onClick={() => {
            playTap();
            backToChoose();
          }}
        >
          <Stars count={STAR_COUNT[preset]} size={20} />
        </button>
      </div>
      <div class="puzzle-stage" onPointerDownCapture={ensureStarted}>
        {round && (
          <div class="play-round" data-answer={round.answer}>
            <mechanic.View
              key={roundKey}
              round={round}
              wrongChoices={wrongChoices}
              solved={solved}
              onChoose={onChoose}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** Mot de la manche (jeu « words ») : les manches de l'orthographe portent `wordId`. */
function currentWordId(round: Round<unknown> | null): string | null {
  const data = round?.data as { wordId?: unknown } | undefined;
  return typeof data?.wordId === 'string' ? data.wordId : null;
}

function Stars({ count, size }: { count: number; size: number }) {
  return (
    <span class="puzzle-stars" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <Icon key={i} name="star" size={size} />
      ))}
    </span>
  );
}
