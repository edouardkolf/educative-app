// Décor de la carte : les quatre mondes modelés en 3D (art/carte), rendus en images et découpés en tranches.
// Chaque tranche ne se charge et ne s'anime qu'à l'approche de l'écran (`loading="lazy"`, `content-visibility`).
import { useMemo } from 'preact/hooks';
import { DECOR } from './decor';
import { mapScale, trackHeightFor } from './layout';
import { MapCritters } from './critters/MapCritters';
import { MapLife } from './MapLife';

interface Props {
  count: number;
  /** Largeur affichée, en pixels CSS. */
  width: number;
}

/** Mémorisé : pendant le trajet de l'avatar, la carte se redessine à chaque image, pas le décor. */
export function MapScenery({ count, width }: Props) {
  return useMemo(() => drawScenery(count, width), [count, width]);
}

function drawScenery(count: number, width: number) {
  if (count === 0 || width <= 0) return null;
  const k = mapScale(width);
  // Le premier niveau est toujours au même endroit par rapport au bas : un parcours plus court coupe le haut.
  const shift = trackHeightFor(count) - DECOR.height;
  return (
    <div class="map-scenery" aria-hidden="true" data-testid="map-scenery">
      {DECOR.tiles.map((t) => (
        <div
          key={t.src}
          class="map-scenery__tile"
          style={{
            top: `${(t.top + shift) * k}px`,
            // Un pixel de recouvrement : pas de filet clair entre deux tranches quand l'échelle n'est pas entière.
            height: `${t.height * k + 1}px`,
            background: `linear-gradient(${t.from}, ${t.to})`,
          }}
        >
          <img src={t.src} alt="" loading="lazy" decoding="async" draggable={false} />
          <MapLife top={t.top} height={t.height} scale={k} />
        </div>
      ))}
      {/* Au-dessus des tranches, pas dedans : un saut ou un envol ne s'arrête pas au bord d'une image. */}
      <MapCritters count={count} scale={k} />
    </div>
  );
}
