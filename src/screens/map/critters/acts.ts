// Les surprises de la carte : deux gestes par animal et par objet, tirés au hasard quand on le touche.
// Chaque geste fixe sa durée (`s.d`), puis décrit chaque pièce en fonction du temps, en secondes.
// Il commence et finit au repos. Unités et repère : voir stage.ts (x à droite, y vers le bas, l'animal regarde à gauche).
import { imageOf } from './images';
import type { Frame, Motion, Stage } from './stage';

export type Act = (s: Stage) => void;

const { sin, cos, PI, abs, max, min, exp, floor } = Math;
const TAU = 2 * PI;
/** Avancement entre deux instants : 0 avant, 1 après. */
const seg = (t: number, a: number, b: number) => min(1, max(0, (t - a) / (b - a)));
/** Le même, qui démarre et s'arrête en douceur. */
const ease = (t: number, a: number, b: number) => { const u = seg(t, a, b); return u * u * (3 - 2 * u); };
const between = (t: number, a: number, b: number) => t >= a && t < b;
/** Aller entre a et b, retour entre c et d. */
const there = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) - ease(t, c, d);
const arc = (u: number) => 4 * u * (1 - u);
const blink = (t: number, a: number, b: number, period: number) => between(t, a, b) && floor((t - a) / period) % 2 === 0;
/** Oscillation qui s'éteint. */
const wobble = (t: number, a: number, speed = 9, fade = 3) => (t < a ? 0 : sin((t - a) * speed) * exp(-(t - a) * fade));

/** Bonds : [départ, durée, hauteur]. On s'écrase avant, on s'étire en l'air, on rebondit à l'arrivée. */
function hops(t: number, list: readonly (readonly [number, number, number])[]): { h: number; form: Frame } {
  let h = 0;
  let q = 0;
  for (const [a, d, height] of list) {
    if (between(t, a, a + d)) { h += height * arc((t - a) / d); q += 0.1 * sin(PI * seg(t, a, a + d)); }
    q -= 0.16 * arc(seg(t, a - 0.12, a)) + 0.18 * arc(seg(t, a + d, a + d + 0.16));
  }
  return { h, form: { sy: 1 + q, sx: 1 - q * 0.7 } };
}
function jump(s: Stage, list: readonly (readonly [number, number, number])[], x: (t: number) => number = () => 0): void {
  s.move((t) => ({ x: x(t), h: hops(t, list).h })).form((t) => hops(t, list).form);
  list.forEach(([a]) => s.sound(a, 'hop'));
}

/** Un accessoire lancé en l'air, qui retombe. */
function toss(s: Stage, image: string, at: number, life: number, from: readonly [number, number], speed: readonly [number, number], scale = 1, spin = 0, gravity = 260): void {
  s.prop(`${image}-corps`, (t) => {
    const u = max(0, t - at);
    return { x: from[0] + speed[0] * u, y: from[1] + speed[1] * u + gravity * u * u * 0.5, r: spin * u, s: min(1, 0.4 + u * 5), o: between(t, at, at + life) ? 1 - ease(t, at + life * 0.7, at + life) : 0 };
  }, { scale });
}
/** Gerbe d'eau : la couronne qui monte, puis des gouttes. */
function splash(s: Stage, at: number, x: number, y: number, scale = 1): void {
  s.prop('gerbe-corps', (t) => ({ x: x - 0.47 * 60 * scale, y, o: between(t, at, at + 0.5) ? 1 - ease(t, at + 0.25, at + 0.5) : 0, sy: 0.3 + 0.9 * ease(t, at, at + 0.15) }), { scale });
  for (let i = 0; i < 5; i += 1) toss(s, 'goutte', at + 0.03 * i, 0.6, [x + (i - 2) * 6 * scale, y - 6], [(i - 2) * 34 * scale, -120 - 24 * (i % 3)], 0.42 * scale, 0, 420);
  s.sound(at, 'splash');
}
/** Bouffée de fumée, de poussière ou de neige qui gonfle et s'efface. */
function puff(s: Stage, at: number, x: number, y: number, drift: readonly [number, number] = [0, -26], scale = 1, life = 0.9, cls?: string, on: 'back' | 'front' = 'front'): void {
  s.prop('fumee-corps', (t) => {
    const u = seg(t, at, at + life);
    return { x: x + drift[0] * u, y: y + drift[1] * u, s: 0.35 + 0.9 * Math.sqrt(u), o: u > 0 && u < 1 ? 0.95 * (1 - u * u) : 0 };
  }, { scale, class: cls, on });
}
/** Un accessoire qui s'élève en se dandinant : note, cœur. */
function rise(s: Stage, image: string, at: number, x: number, y: number, side = 1, scale = 1): void {
  s.prop(`${image}-corps`, (t) => {
    const u = seg(t, at, at + 1.1);
    return { x: x + side * 12 * u + 4 * sin(u * 9), y: y - 44 * u, s: min(1, u * 6), r: 10 * sin(u * 8), o: u > 0 && u < 1 ? 1 - ease(u, 0.65, 1) : 0 };
  }, { scale });
}
/** Tourne sur un cercle posé en perspective et revient au départ. */
const circle = (u: number, rx: number, ry: number): Frame => ({ x: rx * sin(TAU * u), y: ry * (1 - cos(TAU * u)) });

/** Plonge sous une ligne, puis ressort. */
function dive(s: Stage, depth: number, down: readonly [number, number], up: readonly [number, number]): void {
  s.clipBelow().move((t) => ({ y: depth * there(t, down[0], down[1], up[0], up[1])}));
}

/** Une porte s'ouvre sur ses gonds, quelqu'un fait coucou. */
function openDoor(s: Stage, guest: string, scale: number): void {
  const { w, h, ax, ay } = imageOf(`${s.kind}-corps`);
  const x = w / 2 - ax;
  s.d = 2.5;
  s.prop(guest, (t) => ({ x, y: h - ay + 2 + 40 * scale * (1 - there(t, 0.35, 0.7, 1.75, 2)), r: 10 * sin(t * 14) * there(t, 0.7, 0.8, 1.5, 1.7), o: between(t, 0.2, 2.05) ? 1 : 0 }), { scale, on: 'back', clip: [-ax + 1.5, -ay - 6, w - ax - 1.5, h - ay] })
    .layer('corps', (t) => ({ sx: 1 - 0.84 * there(t, 0.1, 0.4, 2.05, 2.35) }), [-ax, 0])
    .sound(0.1, 'creak').sound(0.7, 'pop').sound(2.3, 'knock');
}

const shaking = (at: number, until: number, by = 2) => (t: number): number => (between(t, at, until) ? by * sin(t * 70) : 0);

const balloonTurn = (t: number, i: number) => between(t, 0.1, 2.1) && floor((t - 0.1) * 10) % 4 === i;
const HEART = (u: number): readonly [number, number] => {
  const a = TAU * u;
  return [2.6 * 16 * sin(a) ** 3, -2.6 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) + 13];
};

export const ACTS: Record<string, readonly [Act, Act]> = {
  // ───────── forêt
  lapin: [
    (s) => { s.d = 1.5; jump(s, [[0.14, 0.45, 32], [0.74, 0.42, 22]], (t) => 10 * there(t, 0.14, 0.59, 0.74, 1.16)); },
    (s) => { s.d = 1.5; s.pose('oreilles', (t) => blink(t, 0.12, 1.3, 0.14)).form((t) => ({ r: 4 * sin(t * 11) * there(t, 0, 0.2, 1.2, 1.45) })).sound(0.12, 'pop').sound(0.68, 'pop'); },
  ],
  renard: [
    (s) => {
      s.d = 1.8;
      const a = (t: number) => 3 * TAU * ease(t, 0.1, 1.6);
      s.move((t) => ({ x: 9 * sin(a(t)), y: 3 * (1 - cos(a(t))), h: 5 * abs(sin(a(t) * 1.5)) })).form((t) => ({ sx: cos(a(t)) >= 0 ? max(0.25, cos(a(t))) : min(-0.25, cos(a(t))) }));
      [0.4, 0.8, 1.2].forEach((at, i) => puff(s, at, i % 2 ? 24 : -24, 2, [i % 2 ? 16 : -16, -8], 0.6, 0.6));
      s.sound(0.1, 'whoosh').sound(0.8, 'whoosh');
    },
    (s) => { s.d = 1.7; s.pose('tete', (t) => between(t, 0.15, 1.45)).form((t) => ({ sy: 1 + 0.12 * wobble(t, 0.15, 22, 6) + 0.12 * wobble(t, 1.45, 22, 9) })).sound(0.15, 'pop').sound(1.45, 'pop'); },
  ],
  herisson: [
    (s) => {
      s.d = 2.5;
      const x = (t: number) => -54 * there(t, 0.4, 1.15, 1.25, 2.05);
      s.move((t) => ({ x: x(t), h: hops(t, [[0.12, 0.28, 12], [2.1, 0.25, 8]]).h }))
        .pose('boule', (t) => between(t, 0.25, 2.15), (t) => ({ y: 5, r: x(t) * 5.5 }), [0, -20])
        .roundShadow((t) => between(t, 0.25, 2.15), [4, 6])
        .form((t) => hops(t, [[0.12, 0.28, 12], [2.1, 0.25, 8]]).form).sound(0.12, 'hop').sound(0.45, 'roll').sound(1.3, 'roll').sound(2.15, 'pop');
    },
    (s) => {
      s.d = 1.7;
      s.move((t) => ({ x: 9 * there(t, 0.75, 0.85, 1.1, 1.4), h: 12 * arc(seg(t, 0.75, 1.0)) })).form((t) => ({ sy: 1 + 0.16 * ease(t, 0.1, 0.7) - 0.34 * ease(t, 0.72, 0.8) + 0.18 * ease(t, 0.85, 1.2), r: 5 * there(t, 0.1, 0.7, 0.72, 0.8) }));
      for (let i = 0; i < 3; i += 1) puff(s, 0.78 + i * 0.04, -8, -12, [-26 - 12 * i, 10 - 10 * i], 0.5, 0.6);
      s.sound(0.76, 'sneeze');
    },
  ],
  faon: [
    (s) => { s.d = 1.8; jump(s, [[0.15, 0.5, 34], [0.95, 0.5, 34]], (t) => 26 * there(t, 0.15, 0.65, 0.95, 1.45)); },
    (s) => {
      s.d = 2.6;
      s.clipBelow().move((t) => ({ y: 74 * there(t, 0.35, 0.6, 1.75, 1.95) - 60 * there(t, 0.95, 1.1, 1.4, 1.5) }));
      s.prop('buisson-corps', (t) => ({ x: -4, y: 6, s: there(t, 0.05, 0.3, 2.15, 2.4) * (1 + 0.1 * wobble(t, 0.3, 20, 5) + 0.1 * wobble(t, 1.95, 20, 5)), r: 3 * sin(t * 26) * there(t, 0.6, 0.7, 1.7, 1.9) }), { scale: 1.02 });
      s.sound(0.1, 'pop').sound(1, 'rustle').sound(1.8, 'pop');
    },
  ],
  ecureuil: [
    (s) => {
      s.d = 1.9;
      s.pose('mange', (t) => blink(t, 0.12, 1.65, 0.11)).form((t) => ({ sy: 1 + 0.03 * sin(t * 56) * there(t, 0.1, 0.2, 1.6, 1.7) }));
      for (let i = 0; i < 6; i += 1) toss(s, 'gland', 0.3 + i * 0.22, 0.45, [-2, -34], [(i % 2 ? 22 : -26) + i * 2, -40], 0.22, 300);
      [0.12, 0.45, 0.8, 1.15].forEach((at) => s.sound(at, 'crunch'));
    },
    (s) => {
      s.d = 2.9;
      const run = (t: number) => there(t, 0.15, 0.85, 1.35, 2.05);
      s.move((t) => ({ x: 74 * run(t), h: 9 * abs(sin(run(t) * 3 * PI)) + 18 * arc(seg(t, 2.25, 2.6)), o: 1 - there(t, 0.65, 0.85, 1.35, 1.55) })).form((t) => ({ r: 6 * sin(run(t) * 6 * PI), ...hops(t, [[2.25, 0.35, 18]]).form }));
      s.prop('gland-corps', (t) => ({ x: -6, y: -52 - 1.5 * sin(t * 12), o: between(t, 1.4, 2.75) ? 1 : 0 }), { on: 'body', scale: 0.95 });
      s.sound(0.15, 'whoosh').sound(1.4, 'whoosh').sound(2.25, 'hop');
    },
  ],
  chouette: [
    (s) => { s.d = 1.6; s.pose('clin', (t) => between(t, 0.3, 0.75) || between(t, 1, 1.18)).form((t) => ({ r: 7 * there(t, 0.1, 0.3, 1.2, 1.5) })).sound(0.3, 'pop'); },
    (s) => {
      s.d = 2.4;
      const u = (t: number) => ease(t, 0.15, 2.05);
      s.pose('ailes', (t) => between(t, 0.12, 2.1)).move((t) => ({ x: 46 * sin(TAU * u(t)), h: 58 * sin(PI * u(t)) })).form((t) => ({ sy: 1 + 0.13 * sin(t * 34) * there(t, 0.1, 0.2, 2, 2.1), r: 12 * cos(TAU * u(t)) * there(t, 0.15, 0.4, 1.8, 2.05) }));
      [0.15, 0.6, 1.05, 1.5].forEach((at) => s.sound(at, 'flap'));
    },
  ],
  cane: [
    (s) => {
      s.d = 3.2;
      const turn = (t: number, late: number): Frame => { const u = ease(t, 0.1 + late, 2.5 + late); return { ...circle(-u, 15, 7), h: 1.5 * abs(sin(u * 22)) }; };
      s.move((t) => turn(t, 0)).form((t) => ({ r: 4 * sin(t * 9) * there(t, 0.1, 0.4, 2.3, 2.6) }));
      for (let i = 0; i < s.kids; i += 1) s.kid(i, (t) => turn(t, 0.18 * (i + 1)));
      s.sound(0.1, 'quack').sound(0.9, 'squeak').sound(1.3, 'squeak').sound(1.7, 'squeak');
    },
    (s) => {
      s.d = 2.2;
      s.pose('plonge', (t) => between(t, 0.3, 1.6), (t) => ({ r: 9 * sin(t * 13), y: 1.5 * sin(t * 9) })).roundShadow((t) => between(t, 0.3, 1.6), [4, 5], 0.8);
      s.form((t) => ({ r: -28 * there(t, 0.08, 0.3, 1.6, 1.75) }));
      splash(s, 0.3, -6, 2, 0.5); splash(s, 1.6, -6, 2, 0.5);
      for (let i = 0; i < s.kids; i += 1) s.kid(i, (t) => ({ y: 1.8 * sin(t * 10 + i) * there(t, 0.3, 0.5, 1.8, 2.1) }));
      s.sound(1.75, 'quack');
    },
  ],
  grenouille: [
    (s) => {
      s.d = 2.6;
      const a = (t: number) => seg(t, 0.16, 0.62);
      const b = (t: number) => seg(t, 1.6, 2.1);
      s.move((t) => (t < 1.1 ? { x: 30 * a(t), y: 12 * a(t), h: 34 * arc(a(t)), o: 1 - ease(t, 0.58, 0.64) } : { x: 30 * (1 - b(t)), y: 12 * (1 - b(t)), h: 34 * arc(b(t)), o: ease(t, 1.58, 1.64) }))
        .form((t) => hops(t, [[0.16, 0.46, 1], [1.6, 0.5, 1]]).form);
      splash(s, 0.6, 30, 12, 0.6); splash(s, 1.6, 30, 12, 0.4);
      s.sound(0.16, 'croak');
    },
    (s) => { s.d = 1.9; s.pose('gonfle', (t) => between(t, 0.15, 0.6) || between(t, 0.75, 1.2) || between(t, 1.35, 1.75), (t) => ({ s: 1 + 0.12 * abs(sin(((t - 0.15) / 0.6) * PI)) })).sound(0.15, 'croak').sound(0.75, 'croak').sound(1.35, 'croak'); },
  ],
  porte: [
    (s) => openDoor(s, 'lapinporte-corps', 0.92),
    (s) => {
      s.d = 2.2;
      s.layer('corps', (t) => (blink(t, 0.1, 0.8, 0.12) ? { x: 1.3, r: 0.8 } : {})).shape('glow', (t) => ({ x: -1, y: -60, s: 1 + 0.12 * sin(t * 12), o: there(t, 0.95, 1.1, 1.85, 2.15) }));
      s.sound(0.1, 'knock').sound(0.35, 'knock').sound(0.6, 'knock').sound(0.98, 'ding');
    },
  ],
  balancoire: [
    (s) => { s.d = 3.2; s.layer('corps', (t) => ({ r: 17 * sin(t * 4.9) * exp(-t * 0.5) * (1 - ease(t, 2.7, 3.2)) }), [69, -71]).sound(0.1, 'creak').sound(1.3, 'creak'); },
    (s) => {
      s.d = 3.2;
      const r = (t: number): Frame => ({ r: 13 * sin((t - 0.3) * 4.9) * there(t, 0.3, 0.6, 2.4, 2.8) });
      s.pose('ecureuil', (t) => between(t, 0.3, 2.85), r, [69, -71]); puff(s, 0.2, 69, -22, [0, -10], 0.8, 0.5); puff(s, 2.75, 69, -22, [0, -10], 0.8, 0.42);
      s.sound(0.25, 'pop').sound(0.5, 'creak').sound(1.7, 'creak').sound(2.8, 'pop');
    },
  ],
  // ───────── mer
  crabe: [
    (s) => { s.d = 2.1; s.move((t) => ({ x: 38 * sin(TAU * ease(t, 0.1, 1.9)), h: 2.5 * abs(sin(t * 26)) * there(t, 0.1, 0.2, 1.8, 1.9) })).form((t) => ({ r: 5 * sin(t * 26) * there(t, 0.1, 0.2, 1.8, 1.9) })); [0.1, 0.5, 0.9, 1.3].forEach((at) => s.sound(at, 'tick')); },
    (s) => { s.d = 1.7; s.pose('pinces', (t) => blink(t, 0.12, 1.45, 0.13)).move((t) => ({ h: 5 * abs(sin(t * 12)) * there(t, 0.1, 0.2, 1.4, 1.5) })); [0.25, 0.51, 0.77, 1.03, 1.29].forEach((at) => s.sound(at, 'click')); },
  ],
  baleine: [
    (s) => {
      s.d = 2.4;
      const on = (t: number) => there(t, 0.45, 0.65, 1.7, 2);
      s.form((t) => ({ sy: 1 - 0.09 * there(t, 0.1, 0.4, 0.45, 0.55) + 0.04 * on(t) })).layer('jet', (t) => ({ sy: 1 - 0.6 * there(t, 0.1, 0.4, 0.42, 0.5) + (1.3 + 0.12 * sin(t * 30)) * on(t), sx: 1 + 0.35 * on(t) }), [0, -28]);
      for (let i = 0; i < 12; i += 1) toss(s, 'goutte', 0.6 + i * 0.09, 0.95, [((i * 7) % 11) - 5, -88], [((i * 37) % 80) - 40, -90 - ((i * 23) % 50)], 0.6, 0, 300);
      s.sound(0.45, 'spray');
    },
    (s) => {
      s.d = 3;
      dive(s, 118, [0.15, 0.75], [1.5, 1.95]);
      s.form((t) => ({ r: -10 * there(t, 0.1, 0.5, 0.75, 0.9) + 8 * there(t, 1.45, 1.6, 1.9, 2.3) })).layer('jet', (t) => ({ o: 1 - there(t, 0.1, 0.25, 2.2, 2.5), sy: 1 - 0.7 * there(t, 0, 0.25, 2.2, 2.6) }), [0, -28]);
      splash(s, 0.45, 8, 20, 2.1); splash(s, 1.5, 8, 20, 2.1);
    },
  ],
  dauphin: [
    (s) => {
      s.d = 2.9;
      const u = (t: number) => seg(t, 0.6, 1.5);
      s.clipBelow(8).layer('gerbe', (t) => ({ o: 1 - there(t, 0.2, 0.35, 2.3, 2.5) }))
        .move((t) => (t < 0.6 ? { y: 74 * ease(t, 0.1, 0.45) } : t < 1.55 ? { x: 44 - 88 * u(t), y: 46, h: 104 * arc(u(t)) } : { y: 74 * (1 - ease(t, 2, 2.35)) }))
        .form((t) => (between(t, 0.6, 1.55) ? { r: 48 - 96 * u(t) } : {}), [0, -30]);
      s.roundShadow((t) => between(t, 0.2, 2.35), [0, 0], 0); splash(s, 0.62, 40, 4); splash(s, 1.4, -46, 4); splash(s, 2, 4, 4, 0.7);
      s.sound(0.62, 'squeak');
    },
    (s) => {
      s.d = 2;
      s.clipBelow(8).layer('gerbe', (t) => ({ o: 1 - there(t, 0.15, 0.25, 1.35, 1.6) })).move((t) => ({ h: 58 * arc(seg(t, 0.2, 1.2)) + 3 * wobble(t, 1.2, 14, 5) })).form((t) => ({ r: 360 * ease(t, 0.3, 1.1) }), [0, -34]);
      s.roundShadow((t) => between(t, 0.15, 1.4), [0, 0], 0.9); splash(s, 0.2, 20, 4, 0.8); splash(s, 1.15, 8, 4);
      s.sound(0.35, 'squeak');
    },
  ],
  tortue: [
    (s) => { s.d = 2.2; s.pose('rentree', (t) => between(t, 0.15, 1.5), (t) => ({ r: 6 * wobble(t, 0.15, 24, 4) + 5 * wobble(t, 1.05, 30, 7) })).roundShadow((t) => between(t, 0.15, 1.5), [3, 4]).form((t) => ({ sy: 1 + 0.1 * wobble(t, 1.5, 20, 6) })).sound(0.15, 'pop').sound(1.05, 'knock').sound(1.5, 'pop'); },
    (s) => { s.d = 2.2; s.pose('rentree', (t) => between(t, 0.12, 1.95), (t) => ({ r: -720 * ease(t, 0.2, 1.85) }), [1, -9]).roundShadow((t) => between(t, 0.12, 1.95), [3, 4]).move((t) => ({ y: 1.6 * sin(t * 8) * there(t, 0, 0.3, 1.8, 2.1) })).sound(0.12, 'pop').sound(0.3, 'whoosh').sound(1, 'whoosh').sound(1.95, 'pop'); },
  ],
  poisson: [
    (s) => {
      s.d = 2.5;
      for (let i = 0; i < s.kids; i += 1) {
        const [dx, dy] = ([[-62, -12], [-50, 20], [-66, 4]] as const)[i % 3]!;
        s.kid(i, (t) => (t < 1.2 ? { x: dx * ease(t, 0.08, 0.6) ** 1.3, y: dy * ease(t, 0.08, 0.6), r: 5 * sin(t * 30), o: 1 - ease(t, 0.4, 0.62) } : { x: 60 * (1 - ease(t, 1.35 + i * 0.12, 2.1 + i * 0.12)), r: 5 * sin(t * 24) * (1 - ease(t, 1.9, 2.4)), o: ease(t, 1.35 + i * 0.12, 1.6 + i * 0.12) }));
      }
      s.sound(0.08, 'splash').sound(1.4, 'bubble');
    },
    (s) => {
      const gap = 0.3;
      s.d = 1.1 + gap * max(0, s.kids - 1);
      for (let i = 0; i < s.kids; i += 1) {
        const at = 0.12 + i * gap;
        s.kid(i, (t) => { const u = seg(t, at, at + 0.6); return { h: 40 * arc(u), r: u > 0 && u < 1 ? 50 - 100 * u : 0 }; });
        splash(s, at + 0.57, [0, 19, -15][i % 3]!, [0, 9, 13][i % 3]!, 0.42);
        s.sound(at, 'hop');
      }
    },
  ],
  poulpe: [
    (s) => { s.d = 2.7; const k = (t: number) => there(t, 0.2, 0.55, 1, 1.35) * 90 - there(t, 1.15, 1.5, 2.05, 2.5) * 70; s.form((t) => ({ hue: k(t), sy: 1 + 0.07 * sin(t * 9) * there(t, 0.1, 0.3, 2.2, 2.6), sx: 1 - 0.05 * sin(t * 9) * there(t, 0.1, 0.3, 2.2, 2.6) })).sound(0.2, 'bubble').sound(1.2, 'bubble'); },
    (s) => {
      s.d = 2.4;
      s.move((t) => ({ x: 22 * there(t, 0.35, 0.6, 1.5, 2.1), h: 8 * arc(seg(t, 0.35, 0.75)) })).form((t) => ({ sy: 1 - 0.16 * there(t, 0.08, 0.3, 0.34, 0.42) + 0.08 * wobble(t, 0.4, 18, 4) }));
      for (let i = 0; i < 8; i += 1) puff(s, 0.36 + i * 0.05, -18, -6, [-24 - ((i * 17) % 34), -22 + ((i * 29) % 44)], 1.05, 1.5, 'critter__img--ink');
      s.sound(0.36, 'squirt');
    },
  ],
  mouette: [
    (s) => {
      s.d = 2.2;
      const u = (t: number) => ease(t, 0.25, 1.85);
      s.move((t) => ({ x: -34 * sin(TAU * u(t)), h: 34 * (1 - cos(TAU * u(t))) })).form((t) => ({ r: 360 * u(t) })).pose('bas', (t) => between(t, 0.05, 0.15) || between(t, 1.9, 2)).pose('haut', (t) => between(t, 0.15, 0.25) || between(t, 2, 2.1));
      s.sound(0.05, 'gull').sound(0.4, 'whoosh');
    },
    (s) => {
      s.d = 2.7;
      const u = (t: number) => there(t, 0.25, 0.85, 0.95, 1.6);
      s.move((t) => ({ x: 14 * u(t), y: 26 * u(t), h: -30 * u(t) })).form((t) => ({ r: -18 * there(t, 0.2, 0.5, 0.8, 1), s: 1 - 0.1 * u(t) })).pose('bas', (t) => blink(t, 1, 2.3, 0.13)).pose('haut', (t) => blink(t, 1.13, 2.3, 0.13));
      s.prop('poisson0-corps', (t) => ({ x: -12, y: 15, r: -70 + 14 * sin(t * 26), o: between(t, 0.92, 2.5) ? 1 - ease(t, 2.35, 2.5) : 0 }), { on: 'body', scale: 0.5 });
      splash(s, 0.86, 4, 66, 0.6);
      s.sound(0.1, 'gull').sound(1.2, 'flap').sound(1.6, 'flap');
    },
  ],
  voilier: [
    (s) => { s.d = 3.4; s.move((t) => ({ x: -26 * there(t, 0.2, 1.5, 1.8, 3.1), y: 1.5 * sin(t * 5) * there(t, 0, 0.4, 2.8, 3.3) })).form((t) => ({ r: 8 * sin(t * 4.2) * there(t, 0, 0.4, 2.7, 3.3) })).sound(0.1, 'bubble').sound(1.5, 'bubble'); },
    (s) => { s.d = 3; s.pose('vent', (t) => between(t, 0.25, 2.1), (t) => ({ sx: 1 + 0.025 * sin(t * 22) })).move((t) => ({ x: -40 * there(t, 0.3, 1.5, 1.8, 2.8) })).form((t) => ({ r: -6 * there(t, 0.2, 0.6, 1.9, 2.4) })); [0.1, 0.35, 0.6].forEach((at, i) => puff(s, at, 62, -46 + i * 14, [-44, 0], 0.7, 0.7)); s.sound(0.15, 'wind'); },
  ],
  pirate: [
    (s) => {
      s.d = 3;
      s.form((t) => ({ r: -4 * wobble(t, 0.4, 9, 2.2) })).move((t) => ({ x: 6 * there(t, 0.4, 0.48, 0.6, 1.2) }));
      s.prop('boulet-corps', (t) => { const u = seg(t, 0.4, 1.1); return { x: -14 - 52 * u, y: 8 - 104 * u + 26 * u * u, s: 0.8 + 0.3 * u, o: u > 0 && u < 1 ? 1 : 0 }; });
      [0, 1, 2].forEach((i) => puff(s, 0.4 + i * 0.05, -14, 10, [-18 - 8 * i, 6 - 8 * i], 0.8, 0.8));
      const colors = ['#ff5a7d', '#ffc92e', '#46b3ff', '#5fd068', '#a98bff', '#ff8a3d'];
      for (let i = 0; i < 26; i += 1) {
        const a = (i / 26) * TAU; const v = 55 + ((i * 31) % 60);
        s.shape('confetti', (t) => { const u = max(0, t - 1.1); return { x: -66 + cos(a) * v * min(u, 0.5) * 1.3 + 5 * sin(u * 7 + i), y: -70 + sin(a) * v * min(u, 0.5) + 34 * u * u, r: u * 300 + i * 40, sx: cos(u * 9 + i), o: u > 0 ? 1 - ease(u, 1.2, 1.75) : 0 }; }, { color: colors[i % 6] });
      }
      s.sound(0.4, 'boom').sound(1.1, 'party');
    },
    (s) => {
      s.d = 2.7;
      s.form((t) => ({ r: 3 * sin(t * 5) * there(t, 0, 0.3, 2.2, 2.6) }));
      s.prop('renardpirate-corps', (t) => ({ x: -4, y: 40 * (1 - there(t, 0.2, 0.45, 1.9, 2.15)) - 3 * abs(sin(t * 8)), r: 9 * sin(t * 9) * there(t, 0.5, 0.6, 1.7, 1.9), o: between(t, 0.15, 2.2) ? 1 : 0 }), { on: 'body', clip: [-60, -120, 60, 0] });
      s.sound(0.2, 'pop').sound(0.6, 'arr');
    },
  ],
  phare: [
    (s) => { s.d = 3; s.shape('beam', (t) => ({ y: -106, r: 180 + 360 * ease(t, 0.1, 2.8), sy: 1, o: there(t, 0.05, 0.3, 2.6, 2.95) })).shape('glow', (t) => ({ y: -106, s: 1.1, o: there(t, 0.05, 0.3, 2.6, 2.95) })).sound(0.1, 'hum'); },
    (s) => { s.d = 2.1; s.shape('glow', (t) => ({ y: -106, s: 1.5, o: blink(t, 0.1, 1.9, 0.22) ? 1 : 0 })); [0.1, 0.54, 0.98, 1.42].forEach((at) => s.sound(at, 'ding')); },
  ],
  coffre: [
    (s) => {
      s.d = 2.6;
      s.pose('ferme', (t) => between(t, 0.05, 0.7)).form((t) => ({ x: 1.6 * sin(t * 70) * (between(t, 0.3, 0.7) ? 1 : 0), sy: 1 - 0.14 * there(t, 0.02, 0.1, 0.1, 0.2) + 0.2 * wobble(t, 0.7, 20, 6) }));
      for (let i = 0; i < 14; i += 1) toss(s, 'piece', 0.7 + i * 0.05, 1, [((i * 5) % 17) - 8, -26], [((i * 47) % 130) - 65, -190 - ((i * 29) % 70)], 0.8, 260, 430);
      s.sound(0.05, 'knock').sound(0.7, 'coins').sound(1.1, 'coins');
    },
    (s) => {
      s.d = 3;
      s.pose('ferme', (t) => between(t, 0.05, 0.95) || between(t, 2.45, 2.85)).form((t) => ({ x: 1.8 * sin(t * 64) * (blink(t, 0.2, 0.95, 0.15) ? 1 : 0), sy: 1 + 0.16 * wobble(t, 0.95, 20, 6) - 0.12 * wobble(t, 2.45, 20, 8) }));
      s.prop('crabe-corps', (t) => ({ x: 6 * sin(t * 9), y: -30 + 34 * (1 - there(t, 0.95, 1.2, 2.1, 2.4)) - 3 * abs(sin(t * 12)), r: 7 * sin(t * 14), o: between(t, 0.95, 2.42) ? 1 : 0 }), { scale: 0.62, clip: [-60, -90, 60, -19] });
      s.sound(0.2, 'knock').sound(0.5, 'knock').sound(0.95, 'pop').sound(1.4, 'click').sound(1.7, 'click').sound(2.45, 'knock');
    },
  ],
  // ───────── montagne
  vache: [
    (s) => { s.d = 1.9; s.layer('cloche', (t) => ({ r: 34 * sin(t * 17) * there(t, 0.05, 0.2, 1.3, 1.8) }), [-28, -13]).form((t) => ({ r: 2.5 * sin(t * 17) * there(t, 0.05, 0.2, 1.2, 1.7) })); [0.12, 0.48, 0.85, 1.2].forEach((at) => s.sound(at, 'bell')); },
    (s) => {
      s.d = 2.7;
      s.prop('fleur-corps', (t) => ({ x: -38, y: 8, s: 0.62 * ease(t, 0.05, 0.3) * (1 - ease(t, 0.85, 0.95)) }));
      s.form((t) => ({ r: -9 * there(t, 0.4, 0.8, 1, 1.35), sy: 1 + 0.025 * sin(t * 24) * there(t, 1, 1.1, 2, 2.2) }), [16, 0]); rise(s, 'coeur', 1.4, -28, -44, -1); rise(s, 'coeur', 1.55, -18, -48, 1, 0.7);
      s.sound(0.1, 'pop').sound(0.9, 'crunch').sound(1.2, 'crunch').sound(1.5, 'moo');
    },
  ],
  mouton: [
    (s) => {
      s.d = 2; jump(s, [[0.14, 0.45, 26]]);
      s.kid(0, (t) => ({ h: hops(t, [[0.75, 0.38, 24], [1.25, 0.32, 14]]).h })); s.sound(0.75, 'hop').sound(1.25, 'hop').sound(0.1, 'baa');
    },
    (s) => {
      s.d = 3.1;
      const up = (t: number) => there(t, 0.15, 1.1, 1.9, 2.3);
      s.move((t) => ({ h: 40 * up(t) + 3 * sin(t * 4) * up(t), x: 7 * sin(t * 18) * there(t, 1.85, 1.95, 2.2, 2.35) })).form((t) => ({ s: 1 + 0.4 * up(t) + 0.06 * wobble(t, 2.3, 18, 5), r: 5 * sin(t * 3) * up(t) }), [0, -18]);
      s.kid(0, (t) => ({ h: 7 * abs(sin(t * 7)) * there(t, 0.6, 0.8, 1.7, 1.9) }));
      s.sound(0.15, 'inflate').sound(1.9, 'deflate');
    },
  ],
  bouquetin: [
    (s) => { s.d = 2; s.form((t) => ({ r: 27 * there(t, 0.12, 0.42, 0.6, 0.85) + 20 * there(t, 1.0, 1.25, 1.4, 1.65) }), [16, 0]).sound(0.12, 'baa').sound(0.85, 'knock').sound(1.65, 'knock'); },
    (s) => {
      s.d = 2.5;
      s.move((t) => ({ x: 16 * there(t, 0.35, 0.8, 0.85, 1) - 14 * there(t, 0.85, 1.02, 1.3, 1.8) })).form((t) => ({ r: -13 * there(t, 0.5, 0.85, 1.05, 1.4) }), [14, 0]);
      s.prop('caillou-corps', (t) => { const u = seg(t, 1.02, 1.75); return { x: -50 - 60 * u, y: 6, h: 46 * arc(u), r: -420 * u, s: 0.6 * ease(t, 0.05, 0.25) * (1 - ease(t, 1.65, 1.85)) }; }, { origin: [0, -5] });
      for (let i = 0; i < 4; i += 1) toss(s, 'etoile', 1.02, 0.55, [-46, -18], [cos(i * 1.7) * 70, -60 - 26 * i], 0.6, 300, 160);
      s.sound(0.1, 'pop').sound(1.02, 'boom');
    },
  ],
  marmotte: [
    (s) => {
      s.d = 2.7;
      const y = (t: number) => 74 * there(t, 0.35, 0.6, 1.5, 1.7);
      s.clipBelow().move((t) => ({ y: y(t) - 50 * there(t, 0.95, 1.05, 1.3, 1.4), h: 10 * arc(seg(t, 1.7, 1.95)) }));
      const hole: Motion = (t) => ({ y: 9, s: there(t, 0.05, 0.25, 2.2, 2.45) });
      s.prop('trou-corps', hole, { on: 'back' }).prop('bordtrou-corps', hole).sound(0.1, 'pop').sound(0.35, 'whoosh').sound(1, 'pop').sound(1.5, 'hop');
    },
    (s) => { s.d = 2; s.pose('bras', (t) => between(t, 0.12, 1.75), (t) => ({ r: 4 * sin(t * 15) })).form((t) => ({ sy: 1 + 0.1 * wobble(t, 0.12, 20, 5) })); rise(s, 'note', 0.3, -18, -48, -1); rise(s, 'note', 0.6, 14, -52, 1, 0.8); rise(s, 'note', 0.85, -4, -56, -1, 0.9); s.sound(0.15, 'whistle').sound(0.75, 'whistle'); },
  ],
  aigle: [
    (s) => { s.d = 3.2; const u = (t: number) => ease(t, 0.1, 3.05); s.move((t) => circle(-u(t), 52, -26)).form((t) => ({ r: -360 * u(t) })).sound(0.1, 'eagle').sound(1.2, 'wind'); },
    (s) => { s.d = 2.2; s.pose('bas', (t) => between(t, 0.1, 2) && floor((t - 0.1) / 0.12) % 4 === 1).pose('haut', (t) => between(t, 0.1, 2) && floor((t - 0.1) / 0.12) % 4 === 3).move((t) => ({ h: 26 * there(t, 0.1, 1, 1.2, 2) + 3 * sin(t * 13) * there(t, 0.1, 0.2, 1.8, 2) })); [0.15, 0.6, 1.1, 1.55].forEach((at) => s.sound(at, 'flap')); },
  ],
  bonhomme: [
    (s) => { s.d = 1.9; const k = (t: number) => there(t, 0.15, 0.45, 1.2, 1.5); s.layer('chapeau', (t) => ({ y: -20 * k(t), x: 8 * k(t), r: 22 * k(t) }), [2, -58]).form((t) => ({ r: -5 * k(t), sy: 1 + 0.06 * wobble(t, 1.5, 20, 6) })).sound(0.15, 'pop').sound(1.5, 'pop'); },
    (s) => {
      s.d = 2.4;
      const roll: Motion = (t) => { const u = seg(t, 0.55, 1.45); return { x: 5 * wobble(t, 0.1, 16, 2) * (t < 0.55 ? 1 : 0) + 24 * sin(PI * u), y: -44 * arc(u) + 10 * sin(PI * u), r: 14 * there(t, 0.1, 0.4, 0.45, 0.55) + 360 * u }; };
      s.layer('tete', roll, [0, -44]).layer('chapeau', (t) => { const f = roll(t); return { ...f, y: (f.y ?? 0) - 14 * arc(seg(t, 1.45, 1.75)) }; }, [0, -44]).form((t) => ({ r: 4 * there(t, 0.6, 0.9, 1.1, 1.4), sy: 1 + 0.1 * wobble(t, 1.45, 20, 5) })).sound(0.5, 'whoosh').sound(1.45, 'knock').sound(1.75, 'pop');
    },
  ],
  chalet: [
    (s) => openDoor(s, 'marmotte-corps', 0.38),
    (s) => { s.d = 3; for (let i = 0; i < 9; i += 1) puff(s, 0.1 + i * 0.2, 20, -68, [12 + 4 * i, -48], 0.62, 1.25); s.sound(0.1, 'chuff').sound(0.7, 'chuff').sound(1.3, 'chuff'); },
  ],
  refuge: [
    (s) => openDoor(s, 'marmotte-corps', 0.33),
    (s) => { s.d = 3; for (let i = 0; i < 9; i += 1) puff(s, 0.1 + i * 0.2, 18, -62, [12 + 4 * i, -46], 0.6, 1.25); s.sound(0.1, 'chuff').sound(0.7, 'chuff').sound(1.3, 'chuff'); },
  ],
  luge: [
    (s) => { s.d = 2.8; const k = (t: number) => ease(t, 0.15, 0.95) ** 1.6 - ease(t, 1.3, 2.6); s.move((t) => ({ x: -46 * k(t), y: 30 * k(t) })); [0.35, 0.55, 0.75].forEach((at, i) => puff(s, at, 6 - 14 * i, 6 + 10 * i, [20, -8], 0.55, 0.6)); s.sound(0.15, 'slide').sound(1.4, 'creak'); },
    (s) => {
      s.d = 3.3;
      const k = (t: number) => ease(t, 0.8, 1.55) ** 1.6 - ease(t, 1.9, 2.8);
      s.pose('lapin', (t) => between(t, 0.55, 3)).move((t) => ({ x: -46 * k(t), y: 30 * k(t), h: 7 * arc(seg(t, 1.1, 1.35)) })).form((t) => ({ sy: 1 - 0.12 * arc(seg(t, 0.5, 0.7)) }));
      s.prop('lapin-corps', (t) => { const u = seg(t, 0.1, 0.55); return { x: 44 * (1 - u), y: -10 * u, h: 44 * arc(u), o: u > 0 && u < 1 ? 1 : 0 }; }, { scale: 0.72 });
      [1, 1.2, 1.4].forEach((at, i) => puff(s, at, 6 - 14 * i, 6 + 10 * i, [20, -8], 0.55, 0.6)); puff(s, 2.9, 0, -14, [0, -12], 0.9, 0.38);
      s.sound(0.1, 'hop').sound(0.8, 'slide').sound(2.95, 'pop');
    },
  ],
  // ───────── nuages
  oiseau: [
    (s) => { s.d = 2.6; const u = (t: number) => ease(t, 0.15, 2.4); s.pose('bas', (t) => blink(t, 0.1, 2.4, 0.09)).move((t) => ({ x: -52 * sin(TAU * u(t)), h: 30 * (1 - cos(TAU * u(t))) })).form((t) => ({ r: 14 * sin(TAU * u(t) + 1) * there(t, 0.15, 0.4, 2.1, 2.4), sx: between(u(t), 0.25, 0.75) ? -1 : 1 })); s.sound(0.1, 'tweet').sound(0.5, 'flap').sound(1.4, 'flap'); },
    (s) => { s.d = 2; s.form((t) => ({ sy: 1 + 0.07 * sin(t * 15) * there(t, 0.1, 0.2, 1.4, 1.7), r: 5 * sin(t * 7.5) * there(t, 0.1, 0.2, 1.4, 1.7) })); rise(s, 'note', 0.15, -26, -22, -1, 0.75); rise(s, 'note', 0.5, -22, -26, 1, 0.6); rise(s, 'note', 0.82, -28, -24, -1, 0.7); s.sound(0.15, 'tweet').sound(0.55, 'tweet').sound(0.95, 'tweet'); },
  ],
  licorne: [
    (s) => {
      s.d = 2.3; s.form((t) => ({ r: 9 * there(t, 0.1, 0.35, 1.2, 1.6) }), [14, 0]);
      for (let i = 0; i < 12; i += 1) toss(s, 'etoile', 0.35 + i * 0.07, 1.05, [-25, -60], [-20 - ((i * 41) % 90) + (i % 3) * 34, -110 - ((i * 19) % 60)], 0.45 + 0.25 * ((i * 7) % 3), 200, 190);
      s.shape('glow', (t) => ({ x: -25, y: -60, s: 0.7 + 0.1 * sin(t * 20), o: there(t, 0.2, 0.4, 1.3, 1.7) })).sound(0.35, 'magic').sound(0.9, 'magic');
    },
    (s) => { s.d = 2.2; const u = (t: number) => seg(t, 0.1, 2); s.move((t) => ({ h: 11 * abs(sin(u(t) * 4 * PI)) })).form((t) => ({ r: 8 * sin(u(t) * 8 * PI) * there(t, 0.1, 0.3, 1.8, 2) }), [0, -20]); [0.1, 0.55, 1.05, 1.5].forEach((at) => { s.sound(at, 'gallop'); puff(s, at + 0.4, 22, 2, [18, -6], 0.55, 0.6); }); },
  ],
  ballon: [
    (s) => { s.d = 3.6; s.move((t) => ({ h: 44 * there(t, 0.2, 1.6, 1.9, 3.4) })).form((t) => ({ r: 3 * sin(t * 3) * there(t, 0.2, 0.8, 2.8, 3.4) }), [0, -60]).layer('passager', (t) => ({ r: 14 * sin(t * 12) * there(t, 0.5, 0.7, 2.5, 2.8), y: -2.5 * there(t, 0.4, 0.6, 2.6, 2.9) }), [0, -18]).sound(0.15, 'burner').sound(1, 'burner'); },
    (s) => { s.d = 2.3; [1, 2, 3].forEach((i) => s.pose(`tour${i}`, (t) => balloonTurn(t, i), undefined, undefined, 'corps')); s.move((t) => ({ h: 8 * there(t, 0.1, 0.7, 1.5, 2.1) })).form((t) => ({ r: 3 * sin(t * 8) * there(t, 0.1, 0.3, 1.9, 2.2) }), [0, -60]).sound(0.1, 'whoosh').sound(0.9, 'whoosh'); },
  ],
  avion: [
    (s) => { s.d = 2.5; const u = (t: number) => ease(t, 0.2, 2.1); s.move((t) => ({ x: -36 * sin(TAU * u(t)), h: 36 * (1 - cos(TAU * u(t))) })).form((t) => ({ r: 360 * u(t) }), [0, -14]).sound(0.1, 'engine').sound(1, 'engine'); },
    (s) => {
      s.d = 4.2;
      const u = (t: number) => ease(t, 0.35, 2.75);
      const [x0, y0] = HEART(0);
      const from = (t: number) => { const [x, y] = HEART(u(t)); return { x: x - x0, y: y - y0 }; };
      for (let i = 1; i < 30; i += 1) {
        const [x, y] = HEART(i / 30);
        s.prop('fumee-corps', (t) => { const on = ease(u(t), i / 30, i / 30 + 0.03); return { x: x - x0, y: y - y0 - 14, s: 0.5 + 0.5 * on, o: on * (1 - ease(t, 3.4, 4.1)) }; }, { on: 'back', scale: 0.5, class: 'critter__img--pink' });
      }
      s.move((t) => from(t)).form((t) => { const a = from(max(0.35, t - 0.05)); const b = from(min(2.75, t + 0.05)); const v = Math.atan2(b.y - a.y, b.x - a.x) * (180 / PI); return { r: abs(b.x - a.x) + abs(b.y - a.y) < 0.4 ? 0 : max(-32, min(32, (v > 90 ? v - 180 : v < -90 ? v + 180 : v) * 0.6)), sx: b.x - a.x > 0.4 ? -1 : 1 }; }, [0, -14]).sound(0.2, 'engine').sound(1.1, 'engine').sound(2, 'engine').sound(3, 'magic');
    },
  ],
  fusee: [
    (s) => {
      s.d = 3.6;
      const k = (t: number) => ease(t, 0.65, 1.6) ** 1.8 - ease(t, 2, 3.2);
      s.move((t) => ({ x: 62 * k(t) + shaking(0.1, 0.8, 1.3)(t), y: -112 * k(t) })).form((t) => ({ sy: 1 - 0.08 * there(t, 0.1, 0.55, 0.6, 0.8) }));
      for (let i = 0; i < 9; i += 1) puff(s, 0.3 + i * 0.09, -12, 22, [-34 + ((i * 23) % 50), 14 + ((i * 11) % 14)], 0.85, 0.9, undefined, 'back');
      for (let i = 0; i < 4; i += 1) puff(s, 2.75 + i * 0.1, -12, 22, [-24 + i * 14, 12], 0.7, 0.45, undefined, 'back');
      s.sound(0.15, 'rocket').sound(2.4, 'wind');
    },
    (s) => { s.d = 1.9; s.move((t) => ({ x: shaking(0.1, 1.4)(t) })).form((t) => ({ sy: 1 + 0.1 * wobble(t, 1.4, 18, 5) })); for (let i = 0; i < 8; i += 1) puff(s, 0.15 + i * 0.13, -14, 22, [-30 + ((i * 29) % 56), 10 - ((i * 7) % 18)], 0.8, 0.75); s.sound(0.1, 'chuff').sound(0.4, 'chuff').sound(0.7, 'chuff').sound(1.05, 'chuff'); },
  ],
  soleil: [
    (s) => { s.d = 2.8; s.layer('rayons', (t) => ({ r: 360 * ease(t, 0.1, 2.6), s: 1 + 0.06 * sin(t * 10) * there(t, 0.1, 0.3, 2.3, 2.6) })).layer('corps', (t) => ({ hue: -20 * there(t, 0.15, 0.6, 1.8, 2.5), s: 1 + 0.04 * there(t, 0.15, 0.5, 1.9, 2.4) })).sound(0.1, 'magic'); },
    (s) => { s.d = 2.8; s.clipBelow(57).move((t) => ({ y: 112 * there(t, 0.2, 0.75, 1.5, 1.8) - 48 * there(t, 1.02, 1.12, 1.25, 1.35) })).kid(0, (t) => ({ s: 1 + 0.17 * there(t, 0.2, 0.5, 1.5, 1.8), r: 2 * wobble(t, 0.75, 16, 4) + 3 * wobble(t, 1.75, 16, 4) })).sound(0.2, 'whoosh').sound(1.02, 'pop').sound(1.6, 'ding'); },
  ],
  lune: [
    (s) => { s.d = 2.5; s.pose('oeil', (t) => between(t, 0.25, 0.9) || between(t, 1.05, 1.8)).form((t) => ({ s: 1 + 0.05 * there(t, 0.2, 0.35, 1.8, 2.2), r: 4 * there(t, 0.9, 1.1, 1.7, 2.1) })).sound(0.25, 'pop').sound(1.8, 'yawn'); },
    (s) => { s.d = 3; s.form((t) => ({ r: 15 * sin(t * 4.2) * there(t, 0, 0.5, 2.3, 2.95) })); for (let i = 0; i < 4; i += 1) rise(s, 'etoile', 0.3 + i * 0.4, -20 + i * 16, -30, i % 2 ? 1 : -1, 0.5); s.sound(0.1, 'lullaby'); },
  ],
  cerfvolant: [
    (s) => { s.d = 3; const u = (t: number) => ease(t, 0.1, 2.85); s.move((t) => ({ x: 42 * sin(TAU * u(t)), h: 22 * sin(2 * TAU * u(t)) })).form((t) => ({ r: 26 * cos(TAU * u(t)) * there(t, 0.1, 0.5, 2.3, 2.85) })).layer('queue', (t) => ({ k: 16 * sin(t * 9) * there(t, 0.1, 0.4, 2.5, 2.9) }), [-6, 22]).sound(0.1, 'wind').sound(1.5, 'wind'); },
    (s) => { s.d = 2.2; s.layer('queue', (t) => ({ k: 30 * sin(t * 12) * there(t, 0.05, 0.3, 1.7, 2.1) }), [-6, 22]).form((t) => ({ r: 6 * sin(t * 12 + 1) * there(t, 0.05, 0.3, 1.7, 2.1) })).sound(0.1, 'wind'); },
  ],
};
