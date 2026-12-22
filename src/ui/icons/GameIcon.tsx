// Pictos des tuiles de jeu du hub (docs/specs/HUB.md §2.1). Sources : art/icones/pictos/jeu-*.svg, mises en relief par
// art/icones/tout.sh. Doivent se distinguer de la fiole de `color-mix`.
import type { GameId } from '../../games';

const urls = import.meta.glob<string>('./relief/jeu-*.webp', { eager: true, query: '?url', import: 'default' });

export function GameIcon({ id, size = 112 }: { id: GameId; size?: number }) {
  return <img class={`game-icon game-icon--${id}`} src={urls[`./relief/jeu-${id}.webp`]} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}
