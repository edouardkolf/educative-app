// Fond d'écran d'un monde (hub, profils, parties, fin de niveau) : un paysage modelé en 3D (art/carte/fonds.py),
// calme au centre, sous un voile blanc qui le laisse deviner sans voler l'attention à l'exercice.
import type { WorldId } from './layout';
import forest from './fonds/fond-foret.webp';
import sea from './fonds/fond-mer.webp';
import mountain from './fonds/fond-montagne.webp';
import clouds from './fonds/fond-nuages.webp';

const BACKDROPS: Record<WorldId, string> = { forest, sea, mountain, clouds };

interface Props {
  world: WorldId;
  /** `soft` : voile plus léger (écran des étoiles, rien à lire ni à viser). */
  veil?: 'focus' | 'soft';
}

export function WorldBackdrop({ world, veil = 'focus' }: Props) {
  return (
    <div
      class={`world-backdrop world-backdrop--${veil}`}
      data-world={world}
      data-testid="world-backdrop"
      aria-hidden="true"
    >
      <img class="world-backdrop__scene" src={BACKDROPS[world]} alt="" decoding="async" draggable={false} />
      <div class="world-backdrop__veil" />
    </div>
  );
}
