"""Où chaque animal de la carte peut aller : promenades sur son terrain, cachettes (derrière un arbre) et sorties de l'écran.
D'abord `python3 <monde>.py <app> --ids` pour les quatre mondes, puis : python3 cachettes.py <app> <src/screens/map de l'app>
Écrit caches/lieux.json et caches/c<animal>-<n>.webp : un morceau du décor (les arbres de devant) que l'app repose par-dessus l'animal
quand il passe derrière. Tout est en pixels de la carte, relatif à la place de l'animal."""
import glob,json,os,sys
import cv2, numpy as np
app,dest=sys.argv[1:3]; W=412; SRC=f'/tmp/carte/{app}'; V=json.load(open(f'{dest}/decor/vivants.json')); D=json.load(open(f'{dest}/decor/decor.json')); IMG=json.load(open(f'{dest}/vivants/images.json'))
tuiles=[(t['top'],t['height'],cv2.imread(f"{dest}/decor/{t['src']}")) for t in D['tiles']]
def decor(x0,y0,x1,y1):
    """Morceau du décor affiché, à 2 px par pixel de carte."""
    o=np.zeros(((y1-y0)*2,(x1-x0)*2,3),np.uint8)
    for a,h,im in tuiles:
        u,v=max(a,y0),min(a+h,y1)
        if u<v: o[(u-y0)*2:(v-y0)*2]=im[(u-a)*2:(v-a)*2,x0*2:x1*2]
    return o
MONDES=[]
for n in('foret','mer','montagne','nuages'):
    J=json.load(open(f'{SRC}/ids-{n}.json')); top=int(J['top']); H=J['tranches'][-1][1]; I=np.zeros((H*4,W*4),np.int32)
    for k,(a,b) in enumerate(J['tranches']): im=cv2.imread(f'{SRC}/ids-{n}-{k}.png',-1); I[a*4:a*4+im.shape[0]]=im[...,2].astype(np.int32)+256*im[...,1].astype(np.int32)
    noms=['']+[o[0] for o in J['objets']]; pied=np.array([0]+[o[2]-top if o[3] else -1e6 for o in J['objets']])
    ys,xs=np.indices(I[::4,::4].shape); q=I[::4,::4].ravel(); N=len(noms); hmin=np.full(N,1e9); hmax=np.full(N,-1e9); np.minimum.at(hmin,q,ys.ravel()); np.maximum.at(hmax,q,ys.ravel()); aire=np.bincount(q,minlength=N)
    # assez grand pour cacher quelqu'un ; le reste (fleurs, cailloux) se piétine
    grand=(pied>-1e5)&(hmax-hmin>24)&(aire>380); grand[[i for i,s in enumerate(noms) if s in('panneau','pan','b','banc','deck','echelle','pont')]]=False
    MONDES.append(dict(n=n,top=top,H=H,I=I,p=I[::4,::4],noms=np.array(noms),pied=pied,grand=grand))
noeuds=np.array(D['nodes'])
TERRE=['lapin','lapin2','renard','herisson','faon','ecureuil','vache0','vache1','mouton','bouquetin','marmotte','crabe']; EAU=['baleine','dauphin','tortue','poulpe','voilier0','voilier1','pirate','poisson0','poisson1','poisson2','poisson3']
INTERDIT_TERRE={'eau','fond','ponton','ciel','','falaise','chute','ecume','rocher','pont','panneau','pan','echelle','banc','fan','deck'}; SOL_EAU={'eau','fond','cretes','rond','co'}
def alpha(k):
    im=cv2.imread(f'{dest}/vivants/{k}-corps.webp',-1); w,h,ax,ay=IMG[f'{k}-corps']; return cv2.resize(im[...,3],(max(1,round(w)),max(1,round(h))),interpolation=cv2.INTER_AREA)>40,round(ax),round(ay)
def gabarit(v):
    m,ax,ay=alpha(v['k']); s=v['s']; m=cv2.resize(m.astype('u1'),None,fx=s,fy=s,interpolation=cv2.INTER_NEAREST)>0; ax,ay=round(ax*s),round(ay*s)
    a=max(ax,m.shape[1]-ax); g=np.zeros((m.shape[0],2*a+1),bool); g[:,a-ax:a-ax+m.shape[1]]|=m; g|=g[:,::-1]; return g,a,ay   # valable retourné ou non
def lieux(i,v):
    k=v['k']; T=k in TERRE; E=k in EAU
    if not(T or E): return dict(tours=[],caches=[]),[]
    M=next(m for m in MONDES if m['n']==('mer' if E or k=='crabe' else 'foret' if v['y']>D_LIM[0] else 'montagne')); p,pied,grand,noms=M['p'],M['pied'],M['grand'],M['noms']; g,gx,gy=gabarit(v); gh,gw=g.shape; X,Y=round(v['x']),round(v['y'])-M['top']
    ny=noeuds-[0,M['top']]; permis=np.array([(s in SOL_EAU) if E else (s not in INTERDIT_TERRE) for s in noms])
    def voit(x,y):
        """Numéros des objets sous la silhouette posée en (x, y) et part couverte par ceux de devant."""
        a,b=y-gy,x-gx; u0,v0=max(0,a),max(0,b); u1,v1=min(p.shape[0],a+gh),min(W,b+gw)
        if u0>=u1 or v0>=v1: return np.zeros(0,int),0.
        q=p[u0:u1,v0:v1][g[u0-a:u1-a,v0-b:v1-b]]; o=np.unique(q); o=o[grand[o]]; return o,np.isin(q,o[pied[o]>y]).mean() if len(q) else 0.
    chez,_=voit(X,Y); ignore=set(chez[pied[chez]>Y].tolist())
    def sol(x,y,marge=0):
        if not(0<=y<p.shape[0]): return False
        if not 0<=x<W: return True
        return bool(permis[p[y,x]]) or bool(grand[p[y,x]] and T)
    def mouille(x,y):
        a=max(0,x-gx); b=max(a,min(W,x+gx+1)); z=p[max(0,y-14):y+10,a:b]; return int((~permis[z]).sum())
    depart=mouille(X,Y) if E else 0   # un bateau à quai frôle déjà la plage : il peut en partir
    def chemin(P):
        F,B=set(),set()
        for (x0,y0),(x1,y1) in zip(P,P[1:]):
            n=max(2,int(np.hypot(x1-x0,y1-y0)/5))
            for t in np.linspace(0,1,n+1):
                x,y=round(x0+(x1-x0)*t),round(y0+(y1-y0)*t)
                if E:
                    if mouille(x,y)>depart: return None
                elif not sol(x,y): return None
                o,_=voit(x,y); o=[j for j in o.tolist() if j not in ignore]
                for j in o:
                    if abs(pied[j]-y)<5 and 0<=x<W and p[min(p.shape[0]-1,max(0,y-3)),x]==j: return None
                    (F if pied[j]>y else B).add(j)
                if F&B: return None
        return F
    loin=lambda x,y,d: np.hypot(ny[:,0]-x,ny[:,1]-(y-gh*.35)).min()>d
    rg=np.random.default_rng(i); tours=[]; portee=150 if E else 90
    for _ in range(500):
        if len(tours)>=4: break
        r,a=rg.uniform(26,portee),rg.uniform(0,6.28); x,y=round(X+math_cos(a)*r),round(Y+math_sin(a)*r*.6)
        if not gx*.8<x<W-gx*.8 or not loin(x,y,40+gx*.5) or any(np.hypot(x-c,y-d)<34 for c,d in tours): continue
        o,_=voit(x,y)
        if any(pied[j]>y for j in o): continue
        if chemin([(X,Y),(x,y)])==set() or (not E and chemin([(X,Y),(x,y)]) is not None and not chemin([(X,Y),(x,y)])): tours.append((x,y))
    tours=[t for t in tours if all((lambda c:c is not None and not c)(chemin([t,q])) for q in tours if q!=t)]
    caches=[]; morceaux=[]
    def ajoute(P,F,type_):
        n=len(caches); c=dict(type=type_,pts=[[x-X,y-Y] for x,y in P[1:]])
        if F:
            xs=[x for x,_ in P]; ys=[y for _,y in P]; b=[max(0,min(xs)-gx-4),max(0,min(ys)-gy-6),min(W,max(xs)+gx+5),min(p.shape[0],max(ys)+gh-gy+6)]
            a=np.isin(M['I'][b[1]*4:b[3]*4,b[0]*4:b[2]*4],list(F)).astype('u1')*255; a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))); a=cv2.resize(a,((b[2]-b[0])*2,(b[3]-b[1])*2),interpolation=cv2.INTER_AREA)
            yy,xx=np.where(a>8); t=[xx.min()//2,yy.min()//2,xx.max()//2+1,yy.max()//2+1]; a=a[t[1]*2:t[3]*2,t[0]*2:t[2]*2]; b=[b[0]+t[0],b[1]+t[1],b[0]+t[2],b[1]+t[3]]; f=f'c{i}-{n}.webp'
            morceaux.append((f,np.dstack([decor(b[0],b[1]+M['top'],b[2],b[3]+M['top']),a]))); c['devant']=dict(src=f,x=int(b[0]-X),y=int(b[1]-Y),w=int(b[2]-b[0]),h=int(b[3]-b[1]))
        caches.append(c)
    def cherche(C,type_):
        relais=[(X+dx,Y+dy) for dy in range(-120,121,30) for dx in range(-150,151,30) if gx*.6<X+dx<W-gx*.6]
        relais=[q for q in sorted(relais,key=lambda q:np.hypot(q[0]-X,q[1]-Y)) if (F:=chemin([(X,Y),q])) is not None]
        for c in C:
            F=chemin([(X,Y),c])
            if F is not None: ajoute([(X,Y),c],F,type_); return True
        for c in C[:40]:
            for q in relais[:45]:
                F=chemin([(X,Y),q,c])
                if F is not None: ajoute([(X,Y),q,c],F,type_); return True
        return False
    if T:
        C=[(x,y) for dy in range(-170,171,7) for dx in range(-210,211,7) if gx*.3<(x:=X+dx)<W-gx*.3 and 0<(y:=Y+dy)<p.shape[0]]
        C=[c for c in C if sol(*c) and voit(*c)[1]>.985]; C.sort(key=lambda c:np.hypot(c[0]-X,(c[1]-Y)*1.3)); cherche(C[::2][:160],'arbre')
    C=[(x,Y+dy) for dy in(0,-14,14,-28,28,-45,45,-65,65,-90,90,-120,120) for x in(-gx-14,W+gx+14)]; C.sort(key=lambda c:abs(c[0]-X)+1.5*abs(c[1]-Y)); cherche(C,'bord')
    return dict(tours=[[x-X,y-Y] for x,y in tours],caches=caches),morceaux
import math; math_cos,math_sin=math.cos,math.sin
D_LIM=(json.load(open(f'{SRC}/ids-foret.json'))['top'],); S=f'{dest}/caches'; os.makedirs(S,exist_ok=True); [os.remove(f) for f in glob.glob(f'{S}/c*.webp')]
out=[]; poids=0
for i,v in enumerate(V):
    l,m=lieux(i,v); out.append(l)
    for f,im in m: cv2.imwrite(f'{S}/{f}',im,[cv2.IMWRITE_WEBP_QUALITY,82]); poids+=os.path.getsize(f'{S}/{f}')
    if v['k'] in TERRE+EAU: print(i,v['k'],len(l['tours']),'promenades ;',', '.join(f"{c['type']} {c['pts']}{' +devant' if 'devant' in c else ''}" for c in l['caches']) or '— AUCUNE CACHETTE',flush=True)
json.dump(out,open(f'{S}/lieux.json','w'),separators=(',',':')); print(poids//1024,'Ko')
