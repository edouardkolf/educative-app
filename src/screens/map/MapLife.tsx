// Un peu de vie par-dessus le décor : papillons dans la prairie, lucioles dans le sous-bois, reflets sur la mer,
// flocons sur la neige, étoiles qui scintillent la nuit. Quelques éléments par tranche, animés en CSS (transform et
// opacity seulement) ; hors de l'écran, `content-visibility` les met en pause. Rien si « réduire les animations ».
import { DECOR } from './decor';
import { LEVELS_PER_WORLD, MAP_WIDTH, hash01, nodePosition, worldBands } from './layout';

type Kind = 'butterfly' | 'firefly' | 'glint' | 'flake' | 'twinkle';

interface Zone {
  kind: Kind;
  world: string;
  /** Altitudes dans le monde (0 au pied, 1 en haut). */
  from: number;
  to: number;
  /** Nombre d'éléments par monde. */
  count: number;
}

const ZONES: readonly Zone[] = [
  { kind: 'butterfly', world: 'forest', from: 0.03, to: 0.55, count: 9 },
  { kind: 'firefly', world: 'forest', from: 0.66, to: 0.97, count: 24 },
  { kind: 'glint', world: 'sea', from: 0.03, to: 0.97, count: 34 },
  { kind: 'butterfly', world: 'mountain', from: 0.04, to: 0.26, count: 5 },
  { kind: 'flake', world: 'mountain', from: 0.8, to: 0.97, count: 26 },
  { kind: 'twinkle', world: 'clouds', from: 0.62, to: 0.99, count: 34 },
];
const WINGS = ['#ff9a3d', '#ff7fb0', '#7a6bff', '#ffffff', '#7ac4ff'];

export interface LifeItem {
  kind: Kind;
  x: number;
  y: number;
  seed: number;
}

/** Éléments vivants de toute la carte, à la largeur de référence : toujours les mêmes d'une visite à l'autre. */
export function planLife(count: number): LifeItem[] {
  const out: LifeItem[] = [];
  const bands = worldBands(count);
  const nodes = Array.from({ length: count }, (_, i) => nodePosition(i, count, MAP_WIDTH));
  ZONES.forEach((zone, z) => {
    for (const band of bands.filter((b) => b.world === zone.world)) {
      const h = band.bottom - band.top;
      const wanted = Math.round((zone.count * LEVELS_PER_WORLD) / 20);
      for (let n = 0, kept = 0; n < wanted * 4 && kept < wanted; n += 1) {
        const seed = z * 1009 + band.worldIndex * 101 + n * 7;
        const x = (0.04 + hash01(seed) * 0.92) * MAP_WIDTH;
        const y = band.bottom - h * (zone.from + hash01(seed + 1) * (zone.to - zone.from));
        if (nodes.some((p) => Math.hypot(p.x - x, p.y - y) < 64)) continue;
        out.push({ kind: zone.kind, x, y, seed });
        kept += 1;
      }
    }
  });
  return out;
}

const LIFE = planLife(DECOR.count);

export function MapLife({ top, height, scale }: { top: number; height: number; scale: number }) {
  return (
    <>
      {LIFE.filter((l) => l.y >= top && l.y < top + height).map((l) => (
        <span
          key={l.seed}
          class={`map-life map-life--${l.kind}`}
          style={{
            left: `${l.x * scale}px`,
            top: `${(l.y - top) * scale}px`,
            '--dx': `${Math.round((hash01(l.seed + 2) - 0.5) * 60)}px`,
            '--dy': `${Math.round(-10 - hash01(l.seed + 3) * 34)}px`,
            '--wing': WINGS[l.seed % WINGS.length],
            '--speed': (0.75 + hash01(l.seed + 4) * 0.6).toFixed(2),
            '--late': (-hash01(l.seed + 5) * 9).toFixed(2),
          }}
        >
          {l.kind === 'butterfly' && (
            <>
              <i />
              <i />
            </>
          )}
        </span>
      ))}
    </>
  );
}
