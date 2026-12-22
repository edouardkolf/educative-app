// Vue « builder » (le constructeur) : reconstituer une figure en posant les bonnes pièces sur leurs
// emplacements. Creux taillés dans un plateau de bois au centre, pièces de pâte en bas. Glisser-déposer OU
// tap (sélectionner une pièce puis taper son emplacement) — les deux marchent, comme « sort ».
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { MechanicViewProps } from '../../engine/types';
import { playBoing, playDing } from '../../ui/sound';
import { resolvePlacement, shapesMatch, type SlotTarget } from './snap';
import type { BuilderRoundData } from './types';
import { Block, Hole } from './Block';
import { fitTrayScale, MIN_TARGET_PX, packedHeight, PIECE_PAD_PX, TRAY_GAP_PX } from './tray';
import { FigureIllustration } from './Illustration';
import './builder.css';

/** Tolérance de la dépose en glisser-déposer : 15 % de la largeur de la figure. */
const TOLERANCE_RATIO = 0.15;
/** Rebond avant de pouvoir réessayer (jamais punitif, comme sort). */
const FAIL_MS = 420;
/** Marge intérieure du présentoir des pièces (builder.css). */
const TRAY_PADDING_PX = 10;
/** Tranche d'une pièce posée dans son creux : elle dépasse à peine du bois. */
const SEATED_DEPTH_PX = 4;

/** Figure complète : la dernière pièce s'emboîte, puis l'objet « devient vrai » (illustration),
 * vit un instant (fumée, flammes, clignotants…), puis part (décolle, prend le large…).
 * Le total doit rester sous solvedDelayMs (index.ts). */
const BECOME_REAL_MS = 450;
const LEAVE_MS = BECOME_REAL_MS + 1800;
/** Étincelles de la transformation (angles en degrés). */
const SPARKLE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

type Stage = 'building' | 'real' | 'leaving';

/** Départ de l'animation de pose : là où la pièce a été lâchée (ou tapée), relatif à l'emplacement. */
interface SnapFrom {
  x: number;
  y: number;
  scale: number;
}

export function BuilderView({ round, solved, onChoose }: MechanicViewProps<BuilderRoundData>) {
  const { slots, pieces, endAnimation, figureId } = round.data;

  const [filled, setFilled] = useState<Record<string, string>>({}); // slotId -> pieceId
  const [snapFrom, setSnapFrom] = useState<Record<string, SnapFrom>>({}); // slotId -> départ de l'animation
  const [placedPieceIds, setPlacedPieceIds] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [animatedOffset, setAnimatedOffset] = useState<Record<string, boolean>>({});
  const [failing, setFailing] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [stage, setStage] = useState<Stage>('building');
  /** Largeur (px) du carré figure, mesurée : convertit le repère 100×100 des slots en pixels pour
   * séparer taille visuelle fidèle (la silhouette) et zone tapable agrandie (≥ 72 px, §9). */
  const [figurePx, setFigurePx] = useState(320);
  /** Place disponible sous le plateau, pour choisir la taille des pièces. */
  const [traySpace, setTraySpace] = useState({ width: 340, height: 220 });

  const figureRef = useRef<HTMLDivElement | null>(null);
  const trayBoxRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Map<string, HTMLElement>>(new Map());
  const pieceRefs = useRef<Map<string, HTMLElement>>(new Map());
  const draggingIdRef = useRef<string | null>(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const busyRef = useRef(false);
  const doneRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(
    () => () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  useLayoutEffect(() => {
    const measure = () => {
      const width = figureRef.current?.getBoundingClientRect().width;
      if (width) setFigurePx(width);
      const box = trayBoxRef.current;
      if (box?.clientWidth) setTraySpace({ width: box.clientWidth, height: box.clientHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const registerSlot = (id: string) => (el: HTMLElement | null) => {
    if (el) slotRefs.current.set(id, el);
    else slotRefs.current.delete(id);
  };
  const registerPiece = (id: string) => (el: HTMLElement | null) => {
    if (el) pieceRefs.current.set(id, el);
    else pieceRefs.current.delete(id);
  };

  /** Où se trouve la pièce (centre et taille à l'écran) par rapport à l'emplacement visé. */
  const measureSnapFrom = (pieceId: string, slotId: string): SnapFrom | null => {
    const shapeEl = pieceRefs.current.get(pieceId)?.querySelector('.bld-piece__shape');
    const slotEl = slotRefs.current.get(slotId)?.querySelector('.bld-slot');
    if (!shapeEl || !slotEl) return null;
    const from = shapeEl.getBoundingClientRect();
    const to = slotEl.getBoundingClientRect();
    if (to.width === 0) return null;
    return {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: from.width / to.width,
    };
  };

  const placeMatch = (pieceId: string, slotId: string) => {
    playDing();
    const from = measureSnapFrom(pieceId, slotId);
    if (from) setSnapFrom((prev) => ({ ...prev, [slotId]: from }));
    setFilled((prev) => ({ ...prev, [slotId]: pieceId }));
    setPlacedPieceIds((prev) => new Set(prev).add(pieceId));
    setSelected(null);
    const filledCount = Object.keys(filled).length + 1;
    if (filledCount >= slots.length) {
      setEnded(true);
      schedule(() => setStage('real'), BECOME_REAL_MS);
      schedule(() => setStage('leaving'), LEAVE_MS);
      if (!doneRef.current) {
        doneRef.current = true;
        onChoose('done'); // toutes les manches faites : le moteur passe `solved` à vrai
      }
      // busyRef reste vrai : plus aucune interaction pendant l'animation de fin.
      return;
    }
    busyRef.current = false;
  };

  const placeMismatch = (pieceId: string) => {
    playBoing();
    setSelected(null);
    setFailing(pieceId);
    setAnimatedOffset((prev) => ({ ...prev, [pieceId]: true }));
    setOffsets((prev) => ({ ...prev, [pieceId]: { x: 0, y: 0 } }));
    onChoose('wrong'); // manche ratée au premier coup, jamais punitif (pas de griseage, §9)
    schedule(() => {
      setFailing(null);
      busyRef.current = false;
    }, FAIL_MS);
  };

  const glideBack = (pieceId: string) => {
    setAnimatedOffset((prev) => ({ ...prev, [pieceId]: true }));
    setOffsets((prev) => ({ ...prev, [pieceId]: { x: 0, y: 0 } }));
    busyRef.current = false;
  };

  /** Résolution directe (tap) : pas de tolérance de position, seulement forme/taille. */
  const attemptTap = (pieceId: string, slotId: string) => {
    if (solved || ended || busyRef.current || filled[slotId]) return;
    const piece = pieces.find((p) => p.id === pieceId);
    const slot = slots.find((s) => s.id === slotId);
    if (!piece || !slot) return;
    busyRef.current = true;
    if (shapesMatch(piece, slot)) placeMatch(pieceId, slotId);
    else placeMismatch(pieceId);
  };

  const handlePieceTap = (pieceId: string) => {
    if (solved || ended || busyRef.current || dragging) return;
    if (placedPieceIds.has(pieceId)) return;
    setSelected((prev) => (prev === pieceId ? null : pieceId));
  };

  const handleSlotTap = (slotId: string) => {
    if (!selected) return;
    attemptTap(selected, slotId);
  };

  const handlePointerDown = (pieceId: string) => (event: PointerEvent) => {
    if (solved || ended || busyRef.current || placedPieceIds.has(pieceId)) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    setSelected(null);
    draggingIdRef.current = pieceId;
    dragStartRef.current = { x: event.clientX, y: event.clientY };
    setAnimatedOffset((prev) => ({ ...prev, [pieceId]: false }));
    setDragging(pieceId);
  };

  const handlePointerMove = (event: PointerEvent) => {
    const pieceId = draggingIdRef.current;
    if (!pieceId) return;
    setOffsets((prev) => ({
      ...prev,
      [pieceId]: { x: event.clientX - dragStartRef.current.x, y: event.clientY - dragStartRef.current.y },
    }));
  };

  const handlePointerUp = () => {
    const pieceId = draggingIdRef.current;
    if (!pieceId) return;
    draggingIdRef.current = null;
    setDragging(null);
    if (solved || ended || busyRef.current) return;

    const pieceEl = pieceRefs.current.get(pieceId);
    const figureEl = figureRef.current;
    const piece = pieces.find((p) => p.id === pieceId);
    if (!pieceEl || !figureEl || !piece) return;

    const pieceRect = pieceEl.getBoundingClientRect();
    const dropCenter = { x: pieceRect.left + pieceRect.width / 2, y: pieceRect.top + pieceRect.height / 2 };
    const tolerance = figureEl.getBoundingClientRect().width * TOLERANCE_RATIO;

    const slotTargets: SlotTarget[] = slots.map((slot) => {
      const el = slotRefs.current.get(slot.id);
      const rect = el?.getBoundingClientRect();
      const center = rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : { x: 0, y: 0 };
      return { id: slot.id, shape: slot.shape, w: slot.w, h: slot.h, center, filled: Boolean(filled[slot.id]) };
    });

    const result = resolvePlacement(piece, dropCenter, slotTargets, tolerance);
    busyRef.current = true;
    if (result.kind === 'none') glideBack(pieceId);
    else if (result.kind === 'mismatch') placeMismatch(pieceId);
    else placeMatch(pieceId, result.slotId);
  };

  const trayPieces = pieces.filter((p) => !placedPieceIds.has(p.id));
  // Échelle commune à toute la manche (toutes les pièces, posées ou non : elle ne change pas en cours de jeu).
  const trayWidth = traySpace.width - 2 * TRAY_PADDING_PX;
  // 8 px de plus en bas pour la tranche et l'ombre du présentoir.
  const trayScale = fitTrayScale(pieces, trayWidth, traySpace.height - 2 * TRAY_PADDING_PX - 8, figurePx / 100);
  const trayHeight = packedHeight(pieces, trayScale, trayWidth) + 2 * TRAY_PADDING_PX;

  return (
    <div class="bld-view">
      <div class="bld-board plateau">
      <div
        ref={figureRef}
        class={`bld-figure${stage !== 'building' ? ' bld-figure--real' : ''}${
          stage === 'leaving' ? ` bld-figure--${endAnimation}` : ''
        }`}
      >
        {slots.map((slot) => {
          const isFilled = Boolean(filled[slot.id]);
          const scale = figurePx / 100;
          const shapePxW = slot.w * scale;
          const shapePxH = slot.h * scale;
          // La zone tapable est toujours ≥ 72 px (§9), même quand la silhouette (fidèle à la figure)
          // est plus petite : la forme visuelle reste centrée, plus petite, à l'intérieur.
          const hitW = Math.max(MIN_TARGET_PX, shapePxW);
          const hitH = Math.max(MIN_TARGET_PX, shapePxH);
          const from = snapFrom[slot.id];
          return (
            <button
              key={slot.id}
              type="button"
              ref={registerSlot(slot.id)}
              data-choice={slot.id}
              data-shape={slot.shape}
              data-w={slot.w}
              data-h={slot.h}
              class="bld-slot-hit"
              style={{ left: `${slot.x}%`, top: `${slot.y}%`, width: `${hitW}px`, height: `${hitH}px` }}
              disabled={isFilled}
              onClick={() => handleSlotTap(slot.id)}
            >
              <span
                class={`bld-slot bld-shape--${slot.shape}${isFilled ? ' bld-slot--filled' : ''}`}
                style={{
                  width: `${shapePxW}px`,
                  height: `${shapePxH}px`,
                  ...(isFilled && from
                    ? { '--snap-x': `${from.x}px`, '--snap-y': `${from.y}px`, '--snap-s': String(from.scale) }
                    : {}),
                }}
                aria-hidden="true"
              >
                {isFilled ? (
                  <Block shape={slot.shape} w={shapePxW} h={shapePxH} color={slot.color} depth={SEATED_DEPTH_PX} />
                ) : (
                  <Hole shape={slot.shape} w={shapePxW} h={shapePxH} />
                )}
              </span>
            </button>
          );
        })}
        {stage !== 'building' && (
          <>
            <FigureIllustration figureId={figureId} />
            <div class="bld-magic" aria-hidden="true">
              {SPARKLE_ANGLES.map((angle, i) => (
                <span key={angle} class="bld-magic__spark" style={{ '--angle': `${angle}deg`, animationDelay: `${(i % 3) * 60}ms` }} />
              ))}
            </div>
          </>
        )}
      </div>
      </div>

      <div ref={trayBoxRef} class="bld-traybox">
      <div
        class={`bld-tray plaque${stage !== 'building' ? ' bld-tray--done' : ''}`}
        style={{ minHeight: `${trayHeight}px`, gap: `${TRAY_GAP_PX}px`, padding: `${TRAY_PADDING_PX}px` }}
      >
        {trayPieces.map((piece) => {
          const offset = offsets[piece.id] ?? { x: 0, y: 0 };
          const width = piece.w * trayScale;
          const height = piece.h * trayScale;
          const depth = Math.min(10, Math.max(5, Math.min(width, height) * 0.16));
          const classes = [
            'bld-piece',
            dragging === piece.id ? 'bld-piece--dragging' : '',
            animatedOffset[piece.id] ? 'bld-piece--animated' : '',
            selected === piece.id ? 'bld-piece--selected' : '',
            failing === piece.id ? 'bld-piece--fail' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={piece.id}
              type="button"
              ref={registerPiece(piece.id)}
              data-choice={piece.id}
              data-shape={piece.shape}
              data-w={piece.w}
              data-h={piece.h}
              class={classes}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px)`,
                width: `${Math.max(MIN_TARGET_PX, width + PIECE_PAD_PX)}px`,
                height: `${Math.max(MIN_TARGET_PX, height + PIECE_PAD_PX)}px`,
              }}
              onPointerDown={handlePointerDown(piece.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={() => handlePieceTap(piece.id)}
            >
              <span
                class={`bld-shape--${piece.shape} bld-piece__shape`}
                style={{ width: `${width}px`, height: `${height}px` }}
                aria-hidden="true"
              >
                <Block shape={piece.shape} w={width} h={height} color={piece.color} depth={depth} />
              </span>
            </button>
          );
        })}
      </div>
      </div>
    </div>
  );
}
