import { describe, expect, it } from 'vitest';
import { createRng } from '../../engine/rng';
import type { RobotParams } from '../../engine/types';
import { generateRounds } from './generate';
import { move, planPath, runProgram, shortestPath } from './logic';
import type { Grid } from './types';
import { validateRobot } from './validate';
import { PUZZLE_PRESET_PARAMS } from '../../games/puzzle/presets';

const grid: Grid = { size: 4, rocks: [{ x: 1, y: 0 }, { x: 1, y: 1 }] };

describe('move', () => {
  it('déplace en absolu', () => {
    expect(move(grid, { x: 0, y: 0 }, 'down')).toEqual({ x: 0, y: 1 });
    expect(move(grid, { x: 0, y: 1 }, 'right')).toBeNull(); // rocher
  });
  it('refuse de sortir de la grille', () => {
    expect(move(grid, { x: 0, y: 0 }, 'up')).toBeNull();
    expect(move(grid, { x: 3, y: 3 }, 'right')).toBeNull();
    expect(move(grid, { x: 3, y: 3 }, 'down')).toBeNull();
    expect(move(grid, { x: 0, y: 0 }, 'left')).toBeNull();
  });
});

describe('shortestPath', () => {
  it('contourne les rochers', () => {
    const path = shortestPath(grid, { x: 0, y: 0 }, { x: 2, y: 0 }) ?? [];
    expect(path.length).toBe(6);
  });
  it('renvoie null si le trésor est enfermé', () => {
    const closed: Grid = { size: 4, rocks: [{ x: 1, y: 0 }, { x: 0, y: 1 }] };
    expect(shortestPath(closed, { x: 3, y: 3 }, { x: 0, y: 0 })).toBeNull();
  });
  it('est vide quand départ = trésor', () => {
    expect(shortestPath(grid, { x: 0, y: 0 }, { x: 0, y: 0 })).toEqual([]);
  });
});

describe('runProgram', () => {
  const open: Grid = { size: 4, rocks: [{ x: 2, y: 1 }] };
  const start = { x: 0, y: 1 };
  const goal = { x: 1, y: 1 };
  it('réussit en finissant sur le trésor', () => {
    const r = runProgram(open, start, goal, ['right']);
    expect(r.outcome).toBe('goal');
    expect(r.trace).toEqual([start, goal]);
  });
  it('passer sur le trésor en route n\'est pas une réussite', () => {
    const r = runProgram(open, start, goal, ['right', 'down']);
    expect(r.outcome).toBe('stopped');
  });
  it('signale le choc et son étape', () => {
    const r = runProgram(open, start, goal, ['right', 'right', 'down']);
    expect(r.outcome).toBe('blocked');
    expect(r.blockedAt).toBe(1);
    expect(r.trace.length).toBe(2);
  });
  it('un programme vide s\'arrête au départ', () => {
    expect(runProgram(open, start, goal, []).outcome).toBe('stopped');
  });
});

describe('planPath', () => {
  const open: Grid = { size: 4, rocks: [{ x: 2, y: 1 }] };
  const start = { x: 0, y: 1 };
  it('liste les cellules du trajet normal', () => {
    const r = planPath(open, start, ['up', 'right', 'right']);
    expect(r.cells).toEqual([start, { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }]);
    expect(r.blockedAt).toBeNull();
  });
  it('s\'arrête devant un rocher', () => {
    const r = planPath(open, start, ['right', 'right', 'down']);
    expect(r.cells).toEqual([start, { x: 1, y: 1 }]);
    expect(r.blockedAt).toBe(1);
  });
  it('s\'arrête au bord de la grille', () => {
    const r = planPath(open, start, ['left']);
    expect(r.cells).toEqual([start]);
    expect(r.blockedAt).toBe(0);
  });
  it('un programme vide reste au départ', () => {
    expect(planPath(open, start, [])).toEqual({ cells: [start], blockedAt: null });
  });
  it('atteint le trésor et coïncide avec runProgram', () => {
    const goal = { x: 1, y: 1 };
    const r = planPath(open, start, ['right']);
    expect(r.cells[r.cells.length - 1]).toEqual(goal);
    expect(r.cells).toEqual(runProgram(open, start, goal, ['right']).trace);
  });
});

describe('showPlannedPath', () => {
  it('vrai pour medium, faux pour hard et easy', () => {
    expect(PUZZLE_PRESET_PARAMS.robot.medium.showPlannedPath).toBe(true);
    expect(PUZZLE_PRESET_PARAMS.robot.hard.showPlannedPath).toBe(false);
    expect(PUZZLE_PRESET_PARAMS.robot.easy.showPlannedPath).toBeUndefined();
  });
  it('est transmis aux manches (et jamais en pas à pas)', () => {
    const med = PUZZLE_PRESET_PARAMS.robot.medium;
    expect(generateRounds(med, 2, createRng(3)).every((r) => r.data.showPlannedPath)).toBe(true);
    expect(generateRounds(PUZZLE_PRESET_PARAMS.robot.hard, 2, createRng(3)).some((r) => r.data.showPlannedPath)).toBe(false);
    expect(generateRounds(PUZZLE_PRESET_PARAMS.robot.easy, 2, createRng(3)).some((r) => r.data.showPlannedPath)).toBe(false);
  });
  it('refusé en pas à pas', () => {
    expect(validateRobot({ size: 4, obstacles: 2, mode: 'step', pathLength: { min: 2, max: 4 }, showPlannedPath: true })).not.toEqual([]);
  });
});

const stepParams: RobotParams = { size: 4, obstacles: 2, mode: 'step', pathLength: { min: 2, max: 4 } };
const programParams: RobotParams = { size: 6, obstacles: 8, mode: 'program', pathLength: { min: 6, max: 9 }, maxArrows: 10 };

describe('generateRounds', () => {
  it.each([stepParams, programParams])('garantit un chemin dans la plage (50 graines)', (params) => {
    for (let seed = 1; seed <= 50; seed += 1) {
      for (const round of generateRounds(params, 3, createRng(seed))) {
        const d = round.data;
        const len = shortestPath({ size: d.size, rocks: d.rocks }, d.start, d.goal)?.length;
        expect(len).toBeGreaterThanOrEqual(params.pathLength.min);
        expect(len).toBeLessThanOrEqual(params.pathLength.max);
        expect(d.minMoves).toBe(len);
        expect(d.rocks.length).toBe(params.obstacles);
        expect(round.answer).toBe('goal');
      }
    }
  });
  it('est déterministe', () => {
    expect(generateRounds(programParams, 4, createRng(7))).toEqual(generateRounds(programParams, 4, createRng(7)));
  });
  it('produit des manches distinctes', () => {
    const rounds = generateRounds(stepParams, 5, createRng(3));
    expect(new Set(rounds.map((r) => JSON.stringify(r.data))).size).toBe(5);
  });
  it('échoue clairement si infaisable', () => {
    expect(() => generateRounds({ ...stepParams, pathLength: { min: 11, max: 12 } }, 1, createRng(1))).toThrow(/robot/);
  });
});

describe('validateRobot', () => {
  it('accepte des paramètres valides', () => {
    expect(validateRobot(stepParams)).toEqual([]);
    expect(validateRobot(programParams)).toEqual([]);
  });
  it('rejette les incohérences', () => {
    expect(validateRobot({ ...stepParams, pathLength: { min: 1, max: 3 } })).not.toEqual([]);
    expect(validateRobot({ ...stepParams, pathLength: { min: 2, max: 11 } })).not.toEqual([]);
    expect(validateRobot({ ...stepParams, obstacles: 6 })).not.toEqual([]);
    expect(validateRobot({ ...programParams, maxArrows: undefined })).not.toEqual([]);
    expect(validateRobot({ ...programParams, maxArrows: 8 })).not.toEqual([]);
    expect(validateRobot({ ...stepParams, maxArrows: 5 })).not.toEqual([]);
  });
});
