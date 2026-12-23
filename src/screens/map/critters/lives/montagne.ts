// Vie permanente : montagne. Les troupeaux broutent et sortent du pré, la marmotte rentre dans son terrier, l'aigle passe et repasse ;
// les objets (bonhomme de neige, chalets, luge) restent presque immobiles.
import type { Actor, Life, Scene } from '../actor';
import { kidsOf } from '../cast';
import type { Spot, Way } from '../places';
import { breathe, ease, TAU, there, walk } from './common';
import './montagne.css';

const { sin, cos, PI, abs, max, min, hypot, round, floor, atan2 } = Math;
const arc = (t: number, a: number, d: number) => { const u = (t - a) / d; return u > 0 && u < 1 ? 4 * u * (1 - u) : 0; };

// ───────── trajets
/** Démarche réglée sur chaque étape du trajet : un nombre entier de pas, donc aucun à-coup à l'arrivée. */
function paced(a: Actor, path: readonly Spot[], speed: number, step: number, gait: (seconds: number) => Scene): Scene {
  let i = 0;
  const left = () => hypot(path[i]![0] - a.x, path[i]![1] - a.y);
  return (s) => {
    while (i < path.length - 1 && left() < 1) i += 1;
    const seconds = max(0.1, left() / speed);
    gait(seconds / max(1, round(seconds / step)))(s);
  };
}
const back = (way: Way): Spot[] => [...way.pts.slice(0, -1).reverse(), [0, 0]];
/** Le même chemin en petites étapes : une pierre après l'autre. */
const stones = (from: Spot, pts: readonly Spot[], length: number): Spot[] => pts.flatMap((to, i) => {
  const [x, y] = pts[i - 1] ?? from;
  const n = max(1, round(hypot(to[0] - x, to[1] - y) / length));
  return Array.from({ length: n }, (_, j): Spot => [x + ((to[0] - x) * (j + 1)) / n, y + ((to[1] - y) * (j + 1)) / n]);
});

interface Herd {
  /** Un moment sur place. */
  rest: () => Promise<void>;
  go: (to: Spot) => Promise<void>;
  leave: (way: Way) => Promise<void>;
  comeBack: (way: Way) => Promise<void>;
  ways?: Way[];
  away: readonly [number, number];
}
/** Une bête au pré : elle reste un moment, puis fait quelques pas ou s'en va, et revient. */
async function pasture(a: Actor, { rest, go, leave, comeBack, away, ways = a.places.ways }: Herd): Promise<void> {
  const { walks } = a.places;
  if (a.first && ways.length > 0 && a.chance(0.4)) {
    a.hide();
    await a.wait(a.between(0.5, away[1]));
    await comeBack(a.pick(ways));
  }
  await rest();
  if (ways.length > 0 && a.chance(0.6)) {
    await leave(a.pick(ways));
    await a.wait(a.between(...away));
    await comeBack(a.pick(ways));
  } else if (walks.length > 0) {
    await go(a.pick(walks));
    await rest();
    await go([0, 0]);
  }
}

// ───────── vaches et moutons
/** Broute : la tête descend (image « broute »), arrache l'herbe par petits coups, remonte. */
const graze = (seconds: number, kid?: (t: number) => { x: number; h: number }): Scene => (s) => {
  s.d = seconds;
  const [down, up] = [0.3, seconds - 0.3];
  const low = (t: number) => t >= down && t < up;
  const chew = (t: number) => there(t, 0.7, 1, seconds - 1, seconds - 0.7);
  s.pose('broute', low);
  s.form((t) => (low(t)
    ? { r: 4 - 4 * there(t, down, down + 0.25, up - 0.25, up) + 1.1 * sin(t * 5.2) * chew(t), sy: 1 + 0.012 * sin(t * 10.4) * chew(t) }
    : { r: -5 * (t < down ? ease(t, 0, down) : 1 - ease(t, up, seconds)) }), [16, 0]);
  if (kid) s.kid(0, kid);
};
/** Tête haute : elle rumine, la cloche se balance un peu. */
const chewCud: Scene = (s) => {
  s.d = 3.2;
  const u = (t: number) => (TAU * t) / s.d;
  s.form((t) => ({ sy: 1 + 0.014 * sin(u(t) * 2), r: 0.8 * sin(u(t)) })).layer('cloche', (t) => ({ r: 9 * sin(u(t) * 3) * there(t, 0, 0.8, 2.2, 3.2) }), [-28, -13]);
};
/** Pas de vache : lourd, la cloche suit. */
const plod = (seconds: number): Scene => (s) => {
  walk(seconds, 1.9, 1.6)(s);
  s.layer('cloche', (t) => ({ r: 15 * sin((TAU * t) / seconds - 0.8) + 15 * sin(0.8) * cos((TAU * t) / seconds) }), [-28, -13]);
};

const cow: Life = (a) => {
  const speed = 25;
  const gait = (path: readonly Spot[]) => ({ speed, gait: paced(a, path, speed, 0.85, plod) });
  return pasture(a, {
    away: [2, 7],
    rest: async () => {
      if (a.chance(0.5)) await a.act(chewCud);
      await a.act(graze(a.between(3, 5.5)));
      await a.act(chewCud);
      if (a.chance(0.4)) await a.act(graze(a.between(2.5, 4)));
    },
    go: (to) => a.go(to, gait([to])),
    leave: (way) => a.leave(way, gait(way.pts)),
    comeBack: (way) => a.comeBack(way, gait(back(way))),
  });
};

/**
 * Brebis et son agneau, posé devant elle et tourné vers elle. Quand elle se retourne, l'agneau serait projeté de l'autre côté :
 * il passe donc d'abord devant elle en gambadant, puis elle pivote seule. En route, il trotte devant.
 */
const sheep: Life = (a) => {
  const speed = 32;
  const lamb = kidsOf(a.critter)[0];
  const ahead = lamb?.flip ? -1 : 1;
  const across = lamb ? (-2 * lamb.x) / (lamb.s * ahead) : 0;
  const pivot = 0.13;
  const trot = (seconds: number): Scene => (s) => {
    walk(seconds, 2.2, 2.4)(s);
    s.kid(0, (t) => ({ sx: ahead, h: 6 * abs(sin((TAU * t) / seconds)) }));
  };
  /** L'agneau fait demi-tour d'un bond : vers la route, ou vers sa mère. Jamais tout à fait plat : l'image se brouillerait. */
  const about = (from: number, to: number): Scene => (s) => { s.d = 0.4; s.kid(0, (t) => { const v = from + (to - from) * ease(t, 0.08, 0.32); return { sx: v < 0 ? min(-0.2, v) : max(0.2, v), h: 9 * arc(t, 0.03, 0.34) }; }); };
  const setOff = async (side: 'left' | 'right') => {
    if (a.side === side) { if (lamb) await a.act(about(1, ahead)); return; }
    const run = lamb ? 1.25 : pivot;
    await a.act((s) => {
      s.d = run;
      s.form((t) => ({ sx: 1 - 0.8 * ease(t, run - pivot, run) })).kid(0, (t) => ({ x: across * ease(t, 0, run), h: 10 * abs(sin((3 * PI * t) / run)) }));
    });
    a.face(side);
    await a.act((s) => { s.d = pivot; s.form((t) => ({ sx: 0.2 + 0.8 * ease(t, 0, pivot) })).kid(0, () => ({ sx: ahead })); });
  };
  const settle = () => (lamb ? a.act(about(ahead, 1)) : Promise.resolve());
  const gait = (path: readonly Spot[]) => ({ speed, turn: false, gait: paced(a, path, speed, 0.56, trot) });
  // L'agneau dépasse des arbres : ils sortent toujours par le bord, un peu plus loin pour qu'il disparaisse aussi.
  const ways = a.places.ways.filter((w) => w.type === 'bord' && w.pts.length === 1).map((w): Way => {
    const [x, y] = w.pts[0]!;
    return { ...w, pts: [[x + (x > 0 ? 42 : -42), y]] };
  });
  const sideOf = (x: number) => (x > 0 ? 'right' : 'left');
  return pasture(a, {
    away: [1.5, 6],
    ways,
    rest: async () => {
      if (a.chance(0.6)) await a.act(breathe(2.2, 0.018));
      // L'agneau recule d'un petit saut pour lui laisser l'herbe, gambade sur place, et revient.
      const [seconds, play] = [a.between(3.4, 5.5), a.between(1, 1.6)];
      await a.act(graze(seconds, (t) => ({
        x: 15 * there(t, 0.02, 0.3, seconds - 0.32, seconds - 0.04),
        h: 7 * arc(t, 0.02, 0.28) + 13 * arc(t, play, 0.36) + 9 * arc(t, play + 0.42, 0.3) + 7 * arc(t, seconds - 0.32, 0.28),
      })));
      await a.act(breathe(2.2, 0.018), a.chance(0.5) ? 1 : 2);
    },
    go: async (to) => {
      if (abs(to[0] - a.x) > 4) await setOff(sideOf(to[0] - a.x)); else await setOff(a.side);
      await a.go(to, gait([to]));
      await settle();
    },
    leave: async (way) => { await setOff(sideOf(way.pts[0]![0])); await a.leave(way, gait(way.pts)); },
    comeBack: async (way) => { a.face(sideOf(-way.pts[0]![0])); await a.comeBack(way, gait(back(way))); await settle(); },
  });
};

// ───────── bouquetin : de pierre en pierre
/** Un bond : il se ramasse, s'étire en l'air (le nez monte puis descend), amortit. */
const leap = (seconds: number): Scene => (s) => {
  s.d = seconds;
  const up = (t: number) => arc(t, seconds * 0.12, seconds * 0.76);
  const squash = (t: number) => arc(t, 0, seconds * 0.16) + arc(t, seconds * 0.84, seconds * 0.16);
  s.move((t) => ({ h: 13 * up(t) })).form((t) => ({ r: 7 * sin((TAU * t) / seconds) * up(t), sy: 1 + 0.05 * up(t) - 0.07 * squash(t), sx: 1 - 0.03 * up(t) + 0.04 * squash(t) }));
};
/** Il dresse la tête et regarde au loin. */
const gaze = (seconds: number): Scene => (s) => {
  s.d = seconds;
  const k = (t: number) => there(t, 0.1, 0.7, seconds - 0.8, seconds - 0.1);
  s.form((t) => ({ r: 6 * k(t), sy: 1 + 0.03 * k(t) + 0.01 * sin((TAU * 2 * t) / seconds) }), [14, 0]);
};
const ibex: Life = (a) => {
  const speed = 56;
  const gait = (path: readonly Spot[]) => ({ speed, gait: paced(a, path, speed, Infinity, leap) });
  const split = (way: Way): Way => ({ ...way, pts: stones([0, 0], way.pts, 29) });
  return pasture(a, {
    away: [2, 7],
    rest: async () => {
      await a.loop(breathe(2.4, 0.016), a.between(1.5, 4));
      await a.act(gaze(a.between(2.4, 4)));
      if (a.chance(0.45)) { a.face(a.side === 'left' ? 'right' : 'left'); await a.act(breathe(2.4, 0.016)); await a.act(gaze(a.between(2, 3))); }
    },
    go: async (to) => {
      for (const p of stones([a.x, a.y], [to], 26)) { await a.go(p, gait([p])); await a.wait(a.between(0.1, 0.7)); }
    },
    leave: (way) => { const w = split(way); return a.leave(w, gait(w.pts)); },
    comeBack: (way) => { const w = split(way); return a.comeBack(w, gait(back(w))); },
  });
};

// ───────── marmotte : son terrier s'ouvre sous elle et se referme
const DEEP = 74;
// La coupe passe derrière le bourrelet de devant.
const burrow = (depth: (t: number) => number, open: (t: number) => number, h: (t: number) => number, seconds: number): Scene => (s) => {
  s.d = seconds;
  const hole = (t: number) => ({ y: 9, s: open(t) });
  s.clipBelow(21).move((t) => ({ y: depth(t), h: h(t) })).prop('trou-corps', hole, { on: 'back' }).prop('bordtrou-corps', hole);
};
const digIn = burrow((t) => DEEP * ease(t, 0.55, 0.85), (t) => there(t, 0.05, 0.35, 1.15, 1.5), (t) => 9 * arc(t, 0.3, 0.3), 1.55);
/** Elle montre d'abord le bout du nez, regarde, se cache, puis sort. */
const popOut = burrow((t) => DEEP - 38 * there(t, 0.4, 0.75, 1.9, 2.05) - DEEP * ease(t, 2.4, 2.65), (t) => there(t, 0.05, 0.35, 3, 3.35), (t) => 9 * arc(t, 2.55, 0.32), 3.4);
/** Dressée sur ses pattes, elle siffle : les bras se lèvent, le corps s'étire. */
const whistle: Scene = (s) => {
  s.d = 2.1;
  const k = (t: number) => there(t, 0.05, 0.3, 1.7, 2);
  s.pose('bras', (t) => t > 0.2 && t < 1.8).form((t) => ({ sy: 1 + 0.07 * k(t) + 0.025 * sin(t * 15) * there(t, 0.4, 0.5, 1.4, 1.6), sx: 1 - 0.03 * k(t) }));
};
/** Elle se penche d'un côté puis de l'autre. */
const peer: Scene = (s) => {
  s.d = 3;
  s.form((t) => ({ r: -5 * there(t, 0.2, 0.6, 1.2, 1.6) + 5 * there(t, 1.4, 1.8, 2.4, 2.8), sy: 1 + 0.015 * sin((TAU * 2 * t) / 3) }));
};
const marmot: Life = async (a) => {
  const { walks } = a.places;
  const speed = 26;
  const waddle = (to: Spot) => a.go(to, { speed, turn: false, gait: paced(a, [to], speed, 0.42, (d) => walk(d, 4.5, 2.5)) });
  const below = async (to: Spot) => { a.hide(); await a.wait(a.between(2, 6.5)); a.put(to); a.show(); await a.act(popOut); };
  const rest = async () => {
    await a.loop(breathe(2, 0.022), a.between(1, 3));
    await a.act(a.chance(0.45) ? whistle : peer);
    if (a.chance(0.5)) await a.act(breathe(2, 0.022));
  };
  if (a.first && a.chance(0.5)) await below([0, 0]);
  await rest();
  const to = walks.length > 0 && a.chance(0.75) ? a.pick(walks) : ([0, 0] as const);
  await a.act(digIn);
  await below(to);
  await rest();
  if (hypot(to[0], to[1]) < 1) return;
  // Retour à la maison à petits pas, ou par le tunnel.
  if (a.chance(0.55)) await waddle([0, 0]); else { await a.act(digIn); await below([0, 0]); }
};

// ───────── aigle : il traverse le ciel en planant, fait parfois un grand cercle, et sort de l'écran entre deux passages
const GLIDE = 24;
const eagle: Life = async (a) => {
  const { x } = a.critter;
  const outside = { left: -x - 125, right: 412 - x + 85 };
  const speed = 58;
  /** Une longue glissade, à peine ondulée, avec quelques battements d'ailes. `level` : il part de la pose de repos. */
  const glide = async (to: Spot, level = false) => {
    let fromRest = level;
    const beats = a.between(0.6, 2.2);
    await a.go(to, {
      speed, ease: false, turn: false,
      gait: paced(a, [to], speed, Infinity, (seconds) => (s) => {
        const rest = fromRest;
        fromRest = true; // Rappelée après une surprise : il repart à plat.
        s.d = seconds;
        const flap = (t: number, i: number) => { const u = (t - beats) % 5.5; return t > beats && t < seconds - 0.3 && u < 1.92 && floor(u / 0.16) % 4 === i; };
        const wave = (t: number) => sin((TAU * max(1, round(seconds / 5)) * t) / seconds);
        s.move((t) => ({ h: 6 * wave(t) })).form((t) => ({ r: (rest ? GLIDE * ease(t, 0, 0.9) : GLIDE) + 3 * wave(t) }));
        s.pose('bas', (t) => flap(t, 1)).pose('haut', (t) => flap(t, 3));
      }),
    });
  };
  /** Un grand cercle, incliné vers l'intérieur, par petites étapes : où qu'on le touche, il est vraiment là. */
  const circle = async () => {
    const [x0, y0, way] = [a.x, a.y, a.side === 'left' ? -1 : 1];
    const [rx, ry, n] = [a.between(48, 62), a.between(30, 38), 20];
    const turn = (i: number) => (i === n ? 360 : ((atan2(ry * sin((TAU * i) / n), rx * cos((TAU * i) / n)) * 180) / PI + 360) % 360);
    a.mood('haut');
    for (let i = 1; i <= n; i += 1) {
      const p: Spot = [x0 + way * rx * sin((TAU * i) / n), y0 - ry * (1 - cos((TAU * i) / n))];
      await a.go(p, { speed, ease: false, turn: false, gait: paced(a, [p], speed, Infinity, (d) => (s) => { s.d = d; s.form((t) => ({ r: GLIDE + turn(i - 1) + ((turn(i) - turn(i - 1)) * t) / d })); }) });
    }
    a.mood(null);
  };
  /** Hors de l'écran un moment ; il revient de ce côté-là, à une autre hauteur. */
  const beyond = async (side: 'left' | 'right') => {
    a.hide();
    await a.wait(a.between(1.5, 6));
    a.put([outside[side], a.between(-45, 40)]);
    a.face(side === 'left' ? 'right' : 'left');
    a.show();
  };
  let level = a.first;
  if (a.first && a.chance(0.5)) {
    await beyond('right');
    await glide([0, 0]);
    level = false;
  }
  if (a.chance(0.35)) await circle();
  await glide([outside.left, a.between(-15, 45)], level);
  await beyond('left');
  if (a.chance(0.6)) {
    await glide([outside.left + a.between(230, 380), a.between(-20, 40)]);
    await circle();
  }
  await glide([outside.right, a.between(-45, 30)]);
  await beyond('right');
  await glide([0, 0]);
};

// ───────── objets : presque immobiles
/** De temps en temps, le bonhomme penche la tête, son chapeau avec. */
const snowman: Life = async (a) => {
  await a.wait(a.between(2, 6));
  const side = a.pick([-1, 1]);
  await a.act((s) => {
    s.d = 3.4;
    const tilt = (t: number) => ({ r: side * (7 * there(t, 0.1, 0.9, 1.5, 2.2) - 4 * there(t, 1.6, 2.3, 2.6, 3.3)) });
    s.layer('tete', tilt, [0, -44]).layer('chapeau', tilt, [0, -44]).form((t) => ({ r: side * 0.8 * there(t, 0.2, 1, 1.6, 2.6) }));
  });
};

/** La cheminée fume un moment, puis se repose. */
const smoke = (x: number, y: number): Life => async (a) => {
  const n = round(a.between(4, 7));
  await a.act((s) => {
    const life = 2.6;
    s.d = 0.75 * (n - 1) + life;
    for (let i = 0; i < n; i += 1) {
      s.prop('fumee-corps', (t) => {
        const u = (t - 0.75 * i) / life;
        return u > 0 && u < 1 ? { x: x + 22 * u * u + 3 * sin(4 * u + i), y: y - 44 * u, s: 0.3 + 0.75 * Math.sqrt(u), o: 0.95 * ease(u, 0, 0.12) * (1 - ease(u, 0.45, 1)) } : { x, y, s: 0.3, o: 0 };
      }, { scale: 0.85 });
    }
  });
  await a.wait(a.between(2.5, 7));
};

/** La luge glisse de quelques pas sur la neige, s'arrête, et revient tout doucement. */
const sled: Life = async (a) => {
  await a.wait(a.between(6, 14));
  await a.act((s) => {
    s.d = 5;
    const k = (t: number) => ease(t, 0.3, 1.1) - ease(t, 2.2, 4.7);
    s.move((t) => ({ x: -13 * k(t), y: 8.5 * k(t) })).form((t) => ({ r: -1.6 * sin(t * 9) * there(t, 1, 1.1, 1.1, 1.9) }), [0, 0]);
  });
};

export const MOUNTAIN: Record<string, Life> = {
  vache: cow, mouton: sheep, bouquetin: ibex, marmotte: marmot, aigle: eagle,
  bonhomme: snowman, chalet: smoke(20, -68), refuge: smoke(18, -62), luge: sled,
};
