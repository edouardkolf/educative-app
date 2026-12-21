// Tons dérivés de la couleur posée (docs/specs/COLORIAGE.md §4.4) : ombre et motifs ton sur ton. La case
// garde sa couleur de base sur l'essentiel de sa surface, pour que l'enfant la reconnaisse sans hésiter.
import type { Tone } from './model';

const DARK = '#2a1030';
const LIGHT = '#ffffff';

/** Mélange deux couleurs #rrggbb : `amount` = part de `other` (0 à 1). */
export function mixHex(hex: string, other: string, amount: number): string {
  const channel = (value: string, at: number) => parseInt(value.slice(at, at + 2), 16);
  const mixed = [1, 3, 5].map((at) => Math.round(channel(hex, at) * (1 - amount) + channel(other, at) * amount));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function shadeOf(hex: string): string {
  return mixHex(hex, DARK, 0.17);
}

export function toneOf(hex: string, tone: Tone): string {
  switch (tone) {
    case 'dark':
      return mixHex(hex, DARK, 0.26);
    case 'light':
      return mixHex(hex, LIGHT, 0.38);
    case 'blush':
      return '#ff7d6b';
    case 'gold':
      return '#ffd84d';
    default:
      return LIGHT;
  }
}
