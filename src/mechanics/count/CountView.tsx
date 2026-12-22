// Vue de la mécanique « compter des objets ». Aucun texte : émoji, chiffres, points.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ChoiceId, MechanicViewProps } from '../../engine/types';
import { Emoji } from '../../ui/Emoji';
import { getObject } from '../../ui/objects';
import { dotPositions } from './generate';
import type { CountRoundData } from './types';
import './count.css';

const POP_STEP_MS = 90; // délai entre chaque « pop » d'objet à la réussite, comme si on les recomptait

function DotCluster({ value }: { value: number }) {
  return (
    <div class={value > 6 ? 'cnt-choice__dots cnt-choice__dots--many' : 'cnt-choice__dots'}>
      {dotPositions(value).map((p, i) => (
        <span key={i} class="cnt-choice__dot" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} />
      ))}
    </div>
  );
}

/**
 * Mise en place à l'écran : forme du plateau (largeur / hauteur), taille d'un objet (fraction de la largeur du creux,
 * choisie pour que deux objets ne se touchent jamais) et positions. L'éparpillé est pivoté (3 colonnes, 4 rangées)
 * pour tenir sur un écran en hauteur avec de plus gros objets.
 */
function arrange({ layout, positions }: CountRoundData) {
  if (layout === 'scatter') return { ratio: 0.77, size: 0.27, spots: positions.map((p) => ({ x: p.y, y: p.x })) };
  const n = positions.length;
  if (layout === 'line' && n <= 5) {
    const step = 0.98 / Math.max(n, 4);
    const spots = positions.map((_, i) => ({ x: 0.5 + (i - (n - 1) / 2) * step, y: 0.5 }));
    return { ratio: 1.5, size: step * 0.96, spots };
  }
  return { ratio: 1, size: layout === 'dice' && n <= 6 ? 0.29 : 0.19, spots: positions };
}

function ChoiceContent({ value, answers }: { value: number; answers: CountRoundData['answers'] }) {
  if (answers === 'dots') return <DotCluster value={value} />;
  return (
    <>
      <span class="cnt-choice__digit">{value}</span>
      {answers === 'digits+dots' && <DotCluster value={value} />}
    </>
  );
}

export function CountView({ round, wrongChoices, solved, onChoose }: MechanicViewProps<CountRoundData>) {
  const { objectId, layout, choices, answers } = round.data;
  const { ratio, size, spots } = arrange(round.data);
  const emoji = getObject(objectId)?.emoji;

  // Aide au comptage (correspondance terme à terme) : purement locale, aucun effet sur le score.
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const toggleMark = (index: number) => {
    if (solved) return;
    setMarked((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  // Ne fait trembler que le choix qui VIENT d'être marqué faux (comme SequenceView).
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
    <div class={`cnt-view cnt-view--${answers === 'digits' ? 'digits' : 'dotted'}`} data-answer={round.answer}>
      <div class="cnt-tray plateau">
        <div
          class={layout === 'dice' ? 'cnt-frame cnt-frame--dice creux' : 'cnt-frame creux'}
          style={{ '--ratio': ratio, '--size': size }}
        >
          {spots.map((p, i) => (
            <button
              key={i}
              type="button"
              class={`cnt-object${marked.has(i) ? ' cnt-object--marked' : ''}${solved ? ' cnt-object--pop' : ''}`}
              style={{
                left: `${p.x * 100}%`,
                top: `${p.y * 100}%`,
                animationDelay: solved ? `${i * POP_STEP_MS}ms` : undefined,
              }}
              onClick={() => toggleMark(i)}
              disabled={solved}
              aria-hidden="true"
              tabIndex={-1}
            >
              {emoji && <Emoji char={emoji} />}
            </button>
          ))}
        </div>
      </div>

      {/* F13 : grille 2×2 régulière à 4 propositions (au lieu d'un flex qui retombait en 3 + 1). */}
      <div class={choices.length === 4 ? 'cnt-choices cnt-choices--grid-4' : 'cnt-choices'}>
        {choices.map(({ id, value }) => {
          const isWrong = wrongChoices.has(id);
          const isCorrectAndSolved = solved && id === round.answer;
          const classes = [
            'cnt-choice relief',
            isWrong ? 'cnt-choice--wrong' : '',
            shaking === id ? 'cnt-choice--shake' : '',
            isCorrectAndSolved ? 'cnt-choice--right cnt-choice--bounce' : '',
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
              <ChoiceContent value={value} answers={answers} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
