// La fleur du pendu : un pétale tombe à chaque lettre absente du mot. Remplace le bonhomme pendu
// (cadre « erreur douce », docs/specs/README.md §3.7) avec la même tension : combien de pétales restent ?
// Pièces en pâte à modeler : sources SVG dans art/, gonflées par art/icones/gonfle.py (taille 256).

const urls = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
const art = (name: string) => urls[`./art/${name}.webp`];

/** Cœur de la fleur, dans le repère du dessin (200 × 226). */
const CX = 100;
const CY = 64;
const RADIUS = 34;
/** Où se posent les pétales tombés, au pied du pot, dans l'ordre des chutes. */
const GROUND: readonly (readonly [number, number])[] = [
  [42, 208], [158, 208], [23, 196], [177, 197], [61, 216], [139, 216], [18, 214], [182, 213], [34, 219], [166, 220],
];

export function Flower({ petals, fallen, found }: { petals: number; fallen: number; found: boolean }) {
  const left = Math.max(0, petals - fallen);
  const all = Array.from({ length: petals }, (_, i) => {
    const angle = (360 / petals) * i;
    // Chaque pétale est pré-tourné (lumière juste) ; on ne tourne que du reste.
    const variant = Math.round(angle / 45) % 8;
    return { i, angle, variant, rest: angle - Math.round(angle / 45) * 45 };
  });
  // Les pétales clairs d'abord : les foncés les recouvrent.
  all.sort((a, b) => (b.i % 2) - (a.i % 2) || a.i - b.i);

  return (
    <div class="hm-flower" data-testid="hm-flower" data-petals-left={left} aria-label={`${left} pétales restants`} role="img">
      <svg viewBox="0 0 200 228" class="hm-flower__svg" aria-hidden="true" focusable="false">
        <ellipse cx="100" cy="219" rx="52" ry="7" fill="rgba(52, 36, 10, 0.24)" />
        <image href={art('tige')} x="45" y="64" width="110" height="110" />
        <image href={art('pot')} x="52" y="131" width="96" height="96" />
        {all.map(({ i, angle, variant, rest }) => {
          const isFallen = i >= left;
          const rad = (angle * Math.PI) / 180;
          const [gx, gy] = GROUND[(petals - 1 - i) % GROUND.length]!;
          // Le plus petit quart de tour qui couche le pétale.
          const lie = ((((90 - angle) % 180) + 270) % 180) - 90 + (i % 3) * 14 - 14;
          const transform = isFallen
            ? `translate(${gx}px, ${gy}px) scale(0.78, 0.5) rotate(${lie}deg)`
            : `translate(${CX + RADIUS * Math.sin(rad)}px, ${CY - RADIUS * Math.cos(rad)}px) scale(1, 1) rotate(${rest}deg)`;
          return (
            <g
              key={i}
              class={`hm-petal${isFallen ? ' hm-petal--fallen' : ''}`}
              style={{ transform }}
              data-testid="hm-petal"
              data-fallen={isFallen ? 'true' : undefined}
            >
              <image href={art(`petale-${variant}`)} x="-26" y="-26" width="52" height="52" />
            </g>
          );
        })}
        <image href={art('coeur')} x="74" y="38" width="52" height="52" />
        <Face mood={left === 0 ? 'sad' : found ? 'happy' : 'calm'} />
      </svg>
    </div>
  );
}

function Face({ mood }: { mood: 'calm' | 'happy' | 'sad' }) {
  return (
    <g class="hm-face" data-mood={mood}>
      <ellipse cx="85" cy="68" rx="4.5" ry="3" fill="#ff8a5c" opacity="0.65" />
      <ellipse cx="115" cy="68" rx="4.5" ry="3" fill="#ff8a5c" opacity="0.65" />
      {[91, 109].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="59" rx="3.4" ry="4.4" fill="#4a2c12" />
          <circle cx={x - 1.1} cy="57.2" r="1.3" fill="#fff" />
        </g>
      ))}
      {mood === 'happy' ? (
        <>
          <path d="M88 68Q100 71 112 68Q110 82 100 82Q90 82 88 68Z" fill="#7a2f1c" />
          <path d="M94 78Q100 73 106 78Q100 83 94 78Z" fill="#ff8d8d" />
        </>
      ) : (
        <path
          d={mood === 'sad' ? 'M92 77Q100 70 108 77' : 'M91 70Q100 79 109 70'}
          fill="none"
          stroke="#4a2c12"
          stroke-width="3.2"
          stroke-linecap="round"
        />
      )}
    </g>
  );
}
