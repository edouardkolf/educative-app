// Vue de la mécanique « robot ». Aucun texte : jardin sur plateau de bois, flèches, réglette de programme.
// Dessins : art/icones/pictos/robot-*.svg, mis en relief par le gonfleur.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { MechanicViewProps } from '../../engine/types';
import { MISS } from '../../engine/types';
import { DELTA, DIRS, move, planPath, runProgram, samePos } from './logic';
import type { Dir, Pos, RobotRoundData } from './types';
import chestOpenUrl from '../../ui/icons/relief/robot-coffre-ouvert.webp';
import chestUrl from '../../ui/icons/relief/robot-coffre.webp';
import robotUrl from '../../ui/icons/relief/robot-perso.webp';
import rockUrl from '../../ui/icons/relief/robot-rocher.webp';
import './robot.css';

const CELL = 100;
const STEP_MS = 250;
const PROGRAM_STEP_MS = 350;
const BUMP_MS = 400;
const RETURN_MS = 600;

const ARROW_ROTATION: Record<Dir, number> = { up: 0, down: 180, left: -90, right: 90 };
const ARROW_LABEL: Record<Dir, string> = { up: 'Haut', down: 'Bas', left: 'Gauche', right: 'Droite' };

const ARROW_POINTS = '50,13 87,50 66,50 66,85 34,85 34,50 13,50';
const PLAY_POINTS = '30,18 82,50 30,82';

/** Signe en relief : la tranche reste vers le bas quelle que soit la rotation (une seule lumière). */
function Relief({ points, angle = 0 }: { points: string; angle?: number }) {
  const turn = `rotate(${angle} 50 50)`;
  return (
    <svg class="robot-arrow" viewBox="0 0 100 100" aria-hidden="true">
      <g transform="translate(0 7)">
        <polygon class="robot-arrow-edge" points={points} transform={turn} />
      </g>
      <polygon class="robot-arrow-face" points={points} transform={turn} />
    </svg>
  );
}

function Arrow({ dir }: { dir: Dir }) {
  return <Relief points={ARROW_POINTS} angle={ARROW_ROTATION[dir]} />;
}

/** Ombre au sol d'un objet posé sur une case. */
function Shadow({ rx = 36 }: { rx?: number }) {
  return <ellipse class="robot-shadow" cx="52" cy="85" rx={rx} ry="10" />;
}

function RobotSprite({ facing, bumpKey, bumpAxis, party }: { facing: Dir; bumpKey: number; bumpAxis: 'h' | 'v'; party: boolean }) {
  const d = DELTA[facing];
  const px = d.x * 4;
  const py = d.y * 3.5;
  return (
    <>
      <Shadow />
      <g key={bumpKey} class={`${bumpKey > 0 ? `robot-bump robot-bump--${bumpAxis}` : ''}${party ? ' robot-party' : ''}`}>
        <image href={robotUrl} width="100" height="100" />
        <circle cx={40 + px} cy={45 + py} r="6.5" fill="#33261c" />
        <circle cx={60 + px} cy={45 + py} r="6.5" fill="#33261c" />
        <circle cx={38 + px} cy={42.5 + py} r="2.3" fill="#fff" />
        <circle cx={58 + px} cy={42.5 + py} r="2.3" fill="#fff" />
        <path d={party ? 'M41 55 Q50 68 59 55 Z' : 'M43 56 Q50 62 57 56'} fill={party ? '#e8574a' : 'none'} stroke="#33261c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </>
  );
}

function Rock() {
  return (
    <>
      <Shadow rx={43} />
      <image href={rockUrl} width="100" height="100" />
    </>
  );
}

function Treasure({ open }: { open: boolean }) {
  return (
    <>
      <Shadow rx={42} />
      <g class={open ? 'robot-treasure robot-treasure--open' : 'robot-treasure'}>
        <image href={open ? chestOpenUrl : chestUrl} width="100" height="100" />
      </g>
    </>
  );
}

/** Carré d'herbe légèrement bombé : la tranche d'abord, puis le dessus. */
function Tile({ x, y }: { x: number; y: number }) {
  const tone = (x + y) % 2 ? 'b' : 'a';
  return (
    <g transform={`translate(${x * CELL} ${y * CELL})`}>
      <rect class={`robot-tile-edge robot-tile-edge--${tone}`} x="3" y="9" width="94" height="89" rx="19" />
      <rect x="3" y="3" width="94" height="88" rx="19" fill={`url(#robot-grass-${tone})`} />
      <rect class="robot-tile-shine" x="17" y="7" width="66" height="7" rx="3.5" />
    </g>
  );
}

const GRASS = { a: ['#c4ec8c', '#a3da68', '#90ca58'], b: ['#b2e27c', '#90cc58', '#7fbc4a'] };

const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return { dx: Math.round(Math.cos(a) * 70), dy: Math.round(Math.sin(a) * 70) };
});

/** Trajet prévu : points dans chaque cellule visitée, pointillés, pointe de flèche, et « bosse » rouge si ça cogne. */
function PlannedTrace({
  cells,
  program,
  blockedAt,
  activeIdx,
  running,
}: {
  cells: Pos[];
  program: readonly Dir[];
  blockedAt: number | null;
  activeIdx: number;
  running: boolean;
}) {
  const c = (p: Pos) => ({ x: p.x * CELL + CELL / 2, y: p.y * CELL + CELL / 2 });
  const last = c(cells[cells.length - 1] as Pos);
  const headDir = program[cells.length - 2];
  const line = cells.map((p) => `${c(p).x},${c(p).y}`).join(' ');
  const bumpDir = blockedAt === null ? null : (program[blockedAt] as Dir);
  return (
    <g
      class={`robot-trace${running ? ' is-running' : ''}`}
      data-testid="robot-trace"
      data-cells={cells.length - 1}
      data-blocked={blockedAt ?? ''}
    >
      {cells.length > 1 && <polyline class="robot-trace-halo" points={line} />}
      {cells.length > 1 && <polyline class="robot-trace-line" points={line} />}
      {cells.slice(1, -1).map((p, i) => (
        <circle
          key={i}
          class={`robot-trace-dot${running && activeIdx >= i ? ' is-walked' : ''}`}
          data-testid="robot-trace-cell"
          cx={c(p).x}
          cy={c(p).y}
          r="13"
        />
      ))}
      {headDir && (
        <polygon
          class="robot-trace-head"
          data-testid="robot-trace-cell"
          points="0,-24 22,13 -22,13"
          transform={`translate(${last.x} ${last.y}) rotate(${ARROW_ROTATION[headDir]})`}
        />
      )}
      {bumpDir && (
        <g
          class="robot-trace-bump"
          data-testid="robot-blocked"
          transform={`translate(${last.x + DELTA[bumpDir].x * 46} ${last.y + DELTA[bumpDir].y * 46})`}
        >
          <circle r="13" />
          <path d="M-6 -6 L6 6 M6 -6 L-6 6" />
        </g>
      )}
    </g>
  );
}

interface BoardProps extends MechanicViewProps<RobotRoundData> {}

function RobotBoard({ round, solved, onChoose }: BoardProps) {
  const data = round.data;
  const grid = { size: data.size, rocks: data.rocks };
  const isProgram = data.mode === 'program';

  const [pos, setPos] = useState<Pos>(data.start);
  const [facing, setFacing] = useState<Dir>('down');
  const [program, setProgram] = useState<Dir[]>([]);
  const [running, setRunning] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [bumpKey, setBumpKey] = useState(0);
  const [bumpAxis, setBumpAxis] = useState<'h' | 'v'>('h');
  const [done, setDone] = useState(false);

  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    },
    [],
  );

  const celebrating = done || solved;
  const locked = celebrating || running;

  const bump = (dir: Dir) => {
    setFacing(dir);
    setBumpAxis(dir === 'left' || dir === 'right' ? 'h' : 'v');
    setBumpKey((k) => k + 1);
  };

  const win = () => {
    setDone(true);
    setActiveIdx(-1);
    onChoose(round.answer);
  };

  const onArrow = (dir: Dir) => {
    if (locked) return;
    if (isProgram) {
      if (program.length < data.maxArrows) setProgram([...program, dir]);
      return;
    }
    setFacing(dir);
    const next = move(grid, pos, dir);
    if (!next) {
      bump(dir);
      onChoose(MISS);
      return;
    }
    setPos(next);
    if (samePos(next, data.goal)) {
      setDone(true);
      later(win, STEP_MS);
    }
  };

  const removeSlot = (i: number) => {
    if (locked || i >= program.length) return;
    setProgram(program.filter((_, k) => k !== i));
  };

  const run = () => {
    if (locked || program.length === 0) return;
    const result = runProgram(grid, data.start, data.goal, program);
    const steps = result.trace.length - 1;
    setRunning(true);
    setPos(data.start);
    for (let i = 0; i < steps; i += 1) {
      later(() => {
        setActiveIdx(i);
        setFacing(program[i] as Dir);
        setPos(result.trace[i + 1] as Pos);
      }, (i + 1) * PROGRAM_STEP_MS);
    }
    const endAt = (steps + 1) * PROGRAM_STEP_MS;
    if (result.outcome === 'goal') {
      later(() => {
        setRunning(false);
        win();
      }, endAt);
      return;
    }
    // Échec : choc sur la flèche k, ou programme fini ailleurs que sur le trésor.
    const failIdx = result.blockedAt ?? program.length - 1;
    later(() => {
      setActiveIdx(failIdx);
      bump(program[failIdx] as Dir);
      onChoose(MISS);
    }, endAt);
    later(() => {
      setPos(data.start);
      setFacing('down');
      setActiveIdx(-1);
    }, endAt + RETURN_MS);
    later(() => setRunning(false), endAt + RETURN_MS + STEP_MS);
  };

  const planned = isProgram && data.showPlannedPath ? planPath(grid, data.start, program) : null;
  const showTrace = planned !== null && program.length > 0 && !celebrating;
  // Le trajet atteint le trésor : un halo discret (sans mot ni coche), seulement une fois la ligne bâtie.
  const reachesGoal = showTrace && planned.blockedAt === null && samePos(planned.cells[planned.cells.length - 1] as Pos, data.goal);

  const side = data.size * CELL;
  const slots = isProgram ? Array.from({ length: data.maxArrows }, (_, i) => program[i]) : [];

  return (
    <div
      class="robot-view"
      data-mode={data.mode}
      data-size={data.size}
      data-start={`${data.start.x},${data.start.y}`}
      data-goal={`${data.goal.x},${data.goal.y}`}
      data-rocks={data.rocks.map((r) => `${r.x},${r.y}`).join(';')}
    >
      <div class="robot-board-wrap">
        <div class="robot-frame plateau">
          <svg class="robot-board" viewBox={`0 0 ${side} ${side}`} role="img" aria-label="Grille du robot">
            <defs>
              {(['a', 'b'] as const).map((tone) => (
                <radialGradient key={tone} id={`robot-grass-${tone}`} cx="0.38" cy="0.3" r="0.82">
                  <stop offset="0" stop-color={GRASS[tone][0]} />
                  <stop offset="0.65" stop-color={GRASS[tone][1]} />
                  <stop offset="1" stop-color={GRASS[tone][2]} />
                </radialGradient>
              ))}
            </defs>
            <rect width={side} height={side} rx="22" fill="#5f8f37" />
            {Array.from({ length: data.size * data.size }, (_, i) => (
              <Tile key={i} x={i % data.size} y={Math.floor(i / data.size)} />
            ))}
            {data.rocks.map((r) => (
              <g key={`${r.x}-${r.y}`} transform={`translate(${r.x * CELL} ${r.y * CELL})`}>
                <Rock />
              </g>
            ))}
            {showTrace && planned && (
              <PlannedTrace cells={planned.cells} program={program} blockedAt={planned.blockedAt} activeIdx={activeIdx} running={running} />
            )}
            <g transform={`translate(${data.goal.x * CELL} ${data.goal.y * CELL})`}>
              {reachesGoal && <circle class="robot-treasure-glow" data-testid="robot-glow" cx="50" cy="52" r="46" />}
              {!celebrating && <Treasure open={false} />}
            </g>
            <g class="robot-mover" style={{ transform: `translate(${pos.x * CELL}px, ${pos.y * CELL}px)` }}>
              <RobotSprite facing={facing} bumpKey={bumpKey} bumpAxis={bumpAxis} party={celebrating} />
            </g>
            {/* Trouvé : le coffre ouvert passe devant le robot, qui saute derrière. */}
            {celebrating && (
              <g transform={`translate(${data.goal.x * CELL} ${data.goal.y * CELL})`}>
                <g transform="translate(24 50) scale(0.52)">
                  <Treasure open />
                </g>
                {SPARKS.map((s, i) => (
                  <circle
                    key={i}
                    class="robot-spark"
                    cx="50"
                    cy="46"
                    r="7"
                    fill={i % 2 ? '#ffd34d' : '#ff7a59'}
                    style={{ '--dx': `${s.dx}px`, '--dy': `${s.dy}px` }}
                  />
                ))}
              </g>
            )}
          </svg>
        </div>
      </div>

      {isProgram && (
        <div class="robot-strip plateau" style={{ '--cols': slots.length > 6 ? Math.ceil(slots.length / 2) : slots.length }}>
          {slots.map((dir, i) => (
            <button
              key={i}
              type="button"
              class={`robot-slot creux${dir ? ' is-filled' : ''}${i === activeIdx ? ' is-active' : ''}${
                planned && planned.blockedAt !== null && i === planned.blockedAt ? ' is-blocked' : ''
              }${planned && planned.blockedAt !== null && i > planned.blockedAt && dir ? ' is-invalid' : ''}`}
              data-choice={`slot-${i}`}
              aria-label={dir ? `Retirer la flèche ${i + 1}` : `Case vide ${i + 1}`}
              onClick={() => removeSlot(i)}
            >
              {dir && (
                <span class="robot-token relief">
                  <Arrow dir={dir} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div class="robot-pad">
        {DIRS.map((dir) => (
          <button
            key={dir}
            type="button"
            class={`relief robot-btn robot-btn--${dir}${locked ? ' is-locked' : ''}`}
            data-choice={`arrow-${dir}`}
            aria-label={ARROW_LABEL[dir]}
            onClick={() => onArrow(dir)}
          >
            <Arrow dir={dir} />
          </button>
        ))}
        {isProgram && (
          <button
            type="button"
            class={`relief robot-btn robot-btn--run${locked || program.length === 0 ? ' is-locked' : ''}`}
            data-choice="run"
            aria-label="Lancer le programme"
            onClick={run}
          >
            <Relief points={PLAY_POINTS} />
          </button>
        )}
      </div>
    </div>
  );
}

export function RobotView(props: MechanicViewProps<RobotRoundData>) {
  // Une nouvelle manche remonte tout l'état (et annule les minuteries au démontage).
  return <RobotBoard key={props.round as unknown as string} {...props} />;
}
