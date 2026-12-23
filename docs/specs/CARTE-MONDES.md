# Carte : les quatre mondes en 3D (décembre 2026)

Décision du PM (22/12/2026) : le décor plat dessiné en SVG (novembre 2026) est remplacé par des mondes **modelés en 3D**,
avec une vraie lumière, des ombres et du relief. Le style de la forêt a été validé sur un essai, puis étendu aux quatre
mondes et aux deux apps.

## Principes

1. **Un trajet en étapes** : chaque monde change de bas en haut (verger → mare → sous-bois → plage ; îles claires → large ;
   alpage → sapins → pierrier → neige ; jour → coucher de soleil → nuit → château).
2. **De grands lieux** qui servent de repères, et **de petites découvertes** (renard, hérisson, poulpe, marmotte, licorne…).
   Les animaux sont sculptés d'un seul tenant (`art/carte/betes.py`) et toujours visibles en entier, face à l'enfant.
3. **Rien ne masque le chemin ni un niveau.** Le chemin reste clair et net sur tous les sols.
4. **Des surprises à découvrir** (PM, 22/12/2026) : chaque animal et chaque objet (bateaux, portes, ballons…) joue au
   hasard l'un de ses deux gestes quand on le touche. **Aucun son**, ni bruit ni voix. **Rien ne le signale** :
   ni scintillement, ni aide ; c'est à l'enfant de trouver.
5. **Les animaux vivent en permanence** (PM, 23/12/2026) : ils respirent, se promènent, et ne sont pas toujours à l'écran :
   derrière un arbre, sous la mer, hors du cadre. Rien ne flotte sans raison (un dauphin saute puis replonge).
6. **Le niveau à jouer se voit en premier** : halo doré, alors que les niveaux verrouillés sont en pierre grise.

## Architecture

- Le décor est une image. Sources et marche à suivre : `art/carte/README.md` (dépôt educative-app, pour les deux apps).
- `src/screens/map/layout.ts` : géométrie, à la largeur de référence `MAP_WIDTH` (412). L'écran met **tout** à l'échelle
  ensemble (`mapScale`), jamais d'étirement.
- `src/screens/map/decor/` : tranches webp + `decor.json`. `decor.test.ts` vérifie que les niveaux n'ont pas bougé.
- `MapScenery.tsx` : pose les tranches ; seules celles proches de l'écran sont chargées, décodées et animées.
- `MapLife.tsx` : papillons, lucioles, reflets, flocons, étoiles (CSS, `transform` et `opacity` seulement) ; rien si
  « réduire les animations ».
- `critters/` : les animaux et objets touchables. `decor/vivants.json` dit qui est où, `vivants/` contient leurs images
  (calques, poses, ombres, accessoires), `acts.ts` leurs gestes (74), `stage.ts` les joue (Web Animations, `transform` et
  `opacity`). Un seul geste à la fois par animal. Ils sont **sous** les médaillons : un niveau touché reste prioritaire.
  « Réduire les animations » : rien ne bouge.
- `critters/lives/` : la vie permanente, un fichier par monde ; `actor.ts` : ce qu'un animal sait faire (rester, aller, se cacher).
  `director.ts` ne fait vivre que les animaux proches de l'écran. Un toucher coupe la scène, joue la surprise, puis la vie reprend.
  `caches/lieux.json` (art/carte/cachettes.py) : promenades sûres, cachettes et sorties de chaque animal, avec le morceau de
  décor à reposer devant lui quand il passe derrière un arbre. « Réduire les animations » : rien ne bouge.
- `WorldBackdrop.tsx` + `fonds/` : fonds d'écran des mondes, sous un voile blanc.

## Conséquences à connaître

- Déplacer, ajouter ou retirer un niveau demande de refaire le rendu (≈ 5 min par monde).
- Le décor pèse 4 à 5 Mo, mis en cache avec l'app pour jouer hors ligne.

## Vérifier

- `npx vitest run src/screens/map`
- `npm run preview:map -- <dossier> [--width=360]`
- `npm run preview:lives -- <dossier> --only=lapin,16` : la vie d'un animal, à intervalles réguliers, sur la vraie carte
- `npm run preview:critters -- <dossier> [--only=lapin,porte]` : chaque geste figé à huit instants
