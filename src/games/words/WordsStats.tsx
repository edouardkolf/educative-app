// Fiche enfant, jeu « Mots invariables » : les mots qui reviennent le plus souvent (poids > 1).
import { WORDS } from '../../mechanics/spelling/words';
import type { WordId } from '../../engine/types';
import type { PuzzleRecord } from '../../storage/puzzles';
import { outcomesFromRecords } from './history';
import { computeWeights } from './weights';

export function WordsStats({ records }: { records: readonly PuzzleRecord[] }) {
  const outcomes = outcomesFromRecords(records);
  const weights = computeWeights(outcomes);
  const errors = new Map<string, number>();
  for (const o of outcomes) if (o.wrong) errors.set(o.wordId, (errors.get(o.wordId) ?? 0) + 1);
  const fragile = [...weights.entries()].filter(([, w]) => w > 1).sort((a, b) => b[1] - a[1]);

  return (
    <section class="pa-section" data-testid="words-stats">
      <h3 class="pa-section__title">Mots qui reviennent plus souvent</h3>
      {fragile.length === 0 ? (
        <p>Aucun pour l'instant.</p>
      ) : (
        <table class="pa-activity-table">
          <thead>
            <tr>
              <th scope="col">Mot</th>
              <th scope="col">Erreurs</th>
              <th scope="col">Chances de revenir</th>
            </tr>
          </thead>
          <tbody>
            {fragile.map(([id, w]) => (
              <tr key={id} data-testid={`words-fragile-${id}`}>
                <th scope="row">{WORDS[id as WordId]?.text ?? id}</th>
                <td>{errors.get(id) ?? 0}</td>
                <td>× {w}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
