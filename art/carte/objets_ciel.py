from kit import *; from betes import bird,unicorn,rabbit,fox,marmot
def cloud(seed,n=9,c='#ffffff',c2='#cfe0f4',flat=.55):
    r=np.random.default_rng(seed); b=B(); P=[((0,0,.18),.42)]
    for i in range(n): x=r.uniform(-1,1); P.append(((x*.78,r.uniform(-.22,.22),.10+.16*r.random()),.36*(1-abs(x)*.42)+.05*r.random()))
    for i in range(3): x=r.uniform(-.4,.4); P.append(((x,.05,.42),.26+.06*r.random()))
    for p,q in P:
        v,f=ico(3); t=np.clip((v[:,2]*q+p[2]+.1)/.55,0,1)[:,None]; w=v*q; w[:,2]=np.where(w[:,2]<0,w[:,2]*flat,w[:,2]); b.add(w+np.array(p),f,lin(c2)*(1-t)+lin(c)*t)
    return b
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
def planet():
    b=B(); v,f=ico(4); t=np.sin(v[:,2]*9+.4*v[:,0])[:,None]*.5+.5; b.add(v*.42,f,lin('#ff9f6b')*(1-t)+lin('#ffd0a0')*t); R=rotm(.38,.42,0)
    for q,c in((.62,'#ffe39a'),(.72,'#ffc4d8'),(.80,'#c9b6ff')): b.tube([R@np.array([math.cos(a)*q,math.sin(a)*q,0]) for a in np.linspace(0,2*math.pi,64)],[.05]*64,c,6)
    return b
def kite(parts=('voile','queue')):
    b=B(); cs=['#ff5a5f','#ffd23a','#46b3ff','#5fd068']; p=[(0,0,.55),(.36,0,.1),(0,0,-.5),(-.36,0,.1),(0,-.06,.1)]; 'voile' in parts and [b.add([p[i],p[(i+1)%4],p[4]],[(0,1,2)],lin(cs[i])) for i in range(4)]
    if 'queue' not in parts: return b
    P=[(.06*math.sin(k*1.2)+.05*k,0,-.5-.13*k) for k in range(9)]; b.tube(P,.012,'#ffffff',5); [b.ball(P[k],(.08,.02,.04),cs[k%4],2) for k in(2,4,6,8)]; return b
def balloon(cols=('#ff5a5f','#ffd23a','#ff8a3d','#ffffff'),passager=None,tour=0):
    """Montgolfière : fuseaux bombés, jupe, nacelle tressée — et un passager."""
    b=B(); n=96; m=30; V=[];C=[]; N=16
    for j in range(m+1):
        e=j/m*math.pi; rr=.64*math.sin(e)**.85 if 0<j<m else .02; z=1.80+.72*math.cos(e)*(1 if e<math.pi/2 else 1.10)
        if e>2.65: rr=max(rr,.17)
        for i in range(n): a=i/n*2*math.pi; q=1+.045*abs(math.sin(a*N/2)); V.append((math.cos(a)*rr*q,math.sin(a)*rr*q,z)); C.append(lin(cols[(i*N//n+tour)%len(cols)]))
    b.add(V,[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(m) for i in range(n)],np.array(C)); b.ball((0,0,2.53),(.07,.07,.035),cols[0],2)
    for i in range(12): a=i/12*2*math.pi; b.ball((math.cos(a)*.44,math.sin(a)*.44,1.29),(.055,.055,.065),cols[i%2],2)
    for a in(.7,2.4,3.9,5.5): b.tube([(math.cos(a)*.19,math.sin(a)*.19,1.06),(math.cos(a)*.21,math.sin(a)*.21,.40)],.011,'#8a5832',5)
    b.tube([(0,0,.02),(0,0,.06),(0,0,.40)],[.17,.20,.245],'#c98a4a',26,ridge=.035); [b.tube([(math.cos(t)*q,math.sin(t)*q,z) for t in np.linspace(0,6.29,30)],e_,c,7) for q,z,e_,c in((.250,.40,.030,'#8a5832'),(.222,.22,.014,'#a8713f'))]
    if passager: b.joint(passager(),(0,-.02,.20),.52)
    return b
def moon(ouvert=False):
    """Croissant endormi, paupière close et petit sourire."""
    b=B(); a=np.linspace(-1.95,1.95,44); b.tube([(-math.cos(t)*.72,0,math.sin(t)*.72) for t in a],[max(.02,.31*math.cos(t/1.95*math.pi/2)**.8) for t in a],'#ffe89a',26); k='#7a6428'
    if ouvert: b.ball((-.715,-.300,.115),(.070,.040,.082),'#4a3a10',3,vernis=1); b.ball((-.735,-.338,.145),(.024,.010,.028),'#ffffff',2)
    else: b.tube([(-.80+.17*u,-.300-.012*(1-u*u),.13-.055*(1-u*u)) for u in np.linspace(-.1,1,9)],.017,k,7); [b.tube([(-.80+.17*u,-.310,.13-.055*(1-u*u)),(-.80+.17*u+.02*(u-.3),-.315,.085-.055*(1-u*u))],[.012,.005],k,5) for u in(.18,.5,.82)]
    b.tube([(-.74+.15*u,-.302+.02*u*u,-.13-.045*math.sin(math.pi*u)) for u in np.linspace(0,1,9)],.016,k,7); b.ball((-.60,-.275,-.045),(.060,.028,.042),'#ffb48a',3)
    for x,z,r in((-.60,.40,.055),(-.86,-.24,.045),(-.52,-.50,.045)): b.ball((x,-.225,z),(r,.03,r),'#f3d680',2)
    return b
def plane():
    """Petit biplan rouge, piloté par un renard."""
    b=B(); c='#ff5a5f'; w='#ffffff'; b.tube([(-.62,0,.3),(-.5,0,.31),(-.1,0,.33),(.4,0,.37),(.74,0,.42)],[.14,.185,.195,.115,.05],c,24); b.ball((-.64,0,.3),(.07,.14,.14),'#ffd23a',3); b.ball((-.72,0,.3),(.05,.045,.045),'#f0a020',2); b.tube([(-.30,0,.325),(-.24,0,.328)],[.200,.202],w,24)
    for z,q in((.20,w),(.62,c)): b.ball((-.24,0,z),(.17,.80,.030),q,4); [b.ball((-.24,s*.66,z),(.13,.15,.033),'#ffd23a',3) for s in(-1,1)]
    [b.tube([(x,y,.21),(x,y,.61)],.014,'#8a5832',5) for x in(-.32,-.16) for y in(-.46,.46)]; b.ball((.68,0,.44),(.11,.28,.022),w,3); b.ball((.74,0,.56),(.10,.022,.15),'#ffd23a',3)
    for s in(-1,1): b.tube([(-.30,s*.10,.18),(-.32,s*.20,.03)],.016,'#8a5832',5); b.ball((-.32,s*.21,.0),(.075,.028,.075),'#3a3f55',3); b.ball((-.32,s*.235,.0),(.032,.012,.032),'#ffd23a',2)
    b.ball((.13,0,.46),(.155,.125,.07),'#8a5832',3); b.joint(fox(),(.14,.0,.30),.40,rotm(0,0,-.75)); b.ball((-.765,0,.3),(.012,.34,.045),'#fff3c4',3,rotm(.6,0,0)); return b
def sun():
    """Soleil souriant (corps, rayons)."""
    sb=B(); so=B(); sb.ball((0,0,0),1.0,'#ffd257',4,c2='#ffae3d'); [(sb.ball((s*.27,-.93,.27),(.080,.045,.115),'#5a2c0c',3,vernis=1),sb.ball((s*.27-.03,-.975,.315),(.030,.012,.036),'#ffffff',2),sb.ball((s*.27+.028,-.975,.225),(.015,.008,.018),'#ffffff',1)) for s in(-1,1)]; [sb.ball((s*.47,-.84,.10),(.12,.05,.075),'#ff8f5a',3) for s in(-1,1)]; sb.tube([(x_,-1.005*math.sqrt(1-x_*x_-z_*z_),z_) for x_,z_ in((math.sin(a)*.25,.18-.17*math.cos(a)) for a in np.linspace(-1.1,1.1,15))],.030,'#7a3a0e',7)
    for i in range(14): a=i/14*2*math.pi+.1; d=np.array([math.cos(a),0,math.sin(a)]); L_=1.44 if i%2 else 1.33; so.tube([d*q_+[0,.3,0] for q_ in(1.10,1.13,(1.12+L_)/2,L_-.03,L_)],[.05,.085,.080,.070,.03],'#f7a01e',12)
    return sb,so
