// Essai du jardin hors de l'app (npm run preview:hub) : le vrai composant, avec des données d'exemple.
// Toucher la cabane, le potager ou le chevalet simule une partie réussie ; les autres objets disent ce qu'ils ouvrent.
import { render } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import '@fontsource-variable/fredoka/index.css';
import '../../src/styles/global.css';
import '../../src/styles/relief.css';
import '../../src/screens/hub/hub.css';
import { DRAWINGS } from '../../src/games/coloring/catalog';
import { assignColors } from '../../src/games/coloring/variants';
import { defaultGameIds, getGame, type GameId } from '../../src/games';
import { Garden } from '../../src/screens/hub/Garden';
import { Painting } from '../../src/screens/hub/useGarden';
import { plantsFromLevels, plantsFromWords } from '../../src/screens/hub/garden-layout';
import type { ColoringRecord } from '../../src/storage/colorings';
import { playStar, playTap } from '../../src/ui/sound';

const params = new URLSearchParams(location.search);
type Track = 'ms' | 'ce1';

function Essai() {
  const [track, setTrack] = useState<Track>(params.get('profil') === 'ce1' ? 'ce1' : 'ms');
  const [grown, setGrown] = useState<Record<Track, number>>({ ms: 8, ce1: 14 });
  const [fresh, setFresh] = useState<ReadonlySet<number>>(new Set());
  const [sheet, setSheet] = useState(1);
  const [message, setMessage] = useState<{ text: string } | null>(params.get('muet') ? null : { text: 'Touche un objet du jardin' });
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(null), 2600);
    return () => clearTimeout(t);
  }, [message]);

  const n = grown[track];
  const plants = useMemo(() => {
    if (track === 'ms') return plantsFromLevels(Array.from({ length: 104 }, (_, i) => i < n));
    return plantsFromWords(Array.from({ length: 40 }, (_, i) => (i === 6 ? 'review' : i < n ? 'mastered' : i < Math.min(40, n + 7) ? 'learning' : 'new')));
  }, [track, n]);
  const drawing = DRAWINGS[sheet % DRAWINGS.length]!;
  const record = { drawingId: drawing.id, tier: 1, detail: 2, zones: assignColors(drawing, 2, 1, 7) } as unknown as ColoringRecord;

  const open = (id: GameId) => {
    if (id === 'words' || id === 'reading') {
      if (n >= 40) return setMessage({ text: 'Le potager est tout en fleurs !' });
      setFresh(new Set([n]));
      setGrown({ ...grown, [track]: n + 1 });
      setTimeout(playStar, 700);
      return setMessage({ text: id === 'words' ? 'Un mot de plus est su : une fleur éclot' : 'Un niveau de lecture gagné : une fleur éclot' });
    }
    playTap();
    if (id === 'coloring') {
      setSheet(sheet + 1);
      return setMessage({ text: 'Un coloriage terminé : il s’affiche sur le chevalet' });
    }
    return setMessage({ text: `Ouvre le jeu : ${getGame(id)!.parentLabel}` });
  };

  return (
    <div class="hub hub--garden">
      <Garden
        key={track}
        games={defaultGameIds(track).map((id) => ({ id, label: getGame(id)!.tileLabel, state: 'ready', onOpen: () => open(id) }))}
        map={{ world: 'forest', onOpen: () => { playTap(); setMessage({ text: 'Part sur la carte des mondes' }); } }}
        plants={plants}
        fresh={fresh}
        painting={(size) => <Painting key={drawing.id} record={record} size={size} />}
      />
      <div class="essai-profils">
        {(['ms', 'ce1'] as const).map((t) => (
          <button key={t} type="button" aria-pressed={track === t} onClick={() => { setTrack(t); setFresh(new Set()); }}>{t === 'ms' ? 'Maternelle' : 'CE1'}</button>
        ))}
      </div>
      <div aria-live="polite">{message && <div class="essai-mot">{message.text}</div>}</div>
    </div>
  );
}

render(<Essai />, document.getElementById('app')!);
