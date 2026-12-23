"""Calques des animaux et objets qu'on peut toucher sur la carte : une image par pièce ou par pose, fond transparent, ombre à part.
python3 vivants.py [--dest=<src/screens/map/vivants de l'app>] [--seul=lapin,renard] [--spp=40]
Chaque image est décrite dans images.json : taille et point d'ancrage, en pixels de la carte (largeur 412). Les gestes sont dans src/screens/map/vie/."""
import sys; ARG=sys.argv[1:]; sys.argv=[sys.argv[0],'petits-malins']
from monde import *; import betes as A, objets_foret as OF, objets_mer as OM, objets_montagne as OT, objets_ciel as OC
from pate import *
opt=lambda k,d: next((a.split('=',1)[1] for a in ARG if a.startswith(f'--{k}=')),d); SORTIE='/tmp/vivants'; os.makedirs(SORTIE,exist_ok=True); DEST=opt('dest',None); SEUL=opt('seul',''); Z=3; FH=700; X0,Y0=206,420
M.sc=reset(); M.YR=FH/2; M.HPX=FH; EMI=material('emi',.5,.1,emit=1.0); GLOW=material('glow',.5,.2,emit=1.3); MAT=material('m',.7,.25)
def mouille():
    """Même matière, qui s'efface sous la ligne d'eau."""
    m=material('eau',.7,.25); nt=m.node_tree; g=nt.nodes.new('ShaderNodeNewGeometry'); s=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeMapRange'); nt.links.new(g.outputs['Position'],s.inputs[0]); nt.links.new(s.outputs[2],r.inputs['Value'])
    for k,v in(('From Min',-.22),('From Max',-.03),('To Min',.0),('To Max',1.)): r.inputs[k].default_value=v
    nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Alpha']); return m
EAU=mouille(); SOLS=dict(herbe='#7fc048',sable='#f6e2ae',eau='#2fa6dc',neige='#dfe8f4',nuage='#f3f1fb'); BR='#c99a6b','#ffc2b0','#f6e6ca'
E={}
def esp(k,s,sol=None,couches=None,poses=None,rz=0,z=0,ombre=True,face=None,**kw): E[k]=dict(s=s,sol=sol,couches=couches,poses=poses or {},rz=rz,z=z,ombre=ombre and sol,face=face,**kw)
un=lambda f:{'corps':f}
esp('lapin',1.5,'herbe',un(A.rabbit),dict(oreilles=lambda:A.rabbit(pose='oreilles')),-.25); esp('lapin2',1.4,'herbe',un(lambda:A.rabbit(*BR,-.12)),dict(oreilles=lambda:A.rabbit(*BR,-.12,'oreilles')),-.25)
esp('renard',1.5,'herbe',un(A.fox),dict(tete=lambda:A.fox('tete')),-.25); esp('herisson',1.7,'herbe',un(A.hedgehog),dict(boule=A.boule),-.25); esp('faon',1.5,'herbe',un(A.fawn),dict(broute=lambda:A.fawn(True)),-.25)
esp('ecureuil',1.5,'herbe',un(A.squirrel),dict(mange=lambda:A.squirrel('mange')),-.25); esp('chouette',1.15,'herbe',un(A.owl),dict(clin=lambda:A.owl('clin'),dort=lambda:A.owl('dort'),ailes=lambda:A.owl('ailes')),-.15,ombre=False)
PL_=rotm(0,-1.35,0)
esp('cane',1.35,'eau',un(A.duck),dict(plonge=lambda:B().joint(A.duck(),(.15,0,-.14),1,PL_)),.1,-.04); esp('caneton',.97,'eau',un(lambda:A.duck(adulte=False)),rz=.2,z=-.02); esp('grenouille',.92,'eau',un(A.frog),dict(gonfle=lambda:A.frog('gonfle')),.25,.02,mouille=False)
esp('porte',1.22,None,un(OF.porte_cabane)); esp('balancoire',1.22,None,un(OF.balancoire_),dict(ecureuil=lambda:OF.balancoire_().joint(A.squirrel(),(1.13,-.28,.62),.62,rotm(0,0,-.15))))
esp('crabe',1.4,'sable',un(A.crab),dict(pinces=lambda:A.crab('pinces'))); esp('baleine',1.12,'eau',dict(jet=A.jet_eau,corps=lambda:A.whale(False)),rz=-.62,z=-.17); esp('dauphin',1.32,'eau',dict(corps=lambda:A.dolphin(False),gerbe=A.gerbe_eau),rz=.1,z=-.02)
esp('tortue',1.7,'eau',un(A.turtle),dict(rentree=lambda:A.turtle('rentree')),.25,-.05); esp('poulpe',1.35,'eau',un(A.octopus),z=-.02); esp('mouette',1.15,'eau',un(A.gull),dict(bas=lambda:A.gull(-.22),haut=lambda:A.gull(.12)),1.05,1.1)
for i,(a,b_) in enumerate((('#ff8a1f','#ffffff'),('#ffd23a','#46b3ff'),('#ff6f91','#ffe37a'),('#7d8bff','#ffffff'))): esp(f'poisson{i}',1.15,'eau',un(lambda a=a,b_=b_:A.fish(a,b_)),z=.01)
for i,(q,rz) in enumerate(((('#ffffff','#ff5a5f','#e8433f'),.15),(('#fff2c9','#46b3ff','#3d8fe8'),-.2))): esp(f'voilier{i}',1.0,'eau',un(lambda q=q:OM.boat(*q)),dict(vent=lambda q=q:OM.boat(*q,vent=.22)),rz)
esp('pirate',1.12,'eau',un(OM.pirate),rz=.12,z=-.02); esp('coffre',1.35,'sable',un(OM.chest),dict(ferme=lambda:OM.chest(True)))
for i in(0,1): esp(f'vache{i}',1.25,'herbe',dict(corps=lambda i=i:A.cow(i,False),cloche=A.cloche_vache),dict(broute=lambda i=i:A.cow(i,True,True)))
esp('mouton',1.5,'herbe',un(A.sheep),dict(broute=lambda:A.sheep(broute=True))); esp('bouquetin',1.32,'herbe',un(A.ibex)); esp('marmotte',1.55,'herbe',un(A.marmot),dict(bras=lambda:A.marmot('bras'))); esp('aigle',1.5,'neige',un(A.eagle),dict(bas=lambda:A.eagle(-.42),haut=lambda:A.eagle(.30)),1.05,1.0)
esp('bonhomme',1.2,'neige',dict(corps=lambda:A.snowman(('corps',)),tete=lambda:A.snowman(('tete',)),chapeau=lambda:A.snowman(('chapeau',)))); esp('chalet',1.12,None,un(OT.porte_chalet)); esp('refuge',.98,None,un(lambda:OT.porte_chalet(True)))
esp('luge',1.35,'neige',un(OT.sled),dict(lapin=lambda:OT.sled().joint(A.rabbit(),(.06,0,.19),.80,rotm(0,0,-.75))),.62)
for i,c in enumerate(('#46a6ff','#ff6b6b','#ffb02e')): esp(f'oiseau{i}',1.35,None,un(lambda c=c:A.bird(c)),dict(bas=lambda c=c:A.bird(c,'bas')),face=(0,.3))
esp('licorne',1.5,'nuage',un(A.unicorn),rz=.1)
for i,(c,p) in enumerate(((('#ff5a5f','#ffd23a','#ff8a3d','#ffffff'),A.rabbit),(('#46b3ff','#ffffff','#7a6bff','#ffffff'),lambda:A.rabbit(*BR)),(('#ff9fc4','#fff0c0','#ff7fb0','#fff0c0'),A.marmot))):
    esp(f'ballon{i}',1.0,None,dict(corps=lambda c=c:OC.balloon(c),passager=lambda p=p:B().joint(p(),(0,-.02,.20),.52)),{f'tour{t}':(lambda c=c,t=t:OC.balloon(c,tour=t)) for t in(1,2,3)},face=(0,.55),cache=dict(passager='corps'))
esp('avion',1.05,None,un(OC.plane),face=(-.12,.45)); esp('fusee',1.12,None,un(OC.rocket),face=(.5,1.)); esp('cerfvolant',1.0,None,dict(queue=lambda:OC.kite(('queue',)),voile=lambda:OC.kite(('voile',))),face=(.25,1.)); esp('lune',1.05,None,un(OC.moon),dict(oeil=lambda:OC.moon(True)),face=(.12,1.))
esp('soleil',1.05,None,dict(rayons=lambda:OC.sun()[1],corps=lambda:OC.sun()[0]),emi=('rayons',),face=(0,1.)); esp('nuagesoleil',1.12,None,un(lambda:OC.cloud(31,12,'#eedac7','#e2a983')))
# accessoires des gestes, vus de face
def bouffee(seed=0): return OC.cloud(seed,7,'#ffffff','#dfe6f0')
def goutte(): b=B(); b.tube([(0,0,-.16),(0,0,-.12),(0,0,-.02),(0,0,.10),(0,0,.20)],[.02,.09,.115,.055,.004],'#bfeaff',18); b.ball((-.035,-.10,-.05),(.022,.01,.035),'#ffffff',2); return b
def note(): b=B(); [b.ball((x,0,z),(.085,.06,.065),'#5a4bd6',3,rotm(0,-.4,0)) for x,z in((-.15,-.17),(.15,-.12))]; [b.tube([(x+.07,0,z),(x+.07,0,z+.38)],.020,'#5a4bd6',7) for x,z in((-.15,-.17),(.15,-.12))]; b.tube([(-.08,0,.20),(.22,0,.25)],.036,'#5a4bd6',7); return b
def coeur(): P=Pate(); P.deux(lambda s:P.add(cap((s*.085,0,.06),(0,0,-.12),.105,.030),'#ff5a7d',.03)); b=P.maille(.012,0); b.ball((-.10,-.095,.09),(.03,.012,.022),'#ffffff',2); return b
def piece(): b=B(); b.ball((0,0,0),(.15,.035,.15),'#ffc92e',3); b.tube([(math.cos(a)*.13,-.02,math.sin(a)*.13) for a in np.linspace(0,6.29,30)],.022,'#f0a81c',7); return b
def gland(): b=B(); b.ball((0,0,-.03),(.085,.08,.105),'#c98a4a',3); b.ball((0,0,.055),(.10,.095,.05),'#7a4c2a',3); b.tube([(0,0,.09),(.015,0,.15)],.012,'#5a3622',5); return b
def caillou(): b=OF.rock(5,False,'#a9a6a6'); return B().joint(b,(0,0,0),.30)
def trou(): b=B(); b.ball((0,0,.0),(.42,.30,.06),'#a9804f',3); b.ball((0,-.02,.045),(.31,.20,.02),'#3a2416',3); return b
def mur_trou(): b=B(); [b.ball((x,-.24-.05*math.cos(x*4),.03),(.11,.08,.075),mix('#a9804f','#c79a63',abs(x)*2),3) for x in np.linspace(-.34,.34,7)]; return b
def renard_pirate():
    b=A.fox(); b.tube([(.0,.03,.80),(.0,.03,.83)],[.30,.29],'#2f3760',26); b.ball((0,.03,.86),(.20,.17,.12),'#2f3760',3); b.ball((0,-.13,.90),(.06,.02,.05),'#ffffff',2); return b
P1=dict(goutte=(goutte,1.),etoile=(lambda:OC.star(),.42),note=(note,.8),coeur=(coeur,.9),piece=(piece,.7),fumee=(bouffee,.42),boulet=(lambda:B().ball((0,0,0),.12,'#3a3f4d',3),1.),gland=(gland,.9),fleur=(lambda:OF.flower('#ff78ab',petals=5),1.7),buisson=(lambda:OF.bush(1),1.9),caillou=(caillou,1.2),trou=(trou,1.45),bordtrou=(mur_trou,1.45),renardpirate=(renard_pirate,.8),lapinporte=(lambda:A.rabbit(),.66),gerbe=(A.gerbe_eau,1.2))
for k,(f,s) in P1.items(): esp(k,s,None,un(f),face=(0,1.) if k in('goutte','etoile','note','coeur','piece','fumee','boulet','gland') else None,rz=.0)
# ───────── rendu
light(M.sc,3.1,.72); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='VERTICAL'; c.ortho_scale=FH/U; c.clip_end=900; o=bpy.data.objects.new('c',c); M.sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-math.radians(48),0,0); o.location=w(W/2,M.YR)+150*np.array([0,-CE,SE]); M.sc.camera=o
R_=M.sc.render; R_.film_transparent=True; R_.image_settings.color_mode='RGBA'; R_.resolution_x,R_.resolution_y=W*Z,FH*Z; R_.use_border=R_.use_crop_to_border=True; M.sc.cycles.samples=int(opt('spp',40)); M.sc.cycles.transparent_max_bounces=12
sol=put(B().add([(-9,-14,0),(9,-14,0),(9,14,0),(-9,14,0)],[(0,1,2,3)],lin('#ffffff')).mesh('sol',material('sol',.9,.1))); att=put(B().add([(-9,-14,0),(9,-14,0),(9,14,0),(-9,14,0)],[(0,1,2,3)],lin('#a9b48f')).mesh('att',material('att',.9,.1))); att.is_shadow_catcher=True; sol.visible_camera=False
def pose(q,e,nom):
    g=q if isinstance(q,tuple) else (q,); L=[]
    for i,b in enumerate(g):
        m=b.mesh('o',(EMI if nom in e.get('emi',()) else GLOW) if i or nom in e.get('emi',()) else (EAU if e['sol']=='eau' and e.get('mouille',True) and e['z']<.5 else FEUILLE if nom=='corps' and e.get('feuille') else MAT))
        if e['face']:
            from mathutils import Matrix
            t,inc=e['face']; o=put(m,(0,0,0)); s=e['s']; o.matrix_world=Matrix.Translation(Vector(w(X0,Y0)))@Matrix.Rotation(-math.radians(48)*inc,4,'X')@Matrix.Rotation(t,4,'Y')@Matrix.Diagonal((s,s,s,1))
        else: o=put(m,w(X0,Y0,e['z']),e['s'],e['rz'])
        L.append(o)
    return L
FEUILLE=material('leaf',.62,.18); E['buisson']['feuille']=True
INFO=json.load(open(f'{SORTIE}/images.json')) if os.path.exists(f'{SORTIE}/images.json') else {}
def boite(L):
    P=np.concatenate([np.array([o.matrix_world@v.co for v in o.data.vertices]) for o in L]); x=P[:,0]*U+W/2; y=M.YR-(P[:,1]*SE+P[:,2]*CE)*U; return x.min()-6,x.max()+6,y.min()-6,y.max()+6
def cliche(nom,bx,ombre=False):
    a,b,c_,d=max(0,bx[0]),min(W,bx[1]),max(0,bx[2]),min(FH,bx[3]); R_.border_min_x,R_.border_max_x=a/W,b/W; R_.border_min_y,R_.border_max_y=1-d/FH,1-c_/FH; f=f'{SORTIE}/{nom}.png'; R_.filepath=f; bpy.ops.render.render(write_still=True); im=cv2.imread(f,-1); al=im[...,3].astype(float); t0=14 if ombre else 5; im[...,3]=np.clip((al-t0)/(255-t0)*255,0,255)
    ys,xs=np.where(im[...,3]>3); t=ys.min(),ys.max()+1,xs.min(),xs.max()+1; u=(b-a)/im.shape[1]; im=im[t[0]:t[1],t[2]:t[3]]; cv2.imwrite(f,im); INFO[nom]=[round((t[3]-t[2])*u,1),round((t[1]-t[0])*u,1),round(X0-a-t[2]*u,1),round(Y0-c_-t[0]*u,1)]
veut=set(filter(None,SEUL.split(',')))
for k,e in E.items():
    if veut and k not in veut: continue
    t0=time.time(); col=lin(SOLS[e['sol']]) if e['sol'] else None; sol.hide_render=col is None; att.hide_render=True
    zz=-.03 if e['sol']=='eau' and e['z']<.5 else 0.0; sol.location=att.location=(0,0,zz)
    if col is not None: at=sol.data.color_attributes['Col']; at.data.foreach_set('color',np.tile(np.r_[col,1.],len(at.data)).astype('f'))
    for n,f in [] if '--ombres' in ARG else list(e['couches'].items())+list(e['poses'].items()):
        L=pose(f(),e,n); H=pose(e['couches'][e['cache'][n]](),e,'corps') if n in e.get('cache',{}) else []
        for o in H: o.is_holdout=True
        bpy.context.view_layer.update(); cliche(f'{k}-{n}',boite(L)); [bpy.data.objects.remove(o) for o in L+H]
    if e['ombre']:
        L=sum([pose(f(),dict(e,mouille=False),n) for n,f in e['couches'].items()],[]); bpy.context.view_layer.update(); bx=boite(L)
        for o in L: o.visible_camera=False
        att.hide_render=False; sol.hide_render=True; g=90 if e['z']>.5 else 64; cadre=lambda bx:(bx[0]-6,bx[1]+g,bx[2]-6,bx[3]+g+60*(e['z']>.5)); cliche(f'{k}-ombre',cadre(bx),True)
        # animal retourné : la lumière vient toujours du même côté, son ombre n'est donc pas l'image en miroir
        from mathutils import Matrix
        p=Vector(w(X0,Y0)); mir=Matrix.Translation(p)@Matrix.Diagonal((-1,1,1,1))@Matrix.Translation(-p)
        for o in L: o.matrix_world=mir@o.matrix_world
        bpy.context.view_layer.update(); cliche(f'{k}-ombref',cadre(boite(L)),True); [bpy.data.objects.remove(o) for o in L]
    json.dump(INFO,open(f'{SORTIE}/images.json','w'),indent=0); print(k,round(time.time()-t0,1),'s',flush=True)
if DEST:
    from PIL import Image
    os.makedirs(DEST,exist_ok=True); T=0
    for n in INFO: f=f'{DEST}/{n}.webp'; Image.open(f'{SORTIE}/{n}.png').save(f,quality=82,method=6,alpha_quality=90); T+=os.path.getsize(f)
    json.dump(INFO,open(f'{DEST}/images.json','w'),separators=(',',':')); print(len(INFO),'images',T//1024,'Ko')
