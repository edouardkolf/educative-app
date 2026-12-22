// Médailles du jeu « Mots invariables » : modelées une fois gagnées (art/icones/pictos/words-medaille-*.svg), sinon un
// creux à la place qui les attend, avec leur palier. Et le jeton d'un jour du calendrier.
import type { Medal } from './progress';

const urls = import.meta.glob<string>('../../ui/icons/relief/words-medaille-*.webp', { eager: true, query: '?url', import: 'default' });

interface MedalBadgeProps {
  medal: Medal;
  earned: boolean;
  size: number;
  /** Palier affiché au fond du creux d'une médaille pas encore gagnée. */
  label?: string;
  /** Garde la place du ruban au-dessus du disque. */
  ribbon?: boolean;
}

export function MedalBadge({ medal, earned, size, label, ribbon = false }: MedalBadgeProps) {
  if (earned) {
    return (
      <img
        class="words-medal"
        src={urls[`../../ui/icons/relief/words-medaille-${medal}.webp`]}
        style={{ width: size, height: size }}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
    );
  }
  const disc = ribbon ? Math.round(size * 0.74) : size;
  return (
    <span class="words-medal words-medal--empty" style={{ width: size, height: size }} aria-hidden="true">
      <span class={`creux words-medal__hole words-medal__hole--${medal}`} style={{ width: disc, height: disc, fontSize: Math.round(disc * 0.46) }}>
        {label}
      </span>
    </span>
  );
}

/** Jeton du calendrier : médaille du jour, petite pâte si on a joué, creux sinon. */
export function DayDot({ medal, played, today, size = 36 }: { medal: Medal | null; played: boolean; today?: boolean; size?: number }) {
  const cls = [
    medal || played ? 'relief' : 'creux',
    'words-day-dot',
    medal ? `words-day-dot--${medal}` : played ? 'words-day-dot--played' : 'words-day-dot--empty',
    today ? 'words-day-dot--today' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return <span class={cls} style={{ width: size, height: size }} aria-hidden="true" />;
}
