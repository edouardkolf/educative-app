from monde import *; from objets_montagne import *; import objets_ciel as OC
ouvre(2); M.EAU=mat_eau(); S,ND,LX=M.S,M.ND,M.LX
SX,SY=LX['summit']['x'],LX['summit']['y']; ED=[np.array([[p['x'],p['y']] for p in e]) for e in LX['edges']]
lis=lambda i,x:np.interp(x,ED[i][:,0],ED[i][:,1])
RW=np.array([[q['y'],q['left'],q['right']] for q in LX['rows']]); rg=lambda y:(np.interp(y,RW[:,0],RW[:,1]),np.interp(y,RW[:,0],RW[:,2]))
def flanc(P):
    """Distance (px) au bord de la montagne, positive dessus ; la pointe est au sommet."""
    P=np.atleast_2d(P); a,b=rg(P[:,1]); d=np.minimum(P[:,0]-a,b-P[:,0])*.8; return np.where(P[:,1]<SY,-(SY-P[:,1])*.8-np.abs(P[:,0]-SX)*.2,d)
FA=M.bot-30  # bord du plateau, au-dessus de la falaise
bordf=lambda x:FA+4*np.sin(x/29)+3*np.sin(x/11)
t=LX['torrent']; ST=np.array([[p['x'],p['y']] for p in t['stream']]); PO=t['pool']; q=np.array([[p['x'],p['y']] for p in t['brook']])
def cat(P,n=60):
    P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(P)-2):
        for u in np.linspace(0,1,n,endpoint=False): o.append(.5*((2*P[i])+(-P[i-1]+P[i+1])*u+(2*P[i-1]-5*P[i]+4*P[i+1]-P[i+2])*u*u+(-P[i-1]+3*P[i]-3*P[i+1]+P[i+2])*u**3))
    return np.array(o+[P[-2]])
BR=cat(q); CX=np.array([t['bridge']['x'],t['bridge']['y']]); CH=72  # hauteur visible de la cascade, px
ST=ST[ST[:,1]<PO['y']-CH+4]
def eauv(P): P=np.atleast_2d(P); e=np.hypot((P[:,0]-PO['x'])/50,(P[:,1]-PO['y'])/30); return np.maximum.reduce([(1-e)*34,15-dmin(P,BR),13-dmin(P,ST)])
def zsol(P):
    P=np.atleast_2d(P); s=eauv(P); z=.035*nz(P,.02,3)-.30*smooth(-7,12,s)-.07*(1-smooth(12,23,dmin(P,S)))*(s<0); return z
def csol(P):
    P=np.atleast_2d(P); n1,n2=nz(P,.011,8,3),nz(P,.05,21,2); y=P[:,1]; a=altitude(y); x=P[:,0]
    pre=rampe(np.clip((M.bot-y)/(M.bot-ED[0][0,1]),0,1),[(0,'#92d052'),(.5,'#86c94d'),(1,'#7bbd4c')]); foret=np.tile(lin('#58a04a'),(len(P),1)); roc=rampe(np.clip((ED[1][0,1]-y)/(ED[1][0,1]-ED[2][0,1]),0,1),[(0,'#b8b295'),(.35,'#bdb6a9'),(1,'#c3c3c9')]); nei=np.tile(lin('#d3dfee'),(len(P),1))
    k=lambda i,m,l:smooth(l,-l,y-lis(i,x)+m*n1)[:,None]
    c=pre; u=k(0,26,16); c=c*(1-u)+foret*u; u=k(1,40,18); c=c*(1-u)+roc*u; c=c*(1+np.where(y>lis(2,x),.20,.0)*n1+.07*n2)[:,None]; u=k(2,34,7); c=c*(1-u)+nei*(1-.05*np.abs(n1)[:,None])*u
    hb=((y<lis(1,x))&(y>lis(2,x)))[:,None]; m=smooth(.28,.42,nz(P,.018,50,2))[:,None]*hb; c=c*(1-m)+lin('#8fb35a')*m; m=smooth(.36,.42,nz(P,.022,61,2))[:,None]*hb*smooth(500,60,y-lis(2,x))[:,None]; c=c*(1-m)+lin('#d3dfee')*m
    s=eauv(P); b=smooth(-11,-3,s)[:,None]*(y>lis(2,x))[:,None]; c=c*(1-b)+lin('#cfc3a4')*b
    e=np.exp(-np.maximum(dmin(P,S)-19,0)/8)[:,None]*.4*(y>lis(1,x))[:,None]; c=c*(1-e)+lin('#c3cf6a')*e; return np.clip(c,0,1)
YB=next(y for y in RW[:,0] if rg(y)[0]<-45 and rg(y)[1]>W+45)   # au-dessous, la montagne remplit l'écran
P,F=grille(-33,W+33,YB-3,M.bot-14); bp=bordf(P[:,0]); ga_=P[:,1]<bp+3.1; P[:,1]=np.minimum(P[:,1],bp+.4); nappe(P,F,zsol(P),csol(P),M.GR,'sol',garde=ga_)
ys=np.arange(SY,YB,3.); nx=110; ga=np.array([rg(y) for y in ys]); br=np.stack([[7*noise.fractal(Vector((y*.035,k,2)),1.,2.,3)*min(1,(y-SY)/60) for y in ys] for k in(3,9)],1)
P=np.concatenate([np.stack([np.linspace(a+u,b+v,nx),np.full(nx,y)],1) for y,(a,b),(u,v) in zip(ys,ga,br)]); dv=np.concatenate([np.minimum(np.linspace(0,b-a,nx),np.linspace(b-a,0,nx)) for a,b in ga]); k=np.arange((len(ys)-1)*nx).reshape(-1,nx)[:,:-1].ravel(); F=np.stack([k,k+nx,k+nx+1,k+1],1)
dv=np.minimum(dv,(P[:,1]-SY)*1.2+3); nappe(P,F,.10*nz(P,.012,44,3)*smooth(10,60,dv)*smooth(26,60,dmin(P,S))*smooth(YB,YB-150,P[:,1])+zsol(P)-np.maximum(0,(26-dv)/50)**1.5*1.6,csol(P),M.GR,'pointe')
def fil_eau(P,s):
    """Filets d'écume dans le sens du courant : en travers, la distance au bord ; en long, l'abscisse le long du cours."""
    o=np.full(len(P),-1.); k=np.where(s>0)[0]; L=np.vstack([ST,BR]); a=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]; j=np.concatenate([np.argmin(((P[q][:,None]-L[None])**2).sum(2),1) for q in np.array_split(k,max(1,len(k)//4000))]); T=norm(np.gradient(L,axis=0)); e=P[k]-L[j]; o[k]=nz(np.stack([e[:,0]*-T[j,1]+e[:,1]*T[j,0],a[j]*.2],1),.16,4,3); return o
def cours(P,F,s):
    e=np.clip(s/12,0,1); c=lin('#a9ecf0')*(1-e[:,None])+lin('#3fa9dc')*e[:,None]; s=s+1.6*nz(P,.10,6); fil=fil_eau(P,s); c=c*(1+.10*nz(P,.05,8))[:,None]; f=np.clip(np.exp(-((s-.5)/1.3)**2)+.62*smooth(.16,.42,fil)*smooth(1,5,s),0,1)[:,None]; o=nappe(P,F,np.full(len(P),-.10),c*(1-f)+lin('#ffffff')*f,M.EAU,'eau',garde=(s>-4)&(P[:,1]>lis(2,P[:,0])-30)); at=o.data.attributes.new('opa','FLOAT','POINT'); at.data.foreach_set('value',np.full(len(P),.92,'f'))
Q,G=grille(-33,W+33,ED[2][0,1]-60,BR[:,1].max()+30); cours(Q,G,eauv(Q)-np.where((Q[:,1]>PO['y']-CH)&(Q[:,1]<PO['y']-20)&(np.abs(Q[:,0]-PO['x'])<30),30,0))
# falaises : parois et mer en contrebas
x=np.arange(-36,W+37,3.); n=16; H=56; V=[];C=[]
PX=M.WD['passageIn']['x']
for j in range(n+1):
    u=j/n; yy=bordf(x)+u*H; fr=np.array([noise.fractal(Vector((q/17,u*2.1,3)),1.,2.,3) for q in x])+.5*np.abs(np.sin(x/7+2*np.sin(x/31)));
    zz=-(yy-bordf(x))/U/CE; Pp=np.stack([x,yy],1); vv=wv(Pp,zz); vv[:,1]-=.22*fr*math.sin(math.pi*min(1,u*1.1))+.1*u; V.append(vv); g=np.clip(.9+.33*fr-.12*u,.4,1.3)[:,None]; c=lin('#c9b494')*g; h=smooth(.22,.06,u+.09*fr)[:,None]; C.append(np.clip(c*(1-h)+lin('#86c94d')*h,0,1))
m=len(x); put(B().add(np.concatenate(V),[(j*m+i,(j+1)*m+i,(j+1)*m+i+1,j*m+i+1) for j in range(n) for i in range(m-1)],np.concatenate(C)).mesh('falaise',M.MAT))
ZM=-H/U/CE-.05
P,F=grille(-33,W+33,M.bot+10,M.BOT+10); dl=falaise(P); dd=smooth(0,95,-dl)[:,None]
_wv=wv
def merbas():
    import monde as mo; zz=ZM; q=dl; nappe(P,F,zz+np.minimum(zmer(P,q),-.1),np.clip(fond_mer(P)*.9,0,1),M.GR,'fond'); n=nz(P,.07,2)*4; f=np.clip(np.exp(-((q+3+n*.4)/3.4)**2)+.55*np.exp(-((q+15+n)/1.7)**2)*(nz(P,.03,31)>-.12)+.28*np.exp(-((q+30+n*1.4)/1.5)**2)*(nz(P,.03,32)>.02),0,1); d=smooth(0,95,-q+9*nz(P,.018,4)); c=lin('#a5f3e2')*(1-d[:,None])+fond_mer(P)*d[:,None]; c=c*(1+.07*nz(P,.012,17,3))[:,None]
    o=nappe(P,F,np.full(len(P),zz-.03),c*(1-f[:,None])+lin('#ffffff')*f[:,None],M.EAU,'eau'); at=o.data.attributes.new('opa','FLOAT','POINT'); at.data.foreach_set('value',np.clip((.30+.30*d)*(1-f)+f,0,1).astype('f'))
merbas()
# marches du col et ponton au pied
b=B(); 
for k in range(8): u=(k+.5)/8; yy=FA-2+u*(H+4); p=w(PX,yy,-(yy-FA)/U/CE*.98); b.box((p[0],p[1]-.16,p[2]-.02),(1.02,.34,.24),mix('#d6cfc0','#efe8d8',(k*.37)%1),r=.04,jit=.2)
for sd in(-1,1):
    for k in range(5): u=k/4; yy=FA+u*H*.95; p=w(PX+sd*31,yy,-(yy-FA)/U/CE); v,f=ico(3); q_=v*(1+.45*fbm(v,1.1,3,k*3.+sd))[:,None]*(.21+.10*r.random()); b.add(q_+np.array(p)+[0,-.12,.05],f,lin('#b9a88c')*(.7+.4*np.clip(v[:,2:3]*.5+.5,0,1)))
put(b.mesh('col',M.MAT))
S0=M.S; M.S=S0[(S0[:,1]>M.bot+18)]; b_=B()
for yy in np.arange(math.ceil((M.bot+22)/8.6)*8.6,M.BOT+10,8.6): j=abs(math.sin(round(yy+PX)*12.9898)*43758.5453)%1; o=w(PX,yy,ZM+.20); b_.box(o,(.96,8.6/U/SE*.86,.07),mix('#c28449','#e6b377',j),rotm(0,0,.03*(j-.5)),r=.02,jit=.12)
for yy in np.arange(math.ceil((M.bot+22)/8.6)*8.6,M.BOT+10,8.6):
    if round(yy/8.6)%5==0:
        for sd in(-1,1): o=w(PX+sd*25,yy,ZM+.03); b_.tube([(o[0],o[1],o[2]-.6),(o[0],o[1],o[2]+.4)],.06,'#7b4c2c',8); b_.ball((o[0],o[1],o[2]+.41),.07,'#a8713f',2)
put(b_.mesh('ponton',M.MAT)); M.S=S0
# ciel et chaînes au loin
P,F=grille(-60,W+60,M.TOP-20,min(M.bot,lis(2,0)+1500),12); nappe(P,F,np.zeros(len(P)),rampe(np.clip((P[:,1]-M.top)/1500,0,1),[(0,'#9fd6fb'),(.5,'#bfe4fb'),(1,'#dff2fb')]),mat_ciel(),'ciel',loin=70)
def pic(x,y,h,l,seed,loin,c1,c2):
    n=26; m=60; V=[];C=[]; rr=np.random.default_rng(seed); ph=rr.random(4)*6
    for i in range(n+1):
        u=i/n
        for j in range(m):
            a=j/m*2*math.pi; R=l/U*u**.9*(1+.42*noise.fractal(Vector((math.cos(a)*1.3+seed,math.sin(a)*1.3,u*2.2)),1.,2.,4)); zz=h/U/CE*(1-u)+.5*u*(1-u)*noise.fractal(Vector((math.cos(a)*2+seed,math.sin(a)*2,u*4)),1.,2.,3); V.append((R*math.cos(a),R*math.sin(a)*.5,zz)); sn=.40+.10*math.sin(a*5+ph[1])+.06*math.sin(a*11+ph[2]); q_=1/(1+math.exp((u-sn)*30)); C.append(lin(c1)*(1-q_)+lin(c2)*q_)
    put(B().add(np.array(V)+w(x,y,0,loin),[(i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)],np.array(C)).mesh('pic',M.MAT))
base=lis(2,0)
for x,dy,h,l,s,lo,c1 in((-10,-60,470,190,1,45,'#9dbfe4'),(400,-90,430,190,2,45,'#a6c6e8'),(95,-250,250,120,3,60,'#bcd6f0'),(330,-300,230,120,4,60,'#c2daf2'),(-30,130,430,210,5,30,'#88aedb'),(440,120,450,210,6,30,'#8fb4de')): pic(x,base+dy,h,l,s,lo,c1,'#e3ecf6')
CL=[OC.cloud(k).mesh('nu',M.MAT) for k in range(4)]
for x,y,s,k in((60,SY+75,.9,0),(372,SY+150,1.15,1),(20,SY+290,.9,2),(395,SY+330,.8,3)): put(CL[k],w(x,y,0,20),s)
# chemin
neige=lambda P:np.atleast_2d(P)[:,1]<lis(2,np.atleast_2d(P)[:,0])
ruban(zsol,M.PA,'#f1dba6','#cfa866',garde=lambda P:(P[:,1]>LX['pathTop'])&(P[:,1]<bordf(P[:,0])+3)&(np.hypot(P[:,0]-CX[0],P[:,1]-CX[1])>22),ep=.12)
RK=[rock(k,False,t_).mesh('p',M.MAT) for k,t_ in((21,'#cfc6b4'),(22,'#bdb6a8'),(23,'#ddd2bb'))]; bordures(RK,zsol,lambda P:(P[:,1]>LX['pathTop'])&(P[:,1]<FA-6)&(np.hypot(P[:,0]-CX[0],P[:,1]-CX[1])>34))
def objet(f,x,y,z0=None,s=1,rz=0,flip=False):
    for i,q_ in enumerate(f if isinstance(f,tuple) else (f,)): put(q_ if not isinstance(q_,B) else q_.mesh('o',M.MAT if i==0 else M.GLOW),w(x,y,zsol([[x,y]])[0] if z0 is None else z0),s,rz,flip=flip)
# pont, cascade
k=np.argmin(np.hypot(*(S-CX).T)); tg=S[min(len(S)-1,k+5)]-S[k-5]; put(stonebridge(1.55,1.05).mesh('pont',M.MAT),w(CX[0],CX[1],-.02),1,math.atan2(tg[0],-tg[1]/SE) if 0 else math.atan2(-tg[0],tg[1]/SE)+math.pi if 0 else -math.atan2(tg[0],-tg[1]/SE))
rk=B(); zc=CH/U/CE
for i in range(30):
    sd=-1 if i%2 else 1; u=(i//2)/14; v,f=ico(4); s_=.24+.24*r.random()**1.4; px=PO['x']+sd*(27+22*r.random()+16*(1-u)); hh=u*zc; v2=v*(1+.42*fbm(v,1.0,3,i*2.3))[:,None]*np.array([1,.8,.95])*s_; p=w(px,PO['y']-18-hh*U*CE,hh); cc=lin('#a5a29c')*(.62+.45*np.clip(v[:,2:3]*.5+.5,0,1)); mo_=(np.clip((v[:,2]-.5)*4,0,1)*(i%3==0))[:,None]; rk.add(v2+p,f,cc*(1-mo_)+lin('#7fbf4a')*mo_)
for i in range(7): v,f=ico(3); u=i/6*2-1; p=w(PO['x']+u*46,PO['y']-20-CH*.55*(1-abs(u)*.55),zc*.5*(1-abs(u)*.5)); rk.add(v*(1+.25*fbm(v,1.1,2,i*4.1))[:,None]*np.array([.42,.25,.95])+p+[0,.28,0],f,lin('#8f8c88')*(.65+.4*np.clip(v[:,2:3]*.5+.5,0,1)))
put(rk.mesh('rocher',M.MAT))
V=[];C=[]; nx=41; nyy=48
qf=np.array([[noise.fractal(Vector((i/40*7.0,j/47*1.1,7)),1.,2.,3) for i in range(nx)] for j in range(nyy)])
for j in range(nyy):
    u=j/(nyy-1)
    for i in range(nx): q_=i/(nx-1)*2-1; hh=zc*(1-u)-.08*u; p=w(PO['x']+q_*(15+5*u),PO['y']-18-hh*U*CE,hh); V.append(p+np.array([0,-.30-.09*qf[j,i]*(.3+u)-.14*math.sin(math.pi*u)+.10*abs(q_)**3,0])); e_=float(np.clip(smooth(.02,.34,qf[j,i])+smooth(.10,.0,u)+smooth(.80,1,u)*.8+.7*smooth(.80,1,abs(q_)),0,1)); C.append(mix('#7fcdf2','#ffffff',e_))
put(B().add(V,[(j*nx+i,(j+1)*nx+i,(j+1)*nx+i+1,j*nx+i+1) for j in range(nyy-1) for i in range(nx-1)],np.array(C)).mesh('chute',M.MAT))
ec=B(); [ec.ball(w(PO['x']+r.normal()*11,PO['y']-10+r.normal()*3.5,-.04),r.uniform(.05,.13),'#ffffff',2) for _ in range(46)]; put(ec.mesh('ecume',M.MAT))
pris.extend([(PO['x'],PO['y']-50,46),(PO['x'],PO['y'],50)]); pris.extend([(p[0],p[1],20) for p in BR[::5] if np.hypot(*(p-CX))>42]); pris.extend([(p[0],p[1],16) for p in ST[::6]])
# panneau, lieux
sg=M.WD['sign']; pris.append((sg['x'],sg['y']-20,38))
def mot(b):
    for x,h,c in((.13,.27,'#96b3da'),(-.09,.36,'#7f9fcb')): b.tube([(x,-.0,-.18),(x,-.0,-.18+h*.60)],[h*.60,h*.25],c,4); b.tube([(x,-.0,-.18+h*.60),(x,-.0,-.18+h)],[h*.265,.004],'#ffffff',4)
put(panneau(mot).mesh('pan',M.MAT),w(sg['x'],sg['y'],0),1.35,-.05)
L={}; [L.setdefault(p['kind'],[]).append(p) for p in LX['places']]
def lieu(k,f,s,rad,dy,rz=0,flip=None):
    for i,p in enumerate(L.get(k,[])):
        if isinstance(f,str): vivant(f.replace('*',str(i%2)),p['x'],p['y'],s,p['flip'])
        else: objet(f(i),p['x'],p['y'],None,s,rz,flip=p['flip'] if flip is None else flip); k in('chalet','refuge') and vivant(k,p['x'],p['y'])
        pris.append((p['x'],p['y']+dy,rad)); pris.append((p['x'],p['y']-4,rad*.7))
lieu('chalet',lambda i:plankhouse(porte=False),1.12,52,-34,.0,False); lieu('refuge',lambda i:plankhouse(roof='#6d7f9e',snow=True,porte=False),.98,48,-30,0,False)
lieu('cow','vache*',1,33,-16); lieu('ibex','bouquetin',1,36,-24); lieu('marmot','marmotte',1,25,-14); lieu('cairn',lambda i:cairn(),1.1,18,-8); lieu('snowman','bonhomme',1,28,-24); [devant(p['x'],p['y'],26) for k in('cow','ibex','marmot','snowman') for p in L.get(k,[])]
y0,y1,y2=[lis(i,206) for i in range(3)]
for f,a,b,rad,s,rz in(('mouton',y0+40,FA-60,28,1.,None),('mouton',y0+40,FA-60,28,.93,None),('vache1',y0+40,FA-60,42,.96,None),('renard',y1+60,y0-40,26,.93,None),('marmotte',y2+60,y1-60,23,.94,None),('bouquetin',y2+60,y1-60,33,.91,None),('luge',SY+430,y2-10,26,1.,.62),('lapin',SY+350,y2-10,24,.97,None)):
    p=place(a,b,rad,ok=lambda x,y:flanc([[x,y]])[0]>rad+8 and eauv([[x,y]])[0]<-rad*.7,n=6000,dy=-13)
    if not p: print('pas de place',f); continue
    fl=r.random()<.5; devant(*p,rad); rz is None and r.normal(); q=None 
    if f=='mouton': q=next((q for q in((p[0]+a_,p[1]+b_) for a_,b_ in((-46,16),(46,16),(-50,2),(50,2),(-44,-14),(44,-14))) if 20<q[0]<W-20 and dmin([q],S)[0]>38 and dmin([q],ND)[0]>58),None); q and (pris.append((q[0],q[1]-8,18)),devant(*q,16))
    vivant(f,*p,s,fl,**(dict(agneau=[round(q[0]-p[0],1),round(q[1]-p[1],1),int(q[0]<p[0])]) if q else {}))
pris.extend([(66+d,SY+205,34) for d in(-40,0,40)])  # l'aigle
# arbres
dedans=lambda x,y,m=14:flanc([[x,y]])[0]>m
TR=[]
def seme(libk,forme,ya,yb,s0,s1,n,sep,tries,cond):
    c=0
    for _ in range(int(tries)):
        if c>=n: break
        s=s0+(s1-s0)*r.random()**1.5; x,y=r.uniform(-12,W+12),r.uniform(ya,yb)
        if not cond(x,y) or any(np.hypot(x-a,(y-b)*1.3)<sep*(s+q_)/2 for a,b,q_ in TR) or not tient(forme,x,y,s): continue
        TR.append((x,y,s)); objet(libk[r.integers(len(libk))],x,y,None,s,r.random()*6); c+=1
    return c
PV=[pine(k,tone=t_).mesh('pin',M.LEAF) for k,t_ in((1,0),(4,0),(2,1),(3,2))]; PN=[pine(k,True).mesh('pn',M.LEAF) for k in(5,6)]; AR=[tree(k,i).mesh('ar',M.LEAF) for k,i in(('oak',2),('lime',8),('deep',10),('oak',1))]
k_=M.k; dansf=lambda x,y:lis(1,x)+6<y<lis(0,x)-4
print('arbres',seme(AR,'tree',y0+20,FA-40,.95,1.45,9*k_,70,2500,lambda x,y:y>lis(0,x)+20),seme(PV,'pine',y1,y0,1.2,1.5,20*k_,46,4000,dansf),seme(PV,'pine',y1,y0,.75,1.15,95*k_,28,6000,dansf),seme(PV,'pine',y2+150,y1,.6,1.0,12*k_,40,700,lambda x,y:y<lis(1,x)),seme(PN,'pine',SY+300,y2-14,.8,1.25,16*k_,42,3000,lambda x,y:y<lis(2,x)-8 and dedans(x,y,30)))
def sem(libk,ya,yb,s0,s1,n,rad,cond=lambda x,y:True,rz=6.28,z0=None,tries=30):
    c=0
    for _ in range(int(n*tries)):
        if c>=n: break
        x,y=r.uniform(-4,W+4),r.uniform(ya,yb); s=r.uniform(s0,s1)
        if not cond(x,y) or eauv([[x,y]])[0]>-5-8*min(1,rad*s/16) or not libre(x,y-4,rad*s,3,2) or any((x-a)**2+((y-b)*1.4)**2<(14*q_+rad*s)**2 for a,b,q_ in TR): continue
        objet(libk[r.integers(len(libk))],x,y,z0,s,r.random()*rz); pris.append((x,y,rad*s*.8)); c+=1
RM=[rock(k).mesh('r',M.MAT) for k in(1,2,5)]; RG=[rock(k,False,t_).mesh('r',M.MAT) for k,t_ in((1,'#a9a6a6'),(2,'#b9b4ae'),(5,'#9b9aa0'),(7,'#aeb0b8'))]
def rocneige(k):
    v,f=ico(4); dd=1+.32*fbm(v,.9,2,k*3.1); c=lin('#9a9ca6')*(.62+.45*np.clip(v[:,2:3]*.5+.5,0,1)); m_=np.clip((v[:,2]-.25+.3*fbm(v,2.2,2,k+9))*5,0,1)[:,None]; return B().add(v*dd[:,None]*np.array([1,.8,.72]),f,c*(1-m_)+lin('#ffffff')*m_)
RN=[rocneige(k).mesh('rn',M.MAT) for k in(1,2,5)]; gris=lambda x,y:lis(2,x)+6<y<lis(1,x)-6; bl=lambda x,y:y<lis(2,x)-6 and dedans(x,y,22)
sem(RG,y2,y1,.55,.85,9*k_,46,gris); sem(RG,y2,y1,.22,.42,34*k_,34,gris); sem(RG,y2,y1,.07,.14,150*k_,40,gris); sem(RN,SY+240,y2,.22,.5,16*k_,40,bl); sem(RM,y0,FA-20,.14,.3,14*k_,34,lambda x,y:y>lis(0,x))
sem([bush(1).mesh('b',M.LEAF),bush(3,'#e8303a').mesh('b',M.LEAF)],y0,FA-20,.8,1.2,14*k_,20,lambda x,y:y>lis(0,x)); sem([fern(1).mesh('f',M.LEAF)],y1,y0,.7,1.1,24*k_,14,dansf); sem([mushroom(1).mesh('m',M.MAT)],y1,y0,.9,1.3,8*k_,10,dansf); sem([bush(2,pal=('#5d7f3e','#a9c060')).mesh('b',M.LEAF)],y2+40,y1,.45,.8,14*k_,20,gris)
FL=[[flower('#ffffff').mesh('f',M.MAT)],[flower('#5f7dff',petals=5).mesh('f',M.MAT)],[flower('#ff78ab',petals=5).mesh('f',M.MAT)],[tulip('#ffc629').mesh('f',M.MAT)],[flower('#a87bf0',petals=5).mesh('f',M.MAT)]]
for i in range(int(46*k_)):
    cx,cy=r.uniform(0,W),r.uniform(y0+10,FA-14); q_=FL[r.integers(5)]
    for _ in range(r.integers(4,11)):
        a,R=r.random()*6.28,26*math.sqrt(r.random()); x,y=cx+math.cos(a)*R,cy+math.sin(a)*R*.62
        if y>lis(0,x)+4 and y<FA-14 and eauv([[x,y]])[0]<-9 and libre(x,y,4,1,2) : objet(q_[0],x,y,None,r.uniform(.95,1.35),r.random()*6); pris.append((x,y,4.5))
for i in range(int(20*k_)):
    x,y=r.uniform(0,W),r.uniform(y2+20,y1-10)
    if gris(x,y) and eauv([[x,y]])[0]<-20 and libre(x,y,9,2,2): [objet(FL[1+(i%2)*3][0],x+r.normal()*7,y+r.normal()*5,None,.95) for _ in range(3)]
herbe(int(26000*k_),y0-60,FA-4,lambda P:(P[:,1]<bordf(P[:,0])-4)&(P[:,1]>lis(0,P[:,0])-20)&(eauv(P)<-6)&(nz(P,.022,14,2)+.5*r.random(len(P))>.05),csol,zsol); herbe(int(9000*k_),y1,y0,lambda P:(eauv(P)<-6)&(nz(P,.022,14,2)>.0),csol,zsol)
# sommet : fanion, échelle vers la mer de nuages, aigle
b=B(); X=SX; H0,H1=LX['pathTop']+4,M.TOP-20
for sd in(-1,1): b.tube([w(X+sd*13,H0,.1),w(X+sd*13,H1,.1)],.045,'#a8713f',8)
for yy in np.arange(math.ceil(H1/13)*13,H0,13): b.tube([w(X-13,yy,.12),w(X+13,yy,.12)],.035,'#d79a5c',7)
o=b.mesh('echelle',M.MAT); ob=put(o); ob.location=(0,-.35,.2)
put(flagpole().mesh('fan',M.MAT),w(SX+22,SY+78,.1),1.0)
vivant('aigle',66,SY+215)
import nuage_frontiere; nuage_frontiere.banc(M,w,put,r)
rendu()
