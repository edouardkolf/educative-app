// Ce que le jardin garde de l'enfant : mots sus ou niveaux de lecture gagnés (potager), dernier coloriage (chevalet),
// dernier dessin (fil à linge).
// Tout se déduit de l'historique des parties : le hub n'écrit jamais en base (HUB.md §3, règle 4).
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { GameId } from '../../games';
import { findDrawing } from '../../games/coloring/catalog';
import { DrawingView } from '../../games/coloring/DrawingView';
import { currentSheet } from '../../games/drawing/gallery';
import { SketchPreview } from '../../games/drawing/SketchPreview';
import { LEVELS, levelProgress } from '../../games/reading/levels';
import { computeProgress } from '../../games/words/progress';
import type { ColoringRecord } from '../../storage/colorings';
import { listColorings, listPuzzles, listReadings } from '../../storage';
import type { Profile } from '../../storage/types';
import { playStar } from '../../ui/sound';
import { grownSince, plantsFromLevels, plantsFromWords, type Plant } from './garden-layout';

export function Painting({ record, size }: { record: ColoringRecord; size: number }) {
  const drawing = findDrawing(record.drawingId);
  if (!drawing) return null;
  return (
    <DrawingView drawing={drawing} detail={record.detail} tier={record.tier} targets={record.zones} legend={null}
      painted={new Set(record.zones.map((z) => z.id))} hints={{}} transient={null} celebrating={false} reducedMotion
      sizePx={size} interactive={false} onZoneTap={() => {}} showCodes={false} />
  );
}

/** Ce que l'enfant avait vu pousser sur ce téléphone : simple confort d'affichage, sans conséquence si on ne peut pas le lire. */
function grownSinceLastVisit(profileId: string, plants: readonly Plant[]): Set<number> {
  const key = `jardin-vu:${profileId}`;
  try {
    const seen = JSON.parse(localStorage.getItem(key) ?? '[]') as string[];
    localStorage.setItem(key, JSON.stringify(plants));
    return grownSince(seen, plants);
  } catch {
    return new Set();
  }
}

export interface GardenMemory {
  plants: Plant[];
  fresh: ReadonlySet<number>;
  painting?: (sizePx: number) => ComponentChildren;
  sketch?: (widthPx: number, heightPx: number) => ComponentChildren;
}

const EMPTY: GardenMemory = { plants: [], fresh: new Set() };

export function useGarden(profile: Profile | null, games: readonly GameId[]): GardenMemory {
  const [memory, setMemory] = useState<GardenMemory>(EMPTY);
  const key = games.join(',');
  useEffect(() => {
    setMemory(EMPTY);
    if (!profile) return undefined;
    let cancelled = false;
    let chime: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      let plants: Plant[] = [];
      if (games.includes('words')) {
        plants = plantsFromWords(computeProgress(await listPuzzles(profile.id, 'words')));
      } else if (games.includes('reading')) {
        const records = await listReadings(profile.id);
        const { passed, current } = levelProgress(records, profile.gameSettings?.reading);
        const tried = records.some((r) => r.status === 'completed' && r.levelId === current?.id);
        plants = plantsFromLevels(LEVELS.map((l) => passed.has(l.id)), tried);
      }
      const last = games.includes('coloring')
        ? (await listColorings(profile.id)).filter((r) => r.status === 'completed' && findDrawing(r.drawingId)).at(-1)
        : undefined;
      const ops = games.includes('drawing') ? ((await currentSheet(profile.id))?.ops ?? []) : [];
      const sketch: GardenMemory['sketch'] = (w, h) => <SketchPreview ops={ops} width={w} height={h} />;
      if (cancelled) return;
      const fresh = grownSinceLastVisit(profile.id, plants);
      setMemory({ plants, fresh, sketch, painting: last && ((size) => <Painting record={last} size={size} />) });
      if (fresh.size > 0) chime = setTimeout(playStar, 700);
    })().catch((err) => console.warn('Jardin : historique illisible', err)); // le jardin reste jouable sans ses fleurs
    return () => {
      cancelled = true;
      if (chime !== undefined) clearTimeout(chime);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id, key]);
  return memory;
}
