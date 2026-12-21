// Le dessin (docs/specs/COLORIAGE.md §2.3, §2.4) : la feuille SVG, ses codes magiques (calque HTML
// au-dessus) et sa légende. Le tap est résolu ici (geometry.ts) : le tap direct sur un code, ou
// n'importe où ailleurs sur le SVG, aboutissent au même `resolveTap`.
import type { Color } from '../../engine/types';
import type { ComponentChildren } from 'preact';
import { useId, useMemo } from 'preact/hooks';
import { resolveTap, type Point } from './geometry';
import { allLayers, colorsAt, isShown, ownZones, ownersAt, paintedAt } from './layers';
import { shadeOf, toneOf } from './tones';
import type { CodeSymbol, Detail, Drawing, Layer, Primitive, Subject, ZoneLayer } from './model';
import { COLOR_HEX } from '../../ui/palette';
import type { ColoringTier } from '../../storage/colorings';
import { CodeMark } from './CodeMark';
import { Legend } from './Legend';
import '../../mechanics/builder/builder.css';
import './coloring.css';

/** Côté à partir duquel les motifs et l'ombre se voient ; en dessous (frigo), l'aplat reste plus lisible. */
const RICH_PX = 100;

/** Résolution d'un tap (docs/specs/COLORIAGE.md §3.2), utilisée pour les taps hors codes et le glisser. */
export function hitTestDrawing(
  drawing: Drawing,
  detail: Detail,
  painted: ReadonlySet<string>,
  point: Point,
  pxPerUnit: number,
): string | null {
  const shown = allLayers(drawing).filter((l) => isShown(l, detail));
  return resolveTap(point, shown, painted, pxPerUnit, ownersAt(drawing, detail));
}

function renderPrimitive(shape: Primitive, key: number) {
  switch (shape.kind) {
    case 'rect':
      return <rect key={key} x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.r ?? 0} />;
    case 'circle':
      return <circle key={key} cx={shape.cx} cy={shape.cy} r={shape.r} />;
    case 'ellipse':
      return <ellipse key={key} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} />;
    case 'polygon':
      return <polygon key={key} points={shape.points.map(([x, y]) => `${x},${y}`).join(' ')} />;
    case 'path':
      return <path key={key} d={shape.d} />;
    default:
      return null;
  }
}

const LIFE_CLASS: Record<string, string> = {
  pulse: 'clr-life-pulse',
  drift: 'clr-life-drift',
  bob: 'clr-life-bob',
  sway: 'clr-life-sway',
  twinkle: 'clr-life-twinkle',
};

const TRIP_CLASS: Partial<Record<string, string>> = {
  'slide-right': 'clr-trip-right',
  'slide-left': 'clr-trip-left',
  'slide-up': 'clr-trip-up',
};

export interface TransientZone {
  id: string;
  outcome: 'painted' | 'missed';
}

export interface DrawingViewProps {
  drawing: Drawing;
  detail: Detail;
  tier: ColoringTier;
  /** Cases et couleurs cibles, figées au lancement de la partie (record.zones). */
  targets: readonly { id: string; target: Color }[];
  legend: Partial<Record<Color, CodeSymbol>> | null;
  painted: ReadonlySet<string>;
  /** Aide en cours par case (0 aucune, 1 indice, 2 main déjà gérée par le parent). */
  hints: Readonly<Record<string, 0 | 1 | 2>>;
  /** Case en cours d'animation (peinte ou ratée), le temps de l'effet. */
  transient: TransientZone | null;
  celebrating: boolean;
  reducedMotion: boolean;
  /** Coté du dessin en px (mesuré par l'écran parent). */
  sizePx: number;
  /** Interactions actives : désactivées pendant une animation de tap et la fin de dessin. */
  interactive: boolean;
  onZoneTap: (zoneId: string) => void;
  /** Reçoit l'élément conteneur pour la mesure de rect (glisser depuis le récipient). */
  containerRef?: (el: HTMLDivElement | null) => void;
  /** Faux pour une vignette de l'écran de choix : sans codes ni légende (docs/specs/COLORIAGE.md §2.2). */
  showCodes?: boolean;
}

export function DrawingView(props: DrawingViewProps) {
  const {
    drawing,
    detail,
    tier,
    targets,
    legend,
    painted,
    hints,
    transient,
    celebrating,
    reducedMotion,
    sizePx,
    interactive,
    onZoneTap,
    showCodes = true,
  } = props;

  // Contour : 3 px sur la feuille de jeu, plus fin sur une vignette (écran de choix, frigo), pour
  // qu'il ne mange pas les petites cases. Le trait fin (détails) suit la même échelle.
  const strokePx = Math.max(1.2, Math.min(3, sizePx * 0.0088));
  const thinPx = strokePx * 0.66;

  const uid = useId().replace(/[^\w-]/g, '');
  const rich = sizePx >= RICH_PX;
  const targetById = new Map(targets.map((z) => [z.id, z.target]));
  const zones = ownZones(drawing, detail);
  const owners = useMemo(() => ownersAt(drawing, detail), [drawing, detail]);
  const colors = useMemo(() => colorsAt(drawing, detail, targets), [drawing, detail, targets]);
  const shownPainted = useMemo(() => paintedAt(drawing, detail, targets, painted), [drawing, detail, targets, painted]);

  const handleSvgClick = (event: MouseEvent) => {
    if (!interactive) return;
    const container = event.currentTarget as SVGSVGElement;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const point: Point = { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 };
    if (point.x < 0 || point.x > 100 || point.y < 0 || point.y > 100) return;
    const zoneId = hitTestDrawing(drawing, detail, painted, point, rect.width / 100);
    if (zoneId) onZoneTap(zoneId);
  };

  function lifeClass(layer: Layer): string {
    if (!celebrating || reducedMotion || !layer.life) return '';
    return ` ${LIFE_CLASS[layer.life] ?? ''}`;
  }

  function renderLayer(layer: Layer, key: string) {
    if ('endOnly' in layer && layer.endOnly && !celebrating) return null;
    if (layer.kind === 'ink') {
      return (
        <path
          key={key}
          d={layer.d}
          fill={layer.filled ? (layer.white ? '#ffffff' : 'var(--ink)') : 'none'}
          stroke={layer.filled ? 'none' : 'var(--ink)'}
          stroke-width={layer.thin ? thinPx : strokePx}
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
          class={lifeClass(layer)}
        />
      );
    }
    const ownerId = layer.kind === 'zone' ? (owners.get(layer.id) ?? layer.id) : null;
    const outcome = ownerId !== null && transient?.id === ownerId ? transient.outcome : null;
    const classes = `${layer.kind === 'zone' ? 'clr-zone' : 'clr-blank'}${lifeClass(layer)}${outcome === 'missed' ? ' clr-zone--miss' : ''}`;
    const width = layer.kind === 'blank' && layer.thin ? thinPx : strokePx;
    const shapes = () => layer.shape.map((shape, i) => renderPrimitive(shape, i));
    const paint = layer.kind === 'zone' && shownPainted.has(layer.id) ? renderPaint(layer, key, shapes, outcome === 'painted') : null;
    const clip = layer.kind === 'zone' ? layer.clip : undefined;
    const clipId = `${uid}-${key}-in`;
    const outline = { stroke: 'var(--ink)', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
    // Une union (nuage, fleur) ne montre que son contour extérieur : le trait est tracé deux fois
    // plus épais, puis le remplissage sans trait vient recouvrir sa moitié intérieure.
    const union = layer.shape.length > 1;
    return (
      <g key={key} class={classes} clip-path={clip ? `url(#${clipId})` : undefined}>
        {clip && <clipPath id={clipId}>{clip.map((shape, i) => renderPrimitive(shape, i))}</clipPath>}
        {union && (
          <g class="clr-outline" fill="var(--ink)" stroke-width={width * 2} {...outline}>
            {shapes()}
          </g>
        )}
        {(!paint || outcome === 'painted') && <g fill="#ffffff">{shapes()}</g>}
        {paint}
        {!union && (
          <g class="clr-outline" fill="none" stroke-width={width} {...outline}>
            {shapes()}
          </g>
        )}
      </g>
    );
  }

  /** La peinture d'une case : couleur, ombre portée vers le bas à droite, motif ; elle se répand depuis l'ancre. */
  function renderPaint(layer: ZoneLayer, key: string, shapes: () => ComponentChildren, spreading: boolean) {
    const base = COLOR_HEX[colors.get(layer.id) ?? (layer.palette[0] as Color)];
    const shapeId = `${uid}-${key}-shape`;
    const growId = `${uid}-${key}-grow`;
    const lit = layer.clip ? layer.clip.map((shape, i) => renderPrimitive(shape, i)) : shapes();
    const paint = !rich ? (
      <g fill={base}>{shapes()}</g>
    ) : (
      <>
        <clipPath id={shapeId}>{shapes()}</clipPath>
        <g clip-path={`url(#${shapeId})`} class="clr-paint">
          <g fill={layer.flat ? base : shadeOf(base)}>{shapes()}</g>
          {!layer.flat && (
            <g fill={base} transform="translate(-1.3 -1.7)">
              {lit}
            </g>
          )}
          {(layer.motif ?? []).map((m, i) => (
            <path
              key={i}
              d={m.d}
              fill={m.width === undefined ? toneOf(base, m.tone) : 'none'}
              stroke={m.width === undefined ? 'none' : toneOf(base, m.tone)}
              stroke-width={m.width}
              stroke-linecap="round"
              stroke-linejoin="round"
              opacity={m.opacity}
            />
          ))}
        </g>
      </>
    );
    if (!spreading || reducedMotion) return paint;
    return (
      <>
        <clipPath id={growId}>
          <circle class="clr-grow" cx={layer.anchor.x} cy={layer.anchor.y} r={145} />
        </clipPath>
        <g clip-path={`url(#${growId})`}>{paint}</g>
      </>
    );
  }

  function subjectClass(subject: Subject, index: number): string {
    if (!celebrating) return '';
    if (reducedMotion) return '';
    const trip = TRIP_CLASS[subject.endAnimation];
    if (trip) return `clr-subject clr-subject--celebrating ${trip}`;
    return `clr-subject clr-subject--celebrating bld-figure--${subject.endAnimation}`;
  }

  const hintedZoneId = Object.entries(hints).find(([, v]) => v === 1)?.[0] ?? null;
  const hintedColor = hintedZoneId ? (targetById.get(hintedZoneId) ?? null) : null;

  return (
    <div
      class="clr-drawing"
      style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      ref={(el) => props.containerRef?.(el as HTMLDivElement | null)}
    >
      {showCodes && tier >= 3 && legend && (
        <div class="clr-legend-bar">
          <Legend legend={legend} hinted={hintedColor} />
        </div>
      )}
      <svg viewBox="0 0 100 100" class="clr-svg" onClick={handleSvgClick}>
        {drawing.background.filter((l) => isShown(l, detail)).map((l, i) => renderLayer(l, `bg-${i}`))}
        {drawing.subjects.map((subject, si) => (
          <g key={si} class={subjectClass(subject, si)}>
            {subject.layers.filter((l) => isShown(l, detail)).map((l, i) => renderLayer(l, `s${si}-${i}`))}
          </g>
        ))}
        {(drawing.foreground ?? []).filter((l) => isShown(l, detail)).map((l, i) => renderLayer(l, `fg-${i}`))}
        {celebrating && !reducedMotion && (
          <g class="bld-magic" aria-hidden="true">
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((angle, i) => (
              <circle
                key={angle}
                class="bld-magic__spark clr-spark"
                cx={50 + Math.cos((angle * Math.PI) / 180) * 2}
                cy={50 + Math.sin((angle * Math.PI) / 180) * 2}
                r={1.5}
                style={{ '--angle': `${angle}deg`, animationDelay: `${(i % 3) * 60}ms` }}
              />
            ))}
          </g>
        )}
      </svg>
      {showCodes &&
        !celebrating &&
        zones
          .filter((z) => !painted.has(z.id))
          .map((z) => {
            const target = targetById.get(z.id);
            if (!target) return null;
            const symbol = legend?.[target];
            return (
              <CodeMark
                key={z.id}
                zoneId={z.id}
                target={target}
                tier={tier}
                symbol={symbol}
                xPct={z.anchor.x}
                yPct={z.anchor.y}
                visualPx={tier >= 3 ? Math.max(28, sizePx * 0.085) : Math.max(30, sizePx * 0.09)}
                hinted={hints[z.id] === 1}
                onTap={() => interactive && onZoneTap(z.id)}
              />
            );
          })}
    </div>
  );
}
