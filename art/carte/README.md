# Décor 3D de la carte

Les quatre mondes (forêt, mer, montagne, nuages) sont modelés en Python avec Blender (module `bpy`), rendus en images et
découpés en tranches. Aucun fichier Blender : tout est dans ces scripts. Ils servent aux **deux apps** (Petits Malins et
Petits Lecteurs), chacune sur son tracé.

| Fichier | Rôle |
|---|---|
| `trace/<app>.json` | Le tracé réel de la carte (niveaux, chemin) et l'emplacement des grands lieux. Doit suivre `src/screens/map/layout.ts` |
| `kit.py`, `lumiere.py` | Formes de base, matières, lumière |
| `pate.py` | Pâte à modeler : volumes fondus, taches peintes, yeux et sourires posés sur la peau |
| `betes.py` | Tous les animaux (et le bonhomme de neige), sculptés avec `pate.py` |
| `objets_*.py` | Les objets : arbres, maisons, bateaux, coraux, château… |
| `monde.py` | Repère de la carte, chemin, eau, herbe, semis, caméra, rendu |
| `foret.py`, `mer.py`, `montagne.py`, `nuages.py` | Un monde chacun |
| `nuage_frontiere.py` | La mer de nuages, dessinée à l'identique par la montagne et le ciel |
| `fonds.py` | Fonds d'écran des mondes (`src/screens/map/fonds/`) |
| `vivants.py` | Les animaux et objets qu'on peut toucher, rendus à part : calques, poses, ombres, accessoires |
| `cachettes.py` | Où chaque animal peut se promener et se cacher, et les morceaux de décor à reposer devant lui |
| `assemble.py` | Fond les raccords, découpe la carte, écrit `decor.json` et `vivants.json` (qui est où) |
| `planche.py` | Planche-contact des animaux : `python3 planche.py [--sortie=…] [fox owl …]` (30 s) |

## Refaire le rendu

```bash
pip install bpy opencv-python-headless pillow numpy scikit-image     # Python 3.13, Blender 5.3
python3 art/carte/mer.py petits-malins --spp=10 --pct=60   # aperçu rapide (1 min)
art/carte/tout.sh                                          # pleine qualité, deux apps (≈ 45 min)
python3 art/carte/assemble.py petits-malins src/screens/map/decor
npm run preview:map -- /tmp/carte-vues

python3 art/carte/vivants.py --dest=src/screens/map/vivants     # animaux et objets touchables (≈ 7 min), mêmes images dans les deux apps
python3 art/carte/vivants.py --seul=lapin,porte --dest=…        # quelques-uns seulement
npm run preview:critters -- /tmp/gestes                         # chaque geste figé à huit instants
```

Le test `src/screens/map/decor/decor.test.ts` échoue si un niveau bouge ou si le nombre de niveaux change : il faut alors
mettre à jour `trace/` et refaire le rendu.

## Animaux et objets qu'on peut toucher

Ils ne sont pas peints dans le décor : le monde appelle `vivant('lapin', x, y, échelle, retourné)`, qui note seulement la
place. L'app pose par-dessus l'image rendue par `vivants.py` et joue l'un des deux gestes de `src/screens/map/critters/acts.ts`.

## Promenades et cachettes

À refaire après chaque nouveau décor, une fois `assemble.py` passé (≈ 2 min par app) :

```
for m in foret mer montagne nuages; do python3 $m.py petits-malins --ids; done     # numéro de chaque objet, 5 s par tranche
python3 cachettes.py petits-malins <src/screens/map de l'app>                      # caches/lieux.json + morceaux de décor
```

## Ajouter ou retoucher un animal

1. L'écrire dans `betes.py` (il regarde vers -y, la caméra) et l'ajouter à `TOUS` ; le juger avec `planche.py`.
2. Un animal se reconnaît à 45 px : grosse tête levée vers la caméra, grands yeux brillants, une seule couleur dominante.
3. L'ajouter à `vivants.py` et à `critters/cast.ts`, lui écrire deux gestes dans `acts.ts`, le poser avec `vivant()`, puis appeler `devant()` : ni fleur, ni sapin, ni champignon ne vient cacher sa tête.
4. Dans la montagne, vérifier `eauv()` : rien ne pousse dans le torrent.
