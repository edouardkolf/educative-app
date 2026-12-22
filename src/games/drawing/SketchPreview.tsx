// Un dessin de l'enfant en miniature (docs/specs/DESSIN.md §2). Au fil du jardin, trop petit pour une feuille entière, il
// est cadré sur ce qui est dessiné ; dans la galerie, `sheetHeight` montre la feuille telle qu'elle est. Feuille vierge :
// un dessin d'exemple.
import { useEffect, useRef } from 'preact/hooks';
import { SHEET_W, sketchBounds, type SketchOp } from './model';
import { loadStamps, paintSheet } from './paint';

/** En dessous, un simple point remplirait la feuille. */
const MIN_FRAME = 500;
const MARGIN = 40;

const SAMPLE: readonly SketchOp[] = [
  { k: 'stamp', stamp: 'sun', x: 210, y: 180 },
  { k: 'line', ink: 'purple', pts: [120, 560, 200, 440, 300, 400, 390, 460, 450, 560, 540, 600, 640, 540, 700, 430, 760, 360] },
];

export interface SketchPreviewProps {
  ops: readonly SketchOp[];
  width: number;
  height: number;
  /** Hauteur de la feuille, en unités : la montre entière. Absent : cadre sur le dessin. */
  sheetHeight?: number;
}

export function SketchPreview({ ops, width, height, sheetHeight }: SketchPreviewProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let alive = true;
    void loadStamps().then((images) => {
      const canvas = ref.current;
      const ctx = canvas?.getContext('2d');
      if (!alive || !canvas || !ctx) return;
      const drawn = sketchBounds(ops);
      const [x, y, w, h] = drawn ?? (sketchBounds(SAMPLE) as [number, number, number, number]);
      const density = 2 * Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      if (sheetHeight !== undefined) {
        const scale = Math.min(canvas.width / SHEET_W, canvas.height / sheetHeight);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        paintSheet(ctx, ops, images);
        return;
      }
      const scale = Math.min(canvas.width / Math.max(MIN_FRAME, w + 2 * MARGIN), canvas.height / Math.max(MIN_FRAME, h + 2 * MARGIN));
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2 - (x + w / 2) * scale, canvas.height / 2 - (y + h / 2) * scale);
      paintSheet(ctx, drawn ? ops : SAMPLE, images);
    });
    return () => {
      alive = false;
    };
  }, [ops, width, height, sheetHeight]);
  return <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} data-testid="sketch-preview" />;
}
