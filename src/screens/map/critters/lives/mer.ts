// Vie permanente : mer. Qui nage vit sous la surface ou à fleur d'eau : on le voit à travers l'eau, il plonge, il reparaît ailleurs.
// Trois états (mer.css) : à la surface (aucun), « sous » l'eau (silhouette bleutée, sans ombre portée), au « fond » (fondu jusqu'à disparaître).
import { MAP_WIDTH } from '../../layout';
import { type Actor, type Life, type Scene } from '../actor';
import { kidsOf } from '../cast';
import type { Spot, Way } from '../places';
import type { Stage } from '../stage';
import { TAU, breathe, ease, there } from './common';
import './mer.css';

const { sin, cos, PI, abs, max, round, hypot } = Math;
const HOME: Spot = [0, 0];
const during = (t: number, a: number, b: number) => t > a && t < b;
const arc = (u: number) => (u > 0 && u < 1 ? 4 * u * (1 - u) : 0);

// ───────── effets d'eau
/** Rond dans l'eau qui s'élargit. */
const RING = 'radial-gradient(closest-side, transparent 60%, rgba(255,255,255,.8) 78%, transparent 96%)';
function ring(s: Stage, at: number, x: number, y: number, size = 1, life = 1.1): void {
  s.shape('glow', (t) => { const u = (t - at) / life; return { x, y, s: size * (0.35 + 0.9 * u), sy: 0.45, o: u > 0 && u < 1 ? 0.75 * (1 - u) : 0 }; }, { on: 'back', color: RING });
}
/** Gerbe : la couronne, quelques gouttes, un rond. */
function splash(s: Stage, at: number, x: number, y: number, scale = 1): void {
  s.prop('gerbe-corps', (t) => ({ x: x - 28 * scale, y, sy: 0.3 + 0.9 * ease(t, at, at + 0.15), o: during(t, at, at + 0.5) ? 1 - ease(t, at + 0.25, at + 0.5) : 0 }), { scale });
  for (let i = 0; i < 3; i += 1) {
    s.prop('goutte-corps', (t) => { const u = max(0, t - at); return { x: x + (i - 1) * (8 + 40 * u) * scale, y: y - 6 - (110 + 26 * (i % 2)) * scale * u + 200 * u * u, o: during(t, at, at + 0.6) ? 1 - ease(t, at + 0.4, at + 0.6) : 0 }; }, { scale: 0.4 * scale });
  }
  ring(s, at + 0.1, x, y + 2, scale);
}

// ───────── déplacements
/** Démarche : la durée d'un cycle, et la scène. */
type Gait = readonly [number, Scene];
/** Va quelque part en un nombre entier de cycles : pas d'à-coup à l'arrivée. */
async function travel(a: Actor, to: Spot, speed: number, [cycle, gait]: Gait, smooth = true): Promise<void> {
  const d = hypot(to[0] - a.x, to[1] - a.y);
  if (d > 0.5) await a.go(to, { gait, turn: false, ease: smooth, speed: d / (cycle * max(1, round(d / speed / cycle))) });
}
const sideTo = (a: Actor, [x]: Spot) => (abs(x - a.x) < 4 ? a.side : x > a.x ? 'right' : 'left');
/** Fait demi-tour en pivotant (tout le banc avec lui), au lieu de se retourner d'un coup. */
async function turnTo(a: Actor, to: Spot, seconds = 0.9): Promise<void> {
  const side = sideTo(a, to);
  if (side === a.side) return;
  await a.act((s) => {
    s.d = seconds;
    // Jamais mince comme une feuille : vu de face, il garde un tiers de sa longueur.
    const flip = (t: number) => { const c = cos(PI * ease(t, 0, seconds)); return (c < 0 ? -1 : 1) * (0.34 + 0.66 * abs(c)); };
    s.form((t) => ({ sx: flip(t) }));
    kidsOf(a.critter).forEach((k, i) => s.kid(i, (t) => ({ x: ((-2 * k.x) / k.s) * ease(t, 0, seconds), sx: flip(t) })));
  });
  a.face(side);
}
async function exit(a: Actor, way: Way, speed: number, gait: Gait): Promise<void> {
  await travel(a, HOME, speed, gait);
  await turnTo(a, way.pts[0]!);
  await a.leave(way, { speed, gait: gait[1] });
}
async function enter(a: Actor, way: Way, speed: number, [cycle, gait]: Gait, turn = true): Promise<void> {
  const d = hypot(...way.pts[0]!);
  await a.comeBack(way, { speed: d / (cycle * max(1, round(d / speed / cycle))), gait, turn });
}
/** Joue une scène ; faux si un toucher l'a coupée (l'animal est alors dans sa pose de repos). */
async function whole(a: Actor, scene: Scene): Promise<boolean> {
  let cut = false;
  await a.act((s) => { scene(s); s.animations[0]?.finished.catch(() => { cut = true; }); });
  return !cut;
}

// ───────── sous l'eau
/** Monte du fond, à cet endroit, jusqu'à être vu à travers l'eau. */
function appear(a: Actor, at: Spot, mood: 'sous' | null = 'sous'): void {
  a.put(at);
  a.show();
  a.mood(mood);
}
/** S'enfonce en continuant ce qu'il fait, puis disparaît. */
async function sink(a: Actor, [, gait]: Gait): Promise<void> {
  a.mood('fond');
  await a.loop(gait, 1.4);
  a.hide();
}
/** Caché pendant quelques secondes ; au premier tour, souvent déjà sur le point de paraître. */
async function away(a: Actor, from: number, to: number): Promise<void> {
  a.hide();
  a.mood('fond');
  await a.wait(a.first ? a.between(0, to * 0.6) : a.between(from, to));
}
/** Là où il peut nager ; sans promenade connue, deux pas de sa place vers le large (le bord le plus proche). */
const spotsOf = (a: Actor, reach = 34): Spot[] => [HOME, ...(a.places.walks.length > 0 ? a.places.walks : [[a.critter.x > MAP_WIDTH / 2 ? reach : -reach, 5] as const])];
const another = (a: Actor, spots: Spot[]): Spot => a.pick(spots.filter(([x, y]) => hypot(x - a.x, y - a.y) > 8));

// Poissons : ondulent chacun à son rythme.
const wiggle = (cycle: number, drift: number): Gait => [cycle, (s) => {
  s.d = cycle;
  const w = TAU / cycle;
  for (let i = 0; i < s.kids; i += 1) {
    const [n, way] = [round(cycle * 1.6) + (i % 2), i % 2 ? -1 : 1];
    s.kid(i, (t) => ({ x: drift * way * sin(w * t), y: (1 + drift * 0.4) * way * sin(w * 2 * t), r: 4 * way * sin(w * n * t), sx: 1 - 0.05 * (1 - cos(w * n * t)), k: 5 * sin(w * n * t) }));
  }
}];
const [SWIM, DRIFT] = [wiggle(1.3, 0), wiggle(4, 4)];
/** Un poisson du banc saute hors de l'eau : là, et là seulement, on le voit en pleine couleur. */
const fishLeap = (a: Actor): Scene => (s) => {
  const kids = kidsOf(a.critter);
  const i = Math.floor(a.between(0, kids.length));
  const { x, y, s: size, image } = kids[i]!;
  s.d = 1.9;
  const u = (t: number) => (t - 0.4) / 0.6;
  s.kid(i, (t) => ({ o: 1 - there(t, 0.15, 0.35, 1.3, 1.8) }));
  s.prop(`${image}-corps`, (t) => ({ x: x - 24 * u(t), y: y + 2 - 24 * arc(u(t)), r: 48 - 96 * u(t), o: during(u(t), 0, 1) ? 1 : 0 }), { scale: size });
  splash(s, 0.36, x, y + 3, 0.36);
  splash(s, 0.96, x - 26, y + 3, 0.42);
};

// Dauphin : une ombre qui file sous l'eau, puis un saut.
const CRUISE: Gait = [1.2, (s) => { s.d = 1.2; s.form((t) => ({ r: 3 * sin((TAU * t) / 1.2), sy: 1 + 0.04 * sin((TAU * t) / 1.2) }), [0, -25]); }];
const dolphinLeap: Scene = (s) => {
  s.d = 2.5;
  const u = (t: number) => (t - 0.15) / 1.35;
  const x = (t: number) => 34 - 68 * Math.min(1, max(0, u(t)));
  s.clipBelow(8).move((t) => ({ x: x(t), y: 92, h: 128 * arc(u(t)) })).form((t) => ({ r: 52 - 104 * Math.min(1, max(0, u(t))) }), [0, -30]);
  s.shape('shadow', (t) => ({ x: x(t) + 4, y: 4, s: 0.7, o: 0.8 * there(t, 0.45, 0.8, 0.95, 1.3) }), { on: 'back' });
  splash(s, 0.36, 22, 6, 0.8);
  splash(s, 1.24, -34, 6);
};
/** Replonge depuis sa pose de repos (après une surprise). */
const plunge = (depth: number, seconds: number, x: number, y: number, scale: number): Scene => (s) => {
  s.d = seconds + 0.7;
  s.clipBelow().move((t) => ({ y: depth * ease(t, 0, seconds) ** 1.4 }));
  splash(s, seconds * 0.35, x, y, scale);
};

// Baleine : posée dans l'eau et non dessus, la ligne d'eau passe sous son menton.
const DRAFT = 6;
const FLOAT: Gait = [3.6, (s) => { s.d = 3.6; s.clipBelow().move((t) => ({ y: DRAFT + 1.6 * sin((TAU * t) / 3.6) })).form((t) => ({ r: 1.2 * sin((TAU * t) / 3.6) })); }];
const surface: Scene = (s) => { s.d = 1.8; s.clipBelow().move(() => ({ y: DRAFT })).form((t) => ({ s: 0.92 + 0.08 * ease(t, 0, 1.4) })); ring(s, 0.1, 6, 10, 1.9, 1.5); };
const blow: Scene = (s) => {
  s.d = 2.6;
  const on = (t: number) => there(t, 0.5, 0.8, 1.7, 2.4);
  s.clipBelow().move(() => ({ y: DRAFT })).form((t) => ({ sy: 1 - 0.04 * there(t, 0, 0.45, 0.5, 0.8) + 0.02 * on(t) }));
  s.prop('baleine-jet', (t) => ({ y: -28 + DRAFT, sy: 0.15 + 1.15 * on(t) + 0.08 * sin(t * 22) * on(t), sx: 0.5 + 0.5 * on(t), o: there(t, 0.45, 0.6, 1.9, 2.4) }), { origin: [0, -28] });
};
const whaleDive: Scene = (s) => {
  s.d = 3;
  s.clipBelow().move((t) => ({ y: DRAFT + 112 * ease(t, 0.1, 2.2) })).form((t) => ({ r: -8 * ease(t, 0.1, 1.2) }));
  ring(s, 0.2, 6, 12, 1.9, 1.5); ring(s, 1, 14, 12, 1.5, 1.4); splash(s, 1.75, 24, 14, 0.8);
};

// Tortue : rame à petits coups.
const PADDLE: Gait = [1.8, (s) => { s.d = 1.8; const w = TAU / 1.8; s.move((t) => ({ x: 2 * sin(w * t) })).form((t) => ({ r: 3 * sin(w * t), sx: 1 + 0.025 * sin(w * 2 * t), sy: 1 - 0.03 * sin(w * 2 * t) }), [0, -5]); }];

// Poulpe : se gonfle et se resserre ; plonge jusqu'aux yeux, ou tout entier.
const pulse = (cycle: number, by: number): Gait => [cycle, (s) => { s.d = cycle; const w = TAU / cycle; s.move((t) => ({ y: -by * 22 * sin(w * t) })).form((t) => ({ sy: 1 + by * sin(w * t), sx: 1 - by * 0.9 * sin(w * t), k: by * 16 * sin(w * t) })); }];
const [UNDULATE, JET] = [pulse(2.6, 0.05), pulse(1.5, 0.08)];
const EYES = 28;
const peek: Scene = (s) => {
  s.d = 4.4;
  s.clipBelow().move((t) => ({ y: EYES * there(t, 0.1, 1, 3.3, 4.2), x: 5 * sin((TAU * (t - 1.2)) / 1.8) * there(t, 1.2, 1.5, 2.7, 3) }));
  ring(s, 0.4, 0, 18, 1.4, 1.5); ring(s, 3.3, 0, 18, 1.3);
};
const DEPTH = 68;
const octopusDown: Scene = (s) => { s.d = 1.8; s.clipBelow().move((t) => ({ y: DEPTH * ease(t, 0, 1.4) })); ring(s, 0.2, 0, 18, 1.4, 1.4); ring(s, 0.9, 0, 18, 0.9, 0.9); };
const octopusUp: Scene = (s) => { s.d = 1.8; s.clipBelow().move((t) => ({ y: DEPTH * (1 - ease(t, 0.3, 1.6)) })); ring(s, 0.1, 0, 18, 1, 1.1); ring(s, 0.7, 0, 18, 1.4, 1.1); };

// Mouettes : battements, puis vol plané.
const FLAP: Gait = [0.64, (s) => { s.d = 0.64; s.pose('haut', (t) => during(t, 0.08, 0.24)).pose('bas', (t) => during(t, 0.36, 0.54)).move((t) => ({ h: -2.5 * sin((TAU * t) / 0.64) })); }];
const SOAR: Gait = [2.4, (s) => { s.d = 2.4; s.move((t) => ({ h: 3 * sin((TAU * t) / 2.4) })).form((t) => ({ r: 4 * sin((TAU * t) / 2.4) }), [0, -5]); }];

// Bateaux : tanguent sur place ; en route, un sillage à la poupe.
const rock = (cycle: number, roll: number): Scene => (s) => { s.d = cycle; const w = TAU / cycle; s.move((t) => ({ y: 0.8 * sin(w * 2 * t) })).form((t) => ({ r: roll * sin(w * t) })); };
const WAKE = 'radial-gradient(closest-side, rgba(255,255,255,.75), rgba(255,255,255,.4) 55%, transparent)';
const sail = (cycle: number, roll: number, stern: Spot, size: number): Gait => [cycle, (s) => {
  rock(cycle, roll)(s);
  for (let i = 0; i < 3; i += 1) {
    s.shape('glow', (t) => { const u = (t / cycle + i / 3) % 1; return { x: stern[0] + 34 * size * u, y: stern[1] + 2 * i - 2, sx: size * (0.25 + 0.6 * u), sy: 0.07 * size, o: 0.8 * there(u, 0, 0.2, 0.3, 1) }; }, { on: 'back', color: WAKE });
  }
}];
interface Boat { idle: Scene; route: Gait; speed: number; turn: number; }
async function cruise(a: Actor, { idle, route, speed, turn }: Boat): Promise<void> {
  const { ways, walks } = a.places;
  /** Un bateau ne glisse pas de travers : seulement les routes à peu près dans l'axe. */
  const ahead = walks.filter(([x, y]) => abs(x) > 1.4 * abs(y));
  if (a.first && ways.length > 0 && a.chance(0.3)) {
    a.hide();
    await a.wait(a.between(0, 7));
    await enter(a, a.pick(ways), speed, route);
  }
  /** Vire de bord : l'ombre portée, dessinée de profil, s'efface le temps de la manœuvre. */
  const tack = async (to: Spot) => {
    if (sideTo(a, to) === a.side) return;
    a.mood('vire');
    await turnTo(a, to, turn);
    a.mood(null);
  };
  await a.loop(idle, a.between(3, 7));
  if (ways.length > 0 && (ahead.length === 0 || a.chance(0.6))) {
    const way = a.pick(ways);
    await tack(way.pts[0]!);
    await a.leave(way, { speed, gait: route[1] });
    await a.wait(a.between(2.5, 8));
    await enter(a, way, speed, route);
  } else if (ahead.length > 0) {
    const spot = a.pick(ahead);
    await tack(spot);
    await travel(a, spot, speed, route);
    await a.loop(idle, a.between(2, 5));
    await tack(HOME);
    await travel(a, HOME, speed, route);
  }
}

// Crabe : de côté, par à-coups, et s'enterre dans le sable.
const SCUTTLE: Gait = [0.24, (s) => { s.d = 0.24; s.move((t) => ({ h: 1.6 * abs(sin((TAU * t) / 0.24)) })).form((t) => ({ r: 4 * sin((TAU * t) / 0.24) })); }];
const snap: Scene = (s) => { s.d = 1; s.pose('pinces', (t) => during(t, 0.1, 0.25) || during(t, 0.4, 0.55)).move((t) => ({ h: 2 * arc(t / 0.32) + 2 * arc((t - 0.35) / 0.32) })); };
const SAND = 'radial-gradient(closest-side, #f3dba6, #ecce92 62%, rgba(236,206,146,0))';
/** `down` : s'enfonce en se dandinant. Sinon : les yeux d'abord, un coup d'œil, puis il sort. */
const burrow = (down: boolean): Scene => (s) => {
  s.d = down ? 1.7 : 2.6;
  const y = down ? (t: number) => 26 * ease(t, 0.1, 1.1) : (t: number) => 26 - 16 * ease(t, 0.2, 0.5) - 10 * ease(t, 1.5, 1.9);
  const dig = down ? (t: number) => there(t, 0, 0.2, 0.9, 1.1) : (t: number) => there(t, 1.4, 1.5, 1.8, 2);
  s.clipBelow(2).move((t) => ({ y: y(t), x: 1.6 * sin(t * 40) * dig(t) }));
  s.shape('glow', (t) => ({ y: 4, sx: 1.1, sy: 0.2, o: down ? there(t, 0, 0.4, 1.1, 1.65) : there(t, 0, 0.25, 1.9, 2.5) }), { color: SAND });
};
async function scuttle(a: Actor, to: Spot): Promise<void> {
  const [fx, fy] = [a.x, a.y];
  const steps = max(1, round(hypot(to[0] - fx, to[1] - fy) / a.between(14, 26)));
  for (let i = 1; i <= steps; i += 1) {
    await travel(a, [fx + ((to[0] - fx) * i) / steps, fy + ((to[1] - fy) * i) / steps], 48, SCUTTLE);
    if (i < steps) await a.wait(a.between(0.1, 0.7));
  }
}

// Éclat de lumière à quatre branches.
const GLINT = 'radial-gradient(closest-side, #fff, rgba(255,252,225,.95) 35%, rgba(255,240,170,0))';
function glint(s: Stage, at: number, x: number, y: number, size: number): void {
  const o = (t: number) => there(t, at, at + 0.25, at + 0.3, at + 0.75);
  for (const [sx, sy] of [[1, 0.13], [0.13, 1], [0.3, 0.3]] as const) s.shape('glow', (t) => ({ x, y, r: 25 * (t - at), sx: sx * size * (0.5 + 0.5 * o(t)), sy: sy * size * (0.5 + 0.5 * o(t)), o: o(t) }), { color: GLINT });
}

export const SEA: Record<string, Life> = {
  // Banc : toujours sous la surface. Entre par le bord ou monte du fond, flâne d'un point à l'autre, repart. Un saut de temps en temps.
  poisson: async (a) => {
    const { ways } = a.places;
    const spots = spotsOf(a, 18);
    await away(a, 2.5, 8);
    if (ways.length > 0 && !a.first && a.chance(0.4)) {
      a.mood('sous');
      await enter(a, a.pick(ways), a.between(20, 30), SWIM);
    } else {
      if (a.chance(0.5)) a.face(a.side === 'left' ? 'right' : 'left');
      appear(a, a.pick(spots));
      await a.loop(DRIFT[1], 4);
    }
    for (let i = Math.floor(a.between(1, 4)); i > 0; i -= 1) {
      const next = another(a, spots);
      await turnTo(a, next, 0.7);
      await travel(a, next, a.between(14, 26), SWIM);
      if (a.chance(0.18)) await a.act(fishLeap(a));
      await a.loop(DRIFT[1], a.between(2, 7));
    }
    if (ways.length > 0 && a.chance(0.4)) await exit(a, a.pick(ways), a.between(20, 30), SWIM);
    else await sink(a, SWIM);
  },

  // Sous l'eau presque tout le temps : une ombre passe, disparaît, et il saute un peu plus loin.
  dauphin: async (a) => {
    const spots = spotsOf(a);
    await away(a, 1.5, 5);
    a.put(a.pick(spots));
    const to = another(a, spots);
    a.face(sideTo(a, to));
    appear(a, [a.x, a.y]);
    await travel(a, to, a.between(16, 24), CRUISE);
    await a.loop(CRUISE[1], 1.2);
    await sink(a, CRUISE);
    for (let i = a.chance(0.3) ? 2 : 1; i > 0; i -= 1) {
      await a.wait(a.between(0.4, 1.4));
      if (a.chance(0.4)) a.face(a.side === 'left' ? 'right' : 'left');
      a.mood('saut');
      a.show();
      if (!(await whole(a, dolphinLeap))) await a.act(plunge(74, 0.6, 0, 4, 0.8));
      a.hide();
      a.mood('fond');
    }
  },

  // Une masse sombre monte, affleure, souffle une ou deux fois, avance un peu, puis plonge la queue en dernier.
  baleine: async (a) => {
    const spots = spotsOf(a);
    await away(a, 3, 8);
    if (a.chance(0.5)) a.face(a.side === 'left' ? 'right' : 'left');
    appear(a, a.pick(spots));
    await a.loop(FLOAT[1], 3.6);
    a.mood(null);
    await a.act(surface);
    await a.act(blow);
    await a.loop(FLOAT[1], a.between(3, 8));
    const ahead = spots.filter((p) => abs(p[0] - a.x) > 8 && sideTo(a, p) === a.side);
    if (ahead.length > 0) await travel(a, a.pick(ahead), 9, FLOAT);
    if (a.chance(0.6)) await a.act(blow);
    await a.loop(FLOAT[1], 3.6);
    if (!(await whole(a, whaleDive))) await a.act(whaleDive);
    a.hide();
  },

  // Nage lentement, tantôt à la surface, tantôt dessous ; repart par le fond ou par le bord.
  tortue: async (a) => {
    const { ways } = a.places;
    const spots = spotsOf(a);
    await away(a, 2.5, 8);
    if (ways.length > 0 && a.chance(0.35)) {
      a.mood('sous');
      await enter(a, a.pick(ways), 17, PADDLE);
    } else {
      appear(a, a.pick(spots));
      await a.loop(PADDLE[1], 1.8);
    }
    for (let i = a.chance(0.5) ? 2 : 1; i > 0; i -= 1) {
      a.mood(null);
      await a.loop(PADDLE[1], a.between(2, 5));
      const next = another(a, spots);
      // Elle ne pivote que sous l'eau : à la surface, son ombre portée trahirait l'image plate.
      if (sideTo(a, next) !== a.side) { a.mood('sous'); await a.loop(PADDLE[1], 1.8); await turnTo(a, next, 1.1); }
      else if (a.chance(0.5)) a.mood('sous');
      await travel(a, next, 12, PADDLE);
    }
    a.mood('sous');
    if (ways.length > 0 && a.chance(0.35)) await exit(a, a.pick(ways), 17, PADDLE);
    else await sink(a, PADDLE);
  },

  // De face : ondule, s'enfonce jusqu'aux yeux pour regarder, ou plonge et se déplace en ombre avant de ressortir.
  poulpe: async (a) => {
    const spots = spotsOf(a);
    if (!a.first || a.chance(0.5)) {
      await away(a, 1, 5);
      a.mood('saut');
      a.show();
      await a.act(octopusUp);
      a.mood(null);
    }
    await a.loop(UNDULATE[1], a.between(4, 8));
    if (a.chance(0.6)) { await a.act(peek); await a.loop(UNDULATE[1], a.between(2, 5)); }
    if (!(await whole(a, octopusDown))) await a.act(octopusDown);
    await away(a, 1, 3);
    appear(a, [a.x, a.y]);
    await travel(a, another(a, spots), 13, JET);
    await sink(a, JET);
  },

  // Traverse tout le ciel en alternant battements et vol plané, sort, puis revient d'un côté ou de l'autre.
  mouette: async (a) => {
    const [left, right] = [-a.critter.x - 84, MAP_WIDTH - a.critter.x + 40];
    if (a.first && a.chance(0.6)) a.put([a.between(left + 90, right - 60), a.between(-14, 14)]);
    else {
      a.hide();
      await a.wait(a.first ? a.between(0, 5) : a.between(2.5, 8));
      a.face(a.chance(0.5) ? 'left' : 'right');
      a.put([a.side === 'left' ? right : left, a.between(-26, 26)]);
      a.show();
    }
    const end = a.side === 'left' ? left : right;
    const speed = a.between(40, 54);
    let flaps = a.chance(0.5);
    while (a.x !== end) {
      const step = speed * (flaps ? 0.64 * a.pick([3, 4, 5]) : 2.4);
      const x = abs(end - a.x) < step * 1.4 ? end : a.x + step * Math.sign(end - a.x);
      await travel(a, [x, max(-30, Math.min(30, a.y + (flaps ? a.between(-16, 2) : a.between(2, 14))))], speed, flaps ? FLAP : SOAR, false);
      flaps = !flaps;
    }
    a.hide();
  },

  // Voguent vers le large, sortent, reviennent.
  voilier: (a) => cruise(a, { idle: rock(3.2, 2.4), route: sail(3.2, 2.4, [34, 1], 0.8), speed: 15, turn: 1.6 }),
  pirate: (a) => cruise(a, { idle: rock(4.6, 1.3), route: sail(4.6, 1.3, [52, 2], 1.4), speed: 17, turn: 2.4 }),

  // De côté, par petites courses ; s'enterre et ressort ailleurs, ou file hors de l'écran.
  crabe: async (a) => {
    const { ways, walks } = a.places;
    await a.loop(breathe(2, 0.04), a.between(2, 5));
    if (a.chance(0.5)) await a.act(snap);
    if (walks.length > 0) await scuttle(a, a.pick(walks));
    await a.loop(breathe(2, 0.04), a.between(1, 4));
    if (ways.length > 0 && a.chance(0.35)) {
      const way = a.pick(ways);
      await scuttle(a, HOME);
      await a.leave(way, { speed: 44, gait: SCUTTLE[1], turn: false });
      await a.wait(a.between(3, 9));
      await enter(a, way, 40, SCUTTLE, false);
    } else {
      a.mood('sable');
      if (!(await whole(a, burrow(true)))) await a.act(burrow(true));
      a.hide();
      await a.wait(a.between(2, 7));
      if (walks.length > 0) a.put(a.pick(walks));
      a.show();
      await a.act(burrow(false));
      a.mood(null);
      await a.loop(breathe(2, 0.04), a.between(2, 4));
      await scuttle(a, HOME);
    }
  },

  // En plein jour : la lanterne s'éclaire et le faisceau fait un tour, pâle et lent.
  phare: async (a) => {
    await a.wait(a.between(3, 10));
    await a.act((s) => {
      s.d = 6;
      s.shape('beam', (t) => ({ y: -106, r: 200 + 60 * t, sx: 0.55 + 0.3 * abs(cos((200 + 60 * t) * (PI / 180))), sy: 0.8, o: 0.65 * there(t, 0.3, 1.3, 4.7, 5.7) }));
      s.shape('glow', (t) => ({ y: -106, s: 0.9, o: 0.95 * there(t, 0, 0.9, 5, 6) }));
    });
  },

  // Un éclat sur l'or, à un endroit ou à un autre.
  coffre: async (a) => {
    await a.wait(a.between(2, 6));
    const at = () => [a.between(-20, 14), a.between(-34, -22)] as const;
    await a.act((s) => { s.d = 1.5; glint(s, 0.05, ...at(), 0.55); glint(s, 0.65, ...at(), 0.4); });
  },
};
