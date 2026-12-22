// Peinture d'une feuille sur un canvas (docs/specs/DESSIN.md §3). Le contexte est réglé en unités de feuille.
import { emojiUrl } from '../../ui/emoji';
import { ERASER_W, INKS, LINE_W, STAMPS, STAMP_W, type LineOp, type SketchOp, type StampId } from './model';

export type StampImages = Partial<Record<StampId, HTMLImageElement>>;

/** Images des tampons, chargées une seule fois. Une image absente n'empêche pas les autres. */
let stamps: Promise<StampImages> | null = null;
export function loadStamps(): Promise<StampImages> {
  stamps ??= (async () => {
    const images: StampImages = {};
    await Promise.allSettled(
      STAMPS.map(async ({ id, char }) => {
        const img = new Image();
        img.src = emojiUrl(char);
        await img.decode();
        images[id] = img;
      }),
    );
    return images;
  })();
  return stamps;
}

function setPen(ctx: CanvasRenderingContext2D, ink: LineOp['ink']) {
  // La gomme enlève l'encre : la feuille, dessous, réapparaît.
  ctx.globalCompositeOperation = ink === null ? 'destination-out' : 'source-over';
  ctx.strokeStyle = INKS.find((i) => i.id === ink)?.hex ?? '#000';
  ctx.lineWidth = ink === null ? ERASER_W : LINE_W;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

/**
 * Trace les points `from`… du trait (`from` = 0 : tout le trait). Courbes passant par le milieu de chaque paire de
 * points : pas d'angles, même quand le doigt va vite. `done` : va jusqu'au dernier point, le doigt est levé.
 */
export function paintLine(ctx: CanvasRenderingContext2D, line: Pick<LineOp, 'ink' | 'pts'>, from = 0, done = true) {
  const { pts } = line;
  const count = pts.length / 2;
  const px = (i: number) => pts[2 * i] as number;
  const py = (i: number) => pts[2 * i + 1] as number;
  const midX = (i: number) => (px(i - 1) + px(i)) / 2;
  const midY = (i: number) => (py(i - 1) + py(i)) / 2;
  ctx.save();
  setPen(ctx, line.ink);
  ctx.beginPath();
  if (from <= 1) {
    ctx.moveTo(px(0), py(0));
    ctx.lineTo(px(0), py(0)); // un simple toucher fait un point rond
    if (count > 1) ctx.lineTo(midX(1), midY(1));
  } else {
    ctx.moveTo(midX(from - 1), midY(from - 1));
  }
  for (let i = Math.max(2, from); i < count; i += 1) ctx.quadraticCurveTo(px(i - 1), py(i - 1), midX(i), midY(i));
  if (done) ctx.lineTo(px(count - 1), py(count - 1));
  ctx.stroke();
  ctx.restore();
}

export function paintSheet(ctx: CanvasRenderingContext2D, ops: readonly SketchOp[], images: StampImages) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  for (const op of ops) {
    if (op.k === 'line') paintLine(ctx, op);
    else if (op.k === 'stamp') {
      const img = images[op.stamp];
      if (img) ctx.drawImage(img, op.x - STAMP_W / 2, op.y - STAMP_W / 2, STAMP_W, STAMP_W);
    }
  }
}
