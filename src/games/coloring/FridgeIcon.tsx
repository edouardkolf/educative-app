// Picto du frigo (docs/specs/COLORIAGE.md §2.5), dans le même style que src/ui/icons/Icon.tsx :
// aplats avec une tranche et un reflet, pas de contour noir. Composant à part (le frigo n'est pas un picto
// d'interface générique comme ceux de la barre d'onglets parent).
export function FridgeIcon({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" class="icon" aria-hidden="true" focusable="false">
      <rect x={7} y={4} width={22} height={31} rx={6} fill="#6f9fb6" />
      <rect x={7} y={1} width={22} height={31} rx={6} fill="#b9dce9" />
      <rect x={8} y={2} width={19} height={28} rx={5} fill="#d8eef6" />
      <rect x={7} y={12} width={22} height={2} fill="#7ca9be" />
      <rect x={10} y={5} width={3} height={5} rx={1.5} fill="#5f8fa8" />
      <rect x={10} y={17} width={3} height={9} rx={1.5} fill="#5f8fa8" />
      <circle cx={21} cy={21} r={3} fill="#ff9a86" />
    </svg>
  );
}
