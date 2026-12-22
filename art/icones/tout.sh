#!/bin/sh
# Refait tous les dessins en relief : emojis de contenu, pictos, formes (≈ 6 min).
cd "$(dirname "$0")/../.."
T=$(mktemp -d)
node art/icones/calques.mjs $T/emoji art/icones/noto/*.svg && python3 art/icones/gonfle.py $T/emoji public/emoji 224
node art/icones/calques.mjs $T/pictos art/icones/pictos/*.svg && python3 art/icones/gonfle.py $T/pictos src/ui/icons/relief 256
node art/icones/calques.mjs $T/formes art/icones/formes/*.svg && python3 art/icones/gonfle.py $T/formes src/ui/formes 176
