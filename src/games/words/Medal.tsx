// Médaille du jeu « Mots invariables » : pleine si gagnée, en pointillés avec son palier sinon.
import type { Medal } from './progress';

const COLORS: Record<Medal, { fill: string; inner: string; ring: string; ink: string }> = {
  bronze: { fill: '#cd7f32', inner: '#e0985a', ring: '#a0612a', ink: '#a0612a' },
  silver: { fill: '#b8bcc4', inner: '#d6d9df', ring: '#8b919b', ink: '#5f6570' },
  gold: { fill: '#f5b700', inner: '#ffd34d', ring: '#c99400', ink: '#8a6a00' },
};

interface MedalBadgeProps {
  medal: Medal;
  earned: boolean;
  size: number;
  /** Palier affiché au centre d'une médaille pas encore gagnée. */
  label?: string;
  ribbon?: boolean;
}

export function MedalBadge({ medal, earned, size, label, ribbon = false }: MedalBadgeProps) {
  const c = COLORS[medal];
  const h = ribbon ? size * 1.2 : size;
  return (
    <svg width={size} height={h} viewBox={ribbon ? '0 0 60 72' : '0 12 60 60'} aria-hidden="true" class="words-medal-svg">
      {ribbon && (
        <>
          <path d="M18 0h10l6 22H24z" fill={earned ? '#e63946' : '#e6dcc4'} />
          <path d="M32 0h10l-6 22H26z" fill={earned ? '#2f6fd6' : '#e6dcc4'} />
        </>
      )}
      {earned ? (
        <>
          <circle cx="30" cy="44" r="24" fill={c.fill} />
          <circle cx="30" cy="44" r="18" fill={c.inner} />
          <path d="M30 32l3.8 7.7 8.5 1.2-6.1 6 1.4 8.4L30 51.3l-7.6 4 1.4-8.4-6.1-6 8.5-1.2z" fill="#fff8e8" />
        </>
      ) : (
        <>
          <circle cx="30" cy="44" r="23" fill="#fffdf7" stroke={c.ring} stroke-width="3" stroke-dasharray="6 5" />
          {label && (
            <text x="30" y="51" text-anchor="middle" font-family="Fredoka Variable, Andika, sans-serif" font-weight="700" font-size="20" fill={c.ink}>
              {label}
            </text>
          )}
        </>
      )}
    </svg>
  );
}

/** Pastille du calendrier : médaille du jour, ou cercle vide si rien de gagné. */
export function DayDot({ medal, played, today, size = 36 }: { medal: Medal | null; played: boolean; today?: boolean; size?: number }) {
  const cls = ['words-day-dot', medal ? `words-day-dot--${medal}` : played ? 'words-day-dot--played' : 'words-day-dot--empty', today ? 'words-day-dot--today' : '']
    .filter(Boolean)
    .join(' ');
  return <span class={cls} style={{ width: size, height: size }} aria-hidden="true" />;
}
