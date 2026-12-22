from monde import *
ouvre(0); M.EAU=mat_eau(); S,ND,LX=M.S,M.ND,M.LX
cr=LX['creek']; CP=np.array([[p['x'],p['y']] for p in cr['points']]); s2=np.r_[0,np.cumsum(np.hypot(*np.diff(CP,axis=0).T))]; qq=np.arange(0,s2[-1],4.); CP=np.stack([np.interp(qq,s2,CP[:,0]),np.interp(qq,s2,CP[:,1])],1); PO=cr['pond']; CX=np.array([cr['crossing']['x'],cr['crossing']['y']])
PL=M.top+46  # bas de la plage
def wet(P):
    P=np.atleast_2d(P); n=nz(P,.03,5)*7; e=np.hypot((P[:,0]-PO['x'])/70,(P[:,1]-PO['y'])/45); return np.maximum((1-e)*50+n,15-dmin(P,CP)+n*.4)
def gz(P): P=np.atleast_2d(P); s=wet(P); return -.42*smooth(-7,14,s)+.03*nz(P,.02,3)-.07*(1-smooth(12,23,dmin(P,S)))+.15*smooth(PL+30,PL-6,P[:,1]) if 0 else np.where(P[:,1]<PL,zsable(P,plage(P)),-.42*smooth(-7,14,s)+.03*nz(P,.02,3)-.07*(1-smooth(12,23,dmin(P,S)))*(P[:,1]>PL+30)+.13*smooth(PL+60,PL,P[:,1]))
def gcol(P):
    a=np.clip(altitude(P[:,1])+.05*nz(P,.008,2),0,1); C=rampe(a,[(0,'#79bd45'),(.2,'#84c74a'),(.42,'#93d04f'),(.6,'#7dbd4a'),(.74,'#4c9145'),(1,'#478c46')])
    n1=nz(P,.011,8,3); n2=nz(P,.05,21,2); C*=(1+.26*n1+.10*n2)[:,None]
    pool=smooth(.25,.75,nz(P,.013,40,2))*smooth(.64,.74,a); C=C*(1-.55*pool[:,None])+lin('#a9d052')*.55*pool[:,None]
    e=np.exp(-np.maximum(dmin(P,S)-19,0)/9)[:,None]*.45; C=C*(1-e)+lin('#b9c95f')*e
    d=plage(P); sab=rampe(np.clip(d/26,0,1),[(0,'#edd09a'),(.35,'#f4dca4'),(1,'#fbeab9')])*(1+.07*nz(P,.05,5,3))[:,None]; q=smooth(PL+10,PL-4,P[:,1]+7*np.sin(P[:,0]/31)+6*nz(P,.04,3))[:,None]; C=C*(1-q)+sab*q
    s=wet(P); b=(smooth(-12,-3,s)*(P[:,1]>PL+10))[:,None]; return np.clip(C*(1-b)+lin('#d8c184')*b,0,1)
P,F=grille(-33,W+33,M.TOP-10,M.BOT+60); nappe(P,F,gz(P),gcol(P),M.GR,'sol',garde=plage(P)>-24)
P,F=grille(-33,W+33,M.TOP-10,M.top+40); mer(P,F,plage(P))
P,F=grille(-33,W+33,min(CP[:,1].min(),PO['y']-55)-20,max(CP[:,1].max(),PO['y']+60)+20); dep=-.13-gz(P); t=smooth(0,.27,dep)[:,None]; c=lin('#8fe6df')*(1-t)+lin('#2fa3d6')*t; f=(np.exp(-((dep-.012)/.022)**2)*.9)[:,None]
o=nappe(P,F,np.full(len(P),-.13),c*(1-f)+lin('#ffffff')*f,M.EAU,'eau',garde=dep>-.05); at=o.data.attributes.new('opa','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(P),.94,'f'))
hors=lambda P:np.hypot(P[:,0]-CX[0],P[:,1]-CX[1])
ruban(gz,M.PA,'#f4dfae','#d2ab68',garde=lambda P:(P[:,1]>PL+4)&(hors(P)>24),ep=.12); ruban(gz,M.PA,'#f1d59b','#d9b06c',garde=lambda P:(P[:,1]>M.top+20)&(P[:,1]<PL+10),ep=.07)
RK=[rock(k,False,t_).mesh('p',M.MAT) for k,t_ in((21,'#cfc6b4'),(22,'#bdb6a8'),(23,'#ddd2bb'))]; bordures(RK,gz,lambda P:(P[:,1]>PL+20)&(hors(P)>34))
ponton(lambda P:(P[:,1]>M.TOP-20)&(P[:,1]<M.bot-0)&(P[:,1]<M.top+54))
ang=np.linspace(0,6.28,46); ring=np.stack([PO['x']+np.cos(ang)*75,PO['y']+np.sin(ang)*50],1); T2=norm(np.gradient(CP,axis=0)); N2=np.stack([-T2[:,1],T2[:,0]],1)
for p in list(ring)+[CP[i]+N2[i]*s*20 for i in range(0,len(CP),3) for s in(-1,1)]:
    p=p+r.normal(size=2)*2
    if -9<wet([p])[0]<4 and r.random()<.62 and dmin([p],S)[0]>24: put(RK[r.integers(3)],w(p[0],p[1],-.06),r.uniform(.07,.16),r.random()*6)
# réservations
sg=M.WD['sign']; pris.append((sg['x'],sg['y']-20,38)); pris.extend([(p[0],p[1],20) for p in CP[::4] if np.hypot(*(p-CX))>40]); pris.extend([(PO['x']+d,PO['y'],44) for d in(-34,0,34)])
HX,HY,HS=LX['house']['x']-3,LX['house']['y']-24,1.22; pris.extend([(HX,HY+8,62),(HX+30,HY+20,40),(HX,HY-60,58),(HX,HY-125,82),(HX,HY-175,60),(HX+66,HY-60,24)])
it=[]
BETES=(('rabbit',.065,.037,1.5,27,350),('rabbit2',.165,.140,1.4,25,None),('squirrel',.225,.19,1.5,25,None),('fox',.31,.265,1.5,30,None),('hedgehog',.42,.38,1.7,26,None),('fawn',.65,.61,1.5,38,None),('hedgehog',.76,.715,1.5,24,None),('squirrel',.83,.79,1.4,23,None),('fox',.93,.88,1.4,28,None))
for k,a,b,s,rad,pf in BETES:
    p=place(Y(a),Y(b),rad,cote=pf,n=6000,dy=-14); (it.append((k,*p,s)),devant(*p,rad)) if p else print('pas de place',k)
ALLT={'oak','oak2','pink','lime','deep','pine0','pine1','pine2'}
def scatter(kinds,y0,y1,sizes,n,sep,forme,side=None,tries=6000):
    c=0
    for _ in range(tries):
        if c>=n*M.k: break
        s=sizes[0]+(sizes[1]-sizes[0])*r.random()**1.5; x,y=r.uniform(-12,W+12),r.uniform(y0,y1)
        if side and not(x<side or x>W-side): continue
        if any(k in ALLT and np.hypot(x-a,(y-b)*1.3)<sep*(s+q)/2 for k,a,b,q in it) or not tient(forme,x,y,s): continue
        it.append((kinds[r.integers(len(kinds))],x,y,s)); c+=1
    return c
hb=PL+84
print('arbres',scatter(['pink','pink','oak'],Y(.30),Y(.045),(1.25,1.6),9,64,'tree'),scatter(['pink','lime','oak'],Y(.32),Y(.05),(.75,1.1),16,50,'tree',side=130),scatter(['oak','lime','deep','oak2'],Y(.64),Y(.30),(1.3,1.7),13,62,'tree'),scatter(['oak','lime','deep','oak2'],Y(.66),Y(.3),(.8,1.15),34,44,'tree',side=150),scatter(['pine0','pine1','pine2'],hb+15,Y(.63),(1.2,1.55),34,46,'pine'),scatter(['pine0','pine1','pine2'],hb,Y(.60),(.75,1.15),130,28,'pine'))
TR=[(x,y,20*s) for k,x,y,s in it if k in ALLT]
def small(k,a,b,s0,s1,n,rad):
    c=0
    for _ in range(4000):
        if c>=n*M.k: break
        x,y=r.uniform(-4,W+4),r.uniform(Y(a),Y(b)); s=r.uniform(s0,s1)
        if y<PL+34 or not libre(x,y-4,rad*s,3,2) or any((x-a_)**2+((y-b_)*1.4)**2<(c2*.7+rad*s)**2 for a_,b_,c2 in TR) or wet([[x,y]])[0]>-rad: continue
        it.append((k if isinstance(k,str) else k[r.integers(len(k))],x,y,s)); pris.append((x,y,rad*s*.8)); c+=1
small(['bush','bushr'],.64,.03,.8,1.35,34,20); small(['rock0','rock1','rock2'],.97,.35,.16,.34,26,30); small('mush',.95,.55,.9,1.5,26,9); small('mushb',.95,.68,.8,1.2,10,8); small('fern',.97,.6,.7,1.15,70,14); small('log',.92,.55,1.,1.2,3,26); small('stump',.9,.4,1,1.2,4,16)
fl=[]; K=['daisy','rose','tulipr','tulipy','violet','blue']
def patch(cx,cy,k,n,R):
    for _ in range(n):
        a,q=r.random()*6.28,R*math.sqrt(r.random()); x,y=cx+math.cos(a)*q,cy+math.sin(a)*q*.62
        if y<PL+30 or y>M.bot-4 or dmin([[x,y]],S)[0]<25 or dmin([[x,y]],ND)[0]<47 or wet([[x,y]])[0]>-9 or any((x-a1)**2+(y-b1)**2<(c1*.8)**2 for a1,b1,c1 in pris) or any((x-a_)**2+(y-b_)**2<81 for _,a_,b_,_ in fl): continue
        fl.append((k,x,y,r.uniform(.95,1.45)))
for i in range(int(64*M.k)): patch(r.uniform(0,W),r.uniform(Y(.33),Y(.01)),K[r.integers(6)],r.integers(6,15),r.uniform(18,44))
for i in range(int(40*M.k)): patch(r.uniform(0,W),r.uniform(Y(.66),Y(.32)),K[r.integers(6)],r.integers(3,8),r.uniform(12,28))
for i in range(int(12*M.k)): patch(r.uniform(0,W),r.uniform(Y(.97),Y(.66)),['blue','violet'][i%2],r.integers(3,7),18)
it+=fl
herbe(int(60000*M.k),PL+16,M.BOT+30,lambda P:(wet(P)<-6)&(r.random(len(P))<np.clip(.42+1.1*nz(P,.022,14,2),.05,1)*np.where(altitude(P[:,1])>.68,.45,1)),gcol,gz)
LIB={'oak':[tree('oak',1),tree('oak',3)],'oak2':[tree('oak',2),tree('oak',4)],'pink':[tree('pink',i) for i in(5,6,7)],'lime':[tree('lime',i) for i in(8,9)],'deep':[tree('deep',i) for i in(10,11)],'pine0':[pine(1),pine(4)],'pine1':[pine(2,tone=1)],'pine2':[pine(3,tone=2)],'bush':[bush(1),bush(2)],'bushr':[bush(3,'#e8303a'),bush(4,'#7a5cff')],'fern':[fern(1),fern(2)]}
LIB={k:[b.mesh(k,M.LEAF) for b in v] for k,v in LIB.items()}
st=B(); st.tube([(0,0,-.05),(0,0,.06),(0,0,.24)],[.24,.18,.16],'#80502e',18,ridge=.06); st.tube([(0,0,.235),(0,0,.25)],[.15,.15],'#eac58d',18); st.tube([(0,0,.245),(0,0,.256)],[.09,.09],'#d2a067',18)
O={'mush':[mushroom(1),mushroom(2)],'mushb':[mushroom(3,'#4f8df0')],'log':[log()],'stump':[st],'rabbit':[rabbit()],'rabbit2':[rabbit('#c99a6b','#ffc2b0','#f3e0c4')],'fox':[fox()],'hedgehog':[hedgehog()],'fawn':[fawn()],'squirrel':[squirrel()],'daisy':[flower('#ffffff')],'rose':[flower('#ff78ab',petals=5)],'violet':[flower('#a87bf0',petals=5)],'blue':[flower('#5fa8ff',petals=5)],'tulipr':[tulip('#f2404c')],'tulipy':[tulip('#ffc629')],'rock0':[rock(1)],'rock1':[rock(2)],'rock2':[rock(5)]}
LIB.update({k:[b.mesh(k,M.MAT) for b in v] for k,v in O.items()})
for k,x,y,s in it:
    L=LIB[k]; an=k in('rabbit','rabbit2','fox','hedgehog','fawn','squirrel'); rz=(.25 if x<W/2 else -.25) if an else r.random()*6.28 if k not in('log','oak','bushr','fern') else r.normal()*.25
    m_=L[r.integers(len(L))]
    if an: vivant({'rabbit':'lapin','rabbit2':'lapin2','fox':'renard','hedgehog':'herisson','fawn':'faon','squirrel':'ecureuil'}[k],x,y,s/{'rabbit2':1.4,'hedgehog':1.7}.get(k,1.5),x<W/2)
    else: put(m_,w(x,y,gz([[x,y]])[0]),s,rz)
hh,hw=house(False,False); hp=w(HX,HY,0); put(hh.mesh('maison',M.MAT),hp,HS); put(hw.mesh('fen',M.GLOW),hp,HS); vivant('chouette',*pix(np.array(hp)+np.array([-.60,-.66,1.52])*HS)); vivant('porte',HX,HY); vivant('balancoire',HX,HY)
k=np.argmin(np.hypot(*(S-CX).T)); tg=S[k+6]-S[k-6]; put(bridge(1.62,1.02).mesh('pont',M.MAT),w(CX[0],CX[1],-.02),1,math.atan2(-tg[0],-tg[1]/SE))
vivant('cane',PO['x']+3,PO['y']+4); vivant('grenouille',PO['x']-45,PO['y']-4)
LI,LJ=lily().mesh('n',M.MAT),lily(False).mesh('n2',M.MAT)
for dx,dy,s,f in((-45,-4,1.55,0),(-14,-29,.9,1),(-36,20,.8,0),(18,-27,.9,1),(30,-22,.7,0),(10,30,.8,0)): put(LI if f else LJ,w(PO['x']+dx,PO['y']+dy,-.125),s,dx)
RE=[reeds(k).mesh('ro',M.MAT) for k in(1,2)]; [put(RE[i%2],w(PO['x']+dx,PO['y']+dy,-.1),1.05,i) for i,(dx,dy) in enumerate(((68,-16),(58,-32),(74,4),(-58,-28),(40,-42)))]
def mot(b):
    for x,e in((-.17,.8),(.0,1.0),(.18,.72)): b.tube([(x,-.02,-.17),(x,-.02,-.10)],.025*e+.006,'#8a5832',7); [b.tube([(x,-.03,-.12+z*e),(x,-.03,-.12+(z+.16)*e)],[q*e,.008],'#2f8a48',18) for z,q in((0,.13),(.09,.105),(.18,.075))]
put(panneau(mot).mesh('panneau',M.MAT),w(sg['x'],sg['y']),1.35,-.05); fe=B()
for x0,x1 in LX['fence']:
    n=max(1,round((x1-x0)/27)); y=M.bot-24
    for i in range(n+1): p=w(x0+(x1-x0)*i/n,y); fe.box((p[0],p[1],.27),(.13,.09,.62),'#f7efe0',r=.04); fe.tube([(p[0],p[1],.56),(p[0],p[1],.68)],[.085,.01],'#f7efe0',4)
    for z in(.2,.42): a,b_=w(x0,y),w(x1,y); fe.box(((a[0]+b_[0])/2,a[1]+.05,z),(b_[0]-a[0]+.2,.05,.09),'#e9dcc6',r=.02)
put(fe.mesh('barriere',M.MAT)); rendu()
