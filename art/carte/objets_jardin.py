"""Les objets-jeux du jardin (hub) : un objet par jeu, posés sur le sol, face à la caméra (−y)."""
from objets_foret import *
def lettre(t,h,col,p,R,ep=.035,bis=.012):
    """Texte en relief : maillage à facettes, posé en p, tourné par R (le texte regarde +z avant rotation)."""
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=h; c.extrude=ep; c.bevel_depth=bis; c.bevel_resolution=2; c.align_x='CENTER'; c.align_y='CENTER'; c.offset=h*.022
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); m=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    V=np.array([v.co[:] for v in m.vertices])@np.asarray(R).T+np.array(p); m.vertices.foreach_set('co',V.ravel().astype('f')); a=m.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.tile(np.r_[lin(col),1],len(V)).astype('f')); m.materials.clear(); m.update(); return m
def prisme(b,poly,p,R,ep,c):
    P=np.array(poly,float); n=len(P); x,y=P.T; P=P if np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)>0 else P[::-1]  # sens direct : faces vers l'extérieur
    V=np.r_[np.c_[P,np.zeros(n)],np.c_[P,np.full(n,ep)],np.c_[P,np.full(n,ep)]]@np.asarray(R).T+np.array(p); N=np.r_[np.zeros((2*n,3)),np.tile(np.asarray(R)@np.array([0,0,1.]),(n,1))]
    return b.add(V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(2*n,3*n))],lin(c),N)
def etoile(r,k=.45): return [((r if i%2==0 else r*k)*math.sin(i*math.pi/5),(r if i%2==0 else r*k)*math.cos(i*math.pi/5)) for i in range(10)]
DEB=rotm(math.pi/2,0,0)                       # met debout un texte couché
def pench(a): return rotm(-a,0,0)@DEB         # debout, penché en arrière de a
def souche(b,r=.42,h=.3):
    b.tube([(0,0,-.05),(0,0,.06),(0,0,h)],[r*1.25,r*1.02,r],'#80502e',22,ridge=.05); b.tube([(0,0,h-.005),(0,0,h+.02)],[r*.92]*2,'#eac58d',22); b.tube([(0,0,h),(0,0,h+.027)],[r*.55]*2,'#d2a067',22); b.tube([(0,0,h),(0,0,h+.033)],[r*.25]*2,'#eac58d',22)
def carte():
    b=B(); R=rotm(-.38,0,0); q=lambda x,y,z:R@np.array([x,y,z])+np.array([0,-.05,.42])
    for x in(-.72,.72): b.tube([(x,.0,-.05),q(x,.05,1.25)],[.085,.075],'#8a5832',10,ridge=.05)
    b.box(q(0,0,.55),(1.72,.09,1.16),'#b97b45',R,r=.05,jit=.12); b.box(q(0,-.055,.55),(1.52,.05,.98),'#fbeccb',R,r=.02)
    f=lambda x,z,e=-.085:q(x,e,.55+z)
    b.ball(f(-.42,.2),(.3,.02,.2),'#5cc3ec',3,R); b.ball(f(-.6,.32),(.13,.02,.13),'#5cc3ec',3,R); b.ball(f(.38,-.22),(.34,.02,.2),'#8fd05f',3,R)
    prisme(b,[(-.2,0),(0,.32),(.2,0)],f(.38,.12,-.07),R@DEB,.03,'#8d9bb5'); prisme(b,[(-.075,.2),(0,.32),(.075,.2)],f(.38,.12,-.072),R@DEB,.045,'#ffffff')
    for i in range(9): t=i/8; b.ball(f(-.55+1.0*t,-.33+.17*math.sin(t*5.2)+.12*t,-.1),(.042,.025,.042),'#a86f36',2)
    for a in(.785,-.785): b.box(f(.58,-.17,-.115),(.3,.05,.075),'#e8433f',R@rotm(0,a,0),r=.02)
    for s in(-1,1): b.box(q(s*.5,-.02,1.33),(1.16,.52,.09),'#e2553f',R@rotm(0,s*.36,0),r=.035,jit=.1)
    b.box(q(0,-.02,1.53),(.16,.56,.08),'#b93c2a',R,r=.03)
    return b,
def haie(b,x0,y0,x1,y1,h=.30,e=.22):
    l=(abs(x1-x0)+e,abs(y1-y0)+e); c=((x0+x1)/2,(y0+y1)/2); b.box((c[0],c[1],h/2),(l[0]*.94,l[1]*.94,h),'#2c7a38',r=.07)
    P=[];N=[]; d=260
    for (u,v,o,n) in((l[0],l[1],'t',(0,0,1)),(l[0],h,'f',(0,-1,0)),(l[1],h,'d',(1,0,0)),(l[1],h,'g',(-1,0,0))):
        k=int(u*v*d); s,t=rng.uniform(-.5,.5,k)*u,rng.uniform(-.5,.5,k)*v
        p=dict(t=(s,t,0*s+h/2),f=(s,0*s-l[1]/2,t),d=(0*s+l[0]/2,s,t),g=(0*s-l[0]/2,s,t))[o]; P.append(np.stack(p,1)*.985+np.array([c[0],c[1],h/2])); N.append(np.tile(n,(k,1)))
    P=np.concatenate(P);N=np.concatenate(N).astype(float); t=np.clip(P[:,2]/h*.75+.18*rng.normal(size=len(P))+.1,0,1)[:,None]; b.cards(P,N,.075,lin('#2c7f3a')*(1-t)+lin('#86d052')*t,asp=.7,tilt=.3)
def labyrinthe():
    b=B(); f=B(); u=.56; o=2.5*u; f.box((0,0,.0),(5*u+.35,5*u+.35,.07),'#f1d9a0',r=.03,jit=.08)
    for a in((0,0,2,0),(3,0,5,0),(5,0,5,5),(5,5,0,5),(0,5,0,0),(1,1,1,4),(1,4,3,4),(2,1,2,3),(3,1,3,2),(4,1,4,4),(3,3,4,3)): haie(b,*[q*u-o for q in a])
    f.tube([(0,1*u,0),(0,1*u,.95)],.03,'#fff6e0',7); prisme(f,[(0,0),(.46,-.15),(0,-.3)],(0,1*u,.95),DEB,.03,'#e8433f')
    for i in range(3): f.ball((0,-2.3*u+.2*i,.045),(.045,.045,.02),'#a86f36',2)
    return f,('LEAF',b)
TOILE=(1.42,1.12)
def chevalet():
    b=B(); a=.40; R=rotm(-a,0,0); q=lambda x,y,z:R@np.array([x,y,z])+np.array([0,-.22,.0])
    for s in(-1,1): b.tube([q(s*.62,.05,-.03),q(s*.2,.05,1.95)],[.055,.045],'#b97b45',9)
    b.tube([(0,1.35,-.03),q(0,.08,1.9)],[.055,.045],'#8a5832',9); b.box(q(0,.06,1.86),(.5,.09,.12),'#b97b45',R,r=.03)
    b.box(q(0,-.0,1.10),(TOILE[0]+.12,.09,TOILE[1]+.12),'#d79a5c',R,r=.03); b.box(q(0,-.045,1.10),(*[TOILE[0],.05][:2],TOILE[1]),'#fffdf6',R,r=.015)
    b.box(q(0,-.12,.47),(1.62,.2,.07),'#b97b45',R,r=.025)
    for i,(x,y,c) in enumerate(((-.62,-.46,'#e8433f'),(-.25,-.56,'#ffcf33'),(.12,-.50,'#3f8fe0'))):
        b.tube([(x,y,-.02),(x,y,.2)],[.135,.15],'#f4f1ea',14); b.tube([(x,y,.19),(x,y,.215)],[.125,.125],c,14); b.tube([(x+.11,y-.09,.2),(x+.13,y-.11,.1)],[.03,.035],c,7)
    b.tube([(.5,-.52,.04),(.85,-.38,.05)],[.028,.025],'#d79a5c',7); b.tube([(.85,-.38,.05),(.93,-.35,.05)],[.036,.04],'#c9ccd2',8); b.tube([(.93,-.35,.05),(1.08,-.29,.05)],[.05,.008],'#e8433f',8)
    b.toile=[q(sx*TOILE[0]/2,-.07,1.10+sz*TOILE[1]/2) for sx,sz in((-1,1),(1,1),(1,-1),(-1,-1))]; return b,
def robot():
    b=B(); g=B(); c='#4b9fe6'; c2='#2f7fcb'
    for s in(-1,1): b.ball((s*.2,-.05,.12),(.17,.23,.12),'#46597f',3); b.tube([(s*.17,0,.15),(s*.17,0,.34)],.07,'#8fa3c7',9); b.tube([(s*.36,-.02,.62),(s*.54,-.1,.5),(s*.56,-.26,.46)],[.075,.07,.065],'#8fa3c7',9); b.ball((s*.56,-.32,.46),.11,c,3)
    b.box((0,0,.53),(.68,.5,.5),c2,r=.13); b.box((0,-.245,.55),(.42,.04,.26),'#eaf4ff',r=.02)
    for x,k in((-.12,'#e8433f'),(0,'#ffcf33'),(.12,'#5fd08a')): g.ball((x,-.27,.55),.045,k,2)
    b.box((0,-.02,1.14),(1.02,.7,.68),c,r=.17); b.box((0,-.35,1.13),(.8,.05,.44),'#23426b',r=.02)
    for s in(-1,1): g.ball((s*.19,-.375,1.15),(.13,.05,.145),'#ffffff',3); b.ball((s*.17,-.43,1.13),(.062,.03,.075),'#23273d',2); b.ball((s*.54,-.02,1.14),(.08,.16,.16),c2,3)
    b.tube([(math.sin(t)*.14,-.385,1.0-.045*math.cos(t)) for t in np.linspace(-1.1,1.1,9)],.018,'#ffffff',6); b.tube([(0,0,1.45),(0,0,1.66)],.035,'#8fa3c7',8); g.ball((0,0,1.73),.105,'#ff5a4f',3); return b,('GLOW',g)
def memory():
    b=B(); L,l=2.5,1.75; n,m=10,7; V=[];F=[];C=[]
    z=lambda x,y:.035+.018*math.sin(x*3)+.012*math.cos(y*5)
    for i in range(n):
        for j in range(m):
            x0,y0=-L/2+i*L/n,-l/2+j*l/m; k=len(V); V+=[(x,y,z(x,y)) for x,y in((x0,y0),(x0+L/n,y0),(x0+L/n,y0+l/m),(x0,y0+l/m))]; F.append((k,k+1,k+2,k+3)); C+=[lin(['#ffffff','#f59a90','#ec5f55'][(i%2)+(j%2)])]*4
    b.add(V,F,np.array(C),np.tile([0,0,1.],(len(V),1)))
    for k,(x,y,rz) in enumerate(((-.76,.36,.06),(0,.40,-.05),(.76,.36,.04),(-.76,-.40,-.05),(0,-.38,.03),(.76,-.40,.09))):
        R=rotm(0,0,rz)@rotm(.16,0,0); q=lambda a,c,h=0:R@np.array([a,c,h])+np.array([x,y,.15]); av=k in(1,5); b.box(q(0,0),(.58,.70,.06),'#fffdf4' if av else '#8a6be0',R,r=.028)
        if av: b.ball(q(-.055,-.03,.05),(.13,.15,.05),'#e8332f',3,R); b.ball(q(.055,-.03,.05),(.13,.15,.05),'#e8332f',3,R); b.ball(q(.07,.17,.05),(.08,.035,.02),'#54b04a',2,R@rotm(0,0,.5)); b.tube([q(0,.09,.05),q(.0,.2,.05)],.014,'#7b4c2c',5)
        else: prisme(b,etoile(.19),q(0,0,.03),R,.03,'#ffd84a')
    return b,
def ranger():
    b=B()
    for x,h,c,s,k,e in((-.80,.22,'#4aa3ee',.72,'#fbf6ef','#ffb7bf'),(-.06,.44,'#ffcf3f',1.0,'#d2a06d','#ffc2b0'),(.82,.70,'#ee5a50',1.36,'#fbf6ef','#ffb7bf')):
        l=.62+.10*s; b.box((x,0,h/2),(l,.66,h),c,r=.07); r_=rabbit(k,e,'#ffffff'); 
        for v,cc in zip(r_.v,r_.c): r_.k=0
        V=np.concatenate(r_.v)*s+np.array([x,-.0,h]); b.add(V,r_.f,np.concatenate(r_.c))
    return b,
def morpion():
    b=B(); L=2.5; b.box((0,0,.05),(L,L,.18),'#cfc7b6',r=.08,jit=.12); u=.76
    for k in(-.5,.5): b.box((k*u,0,.142),(.055,L*.88,.012),'#97907f',r=.005); b.box((0,k*u,.142),(L*.88,.055,.012),'#97907f',r=.005)
    for x,y in((-1,1),(0,0),(1,-1)): [b.box((x*u,y*u,.19),(.62,.13,.1),'#ea4a44',rotm(0,0,a),r=.045) for a in(.785,-.785)]
    for x,y in((1,1),(-1,-1),(0,1)): t=np.linspace(0,2*math.pi,33); b.tube(np.stack([x*u+.2*np.cos(t),y*u+.2*np.sin(t),0*t+.19],1),.065,'#2f86d6',10)
    return b,
def pendu():
    b=B(); T=[]; b.tube([(0,.1,-.03),(0,.1,.02),(0,.1,.42),(0,.1,.43),(0,.1,.56)],[.25,.27,.37,.43,.44],'#cf6e42',26); b.tube([(0,.1,.53),(0,.1,.575)],[.38,.38],'#6b4128',22)
    b.tube([(0,.1,.5),(.05,.1,.95),(0,.04,1.42)],[.055,.05,.045],'#4f9a3c',9)
    for s in(-1,1): b.ball((s*.24,.05,.86+.08*s),(.24,.1,.035),'#63b045',3,rotm(0,-s*.45,0))
    R=rotm(.85,0,0); o=np.array([0,-.02,1.52])
    for i in range(7):
        if i==5: continue
        a=i/7*2*math.pi+.45; b.ball(o+R@np.array([math.cos(a)*.37,math.sin(a)*.37,0]),(.235,.165,.055),'#ff86b6',3,R@rotm(0,0,a),c2='#ffb3d2')
    b.ball(o+R@np.array([0,0,.05]),(.2,.2,.12),'#ffc531',3); b.ball((.72,.12,.05),(.22,.15,.045),'#ff86b6',3,rotm(0,0,.5))
    for i,x in enumerate((-.6,0,.6)):
        R2=rotm(-.55,0,0); p=np.array([x,-.62,.24]); b.box(p,(.5,.13,.5),'#fffaf0',R2,r=.055)
        if i==1: T.append(lettre('A',.42,'#2f7fd0',p+R2@np.array([0,-.07,0]),R2@DEB,.02))
        else: b.box(p+R2@np.array([0,-.075,-.13]),(.28,.03,.055),'#8d8577',R2,r=.012)
    return b,*[('MAT',t) for t in T]
def devine():
    b=B(); souche(b,.46,.34); o=owl(); V=np.concatenate(o.v)*1.95+np.array([0,.02,.35]); b.add(V,o.f,np.concatenate(o.c)); T=[]
    for x,y,rz,t,c,k in((-.72,-.42,.22,'3','#4aa3ee','#ffffff'),(.70,-.46,-.2,'7','#ee5a50','#ffffff')):
        R=rotm(0,0,rz); p=np.array([x,y,.27]); b.box(p,(.54,.54,.54),c,R,r=.08); T.append(lettre(t,.46,k,p+R@np.array([0,-.27,.01]),R@DEB,.02)); T.append(lettre(t,.46,k,p+R@np.array([0,0,.27]),R,.02))
    T.append(lettre('?',.78,'#ffb81f',(.74,.1,1.32),rotm(0,.16,0)@pench(.5),.06,.03)); return b,*[('MAT',t) for t in T]
def coffre():
    b=B(); w='#9a5c30'; b.box((0,0,.3),(1.6,.95,.62),w,r=.05,jit=.14)
    for k in range(-6,7): a=k/6*math.pi/2; b.box((0,math.sin(a)*.42,.60+math.cos(a)*.34),(1.6,.13,.07),w if k%2 else '#ab6a3a',rotm(-a,0,0),r=.02)
    for s in(-1,1):
        b.ball((s*.775,0,.60),(.04,.44,.36),w,3); b.box((s*.6,0,.3),(.13,.985,.66),'#f0b429',r=.03)
        for k in range(-6,7): a=k/6*math.pi/2; b.box((s*.6,math.sin(a)*.435,.60+math.cos(a)*.355),(.13,.135,.08),'#f0b429',rotm(-a,0,0),r=.02)
    b.box((0,0,.61),(1.64,.98,.07),'#c98a1c',r=.025); p=np.array([0,-.62,.40]); R=rotm(-.25,0,0); t=np.linspace(0,math.pi,15)
    b.tube([p+R@np.array([math.cos(a)*.16,0,.2+math.sin(a)*.24]) for a in t],.05,'#aab2c0',9); b.box(p,(.56,.24,.46),'#ffcf33',R,r=.09); b.ball(p+R@np.array([0,-.125,.04]),(.065,.02,.065),'#6b3f1c',2); b.box(p+R@np.array([0,-.125,-.06]),(.05,.03,.15),'#6b3f1c',R,r=.01)
    for x,c in((-.63,'#ee4b45'),(-.23,'#3f8fe0'),(.17,'#4fbf5f'),(.57,'#ff9a2e')): b.ball((x+.03,-1.02,.14),.155,c,3)
    return b,
def ardoise():
    b=B(); a=.36; R=rotm(-a,0,0); q=lambda x,y,z:R@np.array([x,y,z])+np.array([0,-.1,0])
    for s in(-1,1): b.tube([q(s*.66,.02,-.03),q(s*.66,.02,1.42)],[.06,.055],'#a8713f',9); b.tube([(s*.66,.85,-.03),q(s*.66,.05,1.35)],[.05,.045],'#8a5832',8)
    b.box(q(0,0,.86),(1.66,.1,1.12),'#d79a5c',R,r=.04); b.box(q(0,-.045,.86),(1.44,.05,.9),'#2f6552',R,r=.015); b.box(q(0,-.12,.3),(1.3,.18,.06),'#b97b45',R,r=.02)
    for x,c in((-.3,'#ffffff'),(.12,'#ffd84a')): b.tube([q(x,-.13,.36),q(x+.2,-.13,.36)],.032,c,7)
    b.tube([q(x,-.08,z) for x,z in((-.52,.60),(.52,.62))],.018,'#ffd84a',6)
    return b,('MAT',lettre('avec',.52,'#ffffff',q(0,-.07,.93),R@DEB,.008,.004))
def livre():
    b=B(); souche(b,.5,.26); R0=rotm(.62,0,0); o=np.array([0,-.02,.62]); T=[]
    for s in(-1,1):
        R=R0@rotm(0,-s*.20,0); c=o+R@np.array([s*.52,0,0]); b.box(c-R@np.array([-s*.03,0,.085]),(1.1,1.2,.06),'#2f9c86',R,r=.025); b.box(c,(1.0,1.06,.13),'#fffdf4',R,r=.04)
        T.append(lettre('A' if s<0 else 'a',.86,'#ee5a50' if s<0 else '#3f8fe0',c+R@np.array([0,.02,.075]),R,.025,.012))
    b.tube([o+R0@np.array([.0,.5,.0]),o+R0@np.array([.03,-.6,.02]),o+R0@np.array([.06,-.78,-.05])],[.03,.03,.03],'#ffcf33',6); return b,*[('MAT',t) for t in T]
def bourgeon():
    b=B(); b.tube([(0,0,-.03),(.02,0,.14),(.05,-.02,.23)],.017,'#5dab45',5); b.ball((.06,-.03,.27),(.05,.05,.075),'#7cc25a',3,rotm(0,.35,0)); b.ball((.075,-.035,.325),(.028,.028,.04),'#b98af5',2,rotm(0,.35,0))
    for s in(-1,1): b.ball((s*.06,0,.1),(.06,.028,.012),'#63b045',2,rotm(0,-s*.5,0))
    return b
def pousse():
    b=B(); b.tube([(0,0,-.03),(0,0,.11)],.016,'#6fc04c',5)
    for s in(-1,1): b.ball((s*.055,-.01,.135),(.065,.036,.015),'#8ad75c',2,rotm(0,-s*.5,0))
    return b
