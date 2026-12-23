// « Le mot mystère » : le mot écrit en très grand, trois images au choix.
import type { ReadingViewProps } from "../types";
import { ChoiceRow } from "./ChoiceRow";
import { Pic } from "./PictureCard";
import { wordFontUnits } from "./logic";

export function MysteryWordView(props: ReadingViewProps) {
  const { question, solved } = props;
  const { stimulus } = question;
  const syllables =
    stimulus.kind === "word" && stimulus.syllables.length > 0
      ? stimulus.syllables
      : null;

  if (stimulus.kind !== "word")
    return <div class="rv rv-mystery" data-game="mystery-word" />;

  const parts = syllables ?? [stimulus.word];
  const letters = parts.join("").length;
  return (
    <div class="rv rv-mystery" data-game="mystery-word">
      <div
        class={solved ? "plaque rv-word rv-word--solved" : "plaque rv-word"}
        style={{
          "--word-size": `calc(var(--u) * ${wordFontUnits(letters).toFixed(2)})`,
        }}
      >
        {parts.map((part, i) => (
          <span
            key={i}
            class={`rv-syl rv-syl--${i % 2}`}
          >
            {part}
          </span>
        ))}
      </div>
      <ChoiceRow
        view={props}
        render={(c) => <Pic id={c.picture} />}
      />
    </div>
  );
}
