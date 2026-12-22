"""Convertit le rendu du jardin en webp pour l'app : python3 jardin_images.py /tmp/jardin ../../src/screens/hub/jardin"""
import glob,json,os,shutil,sys
from PIL import Image
S,D=sys.argv[1:3]; os.makedirs(D,exist_ok=True); shutil.copy(f'{S}/jardin.json',D)
for f in glob.glob(f'{S}/*.png'):
    n=os.path.basename(f)[:-4]; i=Image.open(f); i=i.convert('RGB' if n=='decor' else 'RGBA'); i.save(f'{D}/{n}.webp',quality=90 if n=='decor' else 82,method=6,**({} if n=='decor' else dict(alpha_quality=85)))
print(sum(os.path.getsize(f) for f in glob.glob(f'{D}/*.webp'))//1024,'Ko')
