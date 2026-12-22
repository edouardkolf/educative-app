// Le jardin du hub (docs/specs/JARDIN.md) : chaque jeu est un objet du décor, posé autour de la cabane.
// Affichage seul : les données (jeux, plantes, dernier coloriage) viennent de Hub.tsx. Aucun texte visible.
import type { ComponentChildren } from 'preact';
import type { GameId } from '../../games';
import { useBox } from '../../games/coloring/useBox';
import { HOLES, PLACES, SCENE_H, SCENE_W, assignPlaces, fitScene, type PlaceId, type Plant } from './garden-layout';
import scene from './jardin/jardin.json';
import './garden.css';

interface Sprite { w: number; h: number; ax: number; ay: number; corps: number[]; toile?: number[] }
type Box = [number, number, number, number];

const SRC: Record<string, string> = {};
for (const [path, url] of Object.entries(import.meta.glob<string>('./jardin/*.webp', { eager: true, import: 'default' }))) {
  SRC[path.slice('./jardin/'.length, -'.webp'.length)] = url;
}
const SPRITES = scene.objets as Record<string, Sprite>;
const SPOTS = scene.lieux as unknown as Record<PlaceId | 'cabane' | 'carte', [number, number]>;
/** Ce qui garnit la place d'un jeu masqué par le parent : jamais de trou dans le jardin. */
const FILLERS: Partial<Record<PlaceId, string>> = { est: 'vide-0', ouest: 'vide-1', sudouest: 'vide-2', sudest: 'vide-0' };
/** Zone de touche d'un objet : au moins cette taille, soit plus de 72 px sur le plus petit téléphone. */
const MIN_TOUCH = 84;

function touchBox(name: string, [x, y]: [number, number]): Box {
  const [cx, cy, w, h] = SPRITES[name]!.corps as Box;
  const W = Math.max(w, MIN_TOUCH);
  const H = Math.max(h, MIN_TOUCH);
  return [x + cx - (W - w) / 2, y + cy - (H - h) / 2, W, H];
}
const union = (a: Box, b: Box): Box => {
  const x = Math.min(a[0], b[0]);
  const y = Math.min(a[1], b[1]);
  return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
};

/** L'image d'un objet, posée par son point au sol ; `from` = origine du bouton qui la contient. */
function Picture({ name, at, from = [0, 0], class: extra = '' }: { name: string; at: readonly number[]; from?: readonly number[]; class?: string }) {
  const s = SPRITES[name]!;
  return (
    <img
      class={`garden-img ${extra}`}
      src={SRC[name]}
      alt=""
      draggable={false}
      style={{
        left: at[0]! - s.ax - from[0]!,
        top: at[1]! - s.ay - from[1]!,
        width: s.w,
        height: s.h,
        transformOrigin: `${s.ax}px ${s.ay}px`,
      }}
    />
  );
}

export interface GardenPlace {
  id: GameId;
  label: string;
  state: string;
  badge?: ComponentChildren;
  onOpen: () => void;
}

export interface GardenProps {
  games: readonly GardenPlace[];
  map: { world: string; onOpen: () => void; testId?: string };
  /** Ce qui s'ouvre à la cabane quand ce n'est pas un jeu du hub (Petits Lecteurs : l'aventure de lecture). */
  school?: { sprite: string; testId: string; label: string; state: string; badge?: ComponentChildren; onOpen: () => void };
  plants: readonly Plant[];
  /** Trous où la plante a grandi depuis la dernière visite. */
  fresh: ReadonlySet<number>;
  /** Le dernier coloriage terminé, à la taille de la toile du chevalet. */
  painting?: (sizePx: number) => ComponentChildren;
  /** La feuille de dessin libre, à la taille de la feuille pendue au fil. */
  sketch?: (widthPx: number, heightPx: number) => ComponentChildren;
}

export function Garden({ games, map, school: adventure, plants, fresh, painting, sketch }: GardenProps) {
  const { ref, box } = useBox();
  const places = assignPlaces(games.map((g) => g.id)) ?? {};
  const fit = box ? fitScene(box.width, box.height) : null;
  const byId = new Map(games.map((g) => [g.id, g]));
  const school = adventure ?? (places.enseigne ? byId.get(places.enseigne) : undefined);
  const mapBox = touchBox('carte', SPOTS.carte);
  let turn = 1;

  return (
    <div class="garden" ref={ref}>
      {fit && (
        <div class="garden-scene" style={{ width: SCENE_W, height: SCENE_H, transform: `translate(${fit.left}px, ${fit.top}px) scale(${fit.k})` }}>
          <img class={`garden-ground${fit.left > 1 ? ' garden-ground--wide' : ''}`} src={SRC.decor} alt="" draggable={false} />

          <button type="button" class="garden-place" data-testid={map.testId ?? 'hub-tile-map'} data-world={map.world} aria-label="Carte" onClick={map.onOpen}
            style={{ left: mapBox[0], top: mapBox[1], width: mapBox[2], height: mapBox[3], zIndex: Math.round(SPOTS.carte[1]), '--turn': 0 }}>
            <Picture name="carte" at={SPOTS.carte} from={mapBox} />
          </button>

          {!school && <Picture name="cabane" at={SPOTS.cabane} />}
          {PLACES.map((place) => {
            const at = SPOTS[place];
            const id = places[place];
            const game = place === 'enseigne' && adventure ? adventure : id && byId.get(id);
            if (!game) return FILLERS[place] ? <Picture key={place} name={FILLERS[place]!} at={at} /> : null;
            const sprite = 'sprite' in game ? game.sprite : game.id;
            const corps = touchBox(sprite, at);
            // La cabane et son enseigne ne font qu'un seul endroit : on apprend à la cabane.
            const zone = place === 'enseigne' ? union(corps, touchBox('cabane', SPOTS.cabane)) : corps;
            const toile = SPRITES[sprite]!.toile;
            // Le coloriage est carré, la feuille de dessin remplit la sienne.
            const side = toile ? Math.min(toile[2]!, toile[3]!) - 4 : 0;
            const [sheetW, sheetH] = toile && sprite === 'drawing' ? [toile[2]!, toile[3]!] : [side, side];
            const sheet = sprite === 'drawing' ? sketch?.(sheetW, sheetH) : painting?.(side);
            return (
              <button key={place} type="button" class="garden-place" data-testid={'testId' in game ? game.testId : `hub-tile-${game.id}`} data-place={place} data-state={game.state} data-world={game === adventure ? map.world : undefined}
                aria-label={game.label} onClick={game.onOpen}
                style={{ left: zone[0], top: zone[1], width: zone[2], height: zone[3], zIndex: Math.round(at[1]), '--turn': turn++ }}>
                {place === 'enseigne' && <Picture name="cabane" at={SPOTS.cabane} from={zone} class="garden-img--still" />}
                <span class="garden-hop" style={{ transformOrigin: `${at[0] - zone[0]}px ${at[1] - zone[1]}px` }}>
                  <Picture name={sprite} at={at} from={zone} class="garden-img--still" />
                  {toile && sheet && (
                    <span class="garden-canvas" style={{ left: at[0] + toile[0]! + (toile[2]! - sheetW) / 2 - zone[0], top: at[1] + toile[1]! + (toile[3]! - sheetH) / 2 - zone[1], width: sheetW, height: sheetH }}>
                      {sheet}
                    </span>
                  )}
                </span>
                {game.badge !== undefined && <span class="garden-badge" aria-hidden="true" style={{ left: corps[0] + corps[2] - 28 - zone[0], top: corps[1] - 14 - zone[1] }}>{game.badge}</span>}
              </button>
            );
          })}

          <button type="button" class="garden-bed" data-testid="garden-bed" aria-label="Potager" disabled={!school} onClick={school?.onOpen}
            data-blooms={plants.filter((p) => p === 'bloom').length} data-buds={plants.filter((p) => p === 'bud').length}
            style={{ left: scene.potager.x0 - 8, top: scene.potager.y0 - 8, width: scene.potager.x1 - scene.potager.x0 + 16, height: scene.potager.y1 - scene.potager.y0 + 18 }}>
            {plants.map((plant, i) => {
              if (plant === 'empty') return null;
              const name = plant === 'bloom' ? `fleur-${Math.floor(i / 5) % 8}` : plant === 'bud' ? `bouton-${Math.floor(i / 5) % 8}` : plant === 'closed' ? 'refermee' : 'pousse';
              return <Picture key={`${i}-${plant}`} name={name} at={HOLES[i]!} from={[scene.potager.x0 - 8, scene.potager.y0 - 8]} class={fresh.has(i) ? 'garden-img--fresh' : ''} />;
            })}
          </button>
        </div>
      )}
    </div>
  );
}
