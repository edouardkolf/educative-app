# Direction artistique : la pâte à modeler (décembre 2026)

Décision du PM (22/12/2026) : toute l'app parle la langue des mondes 3D. **Tout est un jouet qu'on pourrait prendre en main**,
posé sur le décor et éclairé par le même soleil.

## Règles

1. **Une seule lumière**, douce, en haut à gauche. Reflet en haut, tranche foncée en bas, ombre portée vers le bas.
2. **Trois matières** : la *pâte* (boutons, cartes, jetons : `.relief`), le *bois* (plateaux de jeu : `.plateau`), le *creux*
   (case vide, emplacement à remplir : `.creux`). Pas d'aplat blanc nu, pas de contour pointillé, pas de bordure fine.
3. **On touche ce qui est épais.** Un élément épais se tape ; un élément plat ou en creux ne se tape pas. Appuyé, il s'enfonce.
4. **Lire d'abord.** Un texte, un nombre, une consigne est toujours sur une plaque claire (`.plaque`) ou sur un objet clair,
   jamais directement sur le décor. Contraste ≥ 4,5:1.
5. **Le jeu passe avant le décor.** Le fond reste sous un voile ; rien d'animé en boucle à côté de l'exercice.
6. **Les couleurs qui portent une réponse** (rouge, bleu, jaune, vert, violet, orange : `src/ui/palette.ts`) ne changent pas et ne
   servent pas à décorer l'interface du même écran.
7. Aucun changement de règle du jeu, de difficulté, de contenu ni de son dans un chantier graphique.

## Boîte à outils

| Besoin | Outil |
|---|---|
| Bouton, carte réponse, touche, jeton | classe `.relief` ; couleur `--c` (ex. `var(--clay-blue)`), épaisseur `--d` |
| Plateau, étagère, cadre de grille | classe `.plateau` |
| Case vide, piste, barre | classe `.creux` |
| Phrase, consigne, indice | classe `.plaque` |
| Dessin (animal, fruit, objet) | `<Emoji char="…" />` : déjà en relief |
| Forme colorée | `<Shape shape color size />` : déjà en relief |
| Picto d'interface, de jeu | `<Icon>`, `<GameIcon>`, `<MechanicIcon>` : déjà en relief |
| Fond d'un jeu libre | `<GameBackdrop />` ; dans un niveau, `LevelPlayer` s'en charge |

Les couleurs de pâte sont dans `src/styles/relief.css` (`--clay-yellow`, `--clay-orange`, `--clay-coral`, `--clay-pink`,
`--clay-lilac`, `--clay-blue`, `--clay-mint`, `--clay-green`, `--cream`, `--wood`).

### Ajouter un dessin en relief

Écrire un SVG à plat (une forme par élément, sans dégradé ni filtre, viewBox carrée) dans `art/icones/pictos/`, puis :

```bash
node art/icones/calques.mjs /tmp/c art/icones/pictos/mon-picto.svg && python3 art/icones/gonfle.py /tmp/c src/ui/icons/relief 256
```

Chaque forme du SVG devient un volume posé sur les précédentes. `art/icones/tout.sh` refait tout.

## Vérifier

`node scripts/screens-preview.mjs <dossier> --only=<jeu> [--width=360 --height=640]` photographie les écrans. À regarder en
412 × 860 **et** 360 × 640 : rien ne déborde, rien ne défile, cibles d'au moins 56 px (48 px pour un clavier).

## Consignes pour reprendre un jeu (un agent par jeu)

- Tu ne touches qu'aux fichiers de ton jeu (`src/mechanics/<jeu>/`, `src/games/<jeu>/`). Pas aux fichiers communs
  (`relief.css`, `global.css`, `puzzle.css`, `Shape`, `Emoji`, `LevelPlayer`…) : si un manque t'y bloque, dis-le dans ton compte rendu.
- `.relief`, `.plateau`, `.creux`, `.plaque` se posent dans le JSX, à côté de la classe existante ; retire du CSS du jeu les
  `background`, `border` et `box-shadow` qui feraient double emploi. `--c` et `--d` se règlent dans la règle du jeu.
- États : *bonne réponse* → `--c: #a9e59a` (et l'animation existante) ; *mauvaise* → l'objet se grise et s'aplatit
  (`--d: 2px`, opacité ≥ .5) ; *choisi* → `--c: #fff0b8` + `outline: 5px solid #ffb52e`. Garde ceux qui existent déjà, change leur matière.
- Compose l'écran entier : le jeu occupe la place utile (pas un petit bloc perdu au milieu), les réponses sont groupées et à portée
  de pouce, l'objet principal est le plus gros. Aère, aligne. Une idée simple et juste vaut mieux que des ornements.
- Garde tous les `data-*`, `aria-*`, rôles, noms de classe lus par les tests, et `prefers-reduced-motion`.
- N'ajoute ni dépendance, ni image matricielle hors gonfleur. Commentaires en français, rares.
- Ne fais ni commit, ni changement de branche, ni `npm install`.
