"""Fonds d'écran des quatre mondes (hub, profils, parties, fin de niveau) : un paysage calme au centre, garni sur les bords.
python3 fonds.py <foret|mer|montagne|nuages> --sortie=<dossier>"""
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
if NOM=='foret':
    c=rampe(np.clip(P[:,1]/FH,0,1),[(0,'#a6da62'),(1,'#7fc247')])*(1+.18*nz(P,.011,8,3)+.08*nz(P,.05,21,2))[:,None]; nappe(P,F,.02*nz(P,.02,3),c,M.GR,'sol'); herbe(9000,0,FH+30,lambda P:nz(P,.022,14,2)>-.05,lambda P:rampe(np.clip(P[:,1]/FH,0,1),[(0,'#a6da62'),(1,'#7fc247')]),lambda P:np.zeros(len(P)))
    pris.append((345,840,46)); met(rabbit(),345,846,1.7,-.25); pris.append((60,815,50)); met(fox(),64,826,1.7,.25,flip=True)
    seme([tree(k,s).mesh('a',M.LEAF) for k,s in(('oak',1),('pink',5),('lime',8),('deep',10),('pink',6))],15,32,1.3,1.8,lambda x,y:bord(x)<30 and y<FH-150); seme([bush(1).mesh('b',M.LEAF),bush(3,'#e8303a').mesh('b',M.LEAF)],12,19,1,1.4,g); seme([mushroom(1).mesh('m',M.MAT)],4,10,1.4,1.9,g); seme([flower(c_,petals=p).mesh('f',M.MAT) for c_,p in(('#ffffff',6),('#ff78ab',5),('#a87bf0',5),('#5fa8ff',5))]+[tulip('#ffc629').mesh('f',M.MAT)],70,7,1.3,1.9,g)
elif NOM=='mer':
    ile=lambda P:np.maximum(P[:,1]-(FH-150+26*np.sin(P[:,0]/70)),-np.minimum(P[:,1]+30,60)*.0-999); dl=ile(P); t0,b0=bande_mer(); monde.bande_mer=lambda:(-FH*2.2,FH*1.0); mer(P,F,dl); nappe(P,F,zsable(P,dl),rampe(np.clip(dl/26,0,1),[(0,'#edd09a'),(.35,'#f4dca4'),(1,'#fbeab9')])*(1+.06*nz(P,.05,5,3))[:,None],M.GR,'sable',garde=dl>-24)
    eau=lambda q:lambda x,y:y<FH-185-q
    for f,x,y,s,a in((OM.palm(1),30,860,1.6,.2),(OM.palm(2),392,850,1.5,-.4),(OM.sandcastle(),300,860,1.35,0),(OM.crab(),130,850,1.7,.1),(OM.starfish(),205,872,1.5,0),(OM.boat(),58,250,1.25,.15),(OM.whale(),345,500,1.05,-.5),(OM.turtle(),70,600,1.7,.3)): met(f,x,y,s,a,.1 if y>700 else -.05); pris.append((x,y-14,52 if y<700 else 34))
    seme([OM.coral(k).mesh('c',M.MAT) for k in range(3)],5,26,1.0,1.25,lambda x,y:bord(x)<50 and eau(20)(x,y),lambda x,y:-.16,.8); seme([OM.fish(a,b).mesh('f',M.MAT) for a,b in(('#ff8a1f','#ffffff'),('#ffd23a','#46b3ff'))],14,16,1,1.5,lambda x,y:eau(10)(x,y) and bord(x)<120,lambda x,y:-.02,.4); seme([OM.gull().mesh('g',M.MAT)],4,30,1.2,1.4,lambda x,y:y<620 and bord(x)<90,lambda x,y:1.0,1.4); seme([OM.shell().mesh('s',M.MAT)],7,9,1.3,1.7,lambda x,y:y>FH-110,lambda x,y:.12)
elif NOM=='montagne':
    v=smooth(470,620,P[:,1]+30*nz(P,.012,3,3)); c=lin('#d3dfee')*(1-v[:,None])+rampe(np.clip((P[:,1]-520)/380,0,1),[(0,'#9fd35d'),(1,'#7fc247')])*v[:,None]; nappe(P,F,.03*nz(P,.014,3),c*(1+.07*nz(P,.03,8,3))[:,None],M.GR,'sol'); herbe(7000,560,FH+30,lambda P:P[:,1]>600,lambda P:np.tile(lin('#8ccb50'),(len(P),1)),lambda P:np.zeros(len(P)))
    for f,x,y,s,a in((OT.plankhouse(),74,770,1.35,.0),(OT.cow(),330,846,1.6,-.1),(OT.snowman(),338,330,1.5,-.2),(OT.marmot(),188,872,1.5,0),(OT.sheep(),376,700,1.4,.2)): met(f,x,y,s,a); pris.append((x,y-20,56))
    seme([pine(k,True).mesh('p',M.LEAF) for k in(5,6)],13,26,1.1,1.6,lambda x,y:bord(x)<44 and y<540); seme([pine(k,tone=t).mesh('p',M.LEAF) for k,t in((1,0),(2,1))],7,26,1.1,1.5,lambda x,y:bord(x)<26 and 580<y<800); seme([rock(k).mesh('r',M.MAT) for k in(1,2)],7,40,.2,.4,g); seme([flower(c_,petals=5).mesh('f',M.MAT) for c_ in('#5f7dff','#ff78ab','#ffffff')],46,7,1.3,1.8,lambda x,y:y>640 and g(x,y))
else:
    nappe(P,F,np.zeros(len(P)),rampe(np.clip(P[:,1]/FH,0,1),[(0,'#7f8fe8'),(.35,'#a9b6f6'),(.62,'#ffc6d8'),(1,'#ffe0bd')]),mat_ciel(),'ciel',loin=80); C=lambda k,n=9:OC.cloud(k,n,'#eef2fb','#c3cdea')
    def ciel(f,x,y,s,tilt=0,incl=1.): 
        for k,q in enumerate(f if isinstance(f,tuple) else (f,)): face(q.mesh('o',M.MAT if k==0 else M.GLOW),x,y,s,tilt,0,0,False,incl)
    ciel(OC.balloon(passager=OC.rabbit),70,330,1.25,.05,.55); ciel(OC.moon(),338,120,1.0,.15); ciel(OC.rocket(),352,480,1.1,.45); ciel(OC.star(face=True),70,110,.9,.2); [ciel(OC.star(),x,y,.3,a) for x,y,a in((170,60,.3),(250,170,.8),(30,210,.1),(385,250,.5),(130,190,.9),(290,40,.2))]
    pris.extend([(70,290,60),(338,120,52),(352,460,54),(70,110,34)]); seme([C(k,7).mesh('n',M.GR) for k in range(4)],9,40,.6,.95,lambda x,y:bord(x)<44 and y<700,rz=.2)
    L=[C(60+k,12).mesh('n',M.GR) for k in range(5)]; [met(L[(k+j)%5],x+r.normal()*8,FH-70+j*30,1.4+.2*r.random(),0,-.2) for j in range(4) for k,x in enumerate(np.arange(-20+j*20,450,62))]; met(OC.unicorn(),322,FH-86,1.7,-.1,.55); met(OC.bird(),110,FH-104,1.5,.2,.7)
M.i=i; import types
def sortie():
    light(M.sc,3.1,.74); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='VERTICAL'; c.ortho_scale=FH/U; c.clip_end=900; o=bpy.data.objects.new('c',c); M.sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-E,0,0); o.location=w(W/2,M.YR)+150*np.array([0,-CE,SE]); M.sc.camera=o
    M.sc.render.resolution_x=W*2; M.sc.render.resolution_y=FH*2; M.sc.render.resolution_percentage=int(opt('pct',100)); M.sc.cycles.samples=int(opt('spp',18)); M.sc.render.filepath=f'{SORTIE}/fond-{NOM}.png'; bpy.ops.render.render(write_still=True)
sortie()
