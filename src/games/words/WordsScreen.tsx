// Jeu « Mots invariables » (hub CE1) : un petit hub à lui (mission du jour, semaine, tableau des mots),
// la mission (10 questions par palier : bronze 10, argent 20, or 30 dans la journée), l'écran de fin,
// le tableau des 40 mots et le calendrier. Pas de choix de difficulté.
//
// Une manche = un mot, tiré au hasard et pondéré par les erreurs (weights.ts) ; une manche sur deux,
// l'orthographe (la bonne parmi 4, dont 3 fausses), l'autre l'usage (le mot dans une phrase à trou ou
// d'après sa définition, parmi 4 mots bien écrits). Stockage : store « puzzles », game « words ».
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { returnTo } from '../../app/routes';
import { useProfile } from '../../app/context';
import { createRng } from '../../engine/rng';
import { MISS, WORD_IDS, type ChoiceId, type Round, type SpellingParams, type WordId } from '../../engine/types';
import { getMechanic } from '../../mechanics';
import { WORDS } from '../../mechanics/spelling/words';
import { dayKey } from '../../storage/day';
import { abandonPuzzle, completePuzzle, listPuzzles, recordPuzzleMiss, startPuzzle, type PuzzleRecord } from '../../storage/puzzles';
import type { GameEndReason } from '../../storage/types';
import { GameBackdrop } from '../../screens/map/GameBackdrop';
import { Icon } from '../../ui/icons/Icon';
import { IconButton } from '../../ui/IconButton';
import { playError, playSuccess, playTap } from '../../ui/sound';
import { useActiveClock } from '../useActiveClock';
import { useSoftEnd } from '../useSoftEnd';
import { outcomesFromRecords } from './history';
import { MedalBadge } from './Medal';
import {
  computeProgress,
  countStates,
  MEDAL_LABEL,
  MEDAL_THRESHOLDS,
  mondayOf,
  MISSION_SIZE,
  nextMedal,
  type Medal,
  type WordState,
} from './progress';
import { BoardBar, WordBoard } from './WordBoard';
import { WeekStrip, WordCalendar } from './WordCalendar';
import { applyOutcome, computeWeights, pickWeighted, type WordWeights } from './weights';
import './words.css';

type Phase = 'home' | 'play' | 'end' | 'board' | 'calendar';

const DEFAULT_SOLVED_DELAY_MS = 900;
/** `preset` est obligatoire dans le store « puzzles » ; ce jeu n'a pas de difficulté. */
const RECORD_PRESET = 'easy';

/** Orthographe : variantes plus subtiles à mesure que le mot est su. */
const CLOSENESS_BY_STATE: Record<WordState, 1 | 2 | 3> = { new: 1, learning: 2, review: 2, mastered: 3 };

interface RecordSlot {
  id: string | null;
  started: boolean;
  closed: boolean;
}

interface MissionSummary {
  medal: Medal | null;
  firstTry: number;
  total: number;
  newlyMastered: WordId[];
  /** Mots ratés pendant la mission, avec leur état (couleur du tableau). */
  toReview: Array<{ id: WordId; state: WordState }>;
  solvedToday: number;
}

export function WordsScreen() {
  const { profile } = useProfile();
  const mechanic = getMechanic('spelling');
  const [phase, setPhase] = useState<Phase>('home');
  const [records, setRecords] = useState<PuzzleRecord[] | null>(null);
  const [round, setRound] = useState<Round<unknown> | null>(null);
  const [roundKey, setRoundKey] = useState(0);
  const [wrongChoices, setWrongChoices] = useState<ReadonlySet<ChoiceId>>(new Set());
  const [solved, setSolved] = useState(false);
  const [started, setStarted] = useState(false);
  const [missionDone, setMissionDone] = useState(0);
  const [summary, setSummary] = useState<MissionSummary | null>(null);

  const roundRef = useRef<Round<unknown> | null>(null);
  const solvedRef = useRef(false);
  const slotRef = useRef<RecordSlot>({ id: null, started: false, closed: true });
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const timersRef = useRef(new Set<number>());
  const clock = useActiveClock();
  const weightsRef = useRef<WordWeights>(new Map());
  const lastWordRef = useRef<string | null>(null);
  const roundsRef = useRef(0);
  const outcomeCountedRef = useRef(false);
  /** Mission en cours : palier visé, questions réussies au départ, états des mots au départ, bilan. */
  const missionRef = useRef({ target: MISSION_SIZE, startSolved: 0, done: 0, firstTry: 0, wrong: new Set<WordId>(), before: new Map<WordId, WordState>() });

  const today = new Date();
  const todayKey = dayKey(today);
  const progress = useMemo(() => computeProgress(records ?? []), [records]);
  const solvedToday = progress.days.get(todayKey)?.solved ?? 0;

  async function reload(): Promise<PuzzleRecord[]> {
    if (!profile) return [];
    const list = await listPuzzles(profile.id, 'words');
    setRecords(list);
    return list;
  }

  useEffect(() => {
    void reload().catch((err) => console.error('words history failed', err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const softEnd = useSoftEnd({
    busy: started,
    onTimeUp: async () => {
      await closeRecord('time-up');
    },
  });

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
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
      console.error('words write failed', err);
    });
    return writeQueueRef.current;
  }

  function closeRecord(reason: GameEndReason): Promise<void> {
    const slot = slotRef.current;
    const activeMs = clock.elapsed();
    return enqueue(async () => {
      if (slot.closed) return;
      slot.closed = true;
      if (slot.id) await abandonPuzzle(slot.id, reason, activeMs);
    });
  }

  function ensureStarted() {
    const slot = slotRef.current;
    if (slot.started || slot.closed || !profile) return;
    slot.started = true;
    setStarted(true);
    const wordId = currentWordId(roundRef.current) ?? undefined;
    enqueue(async () => {
      const created = await startPuzzle(profile.id, { game: 'words', preset: RECORD_PRESET, wordId });
      slot.id = created.id;
    });
  }

  function countOutcome(wrong: boolean) {
    const wordId = currentWordId(roundRef.current);
    if (!wordId || outcomeCountedRef.current) return;
    outcomeCountedRef.current = true;
    weightsRef.current = applyOutcome(weightsRef.current, { wordId, wrong });
    if (wrong) missionRef.current.wrong.add(wordId as WordId);
    else missionRef.current.firstTry += 1;
  }

  function startMission() {
    playTap();
    const next = nextMedal(solvedToday);
    missionRef.current = {
      target: next ? next.target : solvedToday + MISSION_SIZE,
      startSolved: solvedToday,
      done: 0,
      firstTry: 0,
      wrong: new Set(),
      before: new Map(progress.states),
    };
    weightsRef.current = computeWeights(outcomesFromRecords(records ?? []));
    setMissionDone(0);
    startRound();
  }

  function startRound() {
    if (softEnd.checkpoint() || !mechanic) return;
    const rng = createRng((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0);
    const word = pickWeighted(WORD_IDS, weightsRef.current, rng, lastWordRef.current) as WordId;
    lastWordRef.current = word;
    const usage = roundsRef.current % 2 === 1;
    roundsRef.current += 1;
    const state = missionRef.current.before.get(word) ?? 'new';
    const params: SpellingParams = usage
      ? { words: [word], mode: 'usage', sentence: true, choices: 4 }
      : { words: [word], mode: 'pick', sentence: true, choices: 4, closeness: CLOSENESS_BY_STATE[state] };
    const [next] = mechanic.generateRounds(params, 1, rng);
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

  async function finishMission() {
    await writeQueueRef.current;
    const list = await reload();
    const after = computeProgress(list);
    const m = missionRef.current;
    const solvedNow = after.days.get(dayKey())?.solved ?? 0;
    const newlyMastered = WORD_IDS.filter((id) => after.states.get(id) === 'mastered' && m.before.get(id) !== 'mastered');
    const toReview = [...m.wrong].map((id) => ({ id, state: after.states.get(id) ?? 'learning' }));
    const reached = MEDAL_THRESHOLDS.find(([, n]) => n === m.target)?.[0] ?? null;
    setSummary({ medal: reached, firstTry: m.firstTry, total: m.done, newlyMastered, toReview, solvedToday: solvedNow });
    if (reached) playSuccess();
    setStarted(false);
    setPhase('end');
  }

  function quitMission() {
    playTap();
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    void closeRecord(softEnd.exitReason());
    roundRef.current = null;
    setRound(null);
    setStarted(false);
    setPhase('home');
    void writeQueueRef.current.then(() => reload());
  }

  function onChoose(choice: ChoiceId) {
    const current = roundRef.current;
    if (!current || solvedRef.current || !mechanic) return;
    ensureStarted();
    const slot = slotRef.current;
    const activeMs = clock.elapsed();
    if (choice === current.answer) {
      solvedRef.current = true;
      setSolved(true);
      countOutcome(false);
      playSuccess();
      enqueue(async () => {
        if (slot.closed) return;
        slot.closed = true;
        if (slot.id) await completePuzzle(slot.id, activeMs);
      });
      const m = missionRef.current;
      m.done += 1;
      setMissionDone(m.done);
      const delay = mechanic.solvedDelayMs;
      const wait = (typeof delay === 'function' ? delay(current as never) : delay) ?? DEFAULT_SOLVED_DELAY_MS;
      later(() => {
        if (m.startSolved + m.done >= m.target) void finishMission();
        else startRound();
      }, wait);
      return;
    }
    playError();
    countOutcome(true);
    if (choice !== MISS) setWrongChoices((prev) => new Set(prev).add(choice));
    enqueue(async () => {
      if (slot.closed || !slot.id) return;
      await recordPuzzleMiss(slot.id, activeMs);
    });
  }

  if (!profile || !mechanic) return null;

  const topBar = (onBack: () => void, title: string, back: 'home' | 'back' = 'back') => (
    <div class="words-topbar">
      <IconButton size={56} onClick={onBack} aria-label={back === 'home' ? "Retour à l'accueil" : 'Retour'} data-testid={back === 'home' ? 'to-hub' : 'words-back'}>
        <Icon name={back} size={back === 'home' ? 36 : 30} />
      </IconButton>
      <h1 class="plaque words-title">{title}</h1>
    </div>
  );
  const goHome = () => {
    playTap();
    setPhase('home');
  };

  // ---------- Mission ----------
  if (phase === 'play') {
    const m = missionRef.current;
    const filled = Math.min(MISSION_SIZE, m.done + Math.max(0, m.startSolved - (m.target - MISSION_SIZE)));
    const targetMedal = MEDAL_THRESHOLDS.find(([, n]) => n === m.target)?.[0] ?? null;
    return (
      <div class="screen screen--words" data-testid="words" data-phase="play">
        <GameBackdrop />
        <div class="words-topbar">
          <IconButton size={52} onClick={quitMission} aria-label="Arrêter la mission" data-testid="words-quit">
            <Icon name="home" size={32} />
          </IconButton>
          <div class="creux words-progress" data-testid="words-progress" data-count={filled} role="img" aria-label={`Question ${Math.min(filled + 1, MISSION_SIZE)} sur ${MISSION_SIZE}`}>
            {Array.from({ length: MISSION_SIZE }, (_, i) => (
              <span key={i} class={`words-progress__seg${i < filled ? ' words-progress__seg--done' : i === filled ? ' words-progress__seg--now' : ''}`} />
            ))}
          </div>
          {targetMedal && <MedalBadge medal={targetMedal} earned={false} size={46} label={String(m.target)} />}
        </div>
        <div class="puzzle-stage words-stage" onPointerDownCapture={ensureStarted}>
          {round && (
            <div class="play-round" data-answer={round.answer}>
              <mechanic.View key={roundKey} round={round as never} wrongChoices={wrongChoices} solved={solved} onChoose={onChoose} />
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------- Fin de mission ----------
  if (phase === 'end' && summary) {
    const next = nextMedal(summary.solvedToday);
    return (
      <div class="screen screen--words words-end" data-testid="words-end" data-medal={summary.medal ?? 'none'}>
        <GameBackdrop veil="soft" />
        <section class="plaque words-card words-end__hero">
          {summary.medal ? <MedalBadge medal={summary.medal} earned size={150} ribbon /> : <Icon name="star" size={96} />}
          <h1 class="words-big">Bravo !</h1>
          {summary.medal && <p class="words-lead">Médaille {summary.medal === 'bronze' ? 'de bronze' : summary.medal === 'silver' ? "d'argent" : "d'or"} gagnée</p>}
          <p class="words-muted">
            {summary.firstTry} réponse{summary.firstTry > 1 ? 's' : ''} juste{summary.firstTry > 1 ? 's' : ''} du premier coup sur {summary.total}
          </p>
        </section>
        {(summary.newlyMastered.length > 0 || summary.toReview.length > 0) && (
          <section class="plaque words-card words-end__words">
            {summary.newlyMastered.length > 0 && (
              <>
                <h2 class="words-h3">Devenus verts aujourd'hui</h2>
                <div class="words-chips" data-testid="words-end-mastered">
                  {summary.newlyMastered.map((id) => (
                    <span key={id} class="words-chip words-chip--mastered">{WORDS[id].text}</span>
                  ))}
                </div>
              </>
            )}
            {summary.toReview.length > 0 && (
              <>
                <h2 class="words-h3">À retravailler</h2>
                <div class="words-chips" data-testid="words-end-review">
                  {summary.toReview.map(({ id, state }) => (
                    <span key={id} class={`words-chip words-chip--${state}`}>{WORDS[id].text}</span>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
        <div class="words-end__actions">
          {next && (
            <button type="button" class="relief words-cta" data-testid="words-again" onClick={startMission}>
              <MedalBadge medal={next.medal} earned={false} size={40} label={String(next.target)} />
              Encore 10 pour {theMedal(next.medal)}
            </button>
          )}
          <button type="button" class="relief words-secondary" data-testid="words-done" onClick={goHome}>
            J'ai fini pour aujourd'hui
          </button>
        </div>
      </div>
    );
  }

  // ---------- Tableau ----------
  if (phase === 'board') {
    return (
      <div class="screen screen--words words-scroll" data-testid="words" data-phase="board">
        <GameBackdrop veil="soft" />
        {topBar(goHome, 'Mon tableau de mots')}
        <WordBoard states={progress.states} />
      </div>
    );
  }

  // ---------- Calendrier ----------
  if (phase === 'calendar') {
    return (
      <div class="screen screen--words words-scroll" data-testid="words" data-phase="calendar">
        <GameBackdrop veil="soft" />
        {topBar(goHome, 'Mon calendrier')}
        <WordCalendar days={progress.days} today={today} />
      </div>
    );
  }

  // ---------- Accueil du jeu ----------
  const next = nextMedal(solvedToday);
  const counts = countStates(progress.states);
  const hint = !next
    ? "Médaille d'or gagnée ! Tu peux encore t'entraîner."
    : solvedToday === 0
      ? '10 questions pour la médaille de bronze'
      : `Encore ${next.target - solvedToday} pour ${theMedal(next.medal)}`;
  return (
    <div class="screen screen--words words-scroll" data-testid="words" data-phase="home">
      <GameBackdrop veil="soft" />
      {topBar(() => returnTo('hub'), 'Mots invariables', 'home')}
      <section class="plaque words-card words-mission">
        <h2 class="words-h2">Mission du jour</h2>
        <div class="words-medals" data-testid="words-medals" data-solved={solvedToday}>
          {MEDAL_THRESHOLDS.map(([medal, n]) => (
            <div key={medal} class="words-medals__item" data-testid={`words-medal-${medal}`} data-earned={solvedToday >= n}>
              <MedalBadge medal={medal} earned={solvedToday >= n} size={76} label={String(n)} ribbon />
              <span class={`words-medals__label words-medals__label--${medal}`}>{MEDAL_LABEL[medal].charAt(0).toUpperCase() + MEDAL_LABEL[medal].slice(1)}</span>
            </div>
          ))}
        </div>
        <p class="words-muted words-center">{hint}</p>
        <button type="button" class="relief words-cta words-cta--start" data-testid="words-start" disabled={records === null} onClick={startMission}>
          <Icon name="next" size={30} />
          {solvedToday === 0 ? "C'est parti !" : next ? 'Encore 10 !' : 'Rejouer'}
        </button>
      </section>

      <section class="plaque words-card words-weekcard">
        <div class="words-card__head">
          <h2 class="words-h3">Cette semaine</h2>
          <button type="button" class="relief words-link" data-testid="words-open-calendar" onClick={() => { playTap(); setPhase('calendar'); }}>
            Tout voir
          </button>
        </div>
        <WeekStrip monday={mondayOf(today)} days={progress.days} todayKey={todayKey} />
      </section>

      <button type="button" class="relief words-card words-boardlink" data-testid="words-open-board" onClick={() => { playTap(); setPhase('board'); }}>
        <span class="words-h3">Mon tableau de mots</span>
        <BoardBar states={progress.states} />
        <span class="words-boardlink__text">
          <b class="words-green-ink">{counts.mastered} mot{counts.mastered > 1 ? 's' : ''} vert{counts.mastered > 1 ? 's' : ''}</b> sur {WORD_IDS.length}
          {counts.review > 0 && ` · ${counts.review} à revoir`}
        </span>
      </button>
    </div>
  );
}

/** « le bronze », « l'argent », « l'or ». */
function theMedal(medal: Medal): string {
  return medal === 'bronze' ? 'le bronze' : `l'${MEDAL_LABEL[medal]}`;
}

/** Mot de la manche : les manches de l'orthographe portent `wordId`. */
function currentWordId(round: Round<unknown> | null): string | null {
  const data = round?.data as { wordId?: unknown } | undefined;
  return typeof data?.wordId === 'string' ? data.wordId : null;
}

