// Vie permanente de la forêt. Ceux qui marchent flânent autour de leur place puis filent derrière les arbres ou hors de l'écran ;
// la chouette s'envole, la grenouille et la cane plongent ; la porte et la balançoire bougent à peine.
import { MAP_WIDTH } from '../../layout';
import type { Actor, Life, Scene } from '../actor';
import { kidsOf } from '../cast';
import type { Spot, Way } from '../places';
import type { Frame, Stage } from '../stage';
import { breathe, ease, TAU, there } from './common';
import './foret.css';

const { sin, cos, PI, abs, min, max, hypot, round, sign } = Math;
const arc = (u: number) => (u > 0 && u < 1 ? 4 * u * (1 - u) : 0);
const during = (t: number, a: number, b: number) => t >= a && t < b;

// ───────── ceux qui marchent
interface Allure {
  /** Longueur (pixels de carte) et durée (secondes) d'une foulée. */
  stride: number;
  seconds: number;
  /** Part de la foulée passée à avancer ; le reste, il est ramassé au sol. 1 : il avance sans arrêt. */
  push?: number;
  lift: number;
  /** Déformation pendant la foulée (0 à 1), au repos au début et à la fin. */
  form?: (u: number) => Frame;
  /** Nombre de foulées d'affilée avant un petit arrêt : l'écureuil avance par à-coups. */
  burst?: number;
}

/** Se retourne en pivotant (l'image s'amincit) plutôt que d'un coup. */
async function turn(a: Actor, side: 'left' | 'right'): Promise<void> {
  if (a.side === side) return;
  await a.act((s) => { s.d = 0.1; s.form((t) => ({ sx: 1 - 0.55 * ease(t, 0, 0.1) })); });
  a.face(side);
  await a.act((s) => { s.d = 0.12; s.form((t) => ({ sx: 0.45 + 0.55 * ease(t, 0, 0.12) })); });
}

/** Trajet en ligne droite, en un nombre entier de foulées : il part et arrive les pattes au sol, et ne glisse pas entre deux bonds. */
async function trip(a: Actor, to: Spot, allure: Allure): Promise<void> {
  const { seconds, push = 1, lift, form, burst } = allure;
  const [dx, dy] = [to[0] - a.x, to[1] - a.y];
  const far = hypot(dx, dy);
  if (far < 1) return;
  if (abs(dx) > 4) await turn(a, dx > 0 ? 'right' : 'left');
  const n = max(1, round(far / allure.stride));
  if (burst && n > burst + 1) {
    await trip(a, [a.x + (dx * burst) / n, a.y + (dy * burst) / n], { ...allure, burst: 0 });
    await a.wait(a.between(0.2, 0.8));
    return trip(a, to, allure);
  }
  const step = far / n;
  await a.go(to, {
    speed: step / seconds,
    ease: false,
    gait: (s) => {
      s.d = seconds;
      // Le trajet avance à vitesse constante : ce décalage retient l'animal au sol, puis le lance.
      const shift = (t: number) => (push < 1 ? (step * (ease(t / seconds, 0, push) - t / seconds)) / a.critter.s : 0);
      const mirror = a.side === 'right' ? -1 : 1;
      s.move((t) => ({ x: (mirror * dx * shift(t)) / far, y: (dy * shift(t)) / far, h: lift * arc(t / seconds / push) }));
      if (form) s.form((t) => form(t / seconds));
    },
  });
}

/** Pose le morceau de décor de devant, sans bouger ni disparaître. */
async function behind(a: Actor, way: Way): Promise<void> {
  const hidden = a.hidden;
  await a.leave({ ...way, pts: [] });
  if (!hidden) a.show();
}
async function hideAway(a: Actor, way: Way, allure: Allure): Promise<void> {
  await behind(a, way);
  for (const p of way.pts) await trip(a, p, allure);
  a.hide();
}
async function comeHome(a: Actor, way: Way, allure: Allure): Promise<void> {
  await behind(a, way);
  a.put(way.pts[way.pts.length - 1]!);
  a.show();
  for (const p of [...way.pts.slice(0, -1).reverse(), [0, 0] as const]) await trip(a, p, allure);
  // Rentré chez lui : le décor de devant s'enlève.
  await a.comeBack({ ...way, pts: [[0, 0]] });
}

interface Habits {
  idle: Scene;
  /** Ce qu'il fait de temps en temps sur place. */
  extras: Scene[];
  walk: Allure;
  /** Allure pour partir se cacher (celle de la promenade par défaut). */
  dash?: Allure;
  /** Chance de partir se cacher plutôt que de flâner. */
  hides: number;
  /** Secondes passées caché. */
  away?: readonly [number, number];
}

/** Il vit un moment sur place, puis flâne d'un point à l'autre ou part se cacher ; il finit toujours chez lui. */
async function wander(a: Actor, { idle, extras, walk, dash = walk, hides, away = [3, 8] }: Habits): Promise<void> {
  const { walks, ways } = a.places;
  const settle = async (seconds: number) => {
    await a.loop(idle, a.between(0.5, 1) * seconds);
    if (a.chance(0.75)) await a.act(a.pick(extras));
  };
  if (a.first && ways.length > 0 && a.chance(0.4)) {
    a.hide();
    await a.wait(a.between(0.3, away[1]));
    await comeHome(a, a.pick(ways), walk);
  }
  await settle(4);
  if (ways.length > 0 && a.chance(walks.length > 0 ? hides : 0.7)) {
    await hideAway(a, a.pick(ways), dash);
    await a.wait(a.between(...away));
    await comeHome(a, a.pick(ways), walk);
  } else if (walks.length > 0) {
    const stops = a.chance(0.5) ? 1 : 2;
    for (let i = 0; i < stops; i += 1) { await trip(a, a.pick(walks), walk); await settle(3); }
    await trip(a, [0, 0], walk);
  }
}

/** Étirement en l'air, écrasement à la réception. */
const bound = (push: number, stretch = 0.1) => (u: number): Frame => {
  const q = u < push ? stretch * sin((PI * u) / push) : -1.1 * stretch * sin((PI * (u - push)) / (1 - push));
  return { sy: 1 + q, sx: 1 - 0.7 * q };
};
/** Se dresse et guette. */
const lookout = (tall = 0.07, tilt = 0): Scene => (s) => {
  s.d = 2.4;
  const up = (t: number) => there(t, 0.15, 0.45, 1.8, 2.3);
  s.form((t) => ({ sy: 1 + tall * up(t), sx: 1 - 0.5 * tall * up(t), r: tilt * up(t) }));
};

/** Lapin : par bonds, avec un temps d'arrêt entre deux ; remue les oreilles, se dresse. */
const lapin: Life = (a) => wander(a, {
  idle: breathe(),
  extras: [
    (s) => { s.d = 1.7; s.pose('oreilles', (t) => during(t, 0.3, 0.5) || during(t, 0.68, 0.86) || during(t, 1.25, 1.45)); },
    lookout(),
  ],
  walk: { stride: 28, seconds: 0.62, push: 0.68, lift: 11, form: bound(0.68) },
  dash: { stride: 34, seconds: 0.5, push: 0.8, lift: 13, form: bound(0.8) },
  hides: 0.55,
});

/** Renard : trottine à petits pas vifs ; penche la tête, intrigué. */
const renard: Life = (a) => wander(a, {
  idle: breathe(2.8),
  extras: [
    (s) => { s.d = 2.6; s.pose('tete', (t) => during(t, 0.3, 2.1)).form((t) => ({ sy: 1 - 0.03 * (there(t, 0.15, 0.3, 0.3, 0.5) + there(t, 1.95, 2.1, 2.1, 2.3)) })); },
    lookout(0.05, -3),
  ],
  walk: { stride: 19, seconds: 0.34, lift: 4, form: (u) => ({ r: -2 * sin(TAU * u), sy: 1 + 0.03 * sin(PI * u) }) },
  hides: 0.55,
  away: [2, 6],
});

/** Hérisson : lent, au ras du sol, en se dandinant ; renifle, se met en boule un instant. */
const herisson: Life = (a) => wander(a, {
  idle: breathe(3, 0.025),
  extras: [
    (s) => { s.d = 2.2; s.form((t) => ({ r: -4 * there(t, 0.1, 0.5, 1.7, 2.1) + 1.2 * sin(t * 16) * there(t, 0.4, 0.6, 1.5, 1.7) })); },
    (s) => {
      s.d = 3.6;
      s.pose('boule', (t) => during(t, 0.3, 3), (t) => ({ y: 5, r: 4 * sin(t * 5) * there(t, 0.9, 1.2, 2.2, 2.6), s: 1 + 0.015 * sin(t * 3) }), [0, -20])
        .roundShadow((t) => during(t, 0.3, 3), [4, 6])
        .form((t) => ({ sy: 1 - 0.14 * (there(t, 0.12, 0.3, 0.3, 0.5) + there(t, 2.8, 3, 3, 3.25)) }));
    },
  ],
  walk: { stride: 13, seconds: 0.56, lift: 1, form: (u) => ({ r: 2.6 * sin(TAU * u) }) },
  hides: 0.45,
  away: [1.5, 5],
});

/** Faon : broute longuement, relève la tête, marche à petits pas ; file par bonds derrière les arbres. */
const graze: Scene = (s) => {
  s.d = 4.8;
  s.pose('broute', (t) => during(t, 0.35, 4.4), (t) => ({ r: 1.3 * sin(TAU * 1.5 * (t - 0.35)) * there(t, 0.6, 0.9, 3.8, 4.2) }), [18, 0])
    .form((t) => ({ r: -7 * there(t, 0.1, 0.35, 0.35, 0.36) + 5 * there(t, 0.35, 0.36, 0.36, 0.6) - 6 * there(t, 4.39, 4.4, 4.4, 4.7) }), [18, 0]);
};
const faon: Life = (a) => wander(a, {
  idle: a.chance(0.6) ? graze : breathe(2.8, 0.015),
  extras: [graze, lookout(0.05, 2)],
  walk: { stride: 20, seconds: 0.5, lift: 3, form: (u) => ({ r: 1.6 * sin(TAU * u) }) },
  dash: { stride: 38, seconds: 0.52, push: 0.86, lift: 12, form: (u) => ({ r: 5 * cos((PI * u) / 0.86) * arc(u / 0.86) }) },
  hides: 0.5,
});

/** Écureuil : trois petits bonds, un arrêt, il repart ; grignote sa noisette. */
const nibble: Scene = (s) => {
  s.d = 3;
  s.pose('mange', (t) => during(t, 0.25, 2.7), (t) => ({ y: -0.7 * abs(sin(t * 15)) * there(t, 0.4, 0.5, 2.3, 2.5) }));
};
const ecureuil: Life = (a) => wander(a, {
  idle: a.chance(0.5) ? nibble : breathe(1.8),
  extras: [nibble, lookout(0.06, 4)],
  walk: { stride: 19, seconds: 0.26, push: 0.9, lift: 6, form: bound(0.9, 0.08), burst: 3 },
  hides: 0.55,
});

// ───────── chouette : sommeille, cligne des yeux ; s'envole par le bord le plus proche et revient
const flight = (a: Actor, to: Spot, speed: number, lift: number) => {
  const d = hypot(to[0] - a.x, to[1] - a.y) / speed;
  const lean = 9 * sign(to[0] - a.x);
  return a.go(to, {
    speed, turn: false,
    gait: (s) => {
      s.d = d;
      s.pose('ailes', () => true).move((t) => ({ h: lift * sin((PI * t) / d) + 2.5 * sin(t * 26) }))
        .form((t) => ({ sy: 1 + 0.16 * sin(t * 26), r: lean * there(t, 0, d * 0.25, d * 0.7, d) }));
    },
  });
};
const crouch: Scene = (s) => { s.d = 0.5; s.form((t) => ({ sy: 1 - 0.12 * there(t, 0, 0.2, 0.25, 0.5), sx: 1 + 0.06 * there(t, 0, 0.2, 0.25, 0.5) })); };
const chouette: Life = async (a) => {
  const [left, right] = [-a.critter.x - 45, MAP_WIDTH - a.critter.x + 45];
  const [near, far] = -left < right ? [left, right] : [right, left];
  const leaves = a.first ? a.chance(0.3) : a.chance(0.55);
  if (!a.first || !leaves) {
    await a.loop(breathe(3), a.between(3, 7));
    // Cligne des deux yeux, penche la tête, ou s'endort et se réveille en sursaut.
    await a.act(a.pick<Scene>([
      (s) => { s.d = 1.4; s.pose('dort', (t) => during(t, 0.3, 0.45) || during(t, 0.65, 0.8)); },
      (s) => { s.d = 2.4; s.form((t) => ({ r: 8 * there(t, 0.1, 0.4, 1.1, 1.4) - 6 * there(t, 1.1, 1.5, 1.8, 2.2) })).pose('dort', (t) => during(t, 1.15, 1.3)); },
    ]));
    if (a.chance(0.6)) {
      await a.loop((s) => { s.d = 4; s.pose('dort', () => true).form((t) => ({ sy: 1 + 0.035 * sin((TAU * t) / 4), r: 1.5 * sin((TAU * t) / 4) })); }, a.between(4, 11));
      await a.act(crouch);
    }
  }
  if (!leaves) return;
  if (!a.first) {
    await a.act(crouch);
    // En vol elle ne répond pas au toucher : ses surprises partent d'une chouette posée.
    a.hidden = true;
    // Le plus souvent elle disparaît tout près ; parfois elle traverse l'écran.
    if (a.chance(0.75)) await flight(a, [near, -62], 75, 14);
    else await flight(a, [far, -120], 105, 26);
  }
  a.hide();
  await a.wait(a.between(3, 9));
  a.put([near, -70]);
  a.show();
  a.hidden = true;
  await flight(a, [0, 0], 70, 10);
  a.hidden = false;
  await a.act(crouch);
};

// ───────── la mare
/** Rond dans l'eau. */
const ripple = (s: Stage, at: number, x: number, y: number, size = 1) => {
  s.shape('glow', (t) => { const u = min(1, max(0, (t - at) / 1.3)); return { x, y, s: size * (0.25 + 0.75 * u), sy: 0.5, o: u > 0 && u < 1 ? 0.85 * (1 - u) : 0 }; },
    { on: 'back', color: 'radial-gradient(closest-side, rgba(255,255,255,0) 58%, rgba(255,255,255,.9) 80%, rgba(255,255,255,0))' });
};
/** Petite gerbe discrète. */
const plop = (s: Stage, at: number, x: number, y: number, scale: number) => {
  s.prop('gerbe-corps', (t) => ({ x: x - 28 * scale, y, sy: 0.3 + 0.7 * ease(t, at, at + 0.14), o: during(t, at, at + 0.45) ? 1 - ease(t, at + 0.2, at + 0.45) : 0 }), { scale });
};

/** Canetons qui flottent, chacun à son rythme ; `n` tours complets : la scène boucle. */
const bob = (s: Stage, i: number, t: number): Frame => {
  const p = (TAU * t * (2 + (i % 3))) / s.d;
  return { x: 1.6 * sin((TAU * t) / s.d), y: 0.7 * sin(p), r: 2 * sin(p) };
};
const float: Scene = (s) => {
  s.d = 6;
  s.move((t) => ({ x: 1.6 * sin((TAU * t) / s.d), y: 0.6 * sin((TAU * 2 * t) / s.d) })).form((t) => ({ r: 1.3 * sin((TAU * 2 * t) / s.d) }));
  for (let i = 0; i < s.kids; i += 1) s.kid(i, (t) => bob(s, i, t));
};
/** Toute la famille fait le tour de la mare à la file, puis reprend sa place. */
const parade = (homes: readonly Spot[]): Scene => (s) => {
  s.d = 13;
  // Ovale de la file, autour de la place de la cane ; retard de chacun, en tours.
  const [cx, cy, rx, ry] = [15, 6, 24, 10];
  const late = [0, 0.22, 0.38, 0.54];
  const at = (i: number, t: number): Spot => {
    const u = min(1, max(0, (t - 0.6) / (s.d - 1.2)));
    const turnAt = TAU * (0.37 + u * u * (3 - 2 * u) - late[i]!);
    const w = there(t, 0.4, 3, s.d - 3, s.d - 0.4);
    const [hx, hy] = homes[i]!;
    return [w * (cx + rx * cos(turnAt) - hx), w * (cy - ry * sin(turnAt) - hy)];
  };
  const swim = (i: number, t: number) => {
    const [x, y] = at(i, t);
    const [bx, by] = at(i, max(0, t - 0.1));
    const [nx, ny] = at(i, min(s.d, t + 0.1));
    const speed = hypot(nx - bx, ny - by);
    // De 1 (vers la gauche, comme l'image, ou à l'arrêt) à -1 (vers la droite) ; l'image s'amincit quand il vire.
    const f = 1 + min(1, speed / 0.8) * ((bx - nx) / (speed || 1) - 1);
    return { x, y, right: f < 0, sx: min(1, 0.55 + 1.6 * abs(f)), r: 2 * sin(t * 6 + i) * min(1, speed) };
  };
  // Vers la droite, une image en miroir prend le relais : un miroir animé passerait par une largeur nulle.
  s.move((t) => { const { x, y } = swim(0, t); return { x, y }; }).form((t) => { const { sx, r } = swim(0, t); return { sx, r }; })
    .pose('corps', (t) => swim(0, t).right, () => ({ sx: -1 }));
  for (let i = 0; i < min(s.kids, 3); i += 1) {
    const [hx, hy] = homes[i + 1]!;
    s.kid(i, (t) => { const { right, ...f } = swim(i + 1, t); return { ...f, o: right ? 0 : 1 }; });
    s.prop('caneton-ombref', (t) => { const { x, y, right } = swim(i + 1, t); return { x: hx + x, y: hy + y, o: right ? 1 : 0 }; }, { on: 'back' });
    s.prop('caneton-corps', (t) => { const { x, y, sx, r, right } = swim(i + 1, t); return { x: hx + x, y: hy + y, sx: -sx, r, o: right ? 1 : 0 }; }, { on: 'back' });
  }
};
/** La cane met la tête sous l'eau ; `under` : elle disparaît tout entière pendant ces secondes-là. */
const dabble = (under = 0): Scene => (s) => {
  const sink = 2.4;
  const out = sink + 0.5 + under;
  s.d = out + (under ? 1.4 : 0.9);
  const down = (t: number) => (under ? there(t, sink, sink + 0.5, out, out + 0.35) : 0);
  s.clipBelow(10).move((t) => ({ y: 34 * down(t), o: 1 - down(t) ** 3 }))
    .pose('plonge', (t) => during(t, 0.35, out - (under ? 0.2 : 0.3)), (t) => ({ r: 6 * sin(t * 7), y: sin(t * 5) }))
    .roundShadow((t) => during(t, 0.35, under ? sink + 0.15 : out - 0.3), [4, 5], 0.7)
    .form((t) => ({ r: -26 * there(t, 0.08, 0.35, 0.35, 0.36) - (under ? 0 : 26 * there(t, out - 0.31, out - 0.3, out - 0.3, out)) + 4 * sin(t * 22) * there(t, out + 0.35, out + 0.45, s.d - 0.6, s.d - 0.1) }));
  ripple(s, 0.35, -4, 4, 0.8); plop(s, 0.35, -6, 3, 0.3);
  if (under) { ripple(s, sink + 0.25, 4, 5, 1.1); ripple(s, out - 0.1, 0, 4, 1.2); plop(s, out - 0.05, 0, 6, 0.42); }
  for (let i = 0; i < s.kids; i += 1) s.kid(i, (t) => { const f = bob(s, i, t); return { ...f, x: (f.x ?? 0) - (i === 0 ? 5 : 3) * there(t, sink, sink + 0.8, s.d - 0.9, s.d - 0.1) }; });
};
const cane: Life = async (a) => {
  await a.loop(float, a.between(3, 13));
  const what = a.between(0, 1);
  if (what < 0.5) await a.act(parade([[0, 0], ...kidsOf(a.critter).map((k): Spot => [k.x, k.y])]));
  else await a.act(dabble(what < 0.8 ? a.between(2, 3.5) : 0));
};

/** Grenouille : gonfle les joues, saute à l'eau, reste sous la surface, montre les yeux puis remonte sur son nénuphar. */
const POOL: Spot = [-10, 17];
/** Ligne d'eau de l'endroit où elle plonge, sous laquelle on ne la voit plus. */
const WATER = POOL[1] + 1;
const leap = (t: number, a: number, b: number) => ({ u: min(1, max(0, (t - a) / (b - a))), h: 22 * arc((t - a) / (b - a)) });
const grenouille: Life = async (a) => {
  const starts = a.first && a.chance(0.35);
  if (!starts) {
    await a.loop(breathe(1.6, 0.03), a.between(3, 7));
    if (a.chance(0.8)) {
      await a.act((s) => {
        s.d = 3.2;
        const puff = (t: number) => max(0, sin((TAU * (t - 0.2)) / 0.9));
        const on = (t: number) => during(t, 0.2, 2.9) && puff(t) > 0.02;
        s.pose('gonfle', on, (t) => ({ sx: 1 + 0.09 * puff(t), sy: 1 + 0.05 * puff(t) }));
      }, a.pick([1, 1, 2]));
      await a.loop(breathe(1.6, 0.03), a.between(2, 5));
    }
    if (a.chance(0.25)) return;
    await a.act((s) => {
      s.d = 1.9;
      s.clipBelow(WATER).move((t) => { const { u, h } = leap(t, 0.25, 0.68); return { x: POOL[0] * u, y: POOL[1] * u + 26 * ease(t, 0.64, 0.9), h }; })
        .form((t) => ({ sy: 1 - 0.2 * there(t, 0, 0.18, 0.2, 0.3) + 0.12 * arc((t - 0.25) / 0.43), r: -10 * there(t, 0.3, 0.45, 0.5, 0.7) }));
      plop(s, 0.64, POOL[0], WATER + 2, 0.36); ripple(s, 0.66, POOL[0], WATER, 0.9);
    });
  }
  a.hide();
  await a.wait(a.between(4, 9));
  a.show();
  await a.act((s) => {
    s.d = 4.4;
    // Les yeux d'abord, à fleur d'eau ; puis elle s'enfonce pour prendre son élan et saute.
    const deep = (t: number) => 26 - 20 * ease(t, 0.1, 0.9) + 8 * there(t, 2.7, 3, 3.02, 3.12) - 6 * ease(t, 3.02, 3.16) + 0.6 * sin(t * 4) * there(t, 0.6, 0.9, 2.4, 2.7);
    s.clipBelow(WATER).move((t) => { const { u, h } = leap(t, 3.08, 3.58); return { x: POOL[0] * (1 - u), y: POOL[1] * (1 - u) + deep(t) * (1 - ease(t, 3.05, 3.2)), h }; })
      .form((t) => ({ sy: 1 - 0.16 * there(t, 3.54, 3.62, 3.66, 3.9) }));
    ripple(s, 0.2, POOL[0], WATER, 0.7); ripple(s, 3.05, POOL[0], WATER, 0.9); plop(s, 3.04, POOL[0], WATER + 2, 0.3);
  });
};

// ───────── la cabane : presque rien
/** Porte : la fenêtre luit doucement de temps en temps, ou la porte s'entrouvre puis se referme. */
const porte: Life = async (a) => {
  await a.wait(a.between(4, 11));
  await a.act(a.chance(0.6)
    ? (s) => { s.d = 5; s.shape('glow', (t) => ({ x: -1, y: -60, s: 0.9 + 0.05 * sin(t * 3), o: there(t, 0, 1.4, 3.2, 5) * (0.55 + 0.08 * sin(t * 7)) })); }
    : (s) => { s.d = 4; s.layer('corps', (t) => ({ sx: 1 - 0.26 * there(t, 0.2, 1.2, 2.6, 3.3) + 0.03 * there(t, 3.25, 3.3, 3.3, 3.6) }), [-12, 0]); });
};
/** Balançoire : la brise la berce, une bouffée de vent la pousse un peu plus fort. */
const balancoire: Life = (a) => {
  const gust = a.between(1, 4.5);
  return a.act((s) => { s.d = 10.8; s.layer('corps', (t) => ({ r: (1.3 + gust * there(t, 1, 4, 5, 9.8)) * sin((TAU * t) / 2.7) }), [69, -71]); });
};

export const FOREST: Record<string, Life> = { lapin, renard, herisson, faon, ecureuil, chouette, cane, grenouille, porte, balancoire };
