from monde import *; from objets_mer import *
import monde
ouvre(1); M.EAU=mat_eau(); S,ND,LX=M.S,M.ND,M.LX
isl=Champ([[(p['x'],p['y']) for p in q] for q in LX['islands']])
terre=lambda P:np.maximum.reduce([isl(P)+3*nz(P,.05,7),plage(P),falaise(P)])
P,F=grille(-33,W+33,M.TOP-10,M.BOT+10); dl=terre(P); mer(P,F,dl)
z=lambda P:zsable(P,(d:=terre(P)))+.05*smooth(30,55,d)
def csol(P):
    d=terre(P); n=nz(P,.05,5,3); c=rampe(np.clip(d/26,0,1),[(0,'#edd09a'),(.35,'#f4dca4'),(1,'#fbeab9')])*(1+.07*n)[:,None]; g=smooth(33,42,d+9*nz(P,.04,12))[:,None]*(P[:,1]<M.bot-30)[:,None]; c=c*(1-(q:=smooth(4,26,-d)[:,None]))+lin('#b5efd9')*q; return np.clip(c*(1-g)+lin('#9ccf55')*(1+.12*n)[:,None]*g,0,1)
nappe(P,F,z(P),csol(P),M.GR,'sable',garde=dl>-24)
surterre=lambda P:terre(P)>4
ruban(z,M.PA,'#f1d59b','#d9b06c',garde=lambda P:(terre(P)>8)&(P[:,1]>M.top+30),ep=.07)
dk=np.array([[q['x'],q['y']] for q in LX['decks']])
ponton(lambda P:(terre(P)<12)&(P[:,1]>M.top+18)&(P[:,1]<M.bot+54))
for x,y in dk:
    b=B(); R=50; n=11
    for k in range(n): u=(k+.5)/n*2-1; L=math.sqrt(1-u*u)*R*2/U; b.box((0,-u*R/U/SE,.20),(L,R*2/n/U/SE*.93,.08),mix('#c28449','#e6b377',(k*.37)%1),r=.025,jit=.12)
    b.tube([(math.cos(a)*R/U*1.02,math.sin(a)*R/U/SE*1.02,.17) for a in np.linspace(0,2*math.pi,50)],.05,'#8a5832',7)
    for a in np.linspace(.4,2*math.pi+.4,9)[:-1]: b.tube([(math.cos(a)*1.02,math.sin(a)*1.02/SE,-1.),(math.cos(a)*1.02,math.sin(a)*1.02/SE,.42)],.065,'#7b4c2c',8); b.ball((math.cos(a)*1.02,math.sin(a)*1.02/SE,.43),.078,'#a8713f',2)
    put(b.mesh('deck',M.MAT),w(x,y,0)); pris.append((x,y,52))
sg=M.WD['sign']; pris.append((sg['x'],sg['y']-20,36))
def mot(b): 
    b.joint(fish('#ff8a1f'),(-.03,-.03,.0),1.12)
put(panneau(mot,'#e9f8ff').mesh('pan',M.MAT),w(sg['x'],sg['y'],0),1.35,-.05)
def objet(f,x,y,z0=0,s=1,rz=0,flip=False,glow=False):
    g=f if isinstance(f,tuple) else (f,)
    for i,q in enumerate(g): put(q if not isinstance(q,B) else q.mesh('o',M.MAT if i==0 else M.GLOW),w(x,y,z0),s,rz,flip=flip)
eau=lambda q:(lambda x,y:terre([[x,y],[x-q,y],[x+q,y],[x,y-q],[x,y+q]]).max()<-6)
sab=lambda q:(lambda x,y:terre([[x,y],[x-q,y],[x+q,y],[x,y+q*.7],[x,y-q*.7]]).min()>5)
lieux={}; [lieux.setdefault(p['kind'],[]).append(p) for p in LX['places']]
c=lieux['chest'][0]; vivant('coffre',c['x'],c['y']); pris.append((c['x'],c['y']-16,34))
c=lieux['lighthouse'][0]; objet(lighthouse(),c['x'],c['y'],.1,1.12); vivant('phare',c['x'],c['y']); pris+= [(c['x'],c['y']-10,34),(c['x'],c['y']-60,24),(c['x'],c['y']-105,20)]
c=lieux['whale'][0]; vivant('baleine',c['x']-22,c['y']+20); pris+= [(c['x']-20,c['y']-6,52),(c['x']+30,c['y']-20,40)]
c=lieux['sailboat'][0]; vivant('voilier0',c['x'],c['y']); pris+= [(c['x'],c['y']-20,42)]
for c in lieux.get('turtle',[]): vivant('tortue',c['x'],c['y']); pris.append((c['x'],c['y'],30))
for c in lieux.get('jumper',[]): vivant('dauphin',c['x'],c['y']+12); pris.append((c['x'],c['y']-8,42))
for c in lieux.get('buoy',[]): objet(buoy(),c['x'],c['y'],-.03,1.1); pris.append((c['x'],c['y']-8,16))
PM=[palm(k).mesh('palm',M.LEAF) for k in(1,2,3,4)]
for i,p in enumerate(q for q in LX['props'] if q['kind']=='palm' and not (abs(q['x']-lieux['chest'][0]['x'])<62 and -20<q['y']-lieux['chest'][0]['y']<100)): objet(PM[i%4],p['x'],p['y'],z([[p['x'],p['y']]])[0],1.12+.12*(i%3),r.normal()*.4,flip=p['flip']); pris+= [(p['x'],p['y'],12),(p['x'],p['y']-52,30)]
# grands lieux ajoutés sur l'eau, puis petites découvertes
for f,rad,a,b_,s,rz in(('pirate',62,.60,.80,1,.12),('poulpe',34,.44,.60,1,0),('voilier1',40,.80,.97,.95,-.2)):
    if rad:
        p=place(Y(b_),Y(a),rad,ok=eau(rad*.8),dy=-18)
        if p: vivant(f,*p,s)
        else: print('pas de place',rad)
for f,rad,s,dy in((parasol,30,1.05,-20),(sandcastle,24,.95,-8),(parasol,28,1.0,-20),(sandcastle,22,.85,-8)):
    p=place(M.top+80,M.bot-60,rad,ok=sab(rad*.55),dy=dy,pm=2,nm=2,n=5000)
    if p: objet(f(),*p,.12,s)
CO=[coral(k).mesh('co',M.MAT) for k in range(4)]
for i in range(int(11*M.k)):
    p=place(M.top+90,M.bot-50,26,ok=eau(24),dy=0,n=250)
    if p: objet(CO[i%4],*p,-.16,1.0+.25*r.random(),r.normal()*.4)
FI=[fish(a,b).mesh('fi',M.MAT) for a,b in(('#ff8a1f','#ffffff'),('#ffd23a','#46b3ff'),('#ff6f91','#ffe37a'),('#7d8bff','#ffffff'))]
for i in range(int(15*M.k)):
    p=place(M.top+60,M.bot-40,24,ok=eau(20),dy=0,n=200)
    if p:
        k=r.integers(4); fl=r.random()<.5; banc=[]; m_=[(0,0),(19,9),(-15,13)][:r.integers(1,4)]
        for dx,dy in m_:
            x,y=p[0]+dx,p[1]+dy-5; s=1.05+.25*r.random(); r.normal(); banc.append([dx,dy-5,round(s/1.15,3)]); o=w(x,y,-.02); rd=B(); rd.tube([(o[0]+math.cos(a)*.27*s,o[1]+math.sin(a)*.16*s,-.022) for a in np.linspace(.5,5.8,26)],[.002+.010*math.sin(math.pi*q/25) for q in range(26)],'#d9f3ff',5); put(rd.mesh('rond',M.MAT))
        vivant(f'poisson{k}',*p,1,fl,banc=banc)
PT=[(crab().mesh('c',M.MAT),1.4,17),(starfish().mesh('s',M.MAT),1.15,10),(shell().mesh('h',M.MAT),1.1,8),(starfish('#ff6f91').mesh('s',M.MAT),.95,9),(shell('#ffd9a0').mesh('h',M.MAT),1.0,8)]
for i in range(int(24*M.k)):
    m,s,rad=PT[i%5]; p=place(M.top+80,M.bot+30,rad,ok=sab(rad*.7),dy=-3,pm=1,nm=2,n=300)
    if p: rz=r.normal()*.5; vivant('crabe',*p) if i%5==0 else objet(m,*p,.10,s,rz)
p=place(Y(.10),M.bot-70,18,ok=eau(14),dy=0); p and objet(ring(),*p,-.02,1.2)
GU=gull().mesh('g',M.MAT)
for i in range(int(9*M.k)):
    p=place(M.top+60,M.bot-40,26,dy=0,n=300,ok=eau(10))
    if p: r.normal(); vivant('mouette',*p,1,i%2==0)
RK=[rock(k,False,t).mesh('p',M.MAT) for k,t in((21,'#cfc6b4'),(22,'#bdb6a8'),(23,'#ddd2bb'))]
for i in range(int(16*M.k)):
    x,y=r.uniform(0,W),r.uniform(M.top+60,M.bot-30); d=terre([[x,y]])[0]
    if -16<d<2 and libre(x,y,8,2,2): [objet(RK[r.integers(3)],x+r.normal()*8,y+r.normal()*5,-.05,r.uniform(.1,.24),r.random()*6) for _ in range(3)]
bordures(RK,z,lambda P:(terre(P)>16)&(P[:,1]>M.top+30),dens=.22)
herbe(9000,M.top+40,M.bot-40,lambda P:terre(P)+9*nz(P,.04,12)>40,csol,z)
FL=[flower('#ffffff').mesh('f',M.MAT),flower('#ff78ab',petals=5).mesh('f',M.MAT),tulip('#ffc629').mesh('f',M.MAT)]
for i in range(900):
    x,y=r.uniform(0,W),r.uniform(M.top+60,M.bot-60)
    if terre([[x,y]])[0]>42 and libre(x,y,3,2,2) and r.random()<.35: objet(FL[r.integers(3)],x,y,.17,1.15,r.random()*6); pris.append((x,y,8))
# crêtes blanches des vagues
b=B()
for i in range(int(80*M.k)):
    x,y=r.uniform(-10,W+10),r.uniform(M.top+40,M.bot-20)
    if terre([[x-14,y],[x+14,y],[x,y]]).max()>-36 or dmin([[x,y]],S)[0]<34: continue
    for dx,dy,L in((0,0,r.uniform(9,14)),(r.uniform(-7,7),5.,r.uniform(5,7))): q=[w(x+dx+u*L,y+dy+1.3*u*u,-.035) for u in np.linspace(-1,1,11)]; b.tube(q,[.002+.026*math.sin(math.pi*(k+.5)/11) for k in range(11)],mix(fond_mer(np.array([[x,y]]))[0],'#ffffff',.42),8)
put(b.mesh('cretes',M.MAT)); rendu()
