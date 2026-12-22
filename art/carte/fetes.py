"""Décors 3D des fêtes de fin de niveau (Petits Lecteurs) : mêmes mondes, sans les animaux qui y jouent un rôle.
python3 fetes.py <foret|mer|montagne|nuages> --sortie=<dossier> [--devant=1 : sur fond transparent, les nuages du premier plan (nuages) ; pour foret : 1 houppier du chêne, 2 buisson, 3 petit nuage]"""
import sys; NOM=sys.argv[1]; sys.argv[1]='petits-malins'
import monde; from monde import *; import objets_mer as OM,objets_montagne as OT,objets_ciel as OC
i={'foret':0,'mer':1,'montagne':2,'nuages':3}[NOM]; ouvre(i); FH=900; M.TOP,M.BOT=0,FH; M.HPX=FH; M.YR=FH/2; M.S=np.array([[-999.,-999.]]); M.ND=M.S; M.EAU=mat_eau(); pris.clear()
bord=lambda x:min(x,W-x)
def met(f,x,y,s=1,rz=0,z=0,flip=False):
    for k,q in enumerate(f if isinstance(f,tuple) else (f,)): put(q if not isinstance(q,B) else q.mesh('o',M.MAT if k==0 else M.GLOW),w(x,y,z),s,rz,flip=flip)
def seme(L,n,rad,s0,s1,cond,z=lambda x,y:0,rz=6.28,essais=60):
    c=0
    for _ in range(n*essais):
        if c>=n: break
        x,y,s=r.uniform(-15,W+15),r.uniform(-10,FH+30),r.uniform(s0,s1)
        if not cond(x,y) or any((x-a)**2+(y-b)**2<(q+rad*s)**2 for a,b,q in pris): continue
        pris.append((x,y,rad*s)); met(L[r.integers(len(L))],x,y,s,r.random()*rz,z(x,y)); c+=1
g=lambda x,y:bord(x)<34+58*abs(y/FH-.45)**1.2*2 or y>FH-120   # cadre : les côtés et le bas
P,F=grille(-40,W+40,-20,FH+60)
DEV=int(opt('devant',0))
if NOM=='foret' and DEV:   # sprites : 1 = houppier du chêne, 2 = buisson, 3 = petit nuage (se poser dessus)
    from kit import B as _B; h=_B()
    if DEV==1: h.leafy([((-.54,0,.32),.52),((.56,0,.32),.50),((0,.1,.80),.72),((-.46,-.12,1.06),.46),((.48,-.12,1.10),.42)],.105,'#3f9440','#a4e060',1.3,hi='#cdf08a'); [h.ball(p,.045,'#e8303a',2) for p in((-.72,-.50,.52),(.30,-.62,.78),(.78,-.42,.55),(-.2,-.6,1.25),(.1,-.75,.45))]
    met((h if DEV==1 else bush(3,'#e8303a',('#3f9440','#a4e060')) if DEV==2 else OC.cloud(61,13,'#ffffff','#c3cdea',.35)).mesh('b',M.LEAF if DEV<3 else M.GR),W/2,FH/2+90,{1:3.7,2:6.8,3:4.0}[DEV]); M.sc.render.film_transparent=True; M.sc.render.image_settings.color_mode='RGBA'
elif NOM=='foret':
    c=rampe(np.clip(P[:,1]/FH,0,1),[(0,'#a6da62'),(1,'#7fc247')])*(1+.18*nz(P,.011,8,3)+.08*nz(P,.05,21,2))[:,None]; nappe(P,F,.02*nz(P,.02,3),c,M.GR,'sol'); herbe(9000,0,FH+30,lambda P:nz(P,.022,14,2)>-.05,lambda P:rampe(np.clip(P[:,1]/FH,0,1),[(0,'#a6da62'),(1,'#7fc247')]),lambda P:np.zeros(len(P)))
    pris.append((84,470,120)); seme([pine(k,tone=t).mesh('p',M.LEAF) for k,t in((1,0),(2,1),(3,0))],16,24,1.1,1.5,lambda x,y:y<150+40*(bord(x)<70)); seme([tree(k,s).mesh('a',M.LEAF) for k,s in(('oak',1),('pink',5),('lime',8),('deep',10))],9,34,1.2,1.7,lambda x,y:120<y<330 and (bord(x)<60 or y<230)); seme([tree(k,s).mesh('a',M.LEAF) for k,s in(('pink',5),('lime',8))],2,34,1.2,1.4,lambda x,y:x>W-10 and 330<y<560)
    seme([bush(1).mesh('b',M.LEAF),bush(3,'#e8303a').mesh('b',M.LEAF)],9,19,1,1.4,lambda x,y:y>FH-90 or (x>W-26 and y>420)); seme([mushroom(1).mesh('m',M.MAT)],4,10,1.4,1.9,lambda x,y:y>FH-130 and bord(x)<110); seme([flower(c_,petals=p).mesh('f',M.MAT) for c_,p in(('#ffffff',6),('#ff78ab',5),('#a87bf0',5),('#5fa8ff',5))]+[tulip('#ffc629').mesh('f',M.MAT)],60,7,1.3,1.9,lambda x,y:y>FH-170 or (y>300 and bord(x)<60))
elif NOM=='mer':
    BY=FH-92; dl=P[:,1]-(BY+14*np.sin(P[:,0]/70)); monde.bande_mer=lambda:(-FH*2.2,FH*1.0); mer(P,F,dl); nappe(P,F,zsable(P,dl),rampe(np.clip(dl/26,0,1),[(0,'#edd09a'),(.35,'#f4dca4'),(1,'#fbeab9')])*(1+.06*nz(P,.05,5,3))[:,None],M.GR,'sable',garde=dl>-24)
    for f,x,y,s,a in((OM.palm(1),14,890,1.15,.2),(OM.palm(2),404,884,1.1,-.4),(OM.sandcastle(),318,888,1.0,0),(OM.starfish(),92,884,1.5,0),(OM.boat(),62,210,1.35,.15),(OM.turtle(),350,250,1.5,.3)): met(f,x,y,s,a,.1 if y>800 else -.05); pris.append((x,y-14,52 if y<800 else 30))
    seme([OM.coral(k).mesh('c',M.MAT) for k in range(3)],7,26,1.4,1.8,lambda x,y:bord(x)<40 and 60<y<BY-60,lambda x,y:-.55); seme([OM.fish(a,b).mesh('f',M.MAT) for a,b in(('#ff8a1f','#ffffff'),('#ffd23a','#46b3ff'))],12,16,1,1.5,lambda x,y:y<360 or (bord(x)<40 and y<BY-50),lambda x,y:-.2,.6); seme([OM.gull().mesh('g',M.MAT)],4,30,1.2,1.4,lambda x,y:y<330,lambda x,y:1.0,.7); seme([OM.shell().mesh('s',M.MAT)],6,9,1.3,1.7,lambda x,y:y>FH-50,lambda x,y:.12)
elif NOM=='montagne':
    v=smooth(330,470,P[:,1]+30*nz(P,.012,3,3)); c=lin('#d3dfee')*(1-v[:,None])+rampe(np.clip((P[:,1]-380)/500,0,1),[(0,'#a6d864'),(1,'#7fc247')])*v[:,None]; nappe(P,F,.03*nz(P,.014,3),c*(1+.07*nz(P,.03,8,3))[:,None],M.GR,'sol'); herbe(9000,420,FH+30,lambda P:P[:,1]>455,lambda P:np.tile(lin('#8ccb50'),(len(P),1)),lambda P:np.zeros(len(P)))
    for f,x,y,s,a in((OT.snowman(),344,250,1.35,-.2),(OT.plankhouse(),70,300,1.05,.0)): met(f,x,y,s,a); pris.append((x,y-20,50))
    seme([pine(k,True).mesh('p',M.LEAF) for k in(5,6)],18,26,1.1,1.6,lambda x,y:(bord(x)<60 or y<150) and y<390); seme([pine(k,tone=t).mesh('p',M.LEAF) for k,t in((1,0),(2,1))],6,26,1.1,1.5,lambda x,y:bord(x)<14 and 440<y<760); seme([rock(k).mesh('r',M.MAT) for k in(1,2)],5,40,.2,.36,lambda x,y:y>FH-100 and bord(x)<130); seme([flower(c_,petals=5).mesh('f',M.MAT) for c_ in('#5f7dff','#ff78ab','#ffffff')],50,7,1.3,1.8,lambda x,y:y>FH-130 or (y>470 and bord(x)<50))
else:
    C=lambda k,n=9:OC.cloud(k,n,'#eef2fb','#c3cdea')
    def ciel(f,x,y,s,tilt=0,incl=1.):
        for k,q in enumerate(f if isinstance(f,tuple) else (f,)): face(q.mesh('o',M.MAT if k==0 else M.GLOW),x,y,s,tilt,0,0,False,incl)
    if not DEV:
        nappe(P,F,np.zeros(len(P)),rampe(np.clip(P[:,1]/FH,0,1),[(0,'#7f8fe8'),(.35,'#a9b6f6'),(.62,'#ffc6d8'),(1,'#ffe0bd')]),mat_ciel(),'ciel',loin=80)
        ciel(OC.moon(),72,130,1.05,.15); ciel(OC.star(face=True),344,96,.9,.2); [ciel(OC.star(),x,y,.3,a) for x,y,a in((190,60,.3),(262,150,.8),(24,240,.1),(388,230,.5),(150,200,.9),(300,40,.2),(210,280,.6))]
        pris.extend([(72,130,60),(344,96,40)]); seme([C(k,7).mesh('n',M.GR) for k in range(4)],9,40,.6,.95,lambda x,y:bord(x)<40 and y<700,rz=.2)
    L=[C(60+k,12).mesh('n',M.GR) for k in range(5)]; [met(L[(k+j)%5],x+r.normal()*8,FH-(96 if DEV else 128)+j*30,1.4+.2*r.random(),0,-.2) for j in range(5) for k,x in enumerate(np.arange(-20+j*20,450,62))]
    if DEV: M.sc.render.film_transparent=True; M.sc.render.image_settings.color_mode='RGBA'
M.i=i; import types
def sortie():
    light(M.sc,3.1,.74); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='VERTICAL'; c.ortho_scale=FH/U; c.clip_end=900; o=bpy.data.objects.new('c',c); M.sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-E,0,0); o.location=w(W/2,M.YR)+150*np.array([0,-CE,SE]); M.sc.camera=o
    M.sc.render.resolution_x=W*2; M.sc.render.resolution_y=FH*2; M.sc.render.resolution_percentage=int(opt('pct',100)); M.sc.cycles.samples=int(opt('spp',18)); M.sc.render.filepath=f'{SORTIE}/fete-{NOM}{f'-devant{DEV}' if DEV else ''}.png'; bpy.ops.render.render(write_still=True)
sortie()
