"""Le jardin du hub : un décor vide, et chaque objet-jeu en image détachée (fond transparent, ombre comprise).
python3 jardin.py --sortie=/tmp/jardin [--pct=50] [--spp=20] [--seul=decor,robot]  → decor.png, <objet>.png, jardin.json"""
import sys; sys.argv.insert(1,'petits-malins')
import formes; import monde; from monde import *; import objets_jardin as J
ouvre(0); M.LISSE=material('lisse',.34,.42); FH=900; M.TOP,M.BOT=0,FH; M.HPX=FH; M.YR=FH/2; M.ND=np.array([[-999.,-999.]])
K=np.array([(296,-60),(296,60),(270,190),(205,300),(196,390),(214,500),(222,590),(206,700)],float)   # chemin : de la sortie au potager
def spline(P,n=60):
    o=[]; Q=np.r_[[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]
    for i in range(1,len(Q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=Q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    return np.concatenate(o)
M.S=spline(K)
LIEUX=dict(cabane=(104,290),enseigne=(74,358),carte=(332,222),est=(318,408),ouest=(88,500),centre=(214,540),sudouest=(92,628),sudest=(322,642),est2=(314,542))   # est2 : juste devant le robot, dont l'ombre passe derrière la feuille
POT=dict(x0=30,x1=382,y0=704,y1=806,cols=10,rangs=4)
TROUS=[(POT['x0']+20+(POT['x1']-POT['x0']-40)*((k//5%2)*5+k%5)/9,POT['y0']+17+(POT['y1']-POT['y0']-37)*(k//10)/3) for k in range(40)]   # 8 séries de 5, deux par rang
OBJ={
 'cabane':(house,'cabane',1.10),'carte':(J.carte,'carte',1.06),'maze':(J.labyrinthe,'est',.88),'tictactoe':(J.morpion,'est',.92),'coloring':(J.chevalet,'ouest',1.12),'drawing':(J.dessin,'est2',.98),'hangman':(J.pendu,'ouest',1.12),'robot':(J.robot,'centre',1.15),
 'memory':(J.memory,'sudouest',1.02),'code-breaker':(J.coffre,'sudouest',1.05),'order':(J.ranger,'sudest',1.08),'guess-number':(J.devine,'sudest',1.08),'words':(J.ardoise,'enseigne',.95),'reading':(J.livre,'enseigne',.92)}
seul=opt('seul',''); seul=seul.split(',') if seul else None; veut=lambda n:seul is None or n in seul
SOL=[]
def pose(parts,x,y,s,groupe,rz=0,z=0):
    parts=parts if isinstance(parts,tuple) else (parts,)
    for k,q in enumerate(parts):
        mat=M.MAT if k==0 else M.GLOW
        if isinstance(q,tuple): mat=getattr(M,q[0]); q=q[1]
        if isinstance(q,B): q=q.mesh('o',mat)
        else: q.materials.append(mat)
        groupe.append(put(q,w(x,y,z),s,rz))
DECOR=[]
def decor():
    avant=set(bpy.data.objects); P,F=grille(-40,W+40,-20,FH+60); zf=lambda P:.02*nz(np.atleast_2d(P),.02,3)
    pal=[(0,'#9fd960'),(.5,'#92d054'),(1,'#7fc247')]; gc=lambda P:rampe(np.clip(np.atleast_2d(P)[:,1]/FH,0,1),pal)*(1+.14*nz(P,.011,8,3)+.06*nz(P,.05,21,2))[:,None]
    nappe(P,F,zf(P),gc(P),M.GR,'sol'); dans=lambda P,m=0:(P[:,0]>POT['x0']-m)&(P[:,0]<POT['x1']+m)&(P[:,1]>POT['y0']-m)&(P[:,1]<POT['y1']+m)
    herbe(9000,0,FH+30,lambda P:(nz(P,.022,14,2)>-.05)&~dans(P,12),gc,zf)
    ruban(zf,M.PA,'#f4dfae','#d2ab68',garde=lambda P:P[:,1]<POT['y0']-4,larg=17,ep=.05); RK=[rock(k,False,t).mesh('p',M.MAT) for k,t in((21,'#cfc6b4'),(22,'#bdb6a8'),(23,'#ddd2bb'))]; bordures(RK,zf,lambda P:P[:,1]<POT['y0']-14,dens=.3)
    # potager : terre et cadre de bois
    x0,x1,y0,y1=[POT[k] for k in('x0','x1','y0','y1')]; Q,G=grille(x0,x1,y0-4,y1+4,2.5); sil=.10+.035*np.cos((Q[:,1]-TROUS[0][1])/(TROUS[10][1]-TROUS[0][1])*2*math.pi)+.02*nz(Q,.09,5,3); nappe(Q,G,sil,mix('#6f4529','#94623c',0)[None]*(1+.5*(sil-.10)[:,None]*9+.16*nz(Q,.12,6,3)[:,None]),M.GR,'terre')
    b=B(); [b.ball(w(x,y+2,.12),(.17,.15,.06),'#a8764a',3,bump=.12,seed=k) for k,(x,y) in enumerate(TROUS)]; put(b.mesh('buttes',M.GR))
    b=B(); m=np.random.default_rng(3); [b.ball(w(m.uniform(x0+4,x1-4),m.uniform(y0+2,y1-2),.11),m.uniform(.018,.045),['#6b4328','#a06c42','#8a5834'][q%3],2) for q in range(260)]; put(b.mesh('mottes',M.GR))
    b=B(); a,c=w(x0,y0),w(x1,y1); Lx,Ly=c[0]-a[0],a[1]-c[1]
    for y in(a[1]+.1,c[1]-.1): b.box(((a[0]+c[0])/2,y,.08),(Lx+.42,.16,.26),'#c58a50',r=.05,jit=.14)
    for x in(a[0]-.1,c[0]+.1): b.box((x,(a[1]+c[1])/2,.08),(.16,Ly+.2,.26),'#b97b45',r=.05,jit=.14)
    put(b.mesh('cadre',M.MAT))
    pris.clear(); pris.extend([(x,y-18,64) for k,(x,y) in LIEUX.items() if k not in('centre','est2')]); pris.extend([(104,220,74),(104,150,80),(214,525,46)]); pris.extend([(x,755,62) for x in range(40,400,45)])
    def seme(L,n,rad,s0,s1,cond,rz=6.28):
        c=0
        for _ in range(n*80):
            if c>=n: break
            x,y,s=r.uniform(-15,W+15),r.uniform(-10,FH+34),r.uniform(s0,s1)
            if not cond(x,y) or any((x-a)**2+(y-b)**2<(q+rad*s)**2 for a,b,q in pris) or dmin([[x,y]],M.S)[0]<20+rad*s: continue
            pris.append((x,y,rad*s)); put(L[r.integers(len(L))],w(x,y),s,r.random()*rz); c+=1
    pris.extend([(384,858,30),(58,852,42)]); bord=lambda x:min(x,W-x); ar=[tree(k,s).mesh('a',M.LEAF) for k,s in(('oak',1),('pink',5),('lime',8),('pink',6))]
    for k,x,y,s in((1,206,92,1.5),(0,150,46,1.55),(3,378,96,1.45),(2,24,96,1.5),(0,60,20,1.5),(2,246,20,1.3),(0,392,30,1.6)): put(ar[k],w(x,y),s,x); pris.append((x,y-20,36))
    seme([bush(1).mesh('b',M.LEAF),bush(2).mesh('b',M.LEAF),bush(3,'#e8303a').mesh('b',M.LEAF)],15,17,1,1.35,lambda x,y:bord(x)<26 or y<150 or y>842)
    seme([mushroom(1).mesh('m',M.MAT)],4,10,1.1,1.4,lambda x,y:bord(x)<120 and y>330); seme([rock(1).mesh('r',M.MAT),rock(2).mesh('r',M.MAT)],6,44,.16,.28,lambda x,y:y>300)
    seme([flower(c_,petals=p).mesh('f',M.MAT) for c_,p in(('#ffffff',6),('#fff1a8',6))],34,8,.9,1.2,lambda x,y:y>150)
    met=lambda f,x,y,s,a:put(f.mesh('x',M.MAT),w(x,y),s,a); met(hedgehog(),384,868,1.5,-.4); met(J.arrosoir(),62,868,1.25,.25)
    DECOR.extend(set(bpy.data.objects)-avant)
def camera(pct):
    light(M.sc,3.1,.74); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='VERTICAL'; c.ortho_scale=FH/U; c.clip_end=900; o=bpy.data.objects.new('c',c); M.sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-E,0,0); o.location=w(W/2,M.YR)+150*np.array([0,-CE,SE]); M.sc.camera=o; M.sc.render.resolution_percentage=pct; M.sc.cycles.samples=int(opt('spp',24))
if veut('decor'): decor()
camera(int(opt('pct',100))); os.makedirs(SORTIE,exist_ok=True); R_=M.sc.render
if veut('decor'): R_.resolution_x,R_.resolution_y=W*2,FH*2; R_.filepath=f'{SORTIE}/decor.png'; bpy.ops.render.render(write_still=True)
for o in DECOR: bpy.data.objects.remove(o)
# ---------- objets détachés ----------
att=B().add([(-9,-14,0),(9,-14,0),(9,14,0),(-9,14,0)],[(0,1,2,3)],lin('#a9b48f')); att=put(att.mesh('ombre',M.GR)); att.is_shadow_catcher=True
R_.film_transparent=True; R_.image_settings.color_mode='RGBA'; R_.use_border=True; R_.use_crop_to_border=True; Z=4; R_.resolution_x,R_.resolution_y=W*Z,FH*Z
f=f'{SORTIE}/jardin.json'; info=json.load(open(f)) if os.path.exists(f) else dict(objets={}); info.update(largeur=W,hauteur=FH,lieux=LIEUX,trous=[[round(a,1),round(b,1)] for a,b in TROUS],potager=POT)
def detache(nom,parts,x,y,s,g=(95,185,125,45),rz=0):
    grp=[]; pose(parts,x,y,s,grp,rz); X0,X1,Y0,Y1=max(0,x-g[0]),min(W,x+g[2]),max(0,y-g[1]),min(FH,y+g[3]); R_.border_min_x,R_.border_max_x=X0/W,X1/W; R_.border_min_y,R_.border_max_y=1-Y1/FH,1-Y0/FH; R_.filepath=f'{SORTIE}/{nom}.png'; bpy.ops.render.render(write_still=True)
    im=cv2.imread(R_.filepath,-1); al=im[...,3].astype(float); im[...,3]=np.clip((al-14)/(255-14)*255,0,255); a=im[...,3]>3; ys,xs=np.where(a); u=(X1-X0)/im.shape[1]; t=ys.min(),ys.max()+1,xs.min(),xs.max()+1; cv2.imwrite(R_.filepath,im[t[0]:t[1],t[2]:t[3]])
    info['objets'][nom]=dict(w=round((t[3]-t[2])*u,1),h=round((t[1]-t[0])*u,1),ax=round(x-X0-t[2]*u,1),ay=round(y-Y0-t[0]*u,1)); ys,xs=np.where(al>215); info['objets'][nom]['corps']=[round(v,1) for v in(xs.min()*u+X0-x,ys.min()*u+Y0-y,(xs.max()-xs.min())*u,(ys.max()-ys.min())*u)]; [bpy.data.objects.remove(o) for o in grp]
for n,(fn,l,s) in OBJ.items():
    if not veut(n): continue
    p=fn(); x,y=(140,500); detache(n,p,x,y,s,(139,260,265,95))
    if n in('coloring','drawing'):
        c=[np.array(q)*s for q in p[0].toile]; px=[(q[0]*U,-(q[1]*SE+q[2]*CE)*U) for q in c]; info['objets'][n]['toile']=[round(v,1) for v in(px[0][0],px[0][1],px[1][0]-px[0][0],px[3][1]-px[0][1])]
FL=[J.plante(k) for k in range(8)]
for n,p in [(f'fleur-{i}',q) for i,q in enumerate(FL)]+[('pousse',J.pousse()),('refermee',J.refermee())]+[(f'bouton-{i}',J.bouton(i)) for i in range(8)]:
    if veut(n) or veut('fleurs'): detache(n,p,206,450,2.15,(50,70,70,35))
def tas(L):
    b=B()
    for q,x,y,s in L: b.add(np.concatenate(q.v)*s+np.array([x,y,0]),q.f,np.concatenate(q.c),np.concatenate(q.n) if any(np.any(k) for k in q.n) else None)
    return b
for n,L in(('vide-0',[(bush(3,'#e8303a'),-.25,.1,1.7),(mushroom(1),.62,-.25,1.5),(mushroom(2),.92,-.05,1.0)]),('vide-1',[(rock(2),.1,.1,.62),(fern(1),-.6,-.1,1.4),(flower('#ffffff'),.55,-.45,1.5),(flower('#ffffff'),.8,-.3,1.3)]),('vide-2',[(log(),0,.1,1.5),(mushroom(2),-.75,-.35,1.2),(bush(1),.75,-.1,1.0)])):
    if veut(n) or veut('vides'): detache(n,(tas(L),),206,450,1.0,(140,140,170,70))
json.dump(info,open(f,'w'),indent=1)
