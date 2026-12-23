# Spec — Dessin libre

Statut : **implémenté** (22/12/2026). Cadre : [README.md](README.md), [HUB.md](HUB.md).

## 1. Demande du PM

Pour Petits Lecteurs, puis étendu ici le même jour. « Ma petite de maternelle me demande un jeu de dessin où elle va dessiner avec les doigts. Il me faudrait un genre de
paint avec des couleurs basiques et puis j'aimerais un bouton undo, une gomme et des tampons. »

Le même jour, après la mise en ligne : « Bonne idée la galerie. Je te laisse ajouter ça. »

Ni but, ni réussite, ni fin : aucun score, aucune étoile, aucune statistique autre que le temps de jeu.

## 2. Entrée et écran

Dans le jardin du hub, une feuille pendue à un fil, avec un pot de crayons (place `est2`, [JARDIN.md](JARDIN.md)). Elle
montre le dernier dessin de l'enfant ; tant qu'il n'y en a aucun, un soleil et un trait d'exemple.

L'écran (`#/drawing`, `src/games/drawing/DrawingScreen.tsx`) :

- **Barre** : maison à gauche ; galerie, feuille neuve, gomme, annuler à droite (56 px).
- **Feuille** : toute la place restante.
- **Plateau de bois**, 5 × 2 cases : neuf couleurs (les six de l'app, plus rose, marron et noir) et une case qui
  retourne le plateau vers les neuf tampons ; la même case, au même endroit, ramène aux couleurs.
- Aucun texte. Cases d'au moins 54 px de haut, sous les 72 px du cadre §3.7 : les dix restent visibles d'un coup, la
  feuille reste grande, et se tromper de couleur ne coûte qu'un tap.
- Une seule épaisseur de trait ; une gomme trois fois plus large.
- **Galerie** (`Gallery.tsx`) : les dessins pendus à des fils, trois par rang, le plus récent d'abord. Le nombre de rangs
  suit la hauteur de l'écran ; au-delà, deux flèches changent de page. Le crayon ramène à la feuille en cours.

## 3. Règles

1. Tracer suit le doigt. Un simple toucher fait un point.
2. Plusieurs doigts tracent en même temps : une paume posée fait une tache mais ne bloque jamais le dessin.
3. Un tampon apparaît sous le doigt, le suit, et se pose quand il se lève. Un seul à la fois.
4. Choisir une couleur, un tampon ou retourner le plateau quitte la gomme. Retaper la gomme la quitte aussi.
5. **Annuler** retire le dernier geste (trait, coup de gomme ou tampon), jusqu'à l'état de la feuille **à son ouverture** :
   un vieux dessin rouvert ne peut pas être défait en tapotant.
6. **Feuille neuve** agit sans confirmation : le dessin est déjà dans la galerie, dont le bouton sursaute. Annuler sur une
   feuille encore vierge ramène à la précédente.
7. Un geste qui ne se verrait pas (gommer une feuille vierge) n'est pas retenu.
8. **Rien n'est à enregistrer.** Chaque geste est gardé ; une feuille vierge n'entre pas dans la galerie.
9. Toucher un dessin de la galerie le rouvre, et on peut le continuer. Il repasse alors en tête.
10. L'enfant ne peut pas jeter un dessin. Aucune limite de nombre.

## 4. Données

- Store IndexedDB **`sketches`** (base v6, `src/storage/sketches.ts`) : une ligne par feuille, avec ses gestes
  (`SketchOp[]`, `model.ts`) en unités de feuille (largeur 1000) et sa hauteur. Ce n'est pas une partie : ni statut, ni
  statistique, et une feuille se modifie sans limite. Index `byDate` = `[profileId, updatedAt]`.
- **Export v6** : les dessins sont dans la sauvegarde. L'import accepte v1 à v6 ; une app restée en v5 refuse un export v6.
- La feuille retrouvée en revenant, et montrée dans le jardin, est la dernière touchée.

## 5. Temps de jeu et statistiques

- Le temps compte comme celui des autres mini-jeux (activité `drawing`). Fin douce : l'unité en cours est le geste.
- **Statistiques** : pas de section, puisqu'il n'y a pas de parties. Le temps est dans « Temps par activité » et dans le
  temps de jeu total.

## 6. Visibilité

Visible par défaut en maternelle et, depuis le 23/12/2026 (demande du PM), en CE1 (`defaultTracks: ['ms', 'ce1']`). Pour un
enfant dont le parent a déjà choisi les jeux à la main, il s'ajoute dans la fiche enfant, « Jeux libres ». La place `est2` du jardin lui est réservée.

## 7. Deux apps

Le jeu vient de Petits Lecteurs (même jour), qui y ajoute les pauses de révision. Même code dans `src/games/drawing/`.
