// Vue « ranger du plus petit au plus grand ». Aucun texte : une étagère à niches, des cartes de pâte, deux étoiles repères.
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { MechanicViewProps } from '../../engine/types';
import { MISS } from '../../engine/types';
import { Emoji } from '../../ui/Emoji';
import type { OrderItem, OrderRoundData } from './types';
import './order.css';

const SHAKE_MS = 420;
const CELEBRATE_MS = 650;

/** Positions (viewBox 100) des points : constellations de dé jusqu'à 6, au-delà des rangées régulières. */
function dotLayout(n: number): Array<[number, number]> {
  const col = [25, 50, 75];
  const dice: Record<number, Array<[number, number]>> = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[26, 26], [50, 50], [74, 74]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
    6: [[30, 22], [70, 22], [30, 50], [70, 50], [30, 78], [70, 78]],
  };
  const known = dice[n];
  if (known) return known;
  const rows: Record<number, number[]> = { 7: [4, 3], 8: [4, 4], 9: [3, 3, 3] };
  const layout = rows[n] ?? [n];
  const dots: Array<[number, number]> = [];
  layout.forEach((len, r) => {
    const y = layout.length === 2 ? 32 + r * 36 : col[r] ?? 50;
    for (let c = 0; c < len; c += 1) {
      const x = len === 4 ? 14 + c * 24 : len === 3 && layout.length === 2 ? 26 + c * 24 : col[c] ?? 50;
      dots.push([x, y]);
    }
  });
  return dots;
}

function DotCard({ count }: { count: number }) {
  const r = count <= 6 ? 12 : count === 9 ? 10 : 9;
  const bead = useId();
  return (
    <svg class="order-dots" viewBox="0 0 100 100" aria-hidden="true">
      <radialGradient id={bead} cx="0.34" cy="0.28" r="0.75">
        <stop offset="0.08" stop-color="#d9b99a" />
        <stop offset="0.4" stop-color="#7a5538" />
        <stop offset="1" stop-color="#3d2c1e" />
      </radialGradient>
      {dotLayout(count).map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + r * 0.22} r={r} fill="rgba(74, 40, 8, 0.28)" />
          <circle cx={x} cy={y} r={r} fill={`url(#${bead})`} />
        </g>
      ))}
    </svg>
  );
}

function ItemFace({ item, data }: { item: OrderItem; data: OrderRoundData }) {
  if (data.mode === 'quantity') return <DotCard count={item.count ?? 1} />;
  return (
    <span class="order-emoji" style={{ '--scale': (item.scale ?? 100) / 100 }}>
      <Emoji char={data.emoji ?? '⭐'} />
    </span>
  );
}

/** Repères du bas de l'étagère : petite étoile à gauche, rampe qui grossit, grande étoile à droite. */
function Scale() {
  return (
    <div class="order-scale" aria-hidden="true">
      <span class="order-mark order-mark--small">
        <Emoji char="⭐" />
      </span>
      <svg class="order-wedge" viewBox="0 0 100 20" preserveAspectRatio="none">
        <path class="order-wedge__edge" d="M2 11 L98 4 L98 18 L2 14 Z" transform="translate(0 2)" />
        <path class="order-wedge__face" d="M2 11 L98 4 L98 18 L2 14 Z" />
      </svg>
      <span class="order-mark order-mark--big">
        <Emoji char="⭐" />
      </span>
    </div>
  );
}

interface Placed {
  id: string;
  dx: number;
  dy: number;
}

function OrderBoard({ round, solved, onChoose }: MechanicViewProps<OrderRoundData>) {
  const { items, mode } = round.data;
  const sortedIds = round.answer.split('-');
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [shaking, setShaking] = useState<string | null>(null);
  const missSent = useRef(false);
  const timers = useRef<number[]>([]);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const done = placed.length === items.length;

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    },
    [],
  );

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const tap = (item: OrderItem, el: HTMLElement) => {
    if (solved || done || placed.some((p) => p.id === item.id)) return;
    if (item.id === sortedIds[placed.length]) {
      const slot = slotRefs.current[placed.length];
      const from = el.getBoundingClientRect();
      const to = slot?.getBoundingClientRect();
      const dx = to ? from.left + from.width / 2 - (to.left + to.width / 2) : 0;
      const dy = to ? from.top + from.height / 2 - (to.top + to.height / 2) : -120;
      setPlaced([...placed, { id: item.id, dx, dy }]);
      if (placed.length + 1 === items.length) later(() => onChoose(round.answer), CELEBRATE_MS);
      return;
    }
    setShaking(item.id);
    later(() => setShaking((s) => (s === item.id ? null : s)), SHAKE_MS);
    if (!missSent.current) {
      missSent.current = true;
      onChoose(MISS);
    }
  };

  return (
    <div class={`order-view${done ? ' order-view--done' : ''}`} data-mode={mode} data-count={items.length} style={{ '--cols': items.length === 4 ? 2 : 3 }}>
      <div class="plateau order-shelf">
        <div class="order-slots">
          {items.map((_, i) => {
            const p = placed[i];
            const item = p ? items.find((it) => it.id === p.id) : undefined;
            return (
              <div
                key={i}
                class={`creux order-slot${p ? ' order-slot--filled' : ''}`}
                style={{ '--i': i }}
                ref={(el) => {
                  slotRefs.current[i] = el;
                }}
              >
                {p && item && (
                  <div class={`order-slot__item${mode === 'quantity' ? ' relief' : ''}`} style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px` }}>
                    <ItemFace item={item} data={round.data} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <Scale />
      </div>

      <div class="order-pool">
        {items.map((item) => {
          const isPlaced = placed.some((p) => p.id === item.id);
          return (
            <button
              key={item.id}
              type="button"
              class={`relief order-item${isPlaced ? ' order-item--gone' : ''}${shaking === item.id ? ' order-item--shake' : ''}`}
              data-choice={`item-${item.id}`}
              disabled={isPlaced}
              onClick={(e) => tap(item, e.currentTarget)}
            >
              <ItemFace item={item} data={round.data} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function OrderView(props: MechanicViewProps<OrderRoundData>) {
  // Clé de manche : l'état local repart de zéro quand le moteur change de manche.
  const key = `${props.round.answer}|${props.round.data.emoji ?? ''}|${props.round.data.items.map((i) => i.id).join(',')}`;
  return <OrderBoard key={key} {...props} />;
}
