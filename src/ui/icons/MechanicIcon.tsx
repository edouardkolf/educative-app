// Picto de chaque mécanique sur la carte : l'enfant qui ne lit pas encore reconnaît le jeu avant d'y entrer (dé = compter,
// loupe = intrus, panier = trier…). Sources : art/icones/pictos/meca-*.svg, mises en relief par art/icones/tout.sh.
import type { MechanicId } from '../../engine/types';

const urls = import.meta.glob<string>('./relief/meca-*.webp', { eager: true, query: '?url', import: 'default' });

export function MechanicIcon({ mechanic, size = 44 }: { mechanic: MechanicId | undefined; size?: number }) {
  const src = mechanic ? urls[`./relief/meca-${mechanic}.webp`] : undefined;
  if (!src) return null;
  return <img class={`mechanic-icon mechanic-icon--${mechanic}`} src={src} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}
