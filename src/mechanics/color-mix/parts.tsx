// Pièces visuelles du laboratoire des couleurs, réutilisées par le coloriage magique (Atelier.tsx) :
// fioles, récipient (Erlenmeyer) et goutte-cible. Extrait de ColorMixView.tsx (docs/specs/COLORIAGE.md
// §6.4) : DOM et comportement inchangés dans ColorMixView, qui importe désormais ces pièces d'ici.
import { useRef } from 'preact/hooks';
import type { Color } from '../../engine/types';
import { COLOR_HEX } from '../../ui/palette';

/** Objet géant qui jaillit du chaudron, un par couleur possible (résultat d'un mélange ou primaire pur). */
export const OBJECT_FOR_COLOR: Record<Color, string> = {
  red: '🍎',
  yellow: '🍌',
  blue: '🫐',
  orange: '🥕',
  green: '🐸',
  purple: '🍇',
};

/** Goutte : pointe en haut, ventre rond en bas (viewBox 48 × 56). */
export const DROP_D = 'M24 3C24 3 42 23 42 35.5A18 18 0 0 1 6 35.5C6 23 24 3 24 3Z';

const GLASS = '#8cc3e2';
const GLASS_LIGHT = '#d9f0fc';

/** Fiole à fond rond (viewBox 48 × 56) : col droit puis boule. */
const VIAL_D = 'M18 8V22A17 17 0 1 0 30 22V8Z';
const GLASS_FILL = 'rgba(232, 246, 254, 0.82)';

/** Erlenmeyer (viewBox 160 × 190) : col étroit, ventre large, coins arrondis. Sert aussi de masque au liquide. */
const ERLEN_D = 'M62 16V64L18 150Q9 176 36 176H124Q151 176 142 150L98 64V16Z';

export type LiquidLevel = 'empty' | 'half' | 'full';
export type LiquidFill = { kind: 'solid'; color: string } | { kind: 'swirl'; from: string; to: string };

/** Haut du liquide (ordonnée dans le viewBox) pour chaque niveau. */
const LEVEL_TOP: Record<LiquidLevel, number> = { empty: 184, half: 134, full: 84 };

let svgIds = 0;

/** Identifiant SVG propre à l'instance (masques, dégradés) : jamais de collision entre deux dessins. */
function useSvgId(): string {
  const ref = useRef<string | null>(null);
  if (ref.current === null) {
    svgIds += 1;
    ref.current = `cmx-${svgIds}`;
  }
  return ref.current;
}

/** Volume d'un liquide : reflet à gauche, ombre à droite ; le centre garde la teinte exacte. */
function VolumeGradient({ id, x1, x2 }: { id: string; x1: number; x2: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1="0" x2={x2} y2="0">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.34" />
      <stop offset="0.32" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="0.68" stop-color="#2a1400" stop-opacity="0" />
      <stop offset="1" stop-color="#2a1400" stop-opacity="0.3" />
    </linearGradient>
  );
}

export function Erlenmeyer({
  level,
  fill,
  mixing,
  splashKey,
}: {
  level: LiquidLevel;
  fill: LiquidFill;
  mixing: boolean;
  splashKey: number | null;
}) {
  const id = useSvgId();
  const paint = fill.kind === 'solid' ? fill.color : `url(#${id}-swirl)`;
  const filled = !(fill.kind === 'solid' && fill.color === 'transparent');
  const wave = 'M-60 0Q-45 -6 -30 0T0 0T30 0T60 0T90 0T120 0T150 0T180 0T210 0V120H-60Z';

  return (
    <svg class="cmx-erlen" viewBox="0 0 160 190" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={ERLEN_D} />
        </clipPath>
        <VolumeGradient id={`${id}-volume`} x1={16} x2={144} />
        {fill.kind === 'swirl' && (
          <linearGradient id={`${id}-swirl`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.2" stop-color={fill.from} />
            <stop offset="0.8" stop-color={fill.to} />
          </linearGradient>
        )}
      </defs>

      <ellipse cx="85" cy="181" rx="70" ry="8" fill="rgba(52, 36, 10, 0.26)" />
      <path d={ERLEN_D} fill={GLASS_FILL} />

      <g clip-path={`url(#${id}-clip)`}>
        <g class="cmx-liquid" style={{ transform: `translateY(${LEVEL_TOP[level]}px)` }}>
          <g class="cmx-liquid__wave">
            <path d={wave} style={{ fill: paint }} class="cmx-liquid__body" />
          </g>
          {filled && (
            <g>
              <rect x="0" y="4" width="160" height="116" fill={`url(#${id}-volume)`} />
              {/* Ménisque : la surface bombée, plus claire, cerclée d'un liseré. */}
              <ellipse cx="80" cy="3" rx="66" ry="6.5" fill="#ffffff" opacity="0.3" />
              <path d="M14 3A66 6.5 0 0 0 146 3" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.65" />
            </g>
          )}
          {splashKey !== null && level !== 'empty' && (
            <ellipse key={splashKey} class="cmx-splash" cx="80" cy="0" rx="22" ry="5" fill="none" stroke="#ffffff" stroke-width="3" />
          )}
          {mixing && (
            <g class="cmx-bubbles">
              <circle cx="54" cy="70" r="6" />
              <circle cx="84" cy="80" r="4.5" />
              <circle cx="104" cy="66" r="5.5" />
              <circle cx="70" cy="86" r="3.5" />
            </g>
          )}
        </g>
        {/* Fond épais du verre. */}
        <path d="M14 169Q80 180 146 169V190H14Z" fill="#cfeafa" opacity="0.45" />
      </g>

      {/* Verre épais par-dessus le liquide : paroi, liseré clair, reflets, graduations, col. */}
      <path d={ERLEN_D} fill="none" stroke={GLASS} stroke-width="8" stroke-linejoin="round" />
      <path d={ERLEN_D} fill="none" stroke={GLASS_LIGHT} stroke-width="3" stroke-linejoin="round" />
      <path d="M113 112H122M118 128H128M123 144H133" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.9" />
      <path d="M32 154L62 97" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.8" />
      <path d="M69 80L71 76" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.8" />
      <path d="M71 26V58" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.85" />
      <rect x="51" y="5" width="58" height="17" rx="8.5" fill={GLASS} />
      <rect x="52" y="5" width="56" height="12" rx="6" fill={GLASS_LIGHT} />
      <path d="M60 9.5H82" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" />
    </svg>
  );
}

/** La couleur à obtenir : une grosse goutte qui respire. */
export function TargetDrop({ color }: { color: string }) {
  const id = useSvgId();
  return (
    <svg class="cmx-target__drop" viewBox="0 0 48 56" aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="18" cy="29" r="30">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.35" />
          <stop offset="0.35" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="0.65" stop-color="#2a1400" stop-opacity="0" />
          <stop offset="1" stop-color="#2a1400" stop-opacity="0.32" />
        </radialGradient>
      </defs>
      <path d={DROP_D} fill={color} />
      <path d={DROP_D} fill={`url(#${id})`} />
      <ellipse cx="16.5" cy="31" rx="3.8" ry="6.5" transform="rotate(24 16.5 31)" fill="#ffffff" opacity="0.75" />
      <circle cx="14" cy="41" r="1.8" fill="#ffffff" opacity="0.6" />
    </svg>
  );
}

export function Flask({
  color,
  poured,
  disabled,
  onTap,
}: {
  color: Color;
  poured: boolean;
  disabled: boolean;
  onTap: (color: Color) => void;
}) {
  const hex = COLOR_HEX[color];
  // Fiole à fond rond (viewBox 48 × 56) ; une fois versée, il n'en reste qu'un fond.
  const id = useSvgId();
  return (
    <button
      type="button"
      class={`cmx-flask relief${poured ? ' cmx-flask--poured' : ''}`}
      data-choice={color}
      disabled={disabled}
      onClick={() => onTap(color)}
    >
      <svg class="cmx-flask__glass" viewBox="0 0 48 56" aria-hidden="true">
        <defs>
          <clipPath id={`${id}-clip`}>
            <path d={VIAL_D} />
          </clipPath>
          <VolumeGradient id={`${id}-volume`} x1={7} x2={41} />
        </defs>
        <ellipse cx="26" cy="53.5" rx="15" ry="2.5" fill="rgba(52, 36, 10, 0.24)" />
        <path d={VIAL_D} fill={GLASS_FILL} />
        <g clip-path={`url(#${id}-clip)`}>
          <g class="cmx-flask__liquid" style={{ transform: `translateY(${poured ? 19 : 0}px)` }}>
            <rect x="0" y="29" width="48" height="30" fill={hex} />
            <rect x="0" y="29" width="48" height="30" fill={`url(#${id}-volume)`} />
            <ellipse cx="24" cy="29" rx="17" ry="2.6" fill={hex} />
            <ellipse cx="24" cy="29" rx="17" ry="2.6" fill="#ffffff" opacity="0.35" />
          </g>
        </g>
        <path d={VIAL_D} fill="none" stroke={GLASS} stroke-width="3.2" stroke-linejoin="round" />
        <path d={VIAL_D} fill="none" stroke={GLASS_LIGHT} stroke-width="1.1" stroke-linejoin="round" />
        <path d="M11.5 38A13 13 0 0 1 16.5 26" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.9" />
        <path d="M21 13V20" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.9" />
        <rect x="14.5" y="8" width="19" height="4.5" rx="2.25" fill={GLASS} />
        <rect x="15.5" y="8" width="17" height="2.8" rx="1.4" fill={GLASS_LIGHT} />
        {/* Bouchon de liège. */}
        <path d="M16 3.5Q16 1 19 1H29Q32 1 32 3.5L30.5 9H17.5Z" fill="#c98a4b" />
        <path d="M16.6 3.2Q16.8 1 19 1H29Q31.2 1 31.4 3.2Q24 5 16.6 3.2Z" fill="#e8b57a" />
        <path d="M28.5 4.5L27.8 9H30.5L32 3.5Z" fill="#a56a31" />
        <circle cx="20" cy="6" r="0.8" fill="#8f5a28" />
        <circle cx="25" cy="7" r="0.6" fill="#8f5a28" />
      </svg>
    </button>
  );
}
