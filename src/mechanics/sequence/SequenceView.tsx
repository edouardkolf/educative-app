// Vue de la mécanique « compléter une suite ». Aucun texte : formes, couleurs, nombres (CE1), animations.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ChoiceId, MechanicViewProps } from '../../engine/types';
import { Emoji } from '../../ui/Emoji';
import { Shape } from '../../ui/Shape';
import { getObject } from '../../ui/objects';
import type { SequenceItem, SequenceRoundData } from './types';
import './sequence.css';

interface Cell {
  item: SequenceItem | null;
  index: number;
}

/** Rendu d'un élément de suite : forme, objet illustré ou nombre ; sa taille suit sa case ou sa carte (CSS). */
function ItemView({ item }: { item: SequenceItem }) {
  if (item.kind === 'token') {
    return <Shape shape={item.token.shape} color={item.token.color} />;
  }
  if (item.kind === 'number') {
    return (
      <span class="seq-number" data-digits={Math.min(String(item.value).length, 3)}>
        {item.value}
      </span>
    );
  }
  const emoji = getObject(item.objectId)?.emoji;
  return (
    <span class="seq-emoji" aria-hidden="true">
      {emoji && <Emoji char={emoji} />}
    </span>
  );
}

export function SequenceView({ round, wrongChoices, solved, onChoose }: MechanicViewProps<SequenceRoundData>) {
  const { items, blankIndex, choices } = round.data;
  const twoLines = items.length > 6;
  const half = Math.ceil(items.length / 2);
  const rows: Cell[][] = twoLines
    ? [
        items.slice(0, half).map((item, i) => ({ item, index: i })),
        items.slice(half).map((item, i) => ({ item, index: i + half })),
      ]
    : [items.map((item, i) => ({ item, index: i }))];

  const correctItem = choices.find((c) => c.id === round.answer)?.item ?? null;

  // Détecte le choix qui VIENT d'être marqué faux pour ne le faire trembler qu'une fois.
  const [shaking, setShaking] = useState<ChoiceId | null>(null);
  const previousWrong = useRef<ReadonlySet<ChoiceId>>(new Set());

  useEffect(() => {
    let justWrong: ChoiceId | null = null;
    for (const id of wrongChoices) {
      if (!previousWrong.current.has(id)) {
        justWrong = id;
        break;
      }
    }
    previousWrong.current = wrongChoices;
    if (justWrong === null) return undefined;
    setShaking(justWrong);
    const timer = setTimeout(() => setShaking((current) => (current === justWrong ? null : current)), 320);
    return () => clearTimeout(timer);
  }, [wrongChoices]);

  const handleChoose = (id: ChoiceId) => {
    if (solved) return;
    onChoose(id);
  };

  return (
    <div class="seq-view" data-answer={round.answer}>
      <div
        class={twoLines ? 'plateau seq-strip seq-strip--wrap' : 'plateau seq-strip'}
        style={{ '--seq-columns': rows[0]?.length }}
      >
        {rows.map((row) => (
          <div class="seq-row" key={row[0]?.index ?? 0}>
            {row.map(({ item, index }) => {
              const isBlank = index === blankIndex;
              const shown = item ?? (solved ? correctItem : null);
              // La case à trouver est un trou ; une fois trouvée, le jeton vient s'y loger.
              const classes = [
                shown ? 'relief' : 'creux',
                'seq-cell',
                isBlank ? 'seq-cell--blank' : '',
                isBlank && solved ? 'seq-cell--pop' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <div key={index} class={classes}>
                  {shown && <ItemView item={shown} />}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div class={`seq-choices seq-choices--${choices.length}`}>
        {choices.map(({ id, item }) => {
          const isWrong = wrongChoices.has(id);
          const isCorrectAndSolved = solved && id === round.answer;
          const classes = [
            'relief',
            'seq-choice',
            isWrong ? 'seq-choice--wrong' : '',
            shaking === id ? 'seq-choice--shake' : '',
            isCorrectAndSolved ? 'seq-choice--bounce' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={id}
              type="button"
              class={classes}
              data-choice={id}
              disabled={isWrong || solved}
              onClick={() => handleChoose(id)}
            >
              <ItemView item={item} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
