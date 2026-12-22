// La galerie (docs/specs/DESSIN.md §3) : les dessins pendus à des fils, du plus récent au plus ancien. Toucher un dessin
// le rouvre. Des pages plutôt qu'un défilement : on ne lit et ne peint que ce qui est affiché.
import { useEffect, useState } from 'preact/hooks';
import { Icon } from '../../ui/icons/Icon';
import { IconButton } from '../../ui/IconButton';
import { playTap } from '../../ui/sound';
import { useBox } from '../coloring/useBox';
import { readSheet, sheetIds, type Sheet } from './gallery';
import { SHEET_W } from './model';
import { SketchPreview } from './SketchPreview';

const COLS = 3;
/** Hauteur visée d'un rang : le nombre de rangs suit la taille du téléphone. */
const ROW_PX = 170;
const GAP_PX = 14;
/** Place du fil et des pinces au-dessus des feuilles. */
const ROPE_PX = 20;

export function Gallery({ profileId, onPick }: { profileId: string; onPick: (sheet: Sheet) => void }) {
  const { ref, box } = useBox();
  const [ids, setIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [sheets, setSheets] = useState<Sheet[]>([]);

  const rows = box ? Math.max(2, Math.round(box.height / ROW_PX)) : 0;
  const size = rows * COLS;
  const pages = size ? Math.max(1, Math.ceil(ids.length / size)) : 1;
  const shown = Math.min(page, pages - 1);

  useEffect(() => {
    let alive = true;
    sheetIds(profileId)
      .then((list) => alive && setIds(list))
      .catch((err) => console.warn('Galerie illisible', err));
    return () => {
      alive = false;
    };
  }, [profileId]);

  useEffect(() => {
    if (!size) return undefined;
    let alive = true;
    Promise.all(ids.slice(shown * size, (shown + 1) * size).map(readSheet))
      .then((list) => alive && setSheets(list.filter((s) => s !== null)))
      .catch((err) => console.warn('Galerie illisible', err));
    return () => {
      alive = false;
    };
  }, [ids, shown, size]);

  const cellW = box ? (box.width - GAP_PX * (COLS - 1)) / COLS : 0;
  const cellH = box ? box.height / rows - ROPE_PX - GAP_PX : 0;

  return (
    <div class="drw-gallery" data-testid="drawing-gallery" data-page={shown} data-count={ids.length}>
      <div class="drw-ropes" ref={ref}>
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} class="drw-rope" style={{ height: `${100 / rows}%` }}>
            {sheets.slice(row * COLS, (row + 1) * COLS).map((sheet) => {
              const unit = Math.min(cellW / SHEET_W, cellH / sheet.height);
              const [width, height] = [SHEET_W * unit, sheet.height * unit];
              return (
                <div key={sheet.id} class="drw-slot" style={{ width: cellW }}>
                  <button type="button" class="drw-hung" style={{ width, height }} aria-label="Dessin" data-testid="gallery-sheet"
                    onClick={() => {
                      playTap();
                      onPick(sheet);
                    }}
                  >
                    <SketchPreview ops={sheet.ops} width={width} height={height} sheetHeight={sheet.height} />
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {pages > 1 && (
        <div class="drw-pages">
          <IconButton size={64} disabled={shown === 0} aria-label="Dessins plus récents" data-testid="gallery-prev"
            onClick={() => {
              playTap();
              setPage(shown - 1);
            }}
          >
            <Icon name="back" size={36} />
          </IconButton>
          <IconButton size={64} disabled={shown === pages - 1} aria-label="Dessins plus anciens" data-testid="gallery-next"
            onClick={() => {
              playTap();
              setPage(shown + 1);
            }}
          >
            <Icon name="back" size={36} />
          </IconButton>
        </div>
      )}
    </div>
  );
}
