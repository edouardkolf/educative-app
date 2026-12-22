"""Convertit les rendus de fetes.py en images légères pour Petits Lecteurs.
python3 fetes_images.py <dossier des rendus> <petits-lecteurs/src/games/reading/celebration/relief>"""
import sys
from PIL import Image
import numpy as np,os
D,O=sys.argv[1],sys.argv[2]+'/'
os.makedirs(O,exist_ok=True)
for n in('foret','mer','montagne','nuages'):
    f=f'{D}/fete-{n}.png'
    if os.path.exists(f): Image.open(f).convert('RGB').resize((721,1575),Image.LANCZOS).save(O+f'decor-{n}.webp',quality=80,method=6)
Image.open(f'{D}/fete-nuages-devant1.png').convert('RGBA').resize((721,1575),Image.LANCZOS).save(O+'decor-nuages-devant.webp',quality=84,method=6)
for k,n,t in((1,'houppier',480),(2,'buisson',360),(3,'nuage',420)):
    m=Image.open(f'{D}/fete-foret-devant{k}.png').convert('RGBA'); a=np.asarray(m)[...,3]; ys,xs=np.where(a>8); m=m.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); print(n,m.size,round(m.height/m.width,3)); m.thumbnail((t,t)); m.save(O+f'decor-{n}.webp',quality=84,method=6)
print({f:os.path.getsize(O+f)//1024 for f in os.listdir(O) if f.startswith('decor')})
