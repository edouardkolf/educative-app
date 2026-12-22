from kit import *
def palm(seed,h=1.55):
    r=np.random.default_rng(seed); b=B(); l=.38*(1 if seed%2 else -1); t=np.linspace(0,1,12); P=[(l*q*q,0,h*q-.05) for q in t]
    b.tube(P,[.115-.045*q+(.016 if i%2 else 0) for i,q in enumerate(t)],np.array([mix('#a9713f','#c99258',q) for q in t]),11); top=np.array(P[-1])
    for i in range(4): a=i*1.57+.4; b.ball(top+np.array([math.cos(a)*.1,math.sin(a)*.1,-.07]),.068,'#7a4a28',2)
    for i in range(9):
        a=i/9*2*math.pi+r.random()*.3; L=.86+.16*r.random(); V=[];F=[];C=[]; n=11; side=np.array([-math.sin(a),math.cos(a),0]); fw=np.array([math.cos(a),math.sin(a),0])
        for k in range(n):
            u=k/(n-1); c=top+fw*L*u+np.array([0,0,.34*math.sin(u*2.2)-.62*u*u]); wd=.19*math.sin(math.pi*min(1,u*.86+.12))**.8*(1 if k%2 else .72)
            for s in(-1,0,1): V.append(c+side*s*wd+np.array([0,0,-.07*abs(s)])); C.append(mix('#2c8f43','#8bd84f',.25+.55*u+(.15 if s==0 else 0)))
        F=[(k*3+j,k*3+j+1,(k+1)*3+j+1,(k+1)*3+j) for k in range(n-1) for j in(0,1)]; b.add(V,F,np.array(C))
    return b
def parasol():
    b=B(); b.tube([(0,0,-.05),(0,0,1.0)],.022,'#f7efe0',7); n=48; V=[(0,0,1.12)]; C=[lin('#ffffff')]; F=[]
    for j in range(1,7):
        e=j/6*1.25
        for i in range(n): a=i/n*2*math.pi; V.append((math.cos(a)*math.sin(e)*.62,math.sin(a)*math.sin(e)*.62,.62+.5*math.cos(e)-.02*(j==6)*abs(math.sin(a*4)))); C.append(lin('#ff5a5f' if int(a/(math.pi/4))%2 else '#ffffff'))
    F=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+(j-1)*n+i,1+j*n+i,1+j*n+(i+1)%n,1+(j-1)*n+(i+1)%n) for j in range(1,6) for i in range(n)]; b.add(V,F,np.array(C)); b.ball((0,0,1.13),.035,'#ffc62e',2)
    R=rotm(0,0,.3); b.box((.55,-.35,.02),(.75,.36,.03),'#4aa8ff',R,r=.012); 
    for k in(-.2,0,.2): b.box(np.array([.55,-.35,.028])+R@np.array([k,0,0]),(.09,.365,.03),'#ffffff',R,r=.012)
    return b
def sandcastle():
    b=B(); s='#eec987'; b.box((0,0,.1),(.5,.4,.24),s,r=.04)
    for x,y in((-.25,-.18),(.25,-.18),(-.25,.18),(.25,.18)):
        b.tube([(x,y,-.02),(x,y,.38)],[.115,.095],s,14); b.tube([(x,y,.38),(x,y,.44)],[.115,.115],'#e2b56c',14); b.tube([(x,y,.44),(x,y,.6)],[.1,.005],'#f6d89c',14)
    b.tube([(0,0,.1),(0,0,.5)],[.13,.11],s,14); b.tube([(0,0,.5),(0,0,.7)],[.13,.005],'#f6d89c',14); b.tube([(0,0,.68),(0,0,.9)],.01,'#7a4a28',5); b.box((.08,0,.85),(.15,.012,.09),'#ff5a5f',r=.005); b.ball((0,-.205,.1),(.07,.02,.1),'#a8743c',2)
    b.tube([(.5,-.15,-.02),(.5,-.15,.17)],[.075,.105],'#ff5a5f',14); b.tube([(.5,-.15,.17),(.5,-.15,.18)],[.112,.112],'#ffd23a',14); return b
def crab():
    b=B(); c='#f4503f'; b.ball((0,0,.15),(.22,.16,.12),c,3,c2='#c4322a')
    for s in(-1,1):
        b.tube([(s*.07,-.08,.22),(s*.08,-.1,.33)],.016,c,6); b.ball((s*.08,-.11,.35),.044,'#ffffff',2); b.ball((s*.08,-.145,.355),.025,'#2a1a14',2)
        b.tube([(s*.18,-.05,.15),(s*.31,-.12,.2),(s*.33,-.17,.29)],[.035,.03,.03],c,7); b.ball((s*.35,-.19,.36),(.085,.05,.1),c,3); b.ball((s*.36,-.235,.42),(.022,.03,.06),'#ffd7c8',2)
        for k in range(3): b.tube([(s*.15,.02+.06*k,.12),(s*.3,.0+.09*k,.13),(s*.36,-.02+.1*k,.0)],[.022,.018,.008],c,6)
    b.tube([(-.05,-.155,.13),(0,-.165,.115),(.05,-.155,.13)],.008,'#7a1c18',5); return b
def starfish(c='#ff8a3d'):
    b=B()
    for i in range(5): a=i/5*2*math.pi+.3; b.tube([(0,0,.03),(math.cos(a)*.1,math.sin(a)*.1,.035),(math.cos(a)*.21,math.sin(a)*.21,.02)],[.075,.055,.012],c,9); [b.ball((math.cos(a)*q,math.sin(a)*q,.082-.2*q),.012,'#ffe2c4',1) for q in(.05,.1,.15)]
    return b
def shell(c='#ffc2d4'):
    b=B(); 
    for i in range(7): a=(i-3)*.28; b.tube([(0,-.09,.02),(math.sin(a)*.09,-.09+math.cos(a)*.1,.06),(math.sin(a)*.17,-.09+math.cos(a)*.2,.02)],[.02,.034,.022],c if i%2 else '#fff1f4',8)
    b.ball((0,-.1,.02),(.05,.03,.03),c,2); return b
def chest():
    b=B(); g=B(); R=rotm(0,0,.12); w_='#8a4f28'; q=lambda p:R@np.array(p)
    b.box(q((0,0,.19)),(.72,.44,.38),w_,R,r=.03,jit=.15)
    for x in(-.3,.3,0): b.box(q((x,-.005,.19)),(.07,.46,.40),'#f0b429',R,r=.015)
    b.box(q((0,0,.37)),(.74,.46,.05),'#f0b429',R,r=.015); b.box(q((0,-.235,.27)),(.13,.04,.14),'#ffd84a',R,r=.02); b.ball(q((0,-.262,.27)),(.022,.01,.03),'#4a2a14',2)
    for k in range(-5,6): # couvercle bombé ouvert
        a=k/5*1.35; R2=R@rotm(-1.05,0,0); p=np.array([0,.0,0])+np.array([0,math.sin(a)*.22,math.cos(a)*.17]); c0=q((0,.24,.42)); b.box(c0+R2@np.array([0,p[1]+.22,p[2]-.02]),(.72,.065,.035),w_ if k%2 else '#9d5e33',R2@rotm(-a,0,0),r=.01)
    r=np.random.default_rng(3)
    for i in range(70): x,y=r.uniform(-.3,.3),r.uniform(-.17,.17); g.ball(q((x,y,.40+.13*math.exp(-(x*x*9+y*y*20))+.02*r.random())),(.05,.05,.014),'#ffcf33' if i%3 else '#ffe37a',2,rotm(r.normal()*.6,r.normal()*.6,0))
    for x,y,c in((-.18,-.08,'#ff4a6b'),(.14,-.06,'#37c9ff'),(.02,.06,'#5fe08a')): g.ball(q((x,y,.55)),.055,c,1)
    for x,y in((.5,-.2),(.42,-.32),(-.48,-.24)): g.ball((x,y,.02),(.05,.05,.014),'#ffcf33',2)
    return b,g
def lighthouse():
    b=B(); g=B(); 
    for i,(x,y,s) in enumerate(((0,0,.62),(-.45,.05,.4),(.45,.1,.42),(.2,-.35,.34),(-.25,-.32,.36))):
        v,f=ico(3); d=1+.3*fbm(v,1.1,2,i*4.); q=v*d[:,None]*np.array([1,.85,.5])*s; b.add(q+np.array([x,y,.02]),f,lin('#a7a29b')*(.65+.4*np.clip(v[:,2:3]*.5+.5,0,1)))
    zz=np.linspace(.2,2.5,24); cc=np.array([lin('#ef3e42') if int((z-.2)/.46)%2==0 else lin('#ffffff') for z in zz]); 
    for i in range(5): z0=.2+i*.46; r0=.40-.035*i*1.1; b.tube([(0,0,z0),(0,0,z0+.46)],[r0,r0-.038],'#ef3e42' if i%2==0 else '#ffffff',28)
    b.tube([(0,0,2.5),(0,0,2.57)],[.36,.36],'#ffffff',28); 
    for i in range(14): a=i/14*2*math.pi; b.tube([(math.cos(a)*.33,math.sin(a)*.33,2.57),(math.cos(a)*.33,math.sin(a)*.33,2.72)],.012,'#3c3f58',5)
    b.tube([(math.cos(a)*.33,math.sin(a)*.33,2.72) for a in np.linspace(0,2*math.pi,29)],.016,'#3c3f58',5); g.tube([(0,0,2.57),(0,0,2.92)],[.19,.19],'#ffe27a',20); 
    for i in range(8): a=i/8*2*math.pi; b.tube([(math.cos(a)*.2,math.sin(a)*.2,2.57),(math.cos(a)*.2,math.sin(a)*.2,2.94)],.014,'#3c3f58',5)
    b.tube([(0,0,2.92),(0,0,2.97)],[.27,.27],'#ef3e42',24); b.tube([(0,0,2.97),(0,0,3.2)],[.25,.03],'#ef3e42',24); b.ball((0,0,3.24),.05,'#ffd23a',2)
    b.box((0,-.40,.42),(.22,.08,.36),'#7a4a28',r=.03); b.ball((0,-.4,.6),(.11,.04,.1),'#7a4a28',2); b.ball((.06,-.445,.42),.018,'#ffd23a',1); g.ball((0,-.325,1.36),(.07,.03,.1),'#ffe27a',2); g.ball((0,-.30,1.95),(.06,.03,.085),'#ffe27a',2); return b,g
def whale():
    b=B(); v,f=ico(5); q=v*np.array([1.05,.62,.55]); q[:,0]+=0; tp=np.clip((v[:,0]-.1)/.9,0,1)[:,None]; q[:,1:]*=1-.55*tp**1.3; q[:,2]+=.18*tp[:,0]**2; t=np.clip((q[:,2]+.10+.0*v[:,0])*9,0,1)[:,None]; c=lin('#eaf6ff')*(1-t)+lin('#4a86d8')*t
    b.add(q+np.array([0,0,.16]),f,c)
    b.tube([(.8,0,.32),(1.1,0,.5),(1.28,0,.74)],[.22,.13,.075],'#4a86d8',14)
    for s in(-1,1): b.ball((1.34,s*.23,.84),(.13,.27,.05),'#3f78c8',3,rotm(s*-.35,-.3,s*.45)); b.ball((-.15,s*.62,.08),(.28,.17,.05),'#3f78c8',3,rotm(s*.3,0,s*-.5))
    for y in(-.5,.5): b.ball((-.62,y*.92,.32),.052,'#1e2440',2); b.ball((-.645,y*1.0,.345),.018,'#ffffff',1)
    b.ball((-.70,-.47,.18),(.07,.03,.04),'#ff9db0',2); b.tube([(-.98,-.20,.13),(-.80,-.40,.09),(-.58,-.53,.12)],.012,'#27488f',5)
    for i in range(5): a=(i-2)*.42; b.tube([(-.2,0,.68),(-.2+math.sin(a)*.12,0,.98),(-.2+math.sin(a)*.34,0,1.12+.1*math.cos(a)),(-.2+math.sin(a)*.5,0,.98)],[.045,.04,.045,.03],'#eafaff',8); b.ball((-.2+math.sin(a)*.52,0,.95),.05,'#ffffff',2)
    return b
def boat(sail='#ffffff',stripe='#ff5a5f',hull='#e8433f'):
    b=B(); n=15; m=9; V=[];C=[]
    for i in range(n):
        u=i/(n-1)*2-1; wd=.26*(1-abs(u)**2.6)+.01; 
        for j in range(m): a=j/(m-1)*math.pi; V.append((u*.72,-math.cos(a)*wd,.24+.07*u*u-math.sin(a)*.27*(1-.3*u*u))); C.append(lin('#ffffff') if j in(0,m-1) else lin(hull))
    b.add(V,[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)],np.array(C)); b.ball((0,0,.22),(.66,.22,.03),'#d79a5c',3)
    b.tube([(.05,0,.2),(.05,0,1.65)],[.03,.02],'#8a5832',8)
    def sailm(pts,bulge):
        V=[];C=[]; k=9
        for i in range(k):
            for j in range(k-i): a,c_=i/(k-1),j/(k-1); d=1-a-c_; p=np.array(pts[0])*d+np.array(pts[1])*a+np.array(pts[2])*c_; p[1]-=bulge*27*a*c_*d+.0; V.append(p); C.append(lin(stripe) if .38<a<.62 else lin(sail))
        idx=lambda i,j:sum(k-q for q in range(i))+j; F=[]
        for i in range(k-1):
            for j in range(k-1-i):
                F.append((idx(i,j),idx(i+1,j),idx(i,j+1)))
                if j<k-2-i: F.append((idx(i+1,j),idx(i+1,j+1),idx(i,j+1)))
        b.add(V,F,np.array(C))
    sailm([(.1,0,.36),(.1,0,1.58),(.72,-.02,.36)],.13); sailm([(-.02,0,.40),(.0,0,1.4),(-.62,-.02,.36)],.10); b.box((.13,0,1.70),(.17,.012,.1),'#ffd23a',r=.005); return b
def pirate():
    b=B(); n=19;m=11;V=[];C=[]
    for i in range(n):
        u=i/(n-1)*2-1; wd=.42*(1-abs(u)**3)+.05; hh=.44+.26*max(0,u)**2+.17*max(0,-u)**2
        for j in range(m): a=j/(m-1)*math.pi; V.append((u*1.1,-math.cos(a)*wd,hh-math.sin(a)*(hh+.1)*(1-.25*u*u))); C.append(lin('#f0b429') if j in(0,m-1) else mix('#7a4526','#9a5f36',(j%2)))
    b.add(V,[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)],np.array(C)); b.ball((0,0,.4),(1.0,.36,.03),'#c98a4a',3); b.box((.86,0,.66),(.36,.5,.2),'#9a5f36',r=.03); b.tube([(-1.0,0,.6),(-1.45,0,.85)],[.05,.02],'#7a4526',7)
    for x in(-.6,-.2,.2,.6): b.ball((x,-.40,.27),(.07,.03,.07),'#3a2418',2); b.tube([(x,-.4,.27),(x,-.5,.28)],.04,'#454a55',8)
    for x,h,s in((-.35,1.85,.95),(.4,2.1,1.05)):
        b.tube([(x,0,.4),(x,0,h)],.035,'#7a4526',8)
        for z,wd,ht in((h-.95,s*.62,.6),(h-.33,s*.45,.42)):
            V=[];C=[];k=9
            for i in range(k):
                for j in range(k): u,v=i/(k-1)*2-1,j/(k-1); V.append((x+u*wd*(1-.1*v)*.8,-.05-.17*math.sin(math.pi*v)*(1-.3*u*u),z+v*ht)); C.append(lin('#fff6e2') if i%4<2 else lin('#ff6b5e'))
            b.add(V,[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(k-1) for j in range(k-1)],np.array(C)); b.tube([(x-wd*.85,-.03,z+ht),(x+wd*.85,-.03,z+ht)],.022,'#7a4526',6)
    b.box((.56,0,2.18),(.32,.015,.2),'#2c3354',r=.006); b.ball((.56,-.015,2.19),(.055,.012,.055),'#ffd23a',2); return b
def dolphin():
    b=B(); a=np.linspace(-1.15,1.0,18); P=[(math.sin(t)*.55,0,math.cos(t)*.55+.05) for t in a]; rad=[.045+.15*math.sin(min(1,(i+1)/12)*math.pi*.5)*(1-max(0,(i-9)/8.4)**1.6) for i in range(18)][::1]; rad=[.03+.155*math.sin(math.pi*min(1,max(0,(i+1.6)/18.8)))**.75 for i in range(18)]
    b.tube(P,rad,'#5b9fd6',14); b.tube([(p[0]*.93,-.012,p[2]*.93-.035) for p in P[2:15]],[q*.82 for q in rad[2:15]],'#eaf6ff',12); h=np.array(P[0]); b.ball((-.50,0,.36),(.13,.125,.125),'#5b9fd6',3); b.tube([(-.56,-.0,.30),(-.70,0,.17)],[.06,.025],'#5b9fd6',9)
    b.ball((-.55,-.115,.38),.024,'#1e2440',2); b.tube([(.0,0,.74),(.08,0,.92),(.2,0,.98)],[.09,.045,.006],'#4a8cc4',8); [b.ball((.52,s*.12,.28),(.1,.14,.03),'#4a8cc4',2,rotm(0,.6,s*.5)) for s in(-1,1)]; b.ball((-.24,-.17,.42),(.06,.03,.13),'#4a8cc4',2,rotm(.5,.5,0))
    r=np.random.default_rng(1)
    for x in(-.62,.56):
        for i in range(9): q=r.normal(size=2)*.1; b.ball((x+q[0],q[1],.02+.12*r.random()),.03+.04*r.random(),'#ffffff',2)
    return b
def turtle():
    b=B(); g='#7fcf6a'; b.ball((0,0,.12),(.27,.23,.15),'#3f9a5c',3); r=np.random.default_rng(1)
    for i in range(7): a=i/6*2*math.pi; p=(0,0) if i==6 else (math.cos(a)*.16,math.sin(a)*.14); b.ball((p[0],p[1],.235-.35*(p[0]**2+p[1]**2)*3),(.072,.065,.028),'#7fd07a',2)
    b.ball((-.35,-.02,.13),(.1,.085,.08),g,3); [b.ball((-.40,s*.065-.01,.16),.02,'#1e2440',2) for s in(-1,1)]
    for x,y,a in((-.17,-.25,.6),(-.17,.25,-.6),(.2,-.2,-.6),(.2,.2,.6)): b.ball((x,y,.05),(.16 if x<0 else .1,.065,.022),g,2,rotm(0,0,a+1.2*(1 if y>0 else -1)*(1 if x<0 else 0)))
    return b
def buoy():
    b=B(); b.tube([(0,0,-.05),(0,0,.12)],[.2,.2],'#ef3e42',18); b.tube([(0,0,.12),(0,0,.32)],[.17,.12],'#ffffff',18); b.tube([(0,0,.32),(0,0,.5)],[.12,.07],'#ef3e42',18); b.ball((0,0,.56),.06,'#ffd23a',2); return b
def coral(seed):
    r=np.random.default_rng(seed); b=B(); cs=['#ff6f91','#ff9f45','#b77bff','#ffd23a','#ff5a5f','#4fd6c0']
    for i in range(6):
        x,y=r.normal(size=2)*np.array([.42,.28]); c=cs[(i+seed)%6]
        if i%3==0:
            for k in range(6): a=k+r.random(); b.tube([(x,y,-.05),(x+math.cos(a)*.08,y+math.sin(a)*.08,.18),(x+math.cos(a)*.17,y+math.sin(a)*.14,.36+.1*r.random())],[.05,.042,.03],c,8)
        elif i%3==1: b.ball((x,y,.08),(.2,.17,.15),c,3,bump=.16,bf=5)
        else:
            for k in range(5): q=r.normal(size=2)*.09; h=.18+.2*r.random(); b.tube([(x+q[0],y+q[1],-.05),(x+q[0],y+q[1],h)],[.05,.06],c,10); b.ball((x+q[0],y+q[1],h),(.062,.062,.02),'#5a2f5e',2)
    for i in range(4): x,y=r.normal(size=2)*np.array([.5,.35]); h=.35+.3*r.random(); b.tube([(x,y,-.05),(x+.06,y,h*.4),(x-.05,y,h*.7),(x+.03,y,h)],[.035,.045,.035,.006],'#3fae6a',7)
    return b
def fish(c='#ff8a1f',st='#ffffff'):
    b=B(); b.ball((0,0,0),(.2,.085,.13),c,3); b.ball((-.03,0,0),(.045,.09,.132),st,3); b.ball((.22,0,.05),(.075,.02,.07),c,2,rotm(0,.7,0)); b.ball((.22,0,-.05),(.075,.02,.07),c,2,rotm(0,-.7,0)); b.ball((.02,0,.12),(.09,.018,.05),c,2)
    b.ball((-.13,-.07,.03),.028,'#ffffff',2); b.ball((-.14,-.092,.03),.016,'#1e2440',2); return b
def gull():
    b=B(); b.ball((0,0,0),(.2,.08,.075),'#ffffff',3); b.ball((-.2,0,.05),.07,'#ffffff',2); b.tube([(-.26,0,.045),(-.33,0,.03)],[.025,.004],'#ff9a1f',6); [b.ball((-.235,s*.05,.065),.011,'#1e2440',1) for s in(-1,1)]
    for s in(-1,1): b.ball((.0,s*.2,.07),(.075,.2,.02),'#ffffff',3,rotm(s*.45,0,0)); b.ball((.03,s*.47,.09),(.06,.17,.018),'#c4cfdb',3,rotm(s*-.35,0,s*-.25)); b.ball((.05,s*.6,.03),(.04,.07,.016),'#4a5468',2,rotm(s*-.35,0,s*-.25))
    return b
def octopus(c='#b56cf0'):
    b=B(); b.ball((0,0,.42),(.27,.25,.29),c,4); b.ball((0,-.0,.2),(.24,.22,.15),c,3)
    for i in range(8):
        a=i/8*2*math.pi+.2; q=np.array([math.cos(a),math.sin(a)*.85]); b.tube([(q[0]*.15,q[1]*.15,.15),(q[0]*.32,q[1]*.32,.02),(q[0]*.46,q[1]*.46,.10),(q[0]*.52,q[1]*.52,.24),(q[0]*.44,q[1]*.44,.31)],[.085,.075,.055,.038,.022],c,9)
    for s in(-1,1): b.ball((s*.1,-.225,.42),(.068,.045,.075),'#ffffff',2); b.ball((s*.095,-.262,.42),.037,'#2a1a3a',2); b.ball((s*.095-.012,-.292,.436),.012,'#ffffff',1); b.ball((s*.17,-.2,.32),(.04,.02,.026),'#ff9dd0',2)
    b.tube([(-.05,-.245,.31),(0,-.255,.285),(.05,-.245,.31)],.011,'#5a2f8a',5); return b
def rowboat(): 
    b=boat(hull='#ffb02e'); return b
def ring():
    b=B(); n=32; a=np.linspace(0,2*math.pi,n+1)
    for i in range(n): b.tube([(math.cos(t)*.2,math.sin(t)*.2,.05) for t in(a[i],a[i+1])],.075,'#ff5a5f' if (i//4)%2 else '#ffffff',10)
    return b
