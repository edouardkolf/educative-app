// Rendu des émojis de CONTENU via des images embarquées (public/emoji/), identiques sur tous les appareils (sinon la
// police système diverge, voir docs/ARCHITECTURE.md). Ce sont les SVG Noto (art/icones/noto, téléchargés par
// scripts/fetch-emoji.mjs) mis en relief par art/icones/tout.sh, dans la même matière que les mondes 3D.
// Même convention de nommage, dupliquée dans le script et testée : voir emoji.test.ts.
// N'utiliser ce module que pour le contenu que l'enfant manipule/regarde (objets, avatars, décor) —
// jamais pour les pictos d'interface (dessinés en SVG par ailleurs, voir src/ui/icons/).

/** Nom de fichier Noto pour un émoji : `emoji_u` + codepoints hex minuscules séparés par `_`,
 * SANS le sélecteur de variation U+FE0F (ex. 🛏️ → `emoji_u1f6cf`, ⛸️ → `emoji_u26f8`). */
export function notoFileName(char: string): string {
  const codepoints = [...char]
    .map((c) => c.codePointAt(0) as number)
    .filter((cp) => cp !== 0xfe0f)
    .map((cp) => cp.toString(16));
  return `emoji_u${codepoints.join('_')}`;
}

/** URL publique de l'image d'un émoji de contenu, respectant le sous-chemin de déploiement (BASE_URL). */
export function emojiUrl(char: string): string {
  return `${import.meta.env.BASE_URL}emoji/${notoFileName(char)}.webp`;
}
