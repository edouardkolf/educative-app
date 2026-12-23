// Les animaux et objets de la carte : ils vivent tout seuls (lives/), et chacun joue au hasard l'une de ses deux surprises
// quand on le touche (acts.ts). Sans aucun son (choix du PM). Rien ne signale les surprises : c'est à l'enfant de les découvrir.
// Un niveau touché reste toujours prioritaire (les médaillons sont dessinés au-dessus).
import { useEffect, useRef } from 'preact/hooks';
import { DECOR } from '../decor';
import { trackHeightFor } from '../layout';
import { ACTS } from './acts';
import { CRITTERS, familyOf, hitOf, kidsOf, layersOf, shadowOf, type Critter } from './cast';
import { actorOf, reducedMotion, startLives } from './director';
import { imageOf } from './images';
import { Stage } from './stage';
import './critters.css';

function Sprite({ name, class: className = 'critter__img critter__layer' }: { name: string; class?: string }) {
  const { src, w, h, ax, ay } = imageOf(name);
  return <img src={src} alt="" loading="lazy" decoding="async" draggable={false} class={className} data-sprite={name} style={{ width: `${w}px`, height: `${h}px`, left: `${-ax}px`, top: `${-ay}px` }} />;
}

/** L'ombre des deux orientations : la lumière vient toujours du même côté. `mirrored` : posée dans un compagnon déjà retourné. */
function Shadow({ image, mirrored = false }: { image: string; mirrored?: boolean }) {
  const [left, right] = [shadowOf(image), shadowOf(image, true)];
  if (!left || !right) return null;
  return (
    <span class={`critter__shadow${mirrored ? ' critter__shadow--mirrored' : ''}`}>
      <span class="critter__left"><Sprite name={left} class="critter__img" /></span>
      <span class="critter__right"><Sprite name={right} class="critter__img" /></span>
    </span>
  );
}

/** Joue un geste ; un animal déjà surpris finit d'abord le sien, un animal caché ne répond pas. */
export async function play(root: HTMLElement, critter: Critter, index = Math.random() < 0.5 ? 0 : 1): Promise<void> {
  const actor = actorOf(root);
  const act = ACTS[familyOf(critter.k)]?.[index];
  if (!act || root.dataset.act || actor?.hidden || reducedMotion()) return;
  root.dataset.act = String(index);
  const perform = async () => {
    const stage = new Stage(critter.k, root.querySelector<HTMLElement>('.critter__turn')!);
    act(stage);
    await stage.run();
  };
  try {
    await (actor ? actor.surprise(perform) : perform());
  } finally {
    delete root.dataset.act;
  }
}

export function CritterView({ critter, index }: { critter: Critter; index?: number }) {
  const [x, y, w, h] = hitOf(critter);
  const layers = layersOf(critter.k);
  return (
    <div class="critter" data-critter={critter.k} data-index={index} style={{ left: `${critter.x}px`, top: `${critter.y}px` }}>
      <span class="critter__life">
        <span class="critter__turn" data-flip={critter.f ? '1' : undefined} style={{ transform: `scale(${critter.f ? -critter.s : critter.s}, ${critter.s})` }}>
          <span class="critter__flip">
            {layers.length > 0 && <Shadow image={critter.k} />}
            <span class="critter__clip">
              <span class="critter__move">
                <span class="critter__form">{layers.map((name) => <Sprite key={name} name={name} />)}</span>
              </span>
            </span>
            {kidsOf(critter).map((kid, i) => (
              <span key={i} class="critter__kid" style={{ left: `${kid.x}px`, top: `${kid.y}px`, transform: `scale(${kid.flip ? -kid.s : kid.s}, ${kid.s})` }}>
                <Shadow image={kid.image} mirrored={Boolean(kid.flip)} />
                <span class="critter__kid-move"><Sprite name={`${kid.image}-corps`} /></span>
              </span>
            ))}
          </span>
          <span
            class="critter__hit"
            style={{ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }}
            onClick={(e) => void play((e.currentTarget as HTMLElement).closest<HTMLElement>('.critter')!, critter)}
          />
        </span>
      </span>
    </div>
  );
}

/** Du fond vers l'avant : un animal plus bas sur la carte passe devant. */
const DRAWN = CRITTERS.map((critter, index) => ({ critter, index })).sort((a, b) => a.critter.y - b.critter.y);

/** Tous les animaux d'un parcours de `count` niveaux ; `scale` : largeur affichée / largeur de référence. */
export function MapCritters({ count, scale }: { count: number; scale: number }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => (layer.current ? startLives(layer.current) : undefined), [count, scale]);
  const shift = trackHeightFor(count) - DECOR.height;
  return (
    <div class="critters" ref={layer} aria-hidden="true" style={{ transform: `scale(${scale}) translateY(${shift}px)` }}>
      {DRAWN.flatMap(({ critter, index }) => [
        <CritterView key={index} critter={critter} index={index} />,
        // Morceau de décor reposé devant l'animal quand il passe derrière un arbre (actor.ts).
        <img key={`${index}-front`} class="critter-front" alt="" hidden draggable={false} />,
      ])}
    </div>
  );
}
