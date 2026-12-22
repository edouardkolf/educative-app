from kit import *; from pate import Pate,ell,cap,chaine; from betes import crab,whale,dolphin,turtle,fish,gull,octopus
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
def starfish(c='#ff8a3d'):
    b=B()
    for i in range(5): a=i/5*2*math.pi+.3; b.tube([(0,0,.03),(math.cos(a)*.1,math.sin(a)*.1,.035),(math.cos(a)*.21,math.sin(a)*.21,.02)],[.075,.055,.012],c,9); [b.ball((math.cos(a)*q,math.sin(a)*q,.082-.2*q),.012,'#ffe2c4',1) for q in(.05,.1,.15)]
    return b
def shell(c='#ffc2d4'):
    b=B(); 
    for i in range(7): a=(i-3)*.28; b.tube([(0,-.09,.02),(math.sin(a)*.09,-.09+math.cos(a)*.1,.06),(math.sin(a)*.17,-.09+math.cos(a)*.2,.02)],[.02,.034,.022],c if i%2 else '#fff1f4',8)
    b.ball((0,-.1,.02),(.05,.03,.03),c,2); return b
def chest(ferme=False):
    b=B(); g=B(); R=rotm(0,0,.12); w_='#8a4f28'; q=lambda p:R@np.array(p)
    b.box(q((0,0,.19)),(.72,.44,.38),w_,R,r=.03,jit=.15)
    for x in(-.3,.3,0): b.box(q((x,-.005,.19)),(.07,.46,.40),'#f0b429',R,r=.015)
    b.box(q((0,0,.37)),(.74,.46,.05),'#f0b429',R,r=.015); b.box(q((0,-.235,.27)),(.13,.04,.14),'#ffd84a',R,r=.02); b.ball(q((0,-.262,.27)),(.022,.01,.03),'#4a2a14',2)
    for k in range(-5,6): # couvercle bombé ouvert
        a=k/5*1.35; R2=R if ferme else R@rotm(-1.05,0,0); p=np.array([0,math.sin(a)*.22,math.cos(a)*.17]); c0=q((0,.24,.42 if not ferme else .38)); b.box(c0+R2@np.array([0,p[1]+(-.24 if ferme else .22),p[2]-.02]),(.72,.065,.035),w_ if k%2 else '#9d5e33',R2@rotm(-a,0,0),r=.01)
    r=np.random.default_rng(3)
    if ferme: [b.box(q((x,.0,.50)),(.07,.40,.13),'#f0b429',R,r=.02) for x in(-.3,.3)]
    for i in range(0 if ferme else 70): x,y=r.uniform(-.3,.3),r.uniform(-.17,.17); g.ball(q((x,y,.40+.13*math.exp(-(x*x*9+y*y*20))+.02*r.random())),(.05,.05,.014),'#ffcf33' if i%3 else '#ffe37a',2,rotm(r.normal()*.6,r.normal()*.6,0))
    for x,y,c in(() if ferme else ((-.18,-.08,'#ff4a6b'),(.14,-.06,'#37c9ff'),(.02,.06,'#5fe08a'))): g.ball(q((x,y,.55)),.055,c,1)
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
def buoy():
    b=B(); b.tube([(0,0,-.05),(0,0,.12)],[.2,.2],'#ef3e42',18); b.tube([(0,0,.12),(0,0,.32)],[.17,.12],'#ffffff',18); b.tube([(0,0,.32),(0,0,.5)],[.12,.07],'#ef3e42',18); b.ball((0,0,.56),.06,'#ffd23a',2); return b
def ring():
    b=B(); n=32; a=np.linspace(0,2*math.pi,n+1)
    for i in range(n): b.tube([(math.cos(t)*.2,math.sin(t)*.2,.05) for t in(a[i],a[i+1])],.075,'#ff5a5f' if (i//4)%2 else '#ffffff',10)
    return b
def voile(b,pt,cote,bandes,n=48,m=14):
    """Toile gonflée : pt(u,v) donne le point, bandes(u,v) dit si c'est rayé. Maille fine : des rayures nettes."""
    V=[];C=[]
    for i in range(n):
        for j in range(m): u,v=i/(n-1),j/(m-1); V.append(pt(u,v)); C.append(lin(cote[1] if bandes(u,v) else cote[0]))
    b.add(V,[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)],np.array(C))
def coque(b,L,W_,H,relev,cols,bord='#ffffff',n=34,m=15):
    """Coque pleine : pont, bordé en lattes, liseré. relev(u) = hauteur du plat-bord, u de -1 (proue) à 1 (poupe)."""
    V=[];C=[]
    for i in range(n):
        u=i/(n-1)*2-1; wd=W_*(1-abs(u)**(2.4 if u<0 else 4))+.012
        for j in range(m): a=j/(m-1)*math.pi; e=abs(math.cos(a))**.8*math.copysign(1,-math.cos(a)); V.append((u*L*(1-.10*math.sin(a)),e*wd,relev(u)-math.sin(a)*(H+relev(u)-relev(0))*(1-.25*u*u))); C.append(lin(bord) if j in(0,m-1) else lin(cols[(j//2)%len(cols)]))
    b.add(V,[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)],np.array(C))
    for s in(-1,1): b.tube([(u*L,s*(W_*(1-abs(u)**(2.4 if u<0 else 4))+.012),relev(u)) for u in np.linspace(-1,1,26)],.024*W_/.26,bord,7)
def boat(sail='#ffffff',stripe='#ff5a5f',hull='#e8433f',vent=0):
    b=B(); rl=lambda u:.26+.09*u*u; coque(b,.74,.27,.28,rl,[hull])
    b.ball((.02,0,.235),(.66,.235,.03),'#d79a5c',3); [b.box((x,0,.275),(.10,.42,.035),'#b97b45',r=.012) for x in(-.28,.36)]
    b.tube([(.05,0,.2),(.05,0,1.68)],[.032,.020],'#8a5832',9); b.tube([(.05,-.01,.40),(.74,-.03,.38)],.018,'#8a5832',7)
    def tri(A,B_,C_,g): A,B_,C_=map(np.array,(A,B_,C_)); return lambda u,v:(A*(1-u)+B_*u)*(1-v)+C_*v+np.array([0,-g*4*u*(1-u)*(1-v)**.7*(.35+v),0])
    voile(b,tri((.085,0,.42),(.72,-.02,.42),(.075,0,1.60),.20+vent),(sail,stripe),lambda u,v:.30<v<.44 or .56<v<.66,24,44); voile(b,tri((.015,0,.46),(-.64,-.02,.40),(.03,0,1.44),.16+vent),(sail,stripe),lambda u,v:.30<v<.46,24,44)
    b.tube([(.05,0,1.68),(-.72,0,.36)],.007,'#f3e6cf',5); k=9; V=[(.06+.24*i/(k-1),-.03*math.sin(i*.9),1.66-.13*j*(1-.35*i/(k-1))) for i in range(k) for j in(0,1)]; b.add(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(k-1)],lin('#ffc933')); return b
def pirate():
    b=B(); g=B(); w1,w2='#8f5631','#7a4526'; rl=lambda u:.50+.34*max(0,u)**2.2+.22*max(0,-u)**2.2; coque(b,1.12,.42,.56,rl,[w1,w2,'#9d6238'],'#f0b429')
    b.ball((0,0,.455),(1.0,.385,.045),'#d29a5c',4); [b.box((x,0,.497),(.012,.66*math.sqrt(max(.05,1-(x/1.0)**2)),.006),'#a8713f',r=.002) for x in np.arange(-.8,.6,.13)]
    # château arrière, cabine éclairée
    b.box((.84,0,.70),(.44,.60,.46),w1,r=.03,jit=.12); b.box((.84,0,.94),(.52,.68,.05),'#c98a4a',r=.02); [b.box((x,-.305,.72),(.15,.03,.17),'#f0b429',r=.012) for x in(.74,.95)]; [g.box((x,-.322,.72),(.11,.02,.13),'#ffdf7a',r=.008) for x in(.74,.95)]
    for x in np.linspace(.62,1.06,5): b.tube([(x,-.32,.95),(x,-.32,1.07)],.015,'#f0b429',6)
    b.tube([(.60,-.32,1.075),(1.08,-.32,1.075)],.020,'#f0b429',7); b.tube([(1.08,-.32,1.075),(1.08,.32,1.075)],.020,'#f0b429',7); b.tube([(1.08,.0,1.0),(1.08,.0,1.20)],.014,w2,5); g.ball((1.08,0,1.25),(.055,.055,.07),'#ffd765',2)
    b.tube([(-1.02,0,.66),(-1.52,0,.96)],[.055,.022],w2,8); b.ball((-1.06,-.0,.60),(.10,.09,.12),'#f0b429',3)
    for x in(-.62,-.24,.14,.50): b.box((x,-.405+.03*abs(x),.25),(.15,.06,.13),'#5e3319',r=.02); b.tube([(x,-.40+.03*abs(x),.25),(x,-.53+.03*abs(x),.26)],[.042,.048],'#4a505e',10); b.tube([(x,-.525+.03*abs(x),.26),(x,-.545+.03*abs(x),.26)],[.030,.030],'#23262e',10)
    for x,h,s in((-.42,1.86,.92),(.30,2.16,1.05)):
        b.tube([(x,0,.4),(x,0,h)],[.045,.030],w2,9)
        for z,wd,ht in((h-.92,s*.62,.56),(h-.30,s*.46,.38)):
            voile(b,lambda u,v,x=x,wd=wd,ht=ht,z=z:(x+(u*2-1)*wd*(1-.12*v)*.82,-.06-.20*math.sin(math.pi*v)*(1-.35*(u*2-1)**2),z+v*ht),('#fff6e2','#f2574d'),lambda u,v:int(u*7)%2==1,64,14); b.tube([(x-wd*.84,-.04,z+ht),(x+wd*.84,-.04,z+ht)],.024,w2,7); [b.ball((x+q*wd*.84,-.04,z+ht),.032,'#f0b429',2) for q in(-1,1)]
    b.tube([(.30,0,1.78),(.30,0,1.82),(.30,0,1.95)],[.10,.13,.14],w1,14)
    for a_,c_ in(((-.42,0,1.80),(-1.48,0,.94)),((.30,0,2.10),(-.42,0,1.84)),((.30,0,2.10),(1.06,0,1.08))): b.tube([a_,c_],.009,'#e9d8b4',5)
    k=13; V=[(.31+.44*i/(k-1),-.045*math.sin(i*.75),2.44-.30*j) for i in range(k) for j in(0,1)]; b.tube([(.30,0,2.1),(.30,0,2.47)],.020,w2,7); b.ball((.30,0,2.49),.035,'#f0b429',2); b.add(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(k-1)],lin('#2f3760')); b.ball((.52,-.055,2.30),(.075,.014,.070),'#ffffff',3); b.box((.52,-.055,2.235),(.07,.024,.05),'#ffffff',r=.01); [b.ball((.52+q*.028,-.070,2.30),(.018,.008,.022),'#2f3760',2) for q in(-1,1)]; return b,g
def coral(seed):
    """Récif : un rocher, des coraux branchus, des éponges et des algues qui percent la surface."""
    r=np.random.default_rng(seed); P=Pate(); cs=['#ff6f91','#ff9f45','#b77bff','#ffd23a','#ff5a5f','#3fd0b8']; N=5; T=[]
    for i in range(N): a=i/N*6.28+r.random()*.6; q=0 if i==0 else .30; x,y=math.cos(a)*q,math.sin(a)*q*.75; P.add(ell((x,y,.04),(.24,.20,.17+.05*r.random())),'#a59bb0',.06); T.append((x,y))
    for i,(x,y) in enumerate(T):
        c=cs[(i+seed*2)%6]; P.repere((x,y,.14))
        if (i+seed)%3==0:
            for k in range(5): a=k/5*6.28+r.random()*.5; e=np.array([math.cos(a),math.sin(a)*.85]); h=.26+.12*r.random(); P.add(chaine([(0,0,0),(e[0]*.07,e[1]*.07,h*.5),(e[0]*.17,e[1]*.15,h)],[.055,.044,.034]),c,.03,.010).add(cap((e[0]*.10,e[1]*.09,h*.62),(e[0]*.03+.07*math.cos(a+1.2),e[1]*.03+.07*math.sin(a+1.2),h*.95),.034,.030),c,.02,.010)
        elif (i+seed)%3==1:
            P.add(ell((0,0,.08),(.155,.145,.125)),c,.02,.010); [P.creuse(ell((.13*math.cos(a)*math.cos(e),.12*math.sin(a)*math.cos(e),.08+.115*math.sin(e)),.020),.018) for a,e in zip(np.arange(16)*2.4,np.linspace(.1,1.5,16))]
        else:
            for k in range(4): a=k/4*6.28+.4; h=.17+.16*r.random(); p=np.array([math.cos(a)*.085,math.sin(a)*.07]); P.add(cap((*p,0),(*(p*1.25),h),.050,.062),c,.012,.010).creuse(ell((*(p*1.28),h+.05),(.036,.036,.055)),.012)
    P.repere(); b=P.maille(.019,.03)
    for i in range(5): x,y=r.normal(size=2)*np.array([.34,.24]); h=.40+.22*r.random(); b.tube([(x,y,0),(x+.05,y,h*.4),(x-.04,y,h*.72),(x+.03,y,h)],[.030,.040,.032,.006],mix('#2fa06a','#6fd08a',r.random()),7)
    return b
