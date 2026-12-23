// La vie d'un animal entre deux surprises : il respire, se promène, se cache, revient.
// Un comportement (lives/*.ts) est un petit scénario asynchrone qui se répète tant que l'animal est près de l'écran.
// Seuls transform et opacity bougent. Aucun son.
import { clock } from './clock';
import type { Critter } from './cast';
import type { Places, Spot, Way } from './places';
import { Stage } from './stage';

export type Scene = (s: Stage) => void;
export type Life = (a: Actor) => Promise<void>;

/** Lancée dans un scénario quand l'animal s'éloigne de l'écran : le scénario s'arrête là. */
export class Gone extends Error {}

interface GoOptions {
  /** Pixels de la carte par seconde. */
  speed?: number;
  /** Démarche : une scène courte (un pas, un bond, un battement), répétée pendant tout le trajet. */
  gait?: Scene;
  /** Se tourne dans le sens du trajet (par défaut). Faux : il garde son orientation (oiseau de face, bateau…). */
  turn?: boolean;
  /** Démarre et s'arrête en douceur (par défaut) ; faux : vitesse constante, pour enchaîner des étapes. */
  ease?: boolean;
}

export class Actor {
  /** Où il est, par rapport à sa place. */
  x = 0;
  y = 0;
  /** Vrai au tout premier tour du scénario : le moment de décider s'il est déjà là, en chemin ou caché. */
  first = true;
  hidden = false;
  private gone = false;
  private stage: Stage | null = null;
  private travel: Animation | null = null;
  private busy: Promise<void> | null = null;
  private wake: (() => void) | null = null;
  private readonly body: HTMLElement;
  private readonly turner: HTMLElement;

  constructor(
    readonly critter: Critter,
    readonly places: Places,
    /** Élément `.critter` de l'animal. */
    readonly root: HTMLElement,
  ) {
    this.body = root.querySelector<HTMLElement>('.critter__life')!;
    this.turner = root.querySelector<HTMLElement>('.critter__turn')!;
  }

  get kind(): string {
    return this.critter.k;
  }

  // ───────── hasard
  between(a: number, b: number): number {
    return a + Math.random() * (b - a);
  }
  chance(p: number): boolean {
    return Math.random() < p;
  }
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(Math.random() * list.length)]!;
  }

  // ───────── rester sur place
  /** Joue une scène sur place, `times` fois. Un toucher la coupe : la surprise passe d'abord. */
  async act(scene: Scene, times = 1): Promise<void> {
    await this.ready();
    const stage = this.prepare(scene);
    await stage.run(times);
    if (this.stage === stage) this.stage = null;
    await this.ready();
  }
  /** Répète une scène courte pendant environ `seconds`. */
  async loop(scene: Scene, seconds: number): Promise<void> {
    await this.ready();
    const stage = this.prepare(scene);
    await stage.run(Math.max(1, Math.round(seconds / stage.d)));
    if (this.stage === stage) this.stage = null;
    await this.ready();
  }
  async wait(seconds: number): Promise<void> {
    await this.ready();
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, (seconds * 1000) / clock.rate);
      this.wake = () => { clearTimeout(timer); resolve(); };
    });
    this.wake = null;
    await this.ready();
  }

  // ───────── se déplacer
  /** Va en ligne droite jusqu'à un point (relatif à sa place). Un toucher l'arrête, puis il reprend sa route. */
  async go([tx, ty]: Spot, { speed = 30, gait, turn = true, ease = true }: GoOptions = {}): Promise<void> {
    await this.ready();
    if (turn && Math.abs(tx - this.x) > 4) this.face(tx > this.x ? 'right' : 'left');
    while (Math.hypot(tx - this.x, ty - this.y) > 0.5) {
      const [fx, fy] = [this.x, this.y];
      const seconds = Math.hypot(tx - fx, ty - fy) / speed;
      const travel = this.body.animate(
        [{ transform: `translate(${fx}px, ${fy}px)` }, { transform: `translate(${tx}px, ${ty}px)` }],
        { duration: seconds * 1000, fill: 'both', easing: ease ? 'cubic-bezier(.35,.1,.65,.9)' : 'linear' },
      );
      travel.playbackRate = clock.rate;
      this.travel = travel;
      const stage = gait ? this.prepare(gait) : null;
      void stage?.run(Infinity);
      await travel.finished.catch(() => undefined);
      if (this.stage === stage) { stage?.stop(); this.stage = null; }
      // Trajet interrompu par un toucher : `surprise` a déjà noté où il en était.
      if (travel.playState === 'finished') this.put([tx, ty]);
      travel.cancel();
      this.travel = null;
      await this.ready();
    }
  }
  /** Se place d'un coup (à n'utiliser que caché, ou au premier tour). */
  put([x, y]: Spot): void {
    this.x = x;
    this.y = y;
    this.body.style.transform = `translate(${x}px, ${y}px)`;
  }
  /** Regarde à gauche ou à droite (toutes les images regardent à gauche). */
  face(side: 'left' | 'right'): void {
    const flip = side === 'right';
    if (flip === Boolean(this.turner.dataset.flip)) return;
    if (flip) this.turner.dataset.flip = '1';
    else delete this.turner.dataset.flip;
    const { s } = this.critter;
    this.turner.style.transform = `scale(${flip ? -s : s}, ${s})`;
  }
  get side(): 'left' | 'right' {
    return this.turner.dataset.flip ? 'right' : 'left';
  }

  // ───────── disparaître
  /** Invisible et intouchable. */
  hide(): void {
    this.hidden = true;
    this.body.style.visibility = 'hidden';
  }
  show(): void {
    this.hidden = false;
    this.body.style.visibility = '';
  }
  /** État durable donné à la feuille de style (`data-mood`) : sous l'eau, endormi… `null` : normal. */
  mood(name: string | null): void {
    if (name) this.root.dataset.mood = name;
    else delete this.root.dataset.mood;
  }
  /** Suit un chemin jusqu'à sa cachette puis disparaît. Le morceau de décor de devant est posé le temps du trajet. */
  async leave(way: Way, options: GoOptions = {}): Promise<void> {
    await this.front(way);
    for (const p of way.pts) await this.go(p, options);
    this.hide();
  }
  /** Reparaît au bout d'un chemin et rentre chez lui. */
  async comeBack(way: Way, options: GoOptions = {}): Promise<void> {
    await this.front(way);
    this.put(way.pts[way.pts.length - 1]!);
    this.show();
    for (const p of [...way.pts.slice(0, -1).reverse(), [0, 0] as const]) await this.go(p, options);
    this.root.nextElementSibling?.toggleAttribute('hidden', true);
  }
  private async front(way: Way): Promise<void> {
    const img = this.root.nextElementSibling as HTMLImageElement | null;
    if (!img?.classList.contains('critter-front')) return;
    img.hidden = !way.front;
    if (!way.front) return;
    const { src, x, y, w, h } = way.front;
    if (!img.src.endsWith(src)) img.src = src;
    Object.assign(img.style, { left: `${this.critter.x + x}px`, top: `${this.critter.y + y}px`, width: `${w}px`, height: `${h}px` });
    await img.decode().catch(() => undefined);
    await this.ready();
  }

  // ───────── vie du scénario
  private prepare(scene: Scene): Stage {
    this.stage?.stop();
    const stage = new Stage(this.kind, this.turner);
    this.stage = stage;
    scene(stage);
    return stage;
  }
  /** Attend la fin d'une surprise en cours ; arrête le scénario si l'animal n'est plus près de l'écran. */
  private async ready(): Promise<void> {
    while (this.busy) await this.busy;
    if (this.gone) throw new Gone();
  }
  private cutScene(): void {
    this.travel?.cancel();
    this.stage?.stop();
    this.stage = null;
  }
  /** Une surprise commence : tout s'arrête là où il est, et reprend après. */
  async surprise(play: () => Promise<void>): Promise<void> {
    let done = () => {};
    this.busy = new Promise<void>((resolve) => { done = resolve; });
    // On relève la position avant de couper le trajet, sinon l'animal reviendrait d'un bond à son point de départ.
    if (this.travel) {
      const m = new DOMMatrixReadOnly(getComputedStyle(this.body).transform);
      this.put([m.e, m.f]);
    }
    this.cutScene();
    try {
      await play();
    } finally {
      this.busy = null;
      done();
    }
  }
  async run(life: Life): Promise<void> {
    try {
      for (;;) {
        await this.ready();
        await life(this);
        this.first = false;
        // Un scénario vide ne doit pas bloquer la page.
        await new Promise((r) => setTimeout(r, 0));
      }
    } catch (e) {
      if (!(e instanceof Gone)) throw e;
    }
  }
  /** L'animal n'est plus près de l'écran : tout s'arrête et il retrouve sa place. */
  stop(): void {
    this.gone = true;
    this.cutScene();
    this.wake?.();
    this.put([0, 0]);
    this.show();
    this.mood(null);
    this.face(this.critter.f ? 'right' : 'left');
    const front = this.root.nextElementSibling;
    if (front?.classList.contains('critter-front')) front.toggleAttribute('hidden', true);
  }
}
