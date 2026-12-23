// Logique pure des vues de lecture (testée dans logic.test.ts) : états des choix, compteur du tambour.
// Aucune dépendance au DOM.
import type { ReadingViewProps } from "../types";

export type ChoiceStateProps = Pick<
  ReadingViewProps,
  | "question"
  | "wrongChoices"
  | "solved"
  | "spokenChoice"
  | "guided"
  | "disabled"
>;

export interface ChoiceFlags {
  /** Choix faux déjà tenté : grisé. */
  wrong: boolean;
  /** Bonne réponse donnée : fête. */
  correct: boolean;
  /** Énuméré par la voix : mis en avant. */
  spoken: boolean;
  /** Consigne en cours : visible mais « en attente » (pas grisé comme une erreur). */
  waiting: boolean;
  /** Exemple guidé : ce choix n'est pas celui qui réagit. */
  off: boolean;
  /** Bonne réponse donnée et ce choix n'est pas la réponse. */
  dimmed: boolean;
  /** Un tap sur ce choix ne fait rien. */
  inert: boolean;
}

export function choiceFlags(props: ChoiceStateProps, id: string): ChoiceFlags {
  const {
    question,
    wrongChoices,
    solved,
    spokenChoice,
    guided,
    disabled,
  } = props;
  const isAnswer = id === question.answer;
  const correct = solved && isAnswer;
  const wrong = !correct && wrongChoices.includes(id);
  const off = guided && !solved && !isAnswer;
  const waiting = disabled && !solved && !wrong;
  return {
    wrong,
    correct,
    spoken: spokenChoice === id,
    waiting,
    off,
    dimmed: solved && !isAnswer && !wrong,
    inert: solved || disabled || wrong || off,
  };
}

// ---------- Tambour ----------

export const DRUM_MAX_TAPS = 4;

/** Frappe suivante : 4 au plus, les frappes en trop ne comptent pas. */
export function addTap(taps: number): number {
  return Math.min(taps + 1, DRUM_MAX_TAPS);
}

// ---------- Mot mystère ----------

/** Corps du mot (en unités de vue ; 1 unité = 1 % de la largeur) : le mot le plus long doit tenir. */
export function wordFontUnits(letters: number): number {
  return Math.min(26, 80 / (Math.max(1, letters) * 0.72));
}
