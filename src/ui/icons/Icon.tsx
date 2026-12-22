// Pictos d'interface en relief, dans la même matière que les mondes 3D. Sources : art/icones/pictos/ui-*.svg, mises en
// relief par art/icones/tout.sh. Par défaut un picto mesure 1em : il remplace un glyphe sans rien changer à la mise en page.
import type { JSX } from 'preact';

const urls = import.meta.glob<string>('./relief/ui-*.webp', { eager: true, query: '?url', import: 'default' });

export type IconName =
  | 'home'
  | 'lock'
  | 'lock-muted'
  | 'next'
  | 'replay'
  | 'map'
  | 'heart'
  | 'heart-empty'
  | 'star'
  | 'star-empty'
  | 'speaker'
  | 'speaker-off'
  | 'check'
  | 'back'
  // Dessin libre
  | 'undo'
  | 'eraser'
  | 'stamp'
  | 'sheet'
  | 'gallery'
  // Espace parent
  | 'children'
  | 'folder'
  | 'gear'
  | 'stats'
  | 'edit'
  | 'plus'
  | 'clock-plus'
  | 'export'
  | 'import'
  | 'key'
  | 'shield';

interface IconProps {
  name: IconName;
  /** Taille en px, ou toute longueur CSS ; 1em par défaut (hérite du font-size du parent). */
  size?: number | string;
  class?: string;
}

export function Icon({ name, size = '1em', class: extraClass }: IconProps) {
  const style: JSX.CSSProperties = { width: size, height: size };
  return (
    <img
      class={`icon icon--${name}${extraClass ? ` ${extraClass}` : ''}`}
      src={urls[`./relief/ui-${name}.webp`]}
      style={style}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
