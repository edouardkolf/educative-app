// Planche de contrôle de la carte (npm run preview:map) : le vrai décor et les vrais médaillons.
import { render } from 'preact';
import '../../src/styles/global.css';
import '../../src/screens/map/map.css';
import { MapScenery } from '../../src/screens/map/MapScenery';
import { WorldBackdrop } from '../../src/screens/map/WorldBackdrop';
import { DECOR } from '../../src/screens/map/decor';
import { MAP_WIDTH, WORLD_ORDER, mapScale, nodePosition, nodeSizeAt, trackHeightFor } from '../../src/screens/map/layout';
import { clock } from '../../src/screens/map/critters/clock';
import { Icon } from '../../src/ui/icons/Icon';

const params = new URLSearchParams(location.search);
clock.rate = Number(params.get('rate') ?? 1);
const width = Number(params.get('width') ?? 412);

function Map() {
  const k = mapScale(width);
  const size = nodeSizeAt(k);
  return (
    <div data-map style={{ position: 'relative', width, height: trackHeightFor(DECOR.count) * k, overflow: 'hidden' }}>
      <MapScenery count={DECOR.count} width={width} />
      {Array.from({ length: DECOR.count }, (_, i) => {
        const p = nodePosition(i, DECOR.count, MAP_WIDTH);
        const status = i % 10 < 4 ? 'completed' : i % 10 === 4 ? 'unlocked is-current' : 'locked';
        return (
          <div class={`map-node map-node--${status}`} style={{ left: p.x * k, top: p.y * k, width: size, height: size }}>
            <span class="map-node__disc">{status === 'locked' ? <Icon name="lock-muted" size={40} /> : <b>{i + 1}</b>}</span>
          </div>
        );
      })}
    </div>
  );
}

function Backdrops() {
  return (
    <div class="backdrops">
      {WORLD_ORDER.map((w) => (
        <div data-backdrop={w}>
          <WorldBackdrop world={w} veil="soft" />
        </div>
      ))}
    </div>
  );
}

render(params.get('backdrops') ? <Backdrops /> : <Map />, document.getElementById('app')!);
