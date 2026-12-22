// Les animaux et objets de la carte qu'on peut toucher : chacun joue au hasard l'une de ses deux surprises (acts.ts).
// Rien ne le signale à l'écran : c'est à l'enfant de le découvrir. Un niveau touché reste toujours prioritaire
// (les médaillons sont dessinés au-dessus).
import { speak } from '../../../ui/voice';
import { DECOR } from '../decor';
import { trackHeightFor } from '../layout';
import { ACTS } from './acts';
import { CRITTERS, familyOf, hitOf, kidsOf, layersOf, shadowOf, wordOf, type Critter } from './cast';
import { imageOf } from './images';
import { Stage } from './stage';
import './critters.css';

const RATE = 0.85;

function Sprite({ name, class: className = 'critter__img critter__layer' }: { name: string; class?: string }) {
  const { src, w, h, ax, ay } = imageOf(name);
  return <img src={src} alt="" loading="lazy" decoding="async" draggable={false} class={className} data-sprite={name} style={{ width: `${w}px`, height: `${h}px`, left: `${-ax}px`, top: `${-ay}px` }} />;
}

function Shadow({ image, flip }: { image: string; flip: boolean }) {
  const name = shadowOf(image, flip);
  if (!name) return null;
  // L'ombre d'un animal retourné est déjà dans le bon sens : elle annule le miroir de l'animal.
  return (
    <span class="critter__shadow">
      <span class="critter__unflip" style={flip ? { transform: 'scaleX(-1)' } : undefined}><Sprite name={name} class="critter__img" /></span>
    </span>
  );
}

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Joue un geste ; un animal déjà en mouvement finit d'abord le sien. */
export async function play(root: HTMLElement, critter: Critter, index = Math.random() < 0.5 ? 0 : 1): Promise<void> {
  if (root.dataset.act) return;
  root.dataset.act = String(index);
  const word = wordOf(critter.k);
  if (word) void speak(word, { rate: RATE }); // dans le geste de l'enfant, sinon le téléphone refuse
  try {
    const act = ACTS[familyOf(critter.k)]?.[index];
    if (!act || reducedMotion()) return;
    const stage = new Stage(critter.k, root);
    act(stage);
    await stage.run();
  } finally {
    delete root.dataset.act;
  }
}

export function CritterView({ critter }: { critter: Critter }) {
  const [x, y, w, h] = hitOf(critter);
  const layers = layersOf(critter.k);
  const kids = kidsOf(critter);
  return (
    <div class="critter" data-critter={critter.k} data-flip={critter.f ? '1' : undefined} style={{ left: `${critter.x}px`, top: `${critter.y}px`, transform: `scale(${critter.f ? -critter.s : critter.s}, ${critter.s})` }}>
      <span class="critter__flip">
        {layers.length > 0 && <Shadow image={critter.k} flip={Boolean(critter.f)} />}
        <span class="critter__clip">
          <span class="critter__move">
            <span class="critter__form">{layers.map((name) => <Sprite key={name} name={name} />)}</span>
          </span>
        </span>
        {kids.map((kid, i) => (
          <span key={i} class="critter__kid" style={{ left: `${kid.x}px`, top: `${kid.y}px`, transform: `scale(${kid.flip ? -kid.s : kid.s}, ${kid.s})` }}>
            <Shadow image={kid.image} flip={Boolean(kid.flip) !== Boolean(critter.f)} />
            <span class="critter__kid-move"><Sprite name={`${kid.image}-corps`} /></span>
          </span>
        ))}
      </span>
      <span
        class="critter__hit"
        style={{ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }}
        onClick={(e) => void play((e.currentTarget as HTMLElement).parentElement!, critter)}
      />
    </div>
  );
}

/** Tous les animaux d'un parcours de `count` niveaux ; `scale` : largeur affichée / largeur de référence. */
export function MapCritters({ count, scale }: { count: number; scale: number }) {
  const shift = trackHeightFor(count) - DECOR.height;
  return (
    <div class="critters" aria-hidden="true" style={{ transform: `scale(${scale}) translateY(${shift}px)` }}>
      {CRITTERS.map((c, i) => <CritterView key={i} critter={c} />)}
    </div>
  );
}
