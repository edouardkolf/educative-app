// Formes partagées (comptage, suites, intrus, code secret), en relief. Sources : art/icones/formes, mises en relief par
// art/icones/tout.sh à partir des couleurs de palette.ts. Toujours décoratif : aria-hidden.
import type { Color, Shape as ShapeName } from '../engine/types';

const urls = import.meta.glob<string>('./formes/*.webp', { eager: true, query: '?url', import: 'default' });

export function Shape(props: { shape: ShapeName; color: Color; size?: number }) {
  const size = props.size ?? 48;
  return (
    <img class="shape" src={urls[`./formes/${props.shape}-${props.color}.webp`]} width={size} height={size} alt="" aria-hidden="true" draggable={false} />
  );
}
