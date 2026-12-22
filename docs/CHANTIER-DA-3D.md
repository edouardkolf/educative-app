# Chantier en cours : direction artistique 3D (22/12/2026)

Note de reprise, à supprimer à la fin du chantier.

## Demandes du PM
1. Mondes de la carte en 3D, **mise en prod sur les deux apps** (educative-app et petits-lecteurs) : accord donné.
2. Ensuite, toute la navigation + un agent par mini-jeu, alignés sur la nouvelle DA : code + PR, **attendre son go avant de fusionner**.

## État
- [x] Générateur 3D (`art/carte/`), tracés des deux apps, code de la carte dans les deux dépôts (branche `mondes-3d` des deux côtés).
- [ ] Rendus finals : `art/carte/tout.sh` → `/tmp/carte/<app>/`, puis `assemble.py`, puis `fonds.py` (4 fonds → `src/screens/map/fonds/fond-<monde>.webp`, qualité 78).
- [ ] Vérifier (tests, `preview:map`, e2e), fusionner `mondes-3d` dans `main` des deux dépôts, contrôler le déploiement.
- [ ] Phase 2, branche `da-3d` : guide de style, icônes 3D, navigation, un agent par mini-jeu, PR (sans fusion).

Outils : `npm run preview:map`, `node scripts/screens-preview.mjs <dossier> [--only=jeu]`.
