import { describe, expect, it } from 'vitest';
import { WORD_IDS } from '../../engine/types';
import { createRng } from '../../engine/rng';
import { generateRounds } from './generate';
import { WORD_USAGE } from './usage';
import { WORDS } from './words';

const wholeWord = (text: string, word: string) =>
  new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, 'iu').test(text);

describe('WORD_USAGE (mode usage)', () => {
  it.each(WORD_IDS.map((id) => [id]))('%s : trois pièges distincts, existants, différents du mot', (id) => {
    const { distractors } = WORD_USAGE[id];
    expect(new Set(distractors).size).toBe(3);
    for (const d of distractors) {
      expect(d).not.toBe(id);
      expect(WORDS[d]).toBeDefined();
    }
  });

  it.each(WORD_IDS.map((id) => [id]))('%s : la définition ne donne ni le mot ni un piège', (id) => {
    const { definition, distractors } = WORD_USAGE[id];
    if (!definition) return;
    expect(wholeWord(definition, WORDS[id].text)).toBe(false);
    for (const d of distractors) expect(wholeWord(definition, WORDS[d].text)).toBe(false);
  });

  it('une manche usage propose 4 mots bien écrits, phrase ou définition', () => {
    const rng = createRng(7);
    const rounds = generateRounds({ words: [...WORD_IDS], mode: 'usage', sentence: true, choices: 4 }, 200, rng);
    let definitions = 0;
    for (const { data, answer } of rounds) {
      if (data.mode !== 'usage') throw new Error('mode attendu : usage');
      expect(data.choices).toHaveLength(4);
      expect(data.choices.map((c) => c.text)).toContain(answer);
      for (const c of data.choices) expect(Object.values(WORDS).some((w) => w.text === c.text)).toBe(true);
      expect(Boolean(data.sentence) !== Boolean(data.definition)).toBe(true);
      if (data.definition) definitions += 1;
    }
    expect(definitions).toBeGreaterThan(40);
  });
});
