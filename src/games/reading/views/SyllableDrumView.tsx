// « Le tambour » : l'enfant tape une fois par syllabe (la vue compte), puis touche la coche pour valider.
import { useEffect, useState } from "preact/hooks";
import { Icon } from "../../../ui/icons/Icon";
import { playTap } from "../../../ui/sound";
import type { ReadingViewProps } from "../types";
import { DrumArt } from "./DrumArt";
import { PictureCard } from "./PictureCard";
import {
  addTap,
  DRUM_MAX_TAPS,
  drumPulseTimes,
} from "./logic";

export function SyllableDrumView(props: ReadingViewProps) {
  const { question, wrongChoices, solved, hintChoice, disabled, guided } = props;
  const [taps, setTaps] = useState(0);
  const [bounce, setBounce] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [ring, setRing] = useState(false);

  // Nouvelle question ou erreur : les points s'effacent, on recommence.
  useEffect(() => {
    setTaps(0);
  }, [question, wrongChoices.length]);

  // Relance : le tambour pulse `answer` fois en rythme.
  useEffect(() => {
    if (hintChoice === null || solved) {
      setRing(false);
      return;
    }
    const timers: number[] = [];
    drumPulseTimes(question.answer).forEach((at) => {
      timers.push(
        window.setTimeout(() => {
          setPulseKey((k) => k + 1);
          setRing(true);
          timers.push(window.setTimeout(() => setRing(false), 380));
        }, at),
      );
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [hintChoice, solved, question]);

  const inert = solved || disabled;
  const shown = solved
    ? Math.min(DRUM_MAX_TAPS, Number(question.answer) || taps)
    : taps;
  // La coche n'apparaît qu'après la première frappe ; sa place est réservée pour que rien ne bouge.
  const canValidate = !inert && taps > 0;

  const hit = () => {
    if (inert) return;
    playTap();
    setTaps((n) => addTap(n));
    setBounce((b) => b + 1);
  };

  const validate = () => {
    if (!canValidate) return;
    // Exemple guidé : seule la coche après le bon nombre de frappes réagit.
    if (guided && String(taps) !== question.answer) return;
    props.onChoose(String(taps));
  };

  const classes = ["rv-drum"];
  if (solved) classes.push("rv-drum--correct");
  if (disabled && !solved) classes.push("rv-drum--waiting");
  if (ring) classes.push("rv-drum--ring");

  return (
    <div class="rv rv-drum-view" data-game="syllable-drum" data-taps={shown}>
      {question.stimulus.kind === "picture" && (
        <PictureCard
          id={question.stimulus.picture}
          onTap={props.onReplayModel}
        />
      )}
      <button
        type="button"
        class={classes.join(" ")}
        data-choice="drum"
        aria-disabled={inert ? "true" : "false"}
        aria-label="tambour"
        onClick={hit}
      >
        <span
          key={`${bounce}-${pulseKey}`}
          class={
            bounce > 0 || pulseKey > 0
              ? "rv-drum-skin-wrap rv-drum-skin-wrap--hit"
              : "rv-drum-skin-wrap"
          }
        >
          <DrumArt />
        </span>
      </button>
      <div class="rv-drum-foot">
        <div class="rv-dots" aria-hidden="true">
          {Array.from({ length: DRUM_MAX_TAPS }, (_, i) => (
            <span
              key={i}
              class={i < shown ? `rv-dot rv-dot--on rv-dot--${i % 2}` : "creux rv-dot"}
            />
          ))}
        </div>
        <button
          type="button"
          class={canValidate ? "relief rv-drum-ok" : "relief rv-drum-ok rv-drum-ok--hidden"}
          data-choice="drum-ok"
          aria-disabled={canValidate ? "false" : "true"}
          aria-label="j'ai fini"
          onClick={validate}
        >
          <Icon name="check" size="62%" />
        </button>
      </div>
    </div>
  );
}
