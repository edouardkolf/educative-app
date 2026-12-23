// Vie permanente : nuages. Ce qui vole traverse le ciel, ce qui flotte dérive et sort au bord, le soleil et la licorne ont leur nuage.
// Les balancements continus (flotter, pencher, rayons, queue) sont dans nuages.css, actifs dès que `mood` est donné.
import type { Actor, Life, Scene } from '../actor';
import type { Spot } from '../places';
import type { Stage } from '../stage';
import { breathe, ease, hop, TAU, there } from './common';
import './nuages.css';

const { sin, cos, PI, abs, max, min, round, hypot } = Math;
const MAP_WIDTH = 412;
/** Juste hors de l'écran, à gauche et à droite (la carte coupe ce qui dépasse). */
const edges = (a: Actor, margin: number) => ({ left: -a.critter.x - margin, right: MAP_WIDTH - a.critter.x + margin });
/** Vitesse ajustée pour un nombre entier de battements : la démarche s'arrête au repos, sans à-coup. */
const paced = (a: Actor, [x, y]: Spot, speed: number, beat: number) => {
  const far = max(1, hypot(x - a.x, y - a.y));
  return far / (beat * max(1, round(far / speed / beat)));
};

// ───────── ce qui vole : traverse l'écran, disparaît, revient par un bord
interface Flight {
  gait: Scene;
  /** Durée de la démarche. */
  beat: number;
  speed: readonly [number, number];
  /** Écart de hauteur autour de sa place. */
  drift: number;
  away: readonly [number, number];
  /** Chance de faire demi-tour hors de l'écran plutôt que de reparaître au bord opposé. */
  back: number;
  /** Petite figure glissée parfois en chemin. */
  trick?: Scene;
}
async function fly(a: Actor, { gait, beat, speed, drift, away, back, trick }: Flight): Promise<void> {
  const { left, right } = edges(a, 55);
  const height = () => a.between(-drift, drift * 0.6);
  let toLeft = a.side === 'left';
  if (a.first && a.chance(0.65)) a.put([a.between(left + 90, right - 90), height()]);
  else {
    a.hide();
    await a.wait(a.first ? a.between(0.3, away[1]) : a.between(...away));
    if (a.chance(back)) toLeft = !toLeft;
    a.put([toLeft ? right : left, height()]);
    a.face(toLeft ? 'left' : 'right');
    a.show();
  }
  const pace = a.between(...speed);
  const go = (to: Spot) => a.go(to, { speed: paced(a, to, pace, beat), gait, ease: false });
  const exit: Spot = [toLeft ? left : right, height()];
  if (trick && a.chance(0.4)) {
    const u = a.between(0.3, 0.6);
    const x = a.x + (exit[0] - a.x) * u;
    if (abs(x - a.x) > 60 && x + a.critter.x > 50 && x + a.critter.x < MAP_WIDTH - 50) {
      await go([x, a.y + (exit[1] - a.y) * u]);
      await a.act(trick);
    }
  }
  await go(exit);
  a.hide();
}

/** Cinq battements d'ailes qui le soulèvent, puis il plane et redescend. */
const FLAP = 0.32;
const flaps = (t: number, until: number) => t < until && (t / FLAP) % 1 >= 0.5;
const birdFlight: Scene = (s) => {
  s.d = 2.6;
  const top = 5 * FLAP;
  s.pose('bas', (t) => flaps(t, top))
    .move((t) => ({ h: 9 * there(t, 0, top, top, s.d) }))
    .form((t) => ({ r: t < top ? 6 * sin((PI * t) / top) : -7 * sin((PI * (t - top)) / (s.d - top)) }), [0, -14]);
};
/** Petite ronde dans les airs, à la vitesse de son vol : il repart comme il est arrivé. */
const birdRound: Scene = (s) => {
  s.d = 7 * FLAP;
  const u = (t: number) => (TAU * t) / s.d;
  s.pose('bas', (t) => flaps(t, s.d))
    .move((t) => ({ x: -17 * sin(u(t)), h: 13 * (1 - cos(u(t))) }))
    .form((t) => ({ sx: max(-1, min(1, 5 * cos(u(t)))), r: 6 * sin(u(t)) }), [0, -14]);
};
/** L'avion ondule à peine. */
const planeFlight: Scene = (s) => {
  s.d = 4;
  s.move((t) => ({ h: 6 * sin((TAU * t) / s.d) })).form((t) => ({ r: 3 * cos((TAU * t) / s.d) }), [0, -14]);
};

// ───────── ce qui flotte : dérive lentement, penche un peu dans le sens du vent
/** Glisse jusqu'à un point ; il penche en route et se redresse en arrivant. */
async function glide(a: Actor, to: Spot, speed: number, lean: number, origin: Spot): Promise<void> {
  const seconds = hypot(to[0] - a.x, to[1] - a.y) / speed;
  if (seconds < 0.2) return;
  const tilt = lean * max(-1, min(1, (to[0] - a.x) / 30));
  await a.go(to, { speed, turn: false, gait: (s) => { s.d = seconds; s.form((t) => ({ r: tilt * sin((PI * t) / seconds) }), origin); } });
}
/** Emporté par le bord le plus proche, il revient un peu plus tard à une autre hauteur. */
async function blownAway(a: Actor, margin: number, up: readonly [number, number], away: readonly [number, number], move: (to: Spot) => Promise<void>): Promise<void> {
  const { left, right } = edges(a, margin);
  const x = -left < right ? left : right;
  await move([x, a.between(...up)]);
  a.hide();
  await a.wait(a.between(...away));
  a.put([x, a.between(-up[1], -up[0]) * 0.6]);
  a.show();
  await move([0, 0]);
}

const balloon: Life = async (a) => {
  a.mood('flotte');
  const move = (to: Spot) => glide(a, to, a.between(13, 18), 2.5, [0, -80]);
  const { s } = a.critter;
  if (a.first) {
    // Déjà ailleurs dans le ciel, chacun à un moment différent de son voyage.
    a.put([a.between(-14, 14), a.between(-25, 25)]);
    await a.wait(a.between(0, 3));
  }
  for (let n = a.chance(0.5) ? 1 : 2; n > 0; n -= 1) {
    await move([a.between(-14, 14), a.between(-30, 26)]);
    if (a.chance(0.6)) await a.act(passengerLooks);
    else await a.wait(a.between(0.5, 2));
  }
  await blownAway(a, 48 * s, [-70, -20], [3, 9], move);
};
/** Le passager se penche et regarde le paysage. */
const passengerLooks: Scene = (s) => {
  s.d = 2.8;
  s.layer('passager', (t) => ({ r: 9 * there(t, 0.1, 0.6, 1, 1.5) - 9 * there(t, 1.2, 1.7, 2.1, 2.7), y: -1.5 * there(t, 0.1, 0.5, 2.2, 2.7) }), [0, -18]);
};

const kite: Life = async (a) => {
  a.mood('danse');
  const move = (to: Spot) => glide(a, to, a.between(24, 40), 15, [0, 0]);
  if (a.first) a.put([a.between(-20, 20), a.between(-20, 20)]);
  // Des rafales : il file d'un côté, de l'autre, s'arrête un instant.
  let side = a.chance(0.5) ? 1 : -1;
  for (let n = round(a.between(3, 6)); n > 0; n -= 1) {
    await move([side * a.between(12, 32), a.between(-26, 22)]);
    side = -side;
    if (a.chance(0.45)) await a.wait(a.between(0.3, 1.6));
  }
  await move([0, 0]);
  if (a.chance(0.75)) await blownAway(a, 45, [-60, -10], [3, 8], move);
};

// ───────── fusée
/** Fumée du réacteur, dans le repère de la fusée : `strength` 0 (rien) à 1, `fall` : vitesse de fuite. */
function smoke(s: Stage, count: number, strength: (t: number) => number, fall: number, size: number): void {
  for (let i = 0; i < count; i += 1) {
    s.prop('fumee-corps', (t) => {
      const u = (t / s.d + i / count) % 1;
      const wide = ((i * 37) % 21) - 10;
      return { x: -13 + (wide - 0.55 * fall) * u, y: 30 + fall * u, s: 0.3 + 0.8 * u, o: 0.85 * sin(PI * u) * strength(t) };
    }, { on: 'back', scale: size });
  }
}
const rocketIdle: Scene = (s) => { s.d = 3.2; smoke(s, 2, () => 0.55, 16, 0.4); };
/** Elle se tasse, tremble à peine, la fumée gonfle. */
const rocketReady: Scene = (s) => {
  s.d = 1.5;
  s.move((t) => ({ x: 0.9 * sin(t * 42) * there(t, 0.2, 0.7, 1.2, 1.5) })).form((t) => ({ sy: 1 - 0.05 * there(t, 0.1, 0.9, 1.15, 1.5) }), [-12, 22]);
  smoke(s, 5, (t) => ease(t, 0, 0.7), 26, 0.7);
};
const rocketUp: Scene = (s) => { s.d = 0.8; smoke(s, 5, () => 1, 80, 0.7); };
const rocketDown: Scene = (s) => { s.d = 1.4; smoke(s, 3, () => 0.7, 22, 0.55); };
const rocket: Life = async (a) => {
  a.mood('flotte');
  // Elle part dans l'axe de son nez, jusque derrière le bord.
  const { left, right } = edges(a, 60);
  const x = a.side === 'left' ? right : left;
  const out: Spot = [x, -abs(x) * 1.75];
  if (a.first && a.chance(0.3)) { a.hide(); await a.wait(a.between(0.5, 6)); }
  else {
    await a.loop(rocketIdle, a.between(6, 14));
    await a.act(rocketReady);
    // Visée plus loin que le bord : elle accélère encore quand elle quitte l'écran.
    await a.go([out[0] * 1.5, out[1] * 1.5], { speed: 125, gait: rocketUp, turn: false });
    a.hide();
    await a.wait(a.between(2, 6));
  }
  a.put(out);
  a.show();
  await a.go([0, 0], { speed: 42, gait: rocketDown, turn: false });
};

// ───────── licorne
/** Le nuage gonfle devant ses sabots, le temps qu'elle y plonge ou qu'elle en sorte. */
function cloudOpens(s: Stage, on: (t: number) => number): void {
  [[-28, 13, 1], [31, 14, 1.05], [2, 18, 1.35]].forEach(([x, y, size], i) =>
    s.prop('fumee-corps', (t) => ({ x: x as number, y: (y as number) + 6 * (1 - on(t)), s: 0.4 + 0.6 * on(t) + 0.03 * sin(t * 7 + i * 2), o: min(1, on(t) * 1.6) }), { scale: size as number, class: 'critter__img--nuit' }));
}
const DEEP = 82;
const unicornDives: Scene = (s) => {
  s.d = 2.2;
  s.clipBelow(10).move((t) => ({ y: DEEP * ease(t, 0.95, 1.75), h: 13 * there(t, 0.45, 0.75, 0.75, 1.05) })).form((t) => ({ sy: 1 - 0.07 * there(t, 0.15, 0.4, 0.45, 0.6) }));
  cloudOpens(s, (t) => there(t, 0.2, 0.8, 1.65, 2.15));
};
const unicornRises: Scene = (s) => {
  s.d = 2.2;
  s.clipBelow(10).move((t) => ({ y: DEEP * (1 - ease(t, 0.45, 1.25)), h: 9 * there(t, 1, 1.3, 1.3, 1.6) })).form((t) => ({ sy: 1 - 0.06 * there(t, 1.55, 1.7, 1.7, 1.95) }));
  cloudOpens(s, (t) => there(t, 0, 0.5, 1.45, 2.1));
};
/** Elle hoche la tête et se dandine, contente. */
const unicornSways: Scene = (s) => { s.d = 2; s.form((t) => ({ r: 3 * sin(TAU * t) * there(t, 0, 0.4, 1.6, 2), sy: 1 + 0.015 * sin(TAU * t) }), [6, 0]); };
const unicorn: Life = async (a) => {
  const trot = { speed: 26, gait: hop(0.42, 5) };
  if (a.first && a.chance(0.3)) { a.hide(); await a.wait(a.between(0.5, 5)); a.show(); await a.act(unicornRises); }
  await a.loop(breathe(2.8, 0.018), a.between(4, 8));
  if (a.chance(0.5)) await a.act(unicornSways);
  // Son nuage est petit : trois pas de côté, pas plus.
  if (a.chance(0.6)) {
    await a.go([-12, 1], trot);
    await a.loop(breathe(2.6, 0.018), a.between(2, 4));
    await a.go([0, 0], trot);
    a.face(a.critter.f ? 'right' : 'left');
    await a.loop(breathe(2.6, 0.018), a.between(2, 4));
  }
  await a.act(unicornDives);
  a.hide();
  await a.wait(a.between(3, 7));
  a.show();
  await a.act(unicornRises);
};

// ───────── soleil : il se couche derrière son nuage, puis se relève
const SET = 122;
const sunAt = (seconds: number, low: (t: number) => number): Scene => (s) => {
  s.d = seconds;
  s.clipBelow(57).move((t) => ({ y: SET * low(t) })).layer('rayons', (t) => ({ s: 1 - 0.22 * ease(low(t), 0, 0.5) })).kid(0, (t) => ({ s: 1 + 0.2 * ease(low(t), 0, 0.35) }));
};
const sun: Life = async (a) => {
  a.mood('brille');
  await a.wait(a.first ? a.between(4, 16) : a.between(16, 28));
  a.mood('couche');
  await a.act(sunAt(5, (t) => ease(t, 0, 5)));
  await a.act(sunAt(a.between(1.5, 4), () => 1));
  await a.act(sunAt(5, (t) => 1 - ease(t, 0, 5)));
};

// ───────── lune : elle dort ; rarement, elle ouvre un œil et se rendort
const moonPeeks: Scene = (s) => { s.d = 3; s.pose('oeil', (t) => (t > 0.3 && t < 1.5) || (t > 1.65 && t < 2.6)).form((t) => ({ s: 1 + 0.02 * there(t, 0.2, 0.6, 2.3, 2.9) }), [-18, 0]); };
const moon: Life = async (a) => {
  a.mood('dort');
  await a.wait(a.between(12, 26));
  await a.act(moonPeeks);
};

export const CLOUDS: Record<string, Life> = {
  oiseau: (a) => fly(a, { gait: birdFlight, beat: 2.6, speed: [40, 58], drift: 55, away: [2, 8], back: 0.45, trick: birdRound }),
  avion: (a) => fly(a, { gait: planeFlight, beat: 4, speed: [44, 54], drift: 35, away: [4, 10], back: 1 }),
  ballon: balloon,
  cerfvolant: kite,
  fusee: rocket,
  licorne: unicorn,
  soleil: sun,
  lune: moon,
};
