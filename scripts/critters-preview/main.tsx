// Planche des gestes (npm run preview:critters) : chaque ligne est un geste, figé à huit instants.
import { render } from 'preact';
import '../../src/styles/global.css';
import { ACTS } from '../../src/screens/map/critters/acts';
import { CRITTERS, familyOf } from '../../src/screens/map/critters/cast';
import { CritterView } from '../../src/screens/map/critters/MapCritters';
import { Stage } from '../../src/screens/map/critters/stage';

const only = new URLSearchParams(location.search).get('only')?.split(',').filter(Boolean) ?? [];
const [W, H, N] = [200, 230, 8];
const families = Object.keys(ACTS).filter((f) => only.length === 0 || only.includes(f));
const rows = families.flatMap((f) => {
  const found = CRITTERS.find((c) => familyOf(c.k) === f && (f !== 'mouton' || c.agneau));
  return found ? [0, 1].map((act) => ({ f, act, critter: { ...found, x: W / 2, y: H * 0.72, s: 1, f: 0 } })) : [];
});

render(
  <div>
    {rows.map(({ f, act, critter }) => (
      <div data-row={`${f}-${act}`} style={{ position: 'relative', width: W * N, height: H, display: 'flex', background: '#8ec9a0' }}>
        {Array.from({ length: N }, (_, i) => (
          <div data-cell={i} style={{ position: 'relative', width: W, height: H, overflow: 'hidden', borderRight: '1px solid #fff8' }}>
            <CritterView critter={critter} />
          </div>
        ))}
        <b style={{ position: 'absolute', left: 4, top: 2, font: '14px sans-serif' }}>{f} {act + 1}</b>
      </div>
    ))}
  </div>,
  document.getElementById('app')!,
);

rows.forEach(({ f, act, critter }) => {
  document.querySelectorAll<HTMLElement>(`[data-row="${f}-${act}"] .critter__turn`).forEach((root, i) => {
    root.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    const stage = new Stage(critter.k, root);
    ACTS[f]![act]!(stage);
    stage.freeze((stage.d * (i + 0.5)) / N);
  });
});
