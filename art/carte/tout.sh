#!/bin/sh
# Rend les quatre mondes des deux apps en pleine qualité (≈ 45 min sur 2 cœurs), puis : python3 assemble.py <app> <dossier>
cd "$(dirname "$0")"
for app in petits-malins petits-lecteurs; do for m in foret mer montagne nuages; do python3 $m.py $app --spp=${SPP:-13} 2>&1 | grep --line-buffered " s$\|Error\|pas de"; done; done
echo FINI
