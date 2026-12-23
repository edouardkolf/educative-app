"""Socle commun des quatre mondes : repère, chemin, eau, herbe, semis d'objets, rendu par tranches.
Toutes les positions sont en pixels de la carte (largeur 412), les mêmes que src/screens/map/layout.ts."""
import json,os,sys,time
import cv2
from objets_foret import *
ICI=os.path.dirname(os.path.abspath(__file__)); exec(open(f'{ICI}/lumiere.py').read())
A=sys.argv[1:]; APP=A[0]; opt=lambda k,d: next((a.split('=')[1] for a in A if a.startswith(f'--{k}=')),d)
D=json.load(open(f'{ICI}/trace/{APP}.json')); SORTIE=opt('sortie','/tmp/carte'); os.makedirs(f'{SORTIE}/{APP}',exist_ok=True)
W=412; E=math.radians(48); SE,CE=math.sin(E),math.cos(E); U=50; HAUT=70; BAS=70   # recouvrement avec les mondes voisins
r=np.random.default_rng(11)
class M: pass
def ouvre(i):
    global WD,TOP,BOT,YR,HPX,S,ND,LX,alt,sc,MAT,LEAF,GLOW,GR,PA
    WD=D['worlds'][i]; M.i=i; b=WD['band']; M.top,M.bot=b['top'],b['bottom']; TOP=max(0,M.top-HAUT); BOT=min(D['H'],M.bot+BAS); HPX=BOT-TOP; YR=(TOP+BOT)/2; LX=WD['lieux']; M.k=(M.bot-M.top)/3500
    p=np.array([[q['x'],q['y']] for q in WD['samples']]); seg=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; q=np.arange(0,seg[-1],3.0); S=np.stack([np.interp(q,seg,p[:,0]),np.interp(q,seg,p[:,1])],1); S=S[(S[:,1]<BOT+60)&(S[:,1]>TOP-60)]
    ND=np.array([[q['x'],q['y']] for q in WD['nodes']]); sc=reset(); MAT=material('m',.7,.25); LEAF=material('leaf',.62,.18,rand=.13); GLOW=material('glow',.5,.2,emit=1.3); GR=material('sol',.9,.1); PA=material('sable',.9,.1,bump=9)
    for k,v in dict(WD=WD,TOP=TOP,BOT=BOT,YR=YR,HPX=HPX,S=S,ND=ND,LX=LX,sc=sc,MAT=MAT,LEAF=LEAF,GLOW=GLOW,GR=GR,PA=PA).items(): setattr(M,k,v)
    return M
altitude=lambda y:(M.bot-y)/(M.bot-M.top)
Y=lambda t:M.bot-t*(M.bot-M.top)
def w(x,y,z=0,loin=0):
    """Point du monde vu exactement au pixel (x, y), à la hauteur z ; loin = recul derrière la scène."""
    return np.array([(x-W/2)/U,(-(y-M.YR)/U-z*CE)/SE+loin*CE,z-loin*SE])
def wv(P,Z,loin=0): P=np.asarray(P,float); return np.stack([(P[:,0]-W/2)/U,(-(P[:,1]-M.YR)/U-Z*CE)/SE+loin*CE,np.broadcast_to(Z,len(P))-loin*SE],1)
def dmin(P,Q,chunk=20000):
    P=np.atleast_2d(np.asarray(P,float)); o=np.argsort(P[:,1]); out=np.empty(len(P))
    for i in range(0,len(P),chunk):
        j=o[i:i+chunk]; p=P[j]; q=Q[(Q[:,1]>=p[:,1].min()-160)&(Q[:,1]<=p[:,1].max()+160)]
        out[j]=999 if len(q)==0 else np.sqrt(((p[:,None]-q[None])**2).sum(2).min(1))
    return out
def nz(P,f,s=0,o=2): return np.array([noise.fractal(Vector((p[0]*f+s,p[1]*f,s*1.7)),1.,2.,o) for p in np.atleast_2d(P)])
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rampe(t,pal): K=[k for k,_ in pal]; C=np.array([lin(c) for _,c in pal]); return np.stack([np.interp(t,K,C[:,i]) for i in range(3)],1)
class Champ:
    """Distance signée (px) à une forme : positive dedans."""
    def __init__(s,polys,marge=80):
        s.x0,s.y0=-marge,M.TOP-marge; m=np.zeros((int(M.BOT+marge-s.y0),W+2*marge),np.uint8)
        for p in polys: cv2.fillPoly(m,[np.round(np.asarray(p)-[s.x0,s.y0]).astype(np.int32)],1)
        s.d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5)
    def __call__(s,P):
        P=np.atleast_2d(P); h,l=s.d.shape; x=np.clip(P[:,0]-s.x0,0,l-1.01); y=np.clip(P[:,1]-s.y0,0,h-1.01); i,j=x.astype(int),y.astype(int); u,v=x-i,y-j; d=s.d
        return (d[j,i]*(1-u)+d[j,i+1]*u)*(1-v)+(d[j+1,i]*(1-u)+d[j+1,i+1]*u)*v
def grille(x0,x1,y0,y1,st=3):
    xs=np.arange(x0,x1+.1,st); ys=np.arange(y0,y1+.1,st); X,YY=np.meshgrid(xs,ys); n,m=len(xs),len(ys); j,i=np.meshgrid(np.arange(m-1),np.arange(n-1),indexing='ij'); a=(j*n+i).ravel()
    return np.stack([X.ravel(),YY.ravel()],1),np.stack([a,a+n,a+n+1,a+1],1)
def nappe(P,F,Z,C,mat,nom,garde=None,loin=0):
    if garde is not None: F=F[garde[F].all(1)]
    return put(B().add(wv(P,Z,loin),F.tolist(),np.clip(C,0,1)).mesh(nom,mat),name=nom)
def face(m,x,y,s=1,tilt=0,loin=0,z=0,flip=False,incl=1.0):
    """Pose un objet du ciel tourné vers la caméra (tilt = penché, en radians)."""
    from mathutils import Matrix
    o=put(m,(0,0,0)); o.matrix_world=Matrix.Translation(Vector(w(x,y,z,loin)))@Matrix.Rotation(-E*incl,4,'X')@Matrix.Rotation(tilt,4,'Y')@Matrix.Diagonal((-s if flip else s,s,s,1)); return o
def mat_ciel():
    m=bpy.data.materials.new('ciel'); m.use_nodes=True; nt=m.node_tree; e=nt.nodes.new('ShaderNodeEmission'); a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; nt.links.new(a.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0]); return m
# ---------- place libre ----------
pris=[]
def libre(x,y,rad,pm=6,nm=9,etoiles=True):
    if dmin([[x,y]],M.S)[0]<19+pm+rad or dmin([[x,y]],M.ND)[0]<40+nm+rad: return False
    n=M.ND[np.argmin(np.hypot(M.ND[:,0]-x,M.ND[:,1]-y))]
    if etoiles and abs(x-n[0])<30+rad and 0<y-n[1]<62+rad: return False
    return not any((x-a)**2+(y-b)**2<(c+rad)**2 for a,b,c in pris)
def place(y0,y1,rad,cote=None,dy=-10,ok=None,n=2500,pm=8,nm=6,bord=4):
    """Meilleur endroit libre entre deux ordonnées ; cote = abscisse souhaitée."""
    best=None
    for _ in range(n):
        x,y=r.uniform(rad+bord,W-rad-bord),r.uniform(y0,y1)
        if libre(x,y+dy,rad,pm,nm) and (ok is None or ok(x,y)):
            q=-abs(x-cote) if cote is not None else r.random()
            if best is None or q>best[0]: best=(q,x,y)
    if best is None: return None
    pris.append((best[1],best[2]+dy,rad)); return best[1:]
def devant(x,y,rad):
    """Garde dégagés le devant et le tour de tête d'un animal : rien devant le nez, rien collé derrière les oreilles."""
    pris.extend([(x,y+rad*.75,rad*.62),(x,y-rad*1.75,rad*.8)]); return x,y
FORME={'tree':[(0,-3,9),(0,-46,35)],'pine':[(0,-10,25),(0,-40,19),(0,-72,7)],'bush':[(0,-9,24)],'palm':[(0,-4,9),(0,-52,34)]}
def tient(k,x,y,s,pm=3,nm=3): return all(libre(x+a*s,y+b*s,c*s,pm,nm) for a,b,c in FORME[k])
# ---------- chemin ----------
def ruban(zf,mat,c0,c1,garde=lambda P:np.ones(len(P),bool),larg=19.5,ep=.045,S=None,nom='chemin'):
    S=M.S if S is None else S; T=norm(np.gradient(S,axis=0)); N=np.stack([-T[:,1],T[:,0]],1); wob=nz(S,.03,60)*2.2; V=[];C=[]; us=np.linspace(-1,1,13); z0=zf(S)
    for u in us:
        X=S+N*(u*(larg+wob))[:,None]; n=nz(X,.05,33,3); o=(abs(abs(u)-.42)<.12); z=z0+ep*(1-abs(u)**5)-.02*o+.012*n
        a=c0(X) if callable(c0) else lin(c0)[None]; b=c1(X) if callable(c1) else lin(c1)[None]
        V.append(wv(X,z)); C.append(np.clip((a*(1-abs(u)**4)+b*abs(u)**4)*(1+.13*n-.05*o)[:,None],0,1))
    m=len(us); g=garde(S); V=np.stack(V,1).reshape(-1,3); C=np.stack(C,1).reshape(-1,3); put(B().add(V,[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(len(S)-1) if g[i] and g[i+1] for j in range(m-1)],C).mesh(nom,mat))
def bordures(libs,zf,garde,dens=.42,tail=(.045,.10)):
    T=norm(np.gradient(M.S,axis=0)); N=np.stack([-T[:,1],T[:,0]],1); g=garde(M.S)
    for i in range(0,len(M.S),2):
        for sd in(-1,1):
            if g[i] and (r.random()<dens*(.55+nz([M.S[i]],.02,70+sd)[0]*1.4) or r.random()<.06):
                p=M.S[i]+N[i]*sd*(20.5+r.normal()*1.2); put(libs[r.integers(len(libs))],w(p[0],p[1],zf([p])[0]),r.uniform(*tail),r.random()*6)
def herbe(n,y0,y1,garde,couleur,zf,h=(.09,.21)):
    P=np.stack([r.uniform(-20,W+20,n),r.uniform(y0,y1,n)],1); P=P[garde(P)&(dmin(P,M.S)>21.5)]
    if not len(P): return
    b=couleur(P); hh=r.uniform(*h,len(P)); l=r.normal(size=(len(P),2))*.05; X=wv(P,zf(P)-.01); ww=r.uniform(.014,.024,len(P)); O=np.stack([ww,0*ww,0*ww],1)
    V=np.stack([X-O,X+O,X+np.stack([l[:,0],l[:,1],hh],1)],1).reshape(-1,3); C=np.stack([b*.8,b*.8,np.clip(b*1.45+.02,0,1)],1).reshape(-1,3); j=np.arange(len(P))*3; put(B().add(V,[(q,q+1,q+2) for q in j],C,np.tile(norm([0,-.25,1]),(len(V),1))).mesh('herbe',M.GR))
# ---------- mer (partagée par la plage de la forêt et les falaises de la montagne) ----------
def bande_mer(): b=D['worlds'][1]['band']; return b['top'],b['bottom']
def fond_mer(P):
    t0,b0=bande_mer(); t=np.clip((b0-P[:,1])/(b0-t0),0,1); return rampe(t,[(0,'#45c9da'),(.35,'#2fb0dc'),(.7,'#2594d8'),(1,'#1f7fca')])
def plage(P): t0,b0=bande_mer(); P=np.atleast_2d(P); return P[:,1]-(b0+12+5*np.sin(P[:,0]/38))
def falaise(P): t0,b0=bande_mer(); P=np.atleast_2d(P); return (t0+24+3*np.sin(P[:,0]/23)+2*np.sin(P[:,0]/9))-P[:,1]
def mat_eau():
    m=bpy.data.materials.new('eau'); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='Col'; nt.links.new(at.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.12; p.inputs['Specular IOR Level'].default_value=.45
    al=nt.nodes.new('ShaderNodeAttribute'); al.attribute_name='opa'; nt.links.new(al.outputs['Fac'],p.inputs['Alpha'])
    t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=2.6; t.inputs['Detail'].default_value=2; b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.07; g=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(g.outputs['Object'],t.inputs['Vector']); nt.links.new(t.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal']); return m
def zmer(P,dl): return .13*smooth(-4,30,dl)-.95*smooth(2,80,-dl)+.012*nz(P,.05,3)
def zsable(P,dl):
    """Le sable plonge en douceur sous le fond marin (croisement vers 15 px au large) : ni marche ni surfaces confondues."""
    return zmer(P,dl)-.04*smooth(10,20,-dl)
def mer(P,F,dl,z=-.03,sol=True):
    """dl = distance à la terre (px, positive sur la terre). Fond de sable, eau transparente, écume."""
    if sol:
        rid=np.sin(P[:,1]*.42+2.5*nz(P,.025,9)); q=smooth(4,26,-dl)[:,None]; c=(lin('#edd09a')*(1-q)+lin('#b5efd9')*q)*(1+.05*rid)[:,None]; q=smooth(40,95,-dl)[:,None]; c=c*(1-q)+fond_mer(P)*1.05*q; nappe(P,F,zmer(P,dl)-.04*smooth(-20,-10,dl),c,M.GR,'fond',garde=dl<4)
    d=smooth(0,95,-dl+9*nz(P,.018,4)); c=lin('#a5f3e2')*(1-d[:,None])+fond_mer(P)*d[:,None]; c=c*(1+.07*nz(P,.012,17,3))[:,None]; a=.30+.30*d
    n=nz(P,.07,2)*4; f=np.exp(-((dl+3+n*.4)/2.6)**2)+.55*np.exp(-((dl+15+n)/1.7)**2)*(nz(P,.03,31)>-.12)+.28*np.exp(-((dl+30+n*1.4)/1.5)**2)*(nz(P,.03,32)>.02); f=np.clip(f,0,1)
    o=nappe(P,F,np.full(len(P),z),c*(1-f[:,None])+lin('#ffffff')*f[:,None],M.EAU,'eau',garde=dl<4); at=o.data.attributes.new('opa','FLOAT','POINT'); at.data.foreach_set('value',np.clip(a*(1-f)+f,0,1).astype('f'))
def ponton(garde,x=None):
    """Planches le long du chemin ; près des frontières (chemin vertical) elles tombent sur des multiples de 8,6 px."""
    S=M.S; T=norm(np.gradient(S,axis=0)); g=garde(S); b=B(); cum=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))]; last=-99; h=lambda y:abs(math.sin(round(y)*12.9898)*43758.5453)%1
    for i in range(len(S)):
        if not g[i]: continue
        v=abs(T[i][0])<.012; p=S[i]
        if v: 
            q=round(p[1]/8.6)*8.6
            if abs(q-p[1])>1.51: continue
            p=np.array([p[0],q])
        if cum[i]-last<(5 if v else 8.6): continue
        last=cum[i]; a=math.atan2(-T[i][1]/SE,T[i][0]); j=h(p[1]+p[0]); wd=1/math.hypot(math.sin(a)*1,math.cos(a)*SE)*SE if 0 else 1
        t=np.array([T[i][0],-T[i][1]/SE]); nn=np.array([-T[i][1],-T[i][0]/SE]); L=math.hypot(*nn)*.96; e=8.6/U*math.hypot(*t)*.86; ang=math.atan2(nn[1],nn[0]) if 0 else math.atan2(-t[0],t[1])
        o=w(p[0],p[1],.17); b.box(o,(L,e,.07),mix('#c28449','#e6b377',j),rotm(0,0,ang+.03*(j-.5)),r=.02,jit=.12)
        if i%14==0 or (v and round(p[1]/8.6)%5==0):
            for sd in(-1,1): q=p+np.array([-T[i][1],T[i][0]])*sd*25; o=w(q[0],q[1],.0); b.tube([(o[0],o[1],-1.0),(o[0],o[1],.40)],.06,'#7b4c2c',8); b.ball((o[0],o[1],.41),.07,'#a8713f',2)
    if b.v: put(b.mesh('ponton',M.MAT))
def panneau(motif,pied='#7fbf4a'):
    """Pancarte arrondie inclinée vers la caméra ; motif(m) dessine dans un cadre de ±.30 × ±.20 (x, z), le relief vers -y."""
    b=B(); [b.tube([(x,.03,-.05),(x,.03,.66)],[.050,.042],'#8a5832',10,ridge=.05) for x in(-.24,.24)]; p=B(); p.box((0,0,0),(1.0,.09,.62),'#a8703c',r=.045,jit=.12); p.box((0,-.035,0),(.86,.06,.48),'#f3d7a2',r=.028,jit=.05); [p.ball((x,-.05,z),.022,'#6b4429',2) for x in(-.455,.455) for z in(-.265,.265)]
    m=B(); motif(m); p.joint(m,(0,-.075,0)); b.joint(p,(0,-.02,.66),1.0,rotm(-.42,0,0)); [b.ball((x,.0,.0),(.09,.07,.06),pied,2) for x in(-.27,.21)]; return b
# ---------- vivants ----------
VIVANTS=[]
def pix(p): return p[0]*U+W/2,M.YR-(p[1]*SE+p[2]*CE)*U
def vivant(k,x,y,s=1.0,flip=False,**plus):
    """Un animal ou un objet qu'on peut toucher : absent du décor, posé par l'app (calques de vivants.py). s = échelle, 1 = celle du calque."""
    VIVANTS.append(dict(k=k,x=round(float(x),1),y=round(float(y),1),s=round(float(s),3),**(dict(f=1) if flip else {}),**plus))
# ---------- rendu ----------
def plan():
    """--ids : au lieu du décor, une image où chaque objet a son numéro (rouge + vert), et la liste des objets : nom, pixel de leur pied."""
    m=bpy.data.materials.new('ids'); m.use_nodes=True; nt=m.node_tree; e=nt.nodes.new('ShaderNodeEmission'); a=nt.nodes.new('ShaderNodeObjectInfo'); nt.links.new(a.outputs['Color'],e.inputs[0]); nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0]); M.sc.view_layers[0].material_override=m; L=[]
    for o in M.sc.collection.objects:
        if o.type!='MESH': continue
        L.append((o.data.name.split('.')[0],*(round(float(v),1) for v in pix(o.location)),0 if o.location.length<1e-6 else 1)); n=len(L); o.color=(n%256/255,n//256/255,0,1)
    c=M.sc.cycles; c.samples=1; c.use_denoising=False; c.use_adaptive_sampling=False; c.pixel_filter_type='BOX'; c.max_bounces=0; M.sc.view_settings.view_transform='Raw'; M.sc.render.dither_intensity=0; M.sc.world=None; return L
def rendu(jour=True,sun=3.1,amb=.72,surfond=None):
    light(sc:=M.sc,sun,amb); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='VERTICAL'; c.ortho_scale=M.HPX/U; c.clip_end=900; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-E,0,0); o.location=w(W/2,M.YR)+150*np.array([0,-CE,SE]); sc.camera=o
    pct=int(opt('pct',100)); sc.render.resolution_x=W*2; sc.render.resolution_y=int(M.HPX)*2; sc.render.resolution_percentage=pct; sc.render.use_border=True; sc.render.use_crop_to_border=True; sc.cycles.samples=int(opt('spp',26)); sc.cycles.transparent_max_bounces=12; sc.render.border_min_x=0; sc.render.border_max_x=1
    ids=plan() if '--ids' in A else None
    if ids: sc.render.resolution_percentage=200
    n=int(opt('tranches',max(1,round(M.HPX/1220)))) if pct==100 else 1; ov=30; st=M.HPX/n; only=opt('seule',None); nom=['foret','mer','montagne','nuages'][M.i]; inf=[]
    for k in range(n):
        y0=max(0,int(k*st)-(ov if k else 0)); y1=int((k+1)*st) if k<n-1 else int(M.HPX); inf.append((y0,y1))
        if only is not None and str(k) not in only.split(','): continue
        sc.render.border_max_y=1-y0/int(M.HPX); sc.render.border_min_y=1-y1/int(M.HPX); f=f'{SORTIE}/{APP}/ids-{nom}-{k}.png' if ids else f'{SORTIE}/{APP}/{nom}-{k}.png' if pct==100 else f'{SORTIE}/{APP}/{nom}-apercu.png'; sc.render.filepath=f; t0=time.time(); bpy.ops.render.render(write_still=True); print(nom,k,round(time.time()-t0),'s',flush=True)
    if ids: json.dump(dict(top=M.TOP,bot=M.BOT,tranches=inf,objets=ids),open(f'{SORTIE}/{APP}/ids-{nom}.json','w')); return
    json.dump(dict(top=M.TOP,bot=M.BOT,bande=[M.top,M.bot],tranches=inf,ov=ov,vivants=VIVANTS),open(f'{SORTIE}/{APP}/{nom}.json','w'))
