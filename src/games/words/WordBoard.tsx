// Tableau des 40 mots, rangés par série, colorés par état (je sais / j'apprends / à revoir / pas encore vu).
import type { WordId } from '../../engine/types';
import { WORDS } from '../../mechanics/spelling/words';
import { WORD_IDS } from '../../engine/types';
import { countStates, type WordState } from './progress';

export const STATE_LABEL: Record<WordState, string> = {
  mastered: 'Je sais',
  review: 'À revoir',
  learning: "J'apprends",
  new: 'Pas encore vu',
};
const LEGEND_ORDER: WordState[] = ['mastered', 'review', 'learning', 'new'];
const SERIES_SIZE = 5;

export function WordBoard({ states }: { states: ReadonlyMap<WordId, WordState> }) {
  const counts = countStates(states);
  const series: WordId[][] = [];
  for (let i = 0; i < WORD_IDS.length; i += SERIES_SIZE) series.push(WORD_IDS.slice(i, i + SERIES_SIZE));

  return (
    <div class="words-board" data-testid="words-board">
      <div class="plaque words-legend">
        {LEGEND_ORDER.map((s) => (
          <div key={s} class="words-legend__item" data-testid={`words-count-${s}`} data-count={counts[s]}>
            <span class={`words-swatch words-swatch--${s}${s === 'new' ? ' creux' : ''}`} />
            {STATE_LABEL[s]} : {counts[s]}
          </div>
        ))}
      </div>
      {series.map((ids, i) => {
        const complete = ids.every((id) => states.get(id) === 'mastered');
        return (
          <section key={i} class="plaque words-card words-series">
            <div class="words-series__head">
              <h2 class="words-h2">Série {i + 1}</h2>
              {complete && <span class="words-series__done">★ Série complète</span>}
            </div>
            <div class="words-chips">
              {ids.map((id) => {
                const state = states.get(id) ?? 'new';
                return (
                  <span key={id} class={`words-chip words-chip--${state}${state === 'new' ? ' creux' : ''}`} data-testid={`board-word-${id}`} data-state={state}>
                    {WORDS[id].text}
                  </span>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Barre de couleurs (accueil) : la part de chaque état sur les 40 mots. */
export function BoardBar({ states }: { states: ReadonlyMap<WordId, WordState> }) {
  const counts = countStates(states);
  return (
    <div class="creux words-bar" aria-hidden="true">
      {LEGEND_ORDER.map((s) => (s !== 'new' && counts[s] > 0 ? <span key={s} class={`words-bar__part words-bar__part--${s}`} style={{ width: `${(100 * counts[s]) / WORD_IDS.length}%` }} /> : null))}
    </div>
  );
}
