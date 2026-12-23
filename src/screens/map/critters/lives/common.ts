// Ce que partagent les quatre mondes : petites fonctions du temps et promenade type d'un animal à terre.
import type { Actor, Scene } from '../actor';

const { sin, PI, min, max } = Math;
export const TAU = 2 * PI;
/** Avancement en douceur entre deux instants : 0 avant, 1 après. */
export const ease = (t: number, a: number, b: number) => { const u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Aller entre a et b, retour entre c et d. */
export const there = (t: number, a: number, b: number, c: number, d: number) => ease(t, a, b) - ease(t, c, d);

/** Respiration : une scène qui boucle sans à-coup (commence et finit au repos). */
export const breathe = (seconds = 2.4, amount = 0.02): Scene => (s) => {
  s.d = seconds;
  s.form((t) => ({ sy: 1 + amount * sin((TAU * t) / seconds), sx: 1 - amount * 0.5 * sin((TAU * t) / seconds) }));
};
/** Petits bonds. */
export const hop = (seconds = 0.45, height = 9): Scene => (s) => {
  s.d = seconds;
  const u = (t: number) => t / seconds;
  const up = (t: number) => 4 * (t / seconds) * (1 - t / seconds);
  s.move((t) => ({ h: height * up(t) })).form((t) => ({ sy: 0.94 + 0.12 * up(t), sx: 1.04 - 0.07 * up(t) }));
};
/** Marche : un léger roulis à chaque pas. */
export const walk = (seconds = 0.7, roll = 3, height = 2): Scene => (s) => {
  s.d = seconds;
  s.move((t) => ({ h: height * Math.abs(sin((TAU * t) / seconds)) })).form((t) => ({ r: roll * sin((TAU * t) / seconds) }));
};

interface StrollOptions {
  idle: Scene;
  gait: Scene;
  speed: number;
  /** Petites scènes glissées de temps en temps quand il est sur place. */
  extras?: Scene[];
  /** Secondes passées caché. */
  away?: readonly [number, number];
  /** Chance de partir se cacher plutôt que de flâner. */
  hides?: number;
}

/** Un animal à terre : il vit sur place, flâne, part se cacher derrière un arbre ou hors de l'écran, et revient. */
export async function stroll(a: Actor, { idle, gait, speed, extras = [], away = [4, 11], hides = 0.5 }: StrollOptions): Promise<void> {
  const { ways, walks } = a.places;
  const travel = { speed, gait };
  if (a.first && ways.length > 0 && a.chance(0.45)) {
    // Déjà caché quand la carte arrive à l'écran.
    const way = a.pick(ways);
    a.hide();
    await a.wait(a.between(0.5, away[1]));
    await a.comeBack(way, travel);
  }
  await a.loop(idle, a.between(2.5, 6));
  if (extras.length > 0 && a.chance(0.6)) await a.act(a.pick(extras));
  if (ways.length > 0 && a.chance(hides)) {
    const way = a.pick(ways);
    await a.leave(way, travel);
    await a.wait(a.between(...away));
    await a.comeBack(ways.length > 1 && a.chance(0.4) ? a.pick(ways) : way, travel);
  } else if (walks.length > 0) {
    await a.go(a.pick(walks), travel);
    await a.loop(idle, a.between(2, 5));
    if (extras.length > 0 && a.chance(0.5)) await a.act(a.pick(extras));
    await a.go([0, 0], travel);
  }
}
