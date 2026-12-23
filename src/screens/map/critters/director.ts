// Fait vivre les animaux proches de l'écran, et eux seuls : loin, rien ne tourne (batterie).
import { Actor } from './actor';
import { CRITTERS, familyOf } from './cast';
import { LIVES } from './lives';
import { PLACES } from './places';

const actors = new WeakMap<Element, Actor>();
export const actorOf = (root: Element): Actor | undefined => actors.get(root);

export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Le conteneur qui défile : sans lui, la marge ne compterait pas et les animaux démarreraient une fois visibles. */
function scrollerOf(el: Element): Element | null {
  for (let e = el.parentElement; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e === document.documentElement || e === document.body ? null : e;
  return null;
}

export function startLives(layer: HTMLElement): () => void {
  if (reducedMotion() || typeof IntersectionObserver === 'undefined') return () => {};
  const roots = [...layer.querySelectorAll<HTMLElement>('.critter')];
  const stop = (root: Element) => { actors.get(root)?.stop(); actors.delete(root); };
  const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return stop(target);
    if (actors.has(target)) return;
    const i = Number((target as HTMLElement).dataset.index);
    const critter = CRITTERS[i]!;
    const life = LIVES[familyOf(critter.k)];
    if (!life) return;
    const actor = new Actor(critter, PLACES[i] ?? { walks: [], ways: [] }, target as HTMLElement);
    actors.set(target, actor);
    void actor.run(life);
  }), { root: scrollerOf(layer), rootMargin: '220px 400px' });
  roots.forEach((r) => observer.observe(r));
  // Papillons, lucioles, reflets (MapLife) : une tranche de décor est plus haute que l'écran, on arrête ceux qu'on ne voit pas.
  const sparks = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-off', !isIntersecting)), {
    root: scrollerOf(layer),
    rootMargin: '120px',
  });
  layer.parentElement?.querySelectorAll('.map-life').forEach((el) => sparks.observe(el));
  return () => { observer.disconnect(); sparks.disconnect(); roots.forEach(stop); };
}
