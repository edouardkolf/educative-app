"""Police des lettres en relief : Fredoka (celle de l'app), graisse 600, contours fusionnés. python3 police.py /tmp/fredoka.ttf
Demande : pip install fonttools brotli skia-pathops"""
import os,sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib import instancer
f=TTFont(os.path.dirname(os.path.abspath(__file__))+'/../../node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2'); f=instancer.instantiateVariableFont(f,{'wght':600}); removeOverlaps(f); f.flavor=None; f.save(sys.argv[1])
