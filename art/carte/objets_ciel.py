from kit import *
def cloud(seed,n=9,c='#ffffff',c2='#cfe0f4',flat=.55):
    r=np.random.default_rng(seed); b=B(); P=[((0,0,.18),.42)]
    for i in range(n): x=r.uniform(-1,1); P.append(((x*.78,r.uniform(-.22,.22),.10+.16*r.random()),.36*(1-abs(x)*.42)+.05*r.random()))
    for i in range(3): x=r.uniform(-.4,.4); P.append(((x,.05,.42),.26+.06*r.random()))
    for p,q in P:
        v,f=ico(3); t=np.clip((v[:,2]*q+p[2]+.1)/.55,0,1)[:,None]; w=v*q; w[:,2]=np.where(w[:,2]<0,w[:,2]*flat,w[:,2]); b.add(w+np.array(p),f,lin(c2)*(1-t)+lin(c)*t)
    return b
def balloon(cols=('#ff5a5f','#ffd23a','#ff8a3d','#ffffff')):
    b=B(); n=48; m=20; V=[];C=[]
    for j in range(m+1):
        e=j/m*math.pi; rr=.62*math.sin(e)**.85 if 0<j<m else .02; z=1.75+.72*math.cos(e)*(1 if e<math.pi/2 else 1.18); 
        if e>2.65: rr=max(rr,.12)
        for i in range(n): a=i/n*2*math.pi; g=1+.02*math.cos(a*12); V.append((math.cos(a)*rr*g,math.sin(a)*rr*g,z)); C.append(lin(cols[(i//6)%len(cols)]))
    b.add(V,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n)],np.array(C))
    for a in(.7,2.4,3.9,5.5): b.tube([(math.cos(a)*.14,math.sin(a)*.14,.95),(math.cos(a)*.15,math.sin(a)*.15,.42)],.01,'#8a5832',5)
    b.tube([(0,0,.12),(0,0,.42)],[.13,.18],'#c98a4a',14,ridge=.04); b.tube([(0,0,.41),(0,0,.46)],[.2,.2],'#8a5832',14); return b
def rainbow(R=3.1):
    b=B(); cs=['#ff5a5f','#ff9f45','#ffd93a','#5fd068','#46b3ff','#a07bff']; a=np.linspace(0,math.pi,60)
    for i,c in enumerate(cs): rr=R-i*.17; b.tube([(math.cos(t)*rr,0,math.sin(t)*rr) for t in a],.095,c,10)
    return b
def star(c='#ffd23a',face=False):
    b=B(); v=[(0,-.12,0),(0,.12,0)]
    for i in range(10): a=math.pi/2+i*math.pi/5; q=.5 if i%2==0 else .24; v.append((math.cos(a)*q,0,math.sin(a)*q))
    f=[(0,2+i,2+(i+1)%10) for i in range(10)]+[(1,2+(i+1)%10,2+i) for i in range(10)]
    b.add(v,f,np.array([lin('#fff0a0'),lin(c)]+[lin(c)]*10)); 
    if face: 
        for s in(-1,1): b.ball((s*.08,-.115,.03),(.025,.02,.035),'#5a3a12',2)
        b.tube([(-.05,-.125,-.05),(0,-.13,-.075),(.05,-.125,-.05)],.011,'#5a3a12',5)
    return b
def moon():
    b=B(); a=np.linspace(-1.95,1.95,36); P=[(-math.cos(t)*.72+.0,0,math.sin(t)*.72) for t in a]; b.tube(P,[max(.02,.30*math.cos(t/1.95*math.pi/2)**.8) for t in a],'#ffe89a',18)
    b.ball((-.80,-.27,.12),(.045,.03,.06),'#6b5a2a',2); b.tube([(-.72,-.29,-.05),(-.64,-.29,-.12),(-.56,-.27,-.10)],.018,'#6b5a2a',6); b.ball((-.62,-.27,.02),(.06,.03,.04),'#ffb98a',2)
    for x,z,r in((-.55,.42,.05),(-.78,-.28,.045),(-.5,-.48,.04)): b.ball((x,-.21,z),(r,.03,r),'#f0cf6e',2)
    return b
def rocket():
    b=B(); g=B(); z=np.linspace(0,1.5,18); rad=[.21+.08*math.sin(min(1,q/1.0)*math.pi*.8) if q<1.0 else .245*math.sqrt(max(0.0004,1-((q-1.0)/.5)**1.7)) for q in z]; b.tube([(0,0,q) for q in z],rad,np.array([lin('#ff5a5f') if q>1.02 else lin('#ffffff') for q in z]),26)
    b.ball((0,-.27,.78),(.14,.05,.14),'#ffb02e',3); b.ball((0,-.30,.78),(.1,.04,.1),'#6fd0ff',3); b.ball((-.03,-.335,.82),(.025,.01,.03),'#ffffff',1); b.tube([(0,0,.18),(0,0,.24)],[.268,.275],'#ff5a5f',26)
    for k in range(3): a=-math.pi/2+k*2*math.pi/3+.5; V=[(math.cos(a)*q,math.sin(a)*q,h) for q,h in((.2,.55),(.5,.08),(.5,-.16),(.2,.05))]; n=np.array([-math.sin(a),math.cos(a),0])*.03; b.add([np.array(p)+n for p in V]+[np.array(p)-n for p in V],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3)],lin('#ff5a5f'))
    b.tube([(0,0,-.08),(0,0,.02)],[.15,.19],'#5a6078',18); g.tube([(0,0,-.08),(0,0,-.3),(0,0,-.72)],[.13,.16,.01],'#ff9a2e',14); g.tube([(0,-.05,-.08),(0,-.05,-.26),(0,-.05,-.5)],[.08,.1,.01],'#ffe27a',12); return b,g
def castle():
    b=B(); g=B(); w='#fdf8ff'; sh='#e6dcf7'
    def tower(x,y,r,h,roof='#ff7fb0',flag='#ffd23a',win=(0.62,)):
        b.tube([(x,y,-.1),(x,y,h)],[r*1.06,r],w,30,cap=True); b.tube([(x,y,h),(x,y,h+.12)],[r*1.2,r*1.2],sh,30)
        for i in range(10): a=i/10*2*math.pi; b.box((x+math.cos(a)*r*1.12,y+math.sin(a)*r*1.12,h+.17),(r*.36,r*.36,.13),w,rotm(0,0,a),r=.02)
        H=r*3.1; b.tube([(x,y,h+.12),(x,y,h+.12+H*.45),(x,y,h+.12+H)],[r*1.12,r*.62,.015],roof,30); 
        for k in range(1,5): b.tube([(x,y,h+.12+H*k*.17),(x,y,h+.13+H*k*.17)],[r*(1.12-.19*k)*1.02]*2,'#ff9cc4',30)
        b.tube([(x,y,h+.1+H),(x,y,h+.55+H)],.018,'#b58a3a',6); b.box((x+.15,y,h+.45+H),(.28,.015,.17),flag,r=.006)
        for q in win: g.ball((x,y-r*.99,h*q),(r*.24,.04,r*.36),'#ffd765',3); b.ball((x,y-r*.94,h*q),(r*.34,.05,r*.46),'#c9b6ec',3)
    b.box((0,.15,.7),(2.3,.8,1.5),w,r=.05); 
    for i in range(8): b.box((-1.0+i*.286,-.22,1.5),(.17,.14,.2),w,r=.025)
    tower(-1.2,.0,.34,1.95,win=(.45,.78)); tower(1.2,.0,.34,1.95,win=(.45,.78)); tower(-.52,.45,.27,2.75,'#a98bff','#ff7fb0',(.8,)); tower(.52,.45,.27,2.75,'#a98bff','#ff7fb0',(.8,)); tower(0,.5,.44,3.35,win=(.62,.83))
    b.box((0,-.28,.5),(.78,.16,1.0),sh,r=.03); b.ball((0,-.28,1.0),(.39,.08,.36),sh,3); b.box((0,-.36,.44),(.56,.08,.88),'#8a5ad0',r=.02); b.ball((0,-.36,.88),(.28,.04,.27),'#8a5ad0',3); [b.box((x,-.41,.48),(.02,.02,.95),'#6b41ad',r=.005) for x in(-.14,0,.14)]; b.ball((.09,-.42,.48),.04,'#ffd23a',2)
    for x in(-.72,.72): g.ball((x,-.26,.86),(.1,.03,.17),'#ffd765',3); b.ball((x,-.25,.86),(.14,.03,.21),'#c9b6ec',3)
    g.ball((0,.05,2.35),(.0001,.0001,.0001),'#ffd765',1); return b,g
def plane():
    b=B(); c='#ff5a5f'; b.tube([(-.62,0,.3),(-.5,0,.31),(-.1,0,.33),(.4,0,.37),(.72,0,.42)],[.13,.17,.18,.11,.05],c,16); b.ball((-.64,0,.3),(.06,.13,.13),'#ffd23a',3); 
    for z in(.24,.58): b.ball((-.2,0,z),(.17,.78,.026),'#ffffff' if z<.5 else c,3)
    [b.tube([(x,y,.25),(x,y,.57)],.013,'#8a5832',5) for x in(-.28,-.12) for y in(-.5,.5)]; b.ball((.68,0,.44),(.1,.26,.018),'#ffffff',2); b.ball((.72,0,.55),(.1,.018,.14),'#ffd23a',2); b.ball((-.02,0,.5),(.09,.09,.09),'#6b4429',3); b.ball((-.08,-.01,.52),(.05,.075,.03),'#6fd0ff',2); b.ball((-.73,0,.3),(.012,.32,.035),'#fff3c4',2,rotm(.5,0,0)); return b
def bird(c='#46a6ff'):
    b=B(); b.ball((0,0,.16),(.16,.12,.13),c,3); b.ball((-.02,-.05,.12),(.11,.08,.09),'#ffffff',3); b.ball((-.13,-.02,.28),(.1,.095,.095),c,3); b.tube([(-.22,-.03,.28),(-.3,-.05,.26)],[.03,.004],'#ffb020',7); b.ball((-.17,-.095,.30),.02,'#1e2440',2); b.ball((.18,0,.2),(.1,.05,.02),c,2,rotm(0,-.4,0))
    for s in(-1,1): b.ball((.04,s*.2,.25),(.09,.17,.022),c,3,rotm(s*.55,0,s*-.2))
    return b
def planet():
    b=B(); v,f=ico(4); t=np.sin(v[:,2]*9+.4*v[:,0])[:,None]*.5+.5; b.add(v*.42,f,lin('#ff9f6b')*(1-t)+lin('#ffd0a0')*t); R=rotm(.38,.42,0)
    for q,c in((.62,'#ffe39a'),(.72,'#ffc4d8'),(.80,'#c9b6ff')): b.tube([R@np.array([math.cos(a)*q,math.sin(a)*q,0]) for a in np.linspace(0,2*math.pi,64)],[.05]*64,c,6)
    return b
def unicorn():
    b=B(); c='#ffffff'; b.ball((0,0,.5),(.33,.19,.2),c,3)
    for x,y in((-.2,-.09),(-.18,.09),(.2,-.09),(.22,.09)): b.tube([(x,y,.46),(x,y,.08)],[.075,.055],c,9); b.tube([(x,y,.09),(x,y,-.01)],[.06,.065],'#ffc62e',9)
    b.tube([(-.2,0,.58),(-.32,-.02,.8)],[.13,.1],c,11); b.ball((-.38,-.04,.92),(.145,.12,.125),c,3); b.ball((-.51,-.08,.86),(.085,.08,.07),'#ffd9e6',3); b.tube([(-.43,-.05,1.0),(-.52,-.06,1.27)],[.045,.004],'#ffc62e',9,ridge=.1)
    for s in(-1,1): b.ball((-.45,-.05+s*.09,.95),.028,'#2a1a3a',2); b.ball((-.32,s*.08-.03,1.05),(.035,.03,.07),c,2)
    for i,cc in enumerate(('#ff7fb0','#ffb02e','#5fd068','#46b3ff','#a07bff','#ff7fb0','#46b3ff')): b.ball((-.30+.025*i,.0-.02*(i%2)-.05,1.03-.072*i),(.085,.08,.075),cc,2); b.ball((.36+.03*math.sin(i),0,.6-.065*i),(.08,.07,.07),cc,2)
    return b
def kite():
    b=B(); cs=['#ff5a5f','#ffd23a','#46b3ff','#5fd068']; p=[(0,0,.55),(.36,0,.1),(0,0,-.5),(-.36,0,.1),(0,-.06,.1)]; [b.add([p[i],p[(i+1)%4],p[4]],[(0,1,2)],lin(cs[i])) for i in range(4)]
    P=[(.06*math.sin(k*1.2)+.05*k,0,-.5-.13*k) for k in range(9)]; b.tube(P,.012,'#ffffff',5); [b.ball(P[k],(.08,.02,.04),cs[k%4],2) for k in(2,4,6,8)]; return b
