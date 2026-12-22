// Les formes du constructeur en SVG, dessinées à leur taille réelle (rien n'est étiré) : blocs de pâte
// épais pour les pièces, creux taillés dans le bois pour les emplacements.
import { useId } from 'preact/hooks';
import type { Color } from '../../engine/types';
import { COLOR_HEX } from '../../ui/palette';
import type { BuilderShape } from './figures';

type Point = [number, number];

/** Polygone aux coins arrondis : chaque sommet est remplacé par une courbe de rayon `r`. */
function roundedPolygon(points: Point[], r: number): string {
  const toward = (from: Point, to: Point): string => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const t = Math.min(r / length, 0.5);
    return `${from[0] + (to[0] - from[0]) * t} ${from[1] + (to[1] - from[1]) * t}`;
  };
  const corners = points.map((point, i) => {
    const before = points[(i + points.length - 1) % points.length]!;
    const after = points[(i + 1) % points.length]!;
    return `${i === 0 ? 'M' : 'L'}${toward(point, before)}Q${point[0]} ${point[1]} ${toward(point, after)}`;
  });
  return `${corners.join('')}Z`;
}

function outline(shape: BuilderShape, w: number, h: number): string {
  const r = Math.min(w, h) * 0.16;
  if (shape === 'circle') {
    return `M0 ${h / 2}A${w / 2} ${h / 2} 0 1 1 ${w} ${h / 2}A${w / 2} ${h / 2} 0 1 1 0 ${h / 2}Z`;
  }
  if (shape === 'triangle') {
    return roundedPolygon(
      [
        [w / 2, 0],
        [w, h],
        [0, h],
      ],
      r,
    );
  }
  return roundedPolygon(
    [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ],
    r,
  );
}

interface BlockProps {
  shape: BuilderShape;
  w: number;
  h: number;
  color: Color;
  /** Épaisseur de la tranche, en px. */
  depth: number;
}

export function Block({ shape, w, h, color, depth }: BlockProps) {
  const id = useId();
  const base = COLOR_HEX[color];
  const face = outline(shape, w, h);
  const inset = Math.min(3, Math.min(w, h) * 0.08);
  const side = `color-mix(in srgb, ${base} 64%, #3a1c08)`;
  return (
    <svg class="bld-block" width={w} height={h} viewBox={`0 0 ${w} ${h}`} focusable="false">
      <defs>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" style={{ stopColor: `color-mix(in srgb, ${base} 68%, #fff)` }} />
          <stop offset="0.45" style={{ stopColor: base }} />
          <stop offset="1" style={{ stopColor: `color-mix(in srgb, ${base} 88%, #3a1c08)` }} />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.85" />
          <stop offset="0.45" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
      </defs>
      {/* La tranche : la forme répétée vers le bas, sans trou entre la face et le dessous. */}
      {Array.from({ length: Math.ceil(depth / 2) }, (_, i) => (
        <path key={i} d={face} transform={`translate(0 ${depth - i * 2})`} style={{ fill: side }} />
      ))}
      <path d={face} fill={`url(#${id}-face)`} />
      <path
        d={outline(shape, w - 2 * inset, h - 2 * inset)}
        transform={`translate(${inset} ${inset})`}
        fill="none"
        stroke={`url(#${id}-shine)`}
        stroke-width="2.5"
      />
    </svg>
  );
}

export function Hole({ shape, w, h }: { shape: BuilderShape; w: number; h: number }) {
  const id = useId();
  const path = outline(shape, w, h);
  return (
    <svg class="bld-hole" width={w} height={h} viewBox={`0 0 ${w} ${h}`} focusable="false">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={path} />
        </clipPath>
      </defs>
      {/* Liseré clair sous le bord bas. */}
      <path d={path} transform="translate(0 2.5)" fill="#fff0d2" />
      {/* Paroi dans l'ombre, puis le fond décalé : l'ombre reste en haut à gauche. */}
      <path d={path} fill="#8a5524" />
      <g clip-path={`url(#${id}-clip)`}>
        <path d={path} transform="translate(2.5 4)" fill="#ad7840" />
        <path d={path} transform="translate(4.5 7)" fill="#c08c52" />
      </g>
      <path d={path} fill="none" stroke="rgba(92, 54, 16, 0.55)" stroke-width="1.5" />
    </svg>
  );
}
