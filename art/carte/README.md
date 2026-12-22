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
| `assemble.py` | Fond les raccords, découpe la carte, écrit `decor.json` |
| `planche.py` | Planche-contact des animaux : `python3 planche.py [--sortie=…] [fox owl …]` (30 s) |

## Refaire le rendu

```bash
pip install bpy opencv-python-headless pillow numpy scikit-image     # Python 3.13, Blender 5.3
python3 art/carte/mer.py petits-malins --spp=10 --pct=60   # aperçu rapide (1 min)
art/carte/tout.sh                                          # pleine qualité, deux apps (≈ 45 min)
python3 art/carte/assemble.py petits-malins src/screens/map/decor
npm run preview:map -- /tmp/carte-vues
```

Le test `src/screens/map/decor/decor.test.ts` échoue si un niveau bouge ou si le nombre de niveaux change : il faut alors
mettre à jour `trace/` et refaire le rendu.

## Ajouter ou retoucher un animal

1. L'écrire dans `betes.py` (il regarde vers -y, la caméra) et l'ajouter à `TOUS` ; le juger avec `planche.py`.
2. Un animal se reconnaît à 45 px : grosse tête levée vers la caméra, grands yeux brillants, une seule couleur dominante.
3. Le placer avec `place()`, puis appeler `devant()` : ni fleur, ni sapin, ni champignon ne vient cacher sa tête.
4. Dans la montagne, vérifier `eauv()` : rien ne pousse dans le torrent.
