from kit import *
def tree(kind,seed):
    r=np.random.default_rng(seed); b=B()
    pal={'oak':('#2f7d35','#8fd24f','#c3ee72'),'lime':('#4b9a2f','#b7e35a','#e2f78c'),'pink':('#d9608f','#ffb3cd','#ffe0ea'),'deep':('#1f6a3c','#5fb851','#94d968')}[kind]
    bark='#8a5a35' if kind!='pink' else '#6f4a3a'
    b.tube([(0,0,-.05),(0,0,.12),(.02,0,.4),(-.02,0,.8),(0,0,1.1)],[.2,.135,.11,.10,.08],bark,12,ridge=.05)
    b.tube([(0,0,.55),(.18,0,.85),(.3,.02,1.0)],[.06,.05,.03],bark,7)
    n=r.integers(4,6); bl=[((0,.02,1.55),.44)]
    for i in range(n):
        a=i/n*2*math.pi+r.random()*.6; bl.append(((math.cos(a)*.42,math.sin(a)*.36,1.08+.18*r.random()),.33+.09*r.random()))
    b.leafy(bl,.082,pal[0],pal[1],1.35,hi=pal[2])
    if kind=='oak' and seed%2:
        for i in range(12):
            q,rr=bl[r.integers(len(bl))]; a=-math.pi/2+(r.random()-.5)*2.2; e=-.15+r.random()*.9; b.ball(np.array(q)+rr*1.02*np.array([math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)]),.062,'#e8303a',2,c2='#a81426')
    return b
def pine(seed,snow=False,tone=0):
    r=np.random.default_rng(seed); b=B(); b.tube([(0,0,-.05),(0,0,.5)],[.12,.09],'#6b4429',9,ridge=.05)
    dark,light=[('#0f4a3a','#3f9c66'),('#17543a','#57ab5c'),('#0d4448','#3a9080')][tone]; T=5; H=2.35
    for t in range(T):
        z0=.28+t*.37; h=.68-.045*t; R=.58*(1-t/(T+.55)); 
        b.tube([(0,0,z0+.04),(0,0,z0+h)],[R*.82,.02],dark,14)
        n=int(150*(1-t/(T+1.5))); 
        for ring in range(5):
            u=ring/5; m=int(n*(1-u*.8)/3); a=np.arange(m)/m*2*np.pi+r.random(m)*.25; rr=R*(1-u*.92); z=z0+h*u*.95-.05*(1-u)+.03*r.normal(size=m)
            P=np.stack([np.cos(a)*rr,np.sin(a)*rr,z],1); N=np.stack([np.cos(a),np.sin(a),np.full(m,.55)],1); up=np.stack([np.cos(a)*.8,np.sin(a)*.8,np.full(m,-.75)],1)
            k=np.clip((t/T)*.55+(1-u)*.42+.08*r.normal(size=m),0,1)[:,None]; col=lin(dark)*(1-k)+lin(light)*k; sn=np.clip((u-.12)*3+.35*r.normal(size=m),0,1)[:,None] if snow else 0; col=col*(1-sn)+lin('#f4f9ff')*sn; b.cards(P,N,.15,col,up=up,asp=.36,tilt=.15)
    b.leafy([((0,0,.28+4*.37+.55),.05)],.05,dark if not snow else '#e6f0fa',light if not snow else '#ffffff'); return b
def bush(seed,berries=None,pal=('#2f7f38','#8fd457')):
    r=np.random.default_rng(seed); b=B(); bl=[((0,0,.24),.3),((-.27,-.02,.16),.21),((.27,.02,.17),.22),((.08,-.18,.13),.19)]; b.leafy(bl,.07,pal[0],pal[1],1.35,hi='#c0ee76')
    if berries:
        for i in range(12):
            q,rr=bl[r.integers(4)]; a=-math.pi/2+(r.random()-.5)*2.4; e=r.random()*1.0; b.ball(np.array(q)+rr*1.04*np.array([math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)]),.045,berries,2)
    return b
def flower(col,mid='#ffb31a',petals=6,h=.27,c2=None):
    b=B(); b.tube([(0,0,-.03),(.015,0,h*.5),(0,-.01,h)],.016,'#4f9a3c',5); 
    for s in(-1,1): b.ball((s*.06,0,h*.35),(.065,.03,.012),'#63b045',2,rotm(0,-s*.6,0))
    R=rotm(-.65*-1,0,0)
    for i in range(petals):
        a=i/petals*2*math.pi; p=R@np.array([math.cos(a)*.075,math.sin(a)*.075,.0]); b.ball(p+np.array([0,-.01,h]),(.052,.036,.016),col,2,R@rotm(0,-.2,0) if 0 else R@rotm(0,0,a),c2=c2)
    b.ball(R@np.array([0,0,.018])+np.array([0,-.01,h]),(.036,.036,.026),mid,2); return b
def tulip(col): 
    b=B(); b.tube([(0,0,-.03),(0,0,.24)],.017,'#4f9a3c',5)
    for s in(-1,1): b.ball((s*.05,0,.11),(.022,.012,.11),'#5dab45',2,rotm(0,s*.35,0))
    for i in range(5): a=i/5*2*math.pi; b.ball((math.cos(a)*.032,math.sin(a)*.032,.3),(.036,.036,.065),col,2,rotm(math.sin(a)*.2,math.cos(a)*-.2,0))
    return b
def mushroom(seed,col='#e2333b',s=1):
    b=B(); b.tube([(0,0,-.03),(.01,0,.1),(0,0,.24)],[.085,.06,.055],'#fdf1dc',10); v,f=ico(3); q=v.copy(); q[:,2]=np.where(q[:,2]<0,q[:,2]*.18,q[:,2]*.85); b.add(q*np.array([.2,.2,.2])+np.array([0,0,.22]),f,np.where(v[:,2:3]<-.02,lin('#f6e3c4'),lin(col)))
    r=np.random.default_rng(seed)
    for i in range(9):
        a=i*2.4+r.random()*.5; e=.35+1.1*((i*.37)%1); d=np.array([math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)*.85]); b.ball(d*.198+np.array([0,0,.22]),.026+.012*r.random(),'#ffffff',2)
    return b
def fern(seed):
    r=np.random.default_rng(seed); b=B(); P=[];N=[];U=[];C=[]
    for i in range(9):
        a=i/9*2*math.pi+r.random()*.3; L=.42+.12*r.random()
        for k in range(12):
            t=(k+1)/12; x=L*t; z=.32*math.sin(t*2.1)+.02; w=.10*math.sin(math.pi*min(1,t*.9+.12))
            for s in(-1,1): P.append([math.cos(a)*x-math.sin(a)*s*w*.55,math.sin(a)*x+math.cos(a)*s*w*.55,z]);N.append([0,-.2,1]);U.append([-math.sin(a)*s+math.cos(a)*.5,math.cos(a)*s+math.sin(a)*.5,-.1]);C.append(mix('#2b7a40','#83cf5c',t*.8+.2*r.random()))
    b.cards(np.array(P),np.array(N),.068,np.array(C),up=np.array(U),asp=.4,tilt=.1); return b
def rock(seed,moss=True,tone='#b4b2ae'):
    v,f=ico(4); d=1+.32*fbm(v,.9,2,seed*3.1)+.05*fbm(v,4,2,seed); q=v*d[:,None]*np.array([1,.8,.72]); q[:,2]=np.maximum(q[:,2],-.35); t=np.clip(v[:,2]*.5+.5,0,1)[:,None]; c=lin(tone)*(.62+.45*t)
    if moss: m=np.clip((v[:,2]-.45+.5*fbm(v,2.2,2,seed+9))*4,0,1)[:,None]; c=c*(1-m)+lin('#7fbf4a')*m
    return B().add(q,f,np.clip(c,0,1))
def eyes(b,p,dx,r,fwd,up=.3):
    for s in(-1,1): q=np.array(p)+np.array([s*dx,0,0]); b.ball(q,r,'#2a1a14',2); b.ball(q+np.array([-.3*r,-r*.8,r*.45]),r*.33,'#ffffff',1)
def rabbit(col='#fbf6ef',ear='#ffb7bf',belly='#ffffff'):
    b=B(); b.ball((0,.1,.24),(.2,.24,.23),col,3); b.ball((0,-.08,.2),(.14,.12,.16),belly,3); b.ball((0,-.12,.55),(.18,.17,.165),col,3)
    for s in(-1,1):
        R=rotm(.12,s*.16,0); b.ball((s*.085,-.06,.84),(.058,.036,.2),col,3,R); b.ball((s*.087,-.09,.84),(.032,.02,.15),ear,3,R); b.ball((s*.1,-.17,.05),(.062,.1,.05),col,2); b.ball((s*.095,-.24,.48),(.05,.03,.035),'#ffc9cf',2)
    b.ball((0,.34,.2),.09,'#ffffff',2,bump=.2,bf=4); eyes(b,(0,-.265,.58),.082,.034,1); b.ball((0,-.295,.52),(.024,.016,.018),'#f07a8a',2); return b
def fox():
    b=B(); o='#f0802e'; b.ball((0,.12,.24),(.19,.24,.22),o,3); b.ball((0,-.07,.22),(.12,.1,.15),'#fff4e4',3); b.ball((0,-.1,.56),(.215,.18,.17),o,3)
    for s in(-1,1):
        b.ball((s*.1,-.18,.5),(.105,.1,.085),'#fff4e4',3); b.tube([(s*.13,-.07,.66),(s*.155,-.07,.76),(s*.17,-.07,.86)],[.075,.045,.008],o,8); b.tube([(s*.133,-.115,.68),(s*.158,-.1,.8)],[.04,.006],'#4a2a1c',8); b.ball((s*.09,-.16,.05),(.055,.09,.05),'#4a2a1c',2)
    b.ball((0,-.27,.5),(.055,.07,.045),'#fff4e4',2); b.ball((0,-.335,.515),.026,'#2a1a14',2); eyes(b,(0,-.265,.585),.088,.03,1)
    b.tube([(.1,.25,.12),(.34,.22,.14),(.48,.12,.28),(.47,.06,.42)],[.05,.115,.12,.08],o,12); b.ball((.465,.04,.46),(.085,.08,.1),'#fff4e4',3); return b
def hedgehog():
    b=B(); b.ball((0,-.1,.17),(.17,.18,.14),'#f2d2a4',3); b.ball((0,.07,.2),(.22,.22,.2),'#6b4630',3); r=np.random.default_rng(4); n=420; N=norm(r.normal(size=(n,3))); N=N[(N[:,1]>-.45)&(N[:,2]>-.35)]; P=np.array([0,.07,.2])+N*np.array([.22,.22,.2]); t=r.random(len(P))[:,None]
    b.cards(P+N*.02,np.cross(N,norm(r.normal(size=N.shape))),.075,lin('#5a3a28')*(1-t)+lin('#b88a5c')*t,up=norm(N+np.array([0,.5,.2])),asp=.16,tilt=.1)
    b.ball((0,-.29,.16),(.05,.06,.045),'#f2d2a4',2); b.ball((0,-.35,.175),.03,'#2a1a14',2); eyes(b,(0,-.25,.235),.075,.028,1)
    for s in(-1,1): b.ball((s*.14,-.08,.29),(.045,.025,.045),'#d9ae7c',2); b.ball((s*.09,-.16,.03),(.045,.06,.03),'#d9ae7c',2)
    return b
def fawn():
    b=B(); c='#c98748'; b.ball((.02,0,.52),(.27,.15,.17),c,3,rotm(0,-.12,0)); b.ball((.0,-.02,.45),(.2,.12,.1),'#f7e3c4',3)
    for x,y in((-.16,-.07),(-.14,.08),(.2,-.07),(.22,.08)): b.tube([(x,y,.48),(x-.01,y,.24),(x,y,.0)],[.05,.032,.034],c,8); b.ball((x-.005,y-.005,.03),(.036,.036,.035),'#5a3622',2)
    b.tube([(-.18,0,.58),(-.26,-.03,.74),(-.3,-.05,.86)],[.095,.075,.07],c,10); b.ball((-.33,-.08,.93),(.135,.12,.12),c,3); b.ball((-.42,-.15,.88),(.07,.065,.052),'#f7e3c4',2,rotm(0,0,.6)); b.ball((-.475,-.19,.9),.026,'#2a1a14',2)
    for q in((-.40,-.165,.965),(-.28,-.2,.965)): b.ball(q,.03,'#2a1a14',2); b.ball(np.array(q)+[-.01,-.024,.012],.01,'#ffffff',1)
    for s,p in((-1,(-.44,.03,1.02)),(1,(-.2,-.04,1.03))): b.ball(p,(.10,.032,.05),c,2,rotm(0,-s*-.5,0)); b.ball(np.array(p)+[0,-.02,0],(.065,.02,.03),'#ffc9b8',2,rotm(0,s*.5,0))
    b.ball((.31,.0,.6),(.055,.05,.075),'#ffffff',2); r=np.random.default_rng(2)
    for i in range(9): x=-.1+.045*i; b.ball((x,-.115+.0*i,.585+.05*math.sin(i*2.2)),.02,'#ffeccc',1)
    return b
def owl():
    b=B(); b.ball((0,0,.24),(.19,.16,.24),'#a06b3e',3); b.ball((0,-.07,.2),(.135,.11,.17),'#f3dcb4',3); b.ball((0,-.02,.47),(.19,.16,.15),'#a06b3e',3)
    for s in(-1,1): b.tube([(s*.11,0,.56),(s*.16,-.01,.68)],[.05,.005],'#7d4f2b',7); b.ball((s*.085,-.13,.47),(.085,.05,.085),'#fff6e2',3); b.ball((s*.08,-.175,.47),.042,'#2a1a14',2); b.ball((s*.08-.012,-.21,.487),.014,'#ffffff',1); b.ball((s*.185,.0,.25),(.045,.11,.17),'#7d4f2b',2)
    b.tube([(0,-.18,.44),(0,-.215,.4)],[.032,.004],'#ffb020',7); return b
def duck(s=1,col='#ffd23a'):
    b=B(); b.ball((0,0,.1),(.26,.17,.13),col,3); b.tube([(.18,0,.14),(.31,0,.24)],[.09,.01],col,8); b.ball((-.17,-.02,.34),(.125,.12,.12),col,3); b.tube([(-.12,0,.12),(-.17,-.01,.3)],[.1,.085],col,9); b.ball((-.295,-.05,.325),(.07,.055,.025),'#ff8a1f',2); b.ball((.05,-.15,.14),(.14,.04,.075),'#f5bc1c',2,rotm(0,.2,0))
    for y in(-.115,.06): b.ball((-.215,y,.38),.024,'#2a1a14',2)
    b.ball((-.225,-.137,.388),.009,'#ffffff',1); return b
def house():
    b=B(); w=B()
    zz=np.linspace(-.05,3.1,26); rad=.50+.42*np.exp(-np.maximum(zz,0)*3.0)-.05*zz; pts=[(.05*math.sin(z*1.4),0,z) for z in zz]
    b.tube(pts,rad,np.array([mix('#7b4c2c','#a8713f',min(1,z/2.4)) for z in np.maximum(zz,0)]),40,ridge=.055)
    for a in(-2.7,-2.2,-.95,-.35,.4,2.4,1.4): b.tube([(math.cos(a)*.42,math.sin(a)*.42,.42),(math.cos(a)*.78,math.sin(a)*.74,.12),(math.cos(a)*1.12,math.sin(a)*1.05,-.06)],[.2,.15,.05],'#80502e',10,ridge=.05)
    # porte, cadre, marches
    yf=-.80; 
    b.box((0,yf+.17,.47),(.52,.2,.72),'#5b371f',r=.09); b.ball((0,yf+.17,.80),(.26,.1,.26),'#5b371f',3)
    b.box((0,yf+.08,.44),(.38,.1,.62),'#e2553f',r=.04); b.ball((0,yf+.08,.74),(.19,.05,.19),'#e2553f',3); b.ball((.12,yf+.015,.45),.032,'#ffd24a',2); 
    for x in(-.065,.065): b.box((x,yf+.025,.44),(.012,.02,.6),'#a83426',r=.005)
    w.ball((0,yf+.03,.74),(.085,.02,.085),'#ffcf5c',3)
    b.box((0,yf-.08,.05),(.62,.3,.1),'#b9b3a8',r=.05); b.box((0,yf-.24,.01),(.74,.22,.06),'#a9a398',r=.03)
    # fenêtre ronde
    def win(x,z,r,y): 
        b.ball((x,y,z),(r*1.28,.09,r*1.28),'#5b371f',3); w.ball((x,y-.055,z),(r,.05,r),'#ffc94f',3); b.box((x,y-.105,z),(r*1.9,.025,.035),'#5b371f',r=.01); b.box((x,y-.105,z),(.035,.025,r*1.9),'#5b371f',r=.01)
    win(-.02,1.86,.2,-.36)
    # balcon
    zb=1.24; a=np.linspace(-math.pi*.98,-.02*math.pi,22); 
    for r0,r1 in((.42,.92),): 
        for i in range(len(a)-1): m=(a[i]+a[i+1])/2; b.box((math.cos(m)*.68,math.sin(m)*.66,zb),(.52,.115,.05),mix('#b97b45','#d79a5c',rng.random()),rotm(0,0,m),r=.015)
    b.tube([(math.cos(t)*.92,math.sin(t)*.89,zb+.3) for t in a],.028,'#8a5832',7); 
    for t in a[::2]: b.tube([(math.cos(t)*.92,math.sin(t)*.89,zb-.02),(math.cos(t)*.92,math.sin(t)*.89,zb+.31)],.022,'#8a5832',6)
    # échelle
    for x in(.52,.76): b.tube([(x,-.98,-.03),(x-.02,-.80,zb+.12)],.026,'#c58a50',6)
    for k in range(7): t=(k+.6)/7; b.tube([(.52,-.98+.18*t,zb*t),(.75,-.98+.18*t,zb*t)],.021,'#dba468',6)
    # branche, chouette, balançoire
    b.tube([(.35,-.1,2.05),(.9,-.24,2.12),(1.38,-.3,2.02)],[.13,.09,.05],'#8a5832',10,ridge=.05)
    for x in(1.0,1.26): b.tube([(x,-.27,2.05),(x,-.3,.62)],.012,'#ecd9b0',5)
    b.box((1.13,-.3,.6),(.4,.2,.05),'#e2553f',r=.02)
    # lanterne
    b.tube([(-.5,-.3,2.0),(-.88,-.42,2.05)],[.07,.035],'#8a5832',8); b.tube([(-.85,-.42,2.03),(-.85,-.42,1.86)],.01,'#5b371f',5); w.ball((-.85,-.42,1.76),(.075,.075,.1),'#ffcf5c',3); b.tube([(-.85,-.42,1.83),(-.85,-.42,1.90)],[.09,.02],'#5b371f',10); b.box((-.85,-.42,1.655),(.13,.13,.03),'#5b371f',r=.01)
    bl=[((0,.05,3.55),.86),((-.78,-.02,3.05),.62),((.80,.0,3.08),.62),((-.42,-.42,2.86),.5),((.42,-.42,2.88),.5),((0,-.35,3.25),.62),((-.45,.1,3.85),.5),((.5,.1,3.8),.52)]
    b.leafy(bl,.098,'#23703a','#86cf50',1.35,hi='#c4ef74'); return b,w
def bridge(L=1.5,W=1.0):
    b=B(); n=9
    f=lambda t:.10+.22*math.sin(math.pi*t)
    for i in range(n): t=(i+.5)/n; b.box((0,(t-.5)*L,f(t)),(W,L/n*.88,.07),mix('#c28449','#e0a869',rng.random()),rotm(.55*math.cos(math.pi*t),0,rng.normal()*.02),r=.022,jit=.12)
    for s in(-1,1):
        b.tube([(s*W*.5,(t-.5)*L*1.02,f(t)+.30) for t in np.linspace(0,1,12)],.035,'#8a5832',8)
        for t in(.02,.34,.66,.98): b.tube([(s*W*.5,(t-.5)*L*1.02,f(t)-.12),(s*W*.5,(t-.5)*L*1.02,f(t)+.36)],.045,'#7b4c2c',8); b.ball((s*W*.5,(t-.5)*L*1.02,f(t)+.37),.055,'#a8713f',2)
    return b
def sign():
    b=B(); b.tube([(0,0,-.05),(0,0,.75)],[.06,.05],'#8a5832',9,ridge=.05); 
    for z in(.55,.79): b.box((0,-.07,z),(.95-.06*(z>.6),.08,.22),'#c98a4a',rotm(0,.02*(1 if z>.6 else -1),0),r=.03,jit=.15)
    b.tube([(0,-.13,.50),(0,-.13,.60)],.03,'#8a5832',7)
    for z,r in((.56,.16),(.66,.13),(.76,.095)): b.tube([(0,-.14,z),(0,-.14,z+.17)],[r,.01],'#2f8a48',14)
    return b
def log():
    b=B(); b.tube([(-.5,0,.16),(0,.02,.165),(.5,0,.16)],[.17,.16,.165],'#80502e',18,ridge=.05); b.tube([(-.52,0,.16),(-.51,0,.16)],[.14,.14],'#e8c08a',18); b.tube([(-.535,0,.16),(-.525,0,.16)],[.08,.08],'#cf9d62',18); b.leafy([((.1,-.02,.3),.09),((.24,0,.3),.07)],.05,'#4d9a3a','#9bd45c'); return b
def butterfly(col,c2): return B()
def reeds(seed):
    r=np.random.default_rng(seed); b=B()
    for i in range(9): x,y=r.normal(size=2)*.12; h=.5+.35*r.random(); l=r.normal()*.12; b.tube([(x,y,-.05),(x+l*.4,y,h*.6),(x+l,y,h)],[.022,.018,.004],mix('#4f9a3c','#8fcf55',r.random()),5)
    for i in range(4): x,y=r.normal(size=2)*.1; h=.72+.22*r.random(); b.tube([(x,y,0),(x,y,h)],.012,'#6aa744',5); b.tube([(x,y,h-.04),(x,y,h-.02),(x,y,h+.13),(x,y,h+.15)],[.01,.04,.04,.01],'#7b4526',9)
    return b
def lily(fl=True):
    b=B(); a=np.linspace(.25,2*math.pi-.05,26); v=[(0,0,.012)]+[(math.cos(t)*.2,math.sin(t)*.2,.015+.01*math.sin(t*5)) for t in a]; b.add(v,[(0,i,i+1) for i in range(1,26)],lin('#5cb650'))
    if fl:
        for k,(n,r0,e) in enumerate(((8,.075,.35),(6,.045,.9))):
            for i in range(n): t=i/n*2*math.pi+k*.3; b.ball((math.cos(t)*r0,math.sin(t)*r0,.05+.03*k),(.06,.026,.014),'#ff9cc0' if k==0 else '#ffd3e2',2,rotm(0,0,t)@rotm(0,-e,0))
        b.ball((0,0,.09),.025,'#ffc62e',2)
    return b
