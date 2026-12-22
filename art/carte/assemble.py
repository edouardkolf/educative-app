"""Assemble les rendus des quatre mondes en une seule bande, fond les raccords, découpe en tranches webp.
python3 assemble.py <app> <src/screens/map/decor de l'app>"""
import glob,json,os,sys
import numpy as np
from PIL import Image
app,dest=sys.argv[1:3]; src=f'/tmp/carte/{app}'; D=json.load(open(f'{os.path.dirname(os.path.abspath(__file__))}/trace/{app}.json')); W,H=412,D['H']
bande=Image.new('RGB',(W*2,H*2)); NOMS=['foret','mer','montagne','nuages']
def colle(im,y,fondu):  # fondu (haut) sur `fondu` px d'image avec ce qui est déjà posé
    m=np.full((im.height,1),255.); m[:fondu,0]=np.linspace(0,255,fondu) if fondu else 255; bande.paste(im,(0,y),Image.fromarray(np.repeat(m,im.width,1).astype('u1')))
def monde(n):
    i=json.load(open(f'{src}/{n}.json')); out=Image.new('RGB',(W*2,round(i['bot']-i['top'])*2))
    for k,(a,b) in enumerate(i['tranches']):
        t=Image.open(f'{src}/{n}-{k}.png').convert('RGB'); m=np.full((t.height,1),255.); ov=0 if k==0 else i['ov']*2-8; m[:ov,0]=np.linspace(0,255,ov); out.paste(t,(0,a*2),Image.fromarray(np.repeat(m,t.width,1).astype('u1')))
    return i,out
# raccords, relativement à la frontière : milieu de la zone que les deux rendus dessinent à l'identique
MILIEU={1:30,2:44,3:-6}; FONDU=8
for k in(3,2,1,0):
    i,im=monde(NOMS[k]); y=round(i['top'])
    if k==3: bande.paste(im,(0,y*2)); continue
    y0=D['worlds'][k+1]['band']['bottom']+MILIEU[k+1]-FONDU; c=im.crop((0,(y0-y)*2,W*2,im.height)); colle(c,y0*2,FONDU*4)
os.makedirs(dest,exist_ok=True); [os.remove(f) for f in glob.glob(f'{dest}/carte-*.webp')]
n=round(H/1190); cuts=[round(H*k/n) for k in range(n+1)]; tiles=[]; poids=0; hx=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in c)
for k,(a,b) in enumerate(zip(cuts,cuts[1:])):
    t=bande.crop((0,a*2,W*2,b*2)); f=f'carte-{k+1:02d}.webp'; t.save(f'{dest}/{f}',quality=78,method=6); poids+=os.path.getsize(f'{dest}/{f}'); q=np.asarray(t.resize((8,16),Image.BOX)).astype(float); tiles.append(dict(src=f,top=a,height=b-a,**{'from':hx(q[:4].mean((0,1))),'to':hx(q[-4:].mean((0,1)))}))
nodes={}; [nodes.__setitem__(q['i'],[round(q['x'],1),round(q['y'],1)]) for w in D['worlds'] for q in w['nodes']]
json.dump(dict(count=len(nodes),height=H,nodes=[nodes[k] for k in sorted(nodes)],tiles=tiles),open(f'{dest}/decor.json','w'),separators=(',',':')); print(app,len(tiles),'tranches',poids//1024,'Ko')
V=[v for n in NOMS for v in json.load(open(f'{src}/{n}.json')).get('vivants',[])]; json.dump(V,open(f'{dest}/vivants.json','w'),separators=(',',':')); print(len(V),'vivants')
bande.resize((W//2,H//2)).save(f'/tmp/carte/{app}/bande.png')
