// La scène d'un geste : un animal (ou un objet) de la carte, ses calques, ses poses et quelques accessoires.
// Un geste décrit chaque pièce comme une fonction du temps (en secondes) ; la scène en tire des images clés
// (transform et opacity seulement, jouées par le navigateur), puis remet tout en place.
// Unités : pixels de la carte à sa largeur de référence. L'origine est le point posé au sol, y vers le bas.
import { clock } from './clock';
import { imageOf } from './images';

/** État d'une pièce à un instant : décalage, hauteur au-dessus du sol, rotation (degrés), échelles, opacité, teinte. */
export interface Frame {
  x?: number;
  y?: number;
  /** Hauteur : l'ombre reste au sol, plus petite et plus pâle. */
  h?: number;
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  /** Inclinaison (skewX), en degrés. */
  k?: number;
  o?: number;
  hue?: number;
}
export type Motion = (t: number) => Frame;
type Spot = readonly [number, number];
type Box = readonly [number, number, number, number];
export type Shape = 'glow' | 'beam' | 'confetti' | 'shadow';

interface PropOptions {
  /** Derrière l'animal, devant lui (par défaut), ou attaché à lui (suit ses mouvements). */
  on?: 'back' | 'front' | 'body';
  origin?: Spot;
  /** Zone visible (gauche, haut, droite, bas) : une porte, un trou, un bastingage. */
  clip?: Box;
  scale?: number;
  class?: string;
}

const FRAMES_PER_SECOND = 30;
const FAR = 600;

const transformOf = (f: Frame): string =>
  `translate(${(f.x ?? 0).toFixed(2)}px, ${((f.y ?? 0) - (f.h ?? 0)).toFixed(2)}px) rotate(${(f.r ?? 0).toFixed(2)}deg) ` +
  `skewX(${(f.k ?? 0).toFixed(2)}deg) scale(${((f.s ?? 1) * (f.sx ?? 1)).toFixed(3)}, ${((f.s ?? 1) * (f.sy ?? 1)).toFixed(3)})`;

const polygon = ([a, b, c, d]: Box) => `polygon(${a}px ${b}px, ${c}px ${b}px, ${c}px ${d}px, ${a}px ${d}px)`;

export function sprite(name: string, className = 'critter__img'): HTMLImageElement {
  const { src, w, h, ax, ay } = imageOf(name);
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.draggable = false;
  img.className = className;
  img.dataset.sprite = name;
  Object.assign(img.style, { width: `${w}px`, height: `${h}px`, left: `${-ax}px`, top: `${-ay}px` });
  return img;
}

export class Stage {
  /** Durée du geste, en secondes : à fixer en premier. */
  d = 1;
  readonly animations: Animation[] = [];
  private readonly added: HTMLElement[] = [];
  private readonly restore: (() => void)[] = [];
  private readonly poses: { on: (t: number) => boolean; only?: string }[] = [];
  private readonly layerMotions = new Map<string, Motion>();
  private sunk = false;
  private moved: Motion = () => ({});
  /** Sens de la lumière dans le repère de l'animal : à l'envers s'il est retourné. */
  private readonly light: 1 | -1;
  private cut: (() => void) | null = null;
  private shade: ((t: number) => number) | null = null;

  constructor(
    /** Famille de l'animal (préfixe de ses images). */
    readonly kind: string,
    private readonly root: HTMLElement,
  ) {
    this.light = root.dataset.flip ? -1 : 1;
  }

  private part(selector: string): HTMLElement | null {
    return this.root.querySelector<HTMLElement>(selector);
  }

  private drive(el: HTMLElement | null, motion: Motion, origin?: Spot): void {
    if (!el) return;
    const n = Math.max(2, Math.ceil(this.d * FRAMES_PER_SECOND));
    const frames: Keyframe[] = [];
    let last: number | undefined;
    let side = 1;
    for (let i = 0; i <= n; i += 1) {
      const f = motion((i / n) * this.d);
      const frame: Keyframe = { offset: i / n, transform: transformOf(f) };
      if (f.o !== undefined) frame.opacity = f.o;
      if (f.hue !== undefined) frame.filter = `hue-rotate(${f.hue.toFixed(0)}deg)`;
      // Une pose qui apparaît remplace l'autre d'un coup : pas de fondu, qui laisserait voir le fond.
      if (last !== undefined && f.o !== undefined && Math.abs(f.o - last) > 0.9) frames.push({ ...frame, opacity: last });
      // Un demi-tour change de côté d'un coup : passer par une largeur nulle le ferait disparaître une image.
      if (i > 0 && (f.sx ?? 1) * side < 0) frames.push({ ...frame, transform: transformOf({ ...f, sx: -(f.sx ?? 1) }) });
      side = (f.sx ?? 1) < 0 ? -1 : 1;
      frames.push(frame);
      last = f.o;
    }
    if (origin) {
      const left = parseFloat(el.style.left) || 0;
      const top = parseFloat(el.style.top) || 0;
      const before = el.style.transformOrigin;
      el.style.transformOrigin = `${origin[0] - left}px ${origin[1] - top}px`;
      this.restore.push(() => { el.style.transformOrigin = before; });
    }
    const animation = el.animate(frames, { duration: this.d * 1000, fill: 'both' });
    animation.pause();
    this.animations.push(animation);
  }

  /** Déplace l'animal ; l'ombre suit au sol. */
  move(motion: Motion): this {
    this.moved = motion;
    this.drive(this.part('.critter__move'), motion);
    return this;
  }

  /** Pose ramassée (boule, carapace, plongeon) : l'ombre habituelle ne lui va plus, une ombre ronde la remplace. */
  roundShadow(on: (t: number) => boolean, [x, y]: Spot, scale = 1): this {
    this.shade = (t) => (on(t) ? 0 : 1);
    return this.shape('shadow', (t) => ({ x: x * this.light + (this.moved(t).x ?? 0), y, s: scale, o: on(t) ? 1 : 0 }), { on: 'back' });
  }

  private settleShadow(): void {
    this.drive(this.part('.critter__flip > .critter__shadow'), (t) => {
      const { x = 0, y = 0, h = 0, o = 1 } = this.moved(t);
      const up = Math.min(1, Math.max(0, h) / 40);
      // Sous la ligne de l'eau ou d'un trou, il n'y a plus d'ombre au sol.
      const under = this.sunk ? Math.min(1, Math.max(0, y) / 25) : 0;
      return { x: x + h * 0.25 * this.light, y: this.sunk ? 0 : y, s: 1 - up * 0.25, o: o * (1 - up * 0.65) * (1 - under) * (this.shade?.(t) ?? 1) };
    });
  }

  /** Déforme l'animal autour d'un point (ses pieds par défaut). */
  form(motion: Motion, origin?: Spot): this {
    this.drive(this.part('.critter__form'), motion, origin);
    return this;
  }

  /** Anime une pièce : cloche, chapeau, battant de porte… */
  layer(name: string, motion: Motion, origin: Spot = [0, 0]): this {
    this.layerMotions.set(name, motion);
    const el = this.part(`.critter__form > [data-sprite="${this.kind}-${name}"]`);
    if (el && origin) {
      const { ax, ay } = imageOf(`${this.kind}-${name}`);
      el.style.transformOrigin = `${origin[0] + ax}px ${origin[1] + ay}px`;
      this.restore.push(() => { el.style.transformOrigin = ''; });
    }
    return this;
  }

  /** Remplace l'image par une pose tant que `on` est vrai ; `only` : une seule pièce est remplacée. */
  pose(name: string, on: (t: number) => boolean, motion: Motion = () => ({}), origin: Spot = [0, 0], only?: string): this {
    const form = this.part('.critter__form');
    if (!form) return this;
    const img = sprite(`${this.kind}-${name}`);
    const { ax, ay } = imageOf(`${this.kind}-${name}`);
    img.style.transformOrigin = `${origin[0] + ax}px ${origin[1] + ay}px`;
    const replaced = only ? form.querySelector(`[data-sprite="${this.kind}-${only}"]`) : null;
    form.insertBefore(img, replaced?.nextSibling ?? null);
    this.added.push(img);
    this.poses.push({ on, only });
    this.drive(img, (t) => ({ ...motion(t), o: on(t) ? 1 : 0 }));
    return this;
  }

  /** Accessoire en image : étoile, note, buisson… */
  prop(image: string, motion: Motion, options: PropOptions = {}): this {
    return this.place(sprite(image, `critter__img${options.class ? ` ${options.class}` : ''}`), motion, options);
  }

  /** Accessoire en CSS : lueur, faisceau, confetti, ombre ronde. */
  shape(shape: Shape, motion: Motion, options: PropOptions & { color?: string } = {}): this {
    const el = document.createElement('i');
    el.className = `critter__shape critter__shape--${shape}`;
    if (options.color) el.style.background = options.color;
    return this.place(el, motion, options);
  }

  private place(el: HTMLElement, motion: Motion, { on = 'front', origin, clip, scale = 1 }: PropOptions): this {
    const wrap = document.createElement('span');
    wrap.className = 'critter__prop';
    wrap.append(el);
    let outer: HTMLElement = wrap;
    if (clip) {
      outer = document.createElement('span');
      outer.className = 'critter__prop';
      outer.style.clipPath = polygon(clip);
      outer.append(wrap);
    }
    const flip = this.part('.critter__flip');
    if (on === 'body') this.part('.critter__form')?.append(outer);
    else if (on === 'back') flip?.insertBefore(outer, this.part('.critter__clip'));
    else flip?.append(outer);
    this.added.push(outer);
    this.drive(wrap, (t) => {
      const f = motion(t);
      return { o: 1, ...f, s: (f.s ?? 1) * scale };
    }, origin);
    return this;
  }

  /** Compagnon posé à côté : caneton, agneau, poisson du banc, nuage du soleil. */
  kid(index: number, motion: Motion): this {
    const kid = this.root.querySelectorAll<HTMLElement>('.critter__kid')[index];
    if (!kid) return this;
    this.drive(kid.querySelector<HTMLElement>('.critter__kid-move'), motion);
    this.drive(kid.querySelector<HTMLElement>('.critter__shadow'), (t) => {
      const { x = 0, y = 0, h = 0, o = 1 } = motion(t);
      return { x, y, s: 1 - Math.min(0.3, h / 120), o: o * (1 - Math.min(0.75, h / 30)) };
    });
    return this;
  }

  get kids(): number {
    return this.root.querySelectorAll('.critter__kid').length;
  }

  /** Bas de l'animal : la ligne sous laquelle il disparaît quand il plonge. */
  get foot(): number {
    const { h, ay } = imageOf(`${this.kind}-corps`);
    return h - ay;
  }

  /** Cache ce qui passe sous une ligne : l'eau, le bord d'un trou, un nuage. */
  clipBelow(y = this.foot): this {
    const clip = this.part('.critter__clip');
    this.sunk = true;
    if (!clip) return this;
    clip.style.clipPath = polygon([-FAR, -FAR, FAR, y]);
    this.restore.push(() => { clip.style.clipPath = ''; });
    return this;
  }

  /** Dernière étape de la préparation : les pièces de base s'effacent quand une pose les remplace. */
  private settle(): void {
    this.settleShadow();
    const prefix = `${this.kind}-`;
    this.root.querySelectorAll<HTMLElement>('.critter__form > .critter__layer').forEach((el) => {
      const name = (el.dataset.sprite ?? '').slice(prefix.length);
      const motion = this.layerMotions.get(name);
      const hiding = this.poses.filter((p) => !p.only || p.only === name);
      if (!motion && hiding.length === 0) return;
      this.drive(el, (t) => {
        const f = motion?.(t) ?? {};
        return { ...f, o: hiding.some((p) => p.on(t)) ? 0 : (f.o ?? 1) };
      });
    });
  }

  /**
   * Images prêtes (au plus 400 ms d'attente), puis tout part ensemble, `times` fois de suite (Infinity : jusqu'à `stop`).
   * Se résout quand tout est remis en place.
   */
  async run(times = 1): Promise<void> {
    this.settle();
    const cut = new Promise<void>((resolve) => { this.cut = resolve; });
    try {
      const images = this.added.flatMap((el) => (el instanceof HTMLImageElement ? [el] : [...el.querySelectorAll('img')]));
      if (images.length > 0) await Promise.race([cut, Promise.all(images.map((i) => i.decode().catch(() => undefined))), new Promise((r) => setTimeout(r, 400))]);
      this.animations.forEach((a) => {
        a.effect?.updateTiming({ iterations: times });
        a.playbackRate = clock.rate;
        a.play();
      });
      await Promise.race([cut, Promise.all(this.animations.map((a) => a.finished.catch(() => undefined)))]);
    } finally {
      this.clear();
    }
  }

  /** Coupe court : tout revient en place tout de suite. */
  stop(): void {
    this.cut?.();
    this.clear();
  }

  /** Fige le geste à un instant (planches de contrôle). */
  freeze(t: number): void {
    this.settle();
    this.animations.forEach((a) => { a.currentTime = t * 1000; });
  }

  clear(): void {
    this.animations.splice(0).forEach((a) => a.cancel());
    this.added.splice(0).forEach((el) => el.remove());
    this.restore.splice(0).forEach((f) => f());
  }
}
