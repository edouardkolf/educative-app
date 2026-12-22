# Spec — Le jardin (hub)

Décision du PM (22/12/2026) : le hub n'est plus une grille de cases. C'est un lieu, comme la maison d'Adibou, et il **garde la
trace** de ce que l'enfant a fait. Remplace la disposition en tuiles de [HUB.md](HUB.md) §2.1 ; le reste de HUB.md tient.

## 1. Les endroits

Un décor vide (`decor.webp`) et des objets détachés posés dessus. Un jeu garde toujours sa place (`garden-layout.ts`).

| Place | Maternelle | CE1 |
|---|---|---|
| Panneau, au départ du chemin | carte | carte |
| Cabane (`enseigne`) | grand livre : lecture | ardoise : mots invariables |
| `est` | labyrinthe de haies | morpion de pierre |
| `ouest` | chevalet : coloriage | fleur en pot : pendu |
| `centre` | robot | robot |
| `est2` | feuille pendue à un fil : dessin libre | la même, si le parent ajoute le jeu |
| `sudouest` | nappe et cartes : memory | coffre à cadenas : code secret |
| `sudest` | trois lapins : ranger | hibou : devine le nombre |

- Jeu masqué par le parent : un buisson ou des fleurs prennent sa place.
- Plus de six jeux affichés, dessin non compté : le hub revient aux tuiles. `est2` est trop étroite pour un autre jeu.

## 2. Ce que le jardin garde

- **Potager**, 40 trous, 8 séries de 5. CE1 : un trou par mot (`computeProgress`) ; pousse dès la première partie, **bouton** au
  deuxième jour réussi, fleur au troisième (« je sais »), fleur refermée = à revoir. Une erreur ne fait jamais rapetisser une
  plante. Maternelle : une fleur par niveau de lecture gagné (les 40 premiers) ;
  le niveau en cours est une pousse, puis un bouton dès qu'il a été essayé.
- **Chevalet** : le dernier coloriage terminé.
- **Fil à linge** : le dernier dessin libre, cadré sur ce qui est dessiné ; un exemple s'il n'y en a aucun.
- Une plante qui a grandi depuis la dernière visite pousse à l'arrivée, avec un tintement. Le hub n'écrit rien en base ; ce que
  l'enfant avait vu est noté en `localStorage` (`jardin-vu:<profil>`).

## 3. Règles

1. Aucun texte affiché par l'interface. Un objet épais se touche ; le décor, non.
2. Chaque objet fait au moins 72 px et tient à l'écran en 360 × 640.
3. Un objet à la fois se tasse et se redresse, en boucle lente ; rien en mouvement réduit.

## 4. Refaire les images

```bash
pip install bpy opencv-python-headless pillow numpy fonttools brotli skia-pathops
cd art/carte && python3 police.py /tmp/fredoka.ttf      # les lettres en relief, dans la police de l'app
python3 jardin.py --sortie=/tmp/jardin [--pct=50 --spp=12] [--seul=robot,fleurs]   # pleine qualité : environ 20 min
python3 jardin_images.py /tmp/jardin ../../src/screens/hub/jardin
```

Les objets sont dans `objets_jardin.py`, les formes de base soignées (arrondis, bois, pétales) dans `formes.py`.
Essai seul : `npm run preview:hub -- /tmp/essai`.
