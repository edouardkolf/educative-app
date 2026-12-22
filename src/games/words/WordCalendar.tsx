// Calendrier du jeu « Mots invariables » : la semaine en cours jour par jour (médaille, questions, mots
// devenus « je sais » à déplier), puis les semaines d'avant en frises compactes.
import { useState } from 'preact/hooks';
import { WORDS } from '../../mechanics/spelling/words';
import { dayKey } from '../../storage/day';
import { DayDot } from './Medal';
import { MEDAL_LABEL, medalFor, mondayOf, weekDays, type DayProgress } from './progress';

const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
/** Semaines d'avant affichées au plus (en faisant défiler). */
const MAX_PAST_WEEKS = 26;

function dayName(date: Date, todayKey: string): string {
  const name = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' });
  const cap = name.charAt(0).toUpperCase() + name.slice(1);
  return dayKey(date) === todayKey ? `${cap} · aujourd'hui` : cap;
}

function dayDetail(p: DayProgress | undefined): string {
  if (!p || p.solved === 0) return 'Pas joué';
  const medal = medalFor(p.solved);
  const q = `${p.solved} question${p.solved > 1 ? 's' : ''}`;
  return medal ? `${MEDAL_LABEL[medal].charAt(0).toUpperCase()}${MEDAL_LABEL[medal].slice(1)} · ${q}` : q;
}

/** Frise des 7 jours d'une semaine (accueil et semaines d'avant). */
export function WeekStrip({ monday, days, todayKey, size = 34 }: { monday: Date; days: ReadonlyMap<string, DayProgress>; todayKey: string; size?: number }) {
  return (
    <div class="words-week">
      {weekDays(monday).map((d, i) => {
        const key = dayKey(d);
        const p = days.get(key);
        return (
          <div key={key} class="words-week__day" data-testid={`week-day-${key}`}>
            <span class="words-week__letter">{LETTERS[i]}</span>
            <DayDot medal={medalFor(p?.solved ?? 0)} played={(p?.solved ?? 0) > 0} today={key === todayKey} size={size} />
          </div>
        );
      })}
    </div>
  );
}

export function WordCalendar({ days, today }: { days: ReadonlyMap<string, DayProgress>; today: Date }) {
  const todayKey = dayKey(today);
  const thisMonday = mondayOf(today);
  const [open, setOpen] = useState<string | null>(todayKey);

  const currentDays = weekDays(thisMonday)
    .filter((d) => dayKey(d) <= todayKey)
    .reverse();

  const playedKeys = [...days.keys()].filter((k) => (days.get(k)?.solved ?? 0) > 0).sort();
  const firstPlayed = playedKeys[0];
  const pastWeeks: Date[] = [];
  if (firstPlayed) {
    const firstMonday = mondayOf(new Date(`${firstPlayed}T12:00:00`));
    for (let i = 1; i <= MAX_PAST_WEEKS; i++) {
      const m = new Date(thisMonday.getFullYear(), thisMonday.getMonth(), thisMonday.getDate() - 7 * i);
      if (m < firstMonday) break;
      pastWeeks.push(m);
    }
  }

  return (
    <div class="words-calendar" data-testid="words-calendar">
      <section class="plaque words-card">
        <h2 class="words-h2">Cette semaine</h2>
        <div class="words-days">
          {currentDays.map((d) => {
            const key = dayKey(d);
            const p = days.get(key);
            const greens = p?.mastered ?? [];
            const isOpen = open === key && greens.length > 0;
            return (
              <div key={key} class="words-dayrow" data-testid={`calendar-day-${key}`}>
                <div class="words-dayrow__main">
                  <DayDot medal={medalFor(p?.solved ?? 0)} played={(p?.solved ?? 0) > 0} size={40} />
                  <div class="words-dayrow__text">
                    <span class="words-dayrow__name">{dayName(d, todayKey)}</span>
                    <span class="words-dayrow__detail">{dayDetail(p)}</span>
                  </div>
                  {greens.length > 0 && (
                    <button
                      type="button"
                      class={`relief words-greens-toggle${isOpen ? ' words-greens-toggle--open' : ''}`}
                      aria-expanded={isOpen}
                      aria-label={isOpen ? 'Cacher les mots devenus verts' : 'Voir les mots devenus verts'}
                      data-testid={`calendar-toggle-${key}`}
                      onClick={() => setOpen(isOpen ? null : key)}
                    >
                      +{greens.length} vert{greens.length > 1 ? 's' : ''}
                      <span class="words-chevron" aria-hidden="true">▾</span>
                    </button>
                  )}
                </div>
                {isOpen && (
                  <div class="words-chips words-dayrow__greens">
                    {greens.map((id) => (
                      <span key={id} class="words-chip words-chip--mastered">
                        {WORDS[id].text}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {pastWeeks.map((monday) => {
        const keys = weekDays(monday).map(dayKey);
        const played = keys.filter((k) => (days.get(k)?.solved ?? 0) > 0).length;
        const greens = keys.reduce((n, k) => n + (days.get(k)?.mastered.length ?? 0), 0);
        const sunday = weekDays(monday)[6]!;
        const title = `Semaine du ${monday.getDate()} ${monday.toLocaleDateString('fr-FR', { month: 'long' })} au ${sunday.getDate()} ${sunday.toLocaleDateString('fr-FR', { month: 'long' })}`;
        return (
          <section key={dayKey(monday)} class="plaque words-card words-pastweek">
            <h2 class="words-h3">{title}</h2>
            <WeekStrip monday={monday} days={days} todayKey={todayKey} size={32} />
            <span class="words-muted">
              {played} jour{played > 1 ? 's' : ''} joué{played > 1 ? 's' : ''}
              {greens > 0 && (
                <>
                  {' · '}
                  <b class="words-green-ink">
                    {greens} mot{greens > 1 ? 's' : ''} devenu{greens > 1 ? 's' : ''} vert{greens > 1 ? 's' : ''}
                  </b>
                </>
              )}
            </span>
          </section>
        );
      })}
    </div>
  );
}
