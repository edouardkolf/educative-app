"""Les objets-jeux du jardin (hub) : un objet par jeu, posés sur le sol, face à la caméra (−y)."""
import formes
from formes import *
from objets_foret import mushroom,flower,house
DEB=rotm(math.pi/2,0,0)                       # met debout un texte ou un contour couché
BOIS,BOIS2,BOIS3='#c98f52','#a86f3b','#7f4f2b'
def touffe(b,x,y,s=1.0,n=9):
    """Brins d'herbe au pied d'un objet : il est planté là, pas posé sur une image."""
    for i in range(n):
        a=rng.random()*6.28; q=.09*s*rng.random(); l=s*rng.uniform(.10,.20); d=np.array([math.cos(a),math.sin(a)])*l*.35; p=np.array([x+math.cos(a)*q,y+math.sin(a)*q*.7,-.01]); b.tube([p,p+np.array([d[0]*.3,d[1]*.3,l*.6]),p+np.array([d[0],d[1],l])],[.017*s,.013*s,.002],mix('#4f9f35','#a5dd5c',rng.random()),6)
def coccinelle(b,p,R=np.eye(3),s=1.0):
    q=lambda x,y,z:np.array(p)+R@(np.array([x,y,z])*s); b.ball(q(0,0,.02),(.07*s,.085*s,.055*s),'#e8372f',3,R); b.ball(q(0,-.08,.02),(.045*s,.035*s,.04*s),'#2a2024',3,R); b.box(q(0,.0,.071),(.008*s,.13*s,.012*s),'#2a2024',R,r=.003)
    for x,y in((-.035,-.02),(.035,-.02),(-.03,.04),(.03,.04)): b.ball(q(x,y,.062),.013*s,'#2a2024',2)
def souche(b,r=.42,h=.3,cx=0,cy=0):
    a=np.linspace(0,2*math.pi,49)[:-1]; z=np.array([-.05,.0,.05,.12,.2,h-.03,h]); rr=np.array([1.42,1.28,1.14,1.05,1.01,1.0,.97])*r; V=[];C=[]
    for k in range(len(z)): w=1+(.05*np.sin(a*5+1)+.03*np.sin(a*9))*max(0,1-z[k]/.22)+.018*np.sin(a*17+k); V.append(np.stack([cx+np.cos(a)*rr[k]*w,cy+np.sin(a)*rr[k]*w,0*a+z[k]],1)); C.append(mix('#7b4a2a','#a56d3f',0)[None]*(1+.22*np.sin(a*17+.4*k)+.12*np.sin(a*31))[:,None])
    n=48; b.add(np.concatenate(V),[(k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j) for k in range(len(z)-1) for j in range(n)],np.clip(np.concatenate(C),0,1)); b.tube([(cx,cy,h-.03),(cx,cy,h+.012)],[r*.96,r*.90],'#efcd97',40)
    for q,c in((.72,'#d9ab6d'),(.50,'#e2b87c'),(.28,'#d9ab6d'),(.1,'#c9985a')): anneau(b,(cx,cy,h+.012),r*q,.009,c)
def bouton_fleur(b,p,R,r,c,n=6,mid='#ffcf3a'):
    for i in range(n): a=i/n*2*math.pi; b.ball(np.array(p)+R@np.array([math.cos(a)*r*.62,math.sin(a)*r*.62,0]),(r*.44,r*.33,r*.14),c,3,R@rotm(0,0,a))
    b.ball(np.array(p)+R@np.array([0,0,r*.1]),(r*.3,r*.3,r*.2),mid,3)
# ---------- la carte : panneau de départ ----------
def carte():
    b=B(); R=rotm(-.38,0,0); q=lambda x,y,z:R@np.array([x,y,z])+np.array([0,-.05,.42])
    for x in(-.76,.76):
        b.tube([(x,.02,-.05),q(x,.05,1.22)],[.095,.08],BOIS2,18,ridge=.03); b.tube([(x,.02,-.03),(x,.02,.09)],[.17,.13],'#b9b2a6',18); [b.ball((x+.15*math.cos(a),.02+.15*math.sin(a),.02),(.075,.07,.055),['#a9a296','#cbc4b8'][i%2],3) for i,a in enumerate(np.arange(7)*.9)]; touffe(b,x-.2,-.1); touffe(b,x+.2,-.06,.8)
    for k in range(4): b.box(q(0,.0,.13+.28*k),(1.80,.08,.275),[BOIS,'#c08548'][k%2],R,r=.03,jit=.16)
    P=[(x,.03*math.sin(x*9)+s) for s,rg in((-.46,np.linspace(-.74,.74,22)),(.46,np.linspace(.74,-.74,22))) for x in rg]; prisme(b,P,q(0,-.045,.55),R@DEB,.025,'#fdf0d0',.008); g=lambda x,z,e=0:q(x,-.072-e,.55+z); D=R@DEB
    prisme(b,tache(.30,.19,.5),g(-.42,.17),D,.014,'#4fbdee'); prisme(b,tache(.23,.13,.9),g(-.42,.175,.012),D,.008,'#86dbf7')
    for x,z in((-.50,.20),(-.36,.12)): b.tube([g(x+t,z+.012*math.sin(t*50),.024) for t in np.linspace(-.05,.05,9)],.007,'#ffffff',8)
    prisme(b,tache(.36,.20,2.2),g(.36,-.20),D,.014,'#8ed35f')
    for x,z,s in((.16,-.20,1),(.27,-.10,.85),(.10,-.11,.75)): b.tube([g(x,z,.02),g(x,z+.05*s,.03)],.016*s,BOIS3,8); b.tube([g(x,z+.03*s,.03),g(x,z+.19*s,.03)],[.062*s,.004],'#3f9b46',14)
    for x,z,s in((.30,.10,1.),(.50,.09,.78)):
        prisme(b,arrondi([(-.17*s,0),(0,.30*s),(.17*s,0)],.03),g(x,z),D,.02+.01*s,'#8f9dbb'); prisme(b,arrondi([(-.075*s,.175*s),(0,.30*s),(.075*s,.175*s),(.035*s,.15*s),(0,.18*s),(-.04*s,.145*s)],.012),g(x,z,.02+.01*s),D,.012,'#ffffff')
    W=courbe([(-.60,-.32),(-.44,-.20),(-.24,-.15),(-.10,-.28),(.10,-.34),(.30,-.31),(.45,-.26)],90); L=np.r_[0,np.cumsum(np.hypot(*np.diff(W,axis=0).T))]
    for s in np.arange(0,L[-1]-.06,.105): k,j=np.searchsorted(L,[s,s+.055]); jonc(b,[g(*W[k],.012),g(*W[min(j,len(W)-1)],.012)],.015,'#c0743a',8)
    b.ball(g(-.60,-.32,.015),(.042,.02,.042),'#3f8fe0',3,R)
    for a in(.785,-.785): b.box(g(.55,-.20,.02+.004*(a>0)),(.24,.035,.062),'#ea3f3a',R@rotm(0,a,0),r=.016)
    for x in(-.68,.68): b.ball(q(x,-.09,.94),(.032,.032,.032),'#ffcf3a',3)
    # toit de bardeaux
    for s in(-1,1):
        T=R@rotm(0,s*.40,0); o=q(s*.52,-.03,1.34); b.box(o,(1.20,.62,.05),BOIS3,T,r=.02)
        for i in range(5):
            for j in range(4): u=-.50+.25*i; v=-.255+.165*j; c=mix('#d8432f','#f06a4e',rng.random()); b.box(o+T@np.array([s*u*-1,v,.045+.012*(i+j)%2*.004]),(.27,.175,.055),c,T@rotm(0,s*.10,0),r=.024)
    jonc(b,[q(0,-.36,1.60),q(0,.32,1.60)],.062,'#b8382a'); bouton_fleur(b,(-.98,-.12,.16),rotm(.7,0,0),.10,'#ffffff'); bouton_fleur(b,(1.02,-.16,.13),rotm(.7,0,0),.09,'#ff9cc4'); return b,
# ---------- labyrinthe ----------
def haie(b,x0,y0,x1,y1,h=.30,e=.23):
    L=math.hypot(x1-x0,y1-y0); n=max(2,int(L/.075)); X=np.linspace(x0,x1,n+1); YY=np.linspace(y0,y1,n+1); b.box(((x0+x1)/2,(y0+y1)/2,h*.46),(abs(x1-x0)+e*.86,abs(y1-y0)+e*.86,h*.92),'#2b7a39',r=.09)
    k=int((L+e)*(2*h+e)*560); t=rng.uniform(-.5*e/max(L,.01),1+.5*e/max(L,.01),k); a=rng.uniform(-.25,math.pi+.25,k); c,s=np.cos(a),np.sin(a); rr=(np.abs(c)**4+np.abs(s)**4)**-.25; u=np.array([x1-x0,y1-y0])/max(L,1e-6) if L else np.array([1,0]); w_=np.array([-u[1],u[0]]); tc=np.clip(t,0,1); ex=(t-tc)*L
    P=np.stack([x0+u[0]*(tc*L+ex)+w_[0]*c*rr*e/2,y0+u[1]*(tc*L+ex)+w_[1]*c*rr*e/2,np.maximum(.03,s*rr*h*.62+h*.38)],1); N=np.stack([w_[0]*c+u[0]*np.sign(ex)*.8,w_[1]*c+u[1]*np.sign(ex)*.8,s*1.0+.05],1); q=np.clip(P[:,2]/h*.8+.16*rng.normal(size=k),0,1)[:,None]; C=lin('#2a7d3a')*(1-q)+lin('#8fd955')*q; b.cards(P,N,.052,C,asp=.75,tilt=.26)
def labyrinthe():
    b=B(); f=B(); u=.56; o=2.5*u; f.box((0,0,.0),(5*u+.36,5*u+.36,.08),'#f3dca6',r=.035); r=np.random.default_rng(5)
    for i in range(90): x,y=r.uniform(-o,o,2); f.ball((x,y,.043),(.02,.017,.008),['#dcbf84','#fff0cb'][i%2],2)
    for a in((0,0,2,0),(3,0,5,0),(5,0,5,5),(5,5,0,5),(0,5,0,0),(1,1,1,4),(1,4,3,4),(2,1,2,3),(3,1,3,2),(4,1,4,4),(3,3,4,3)): haie(b,*[q*u-o for q in a])
    for i,j in((0,0),(5,0),(5,5),(0,5)): c=(i*u-o,j*u-o); b.leafy([((c[0],c[1],.44),.20)],.062,'#2a7d3a','#9be05c',1.5)
    for k in range(26): # petites fleurs dans les haies
        s=r.integers(4); t=r.uniform(-o,o); e=o; x,y=[(t,-e),(t,e),(-e,t),(e,t)][s]
        if s==0 and abs(t-0)<.42: continue
        bouton_fleur(f,(x+r.normal()*.03,y+r.normal()*.03,.335),rotm(.35,0,0),.058,['#ffffff','#ff8fbd','#ffd84a'][k%3],5)
    for s in(-1,1): jonc(f,[(s*.42*u*1.25,-o-.02,0),(s*.42*u*1.25,-o-.02,.46)],.035,'#ffffff')
    f.tube([(math.cos(t)*.42*u*1.25,-o-.02,.46+math.sin(t)*.26) for t in np.linspace(0,math.pi,24)],.035,'#ffffff')
    for i,t in enumerate(np.linspace(.12,math.pi-.12,8)): bouton_fleur(f,(math.cos(t)*.30,-o-.06,.46+math.sin(t)*.265),rotm(1.0,0,0),.068,['#ff8fbd','#ffffff'][i%2],5)
    jonc(f,[(0,1*u,0),(0,1*u,1.02)],.032,'#ffffff'); f.ball((0,1*u,1.06),.05,'#ffcf3a'); W=np.linspace(0,.56,14); top=[(x,.02*math.sin(x*11)) for x in W]; bas=[(x,-.34+.02*math.sin(x*11)) for x in W[::-1]]; prisme(f,top+[(.46,-.17)]+bas,(.02,1*u,.99),DEB,.028,'#ee453d'); astre(f,etoile(.10),(.24,1*u-.03,.82),DEB,.02,'#ffe066')
    return f,('LEAF',b)
# ---------- coloriage ----------
TOILE=(1.42,1.12)
def pot_peinture(b,x,y,c,s=1.0):
    b.tube([(x,y,-.02),(x,y,.215*s)],[.135*s,.14*s],'#eef1f4',30,False); anneau(b,(x,y,.215*s),.138*s,.014,'#c5ccd6'); anneau(b,(x,y,.02),.137*s,.012,'#c5ccd6'); b.tube([(x,y,.17*s),(x,y,.200*s)],[.134*s]*2,c,30); b.box((x,y-.132*s,.10*s),(.15*s,.03,.09*s),c,r=.012)
    a0=.6+x; g=lambda a,z,e=.148:(x+math.cos(a)*e*s,y+math.sin(a)*e*s,z*s)
    for a,z in((-1.05,.07),(-.72,.13)): jonc(b,[g(a,.22),g(a,z)],.024*s,c,12)
def chevalet():
    b=B(); a=.40; R=rotm(-a,0,0); q=lambda x,y,z:R@np.array([x,y,z])+np.array([0,-.22,.0])
    for s in(-1,1): jonc(b,[q(s*.66,.06,-.03),q(s*.19,.06,1.99)],[.058,.05],BOIS2); touffe(b,s*.66,-.24,.9)
    jonc(b,[(0,1.35,-.03),q(0,.09,1.93)],[.058,.05],BOIS3); b.box(q(0,.05,1.84),(.62,.09,.10),BOIS,R,r=.03,jit=.14); b.ball(q(0,-.01,1.84),.035,'#ffcf3a')
    l,h=TOILE; b.box(q(0,.0,1.10),(l+.02,.07,h+.02),'#fffdf6',R,r=.02)
    for x,z,L_,H_ in((0,h/2+.045,l+.20,.10),(0,-h/2-.045,l+.20,.10),(-l/2-.05,0,.10,h),(l/2+.05,0,.10,h)): b.box(q(x,-.02,1.10+z),(L_,.12,H_),BOIS,R,r=.028,jit=.15)
    b.box(q(0,-.14,.455),(1.74,.24,.06),BOIS,R,r=.025,jit=.15); b.box(q(0,-.255,.485),(1.74,.035,.08),BOIS2,R,r=.015)
    for i,(x,c) in enumerate(((-.55,'#ee453d'),(-.38,'#ffcf33'),(-.21,'#46b35a'),(.52,'#8a6be0'))): p=q(x,-.17,.53); jonc(b,[p-R@np.array([.07,0,0]),p+R@np.array([.05,0,0])],.026,c,14); b.tube([p+R@np.array([.05,0,0]),p+R@np.array([.10,0,0])],[.024,.004],c,12)
    pot_peinture(b,-.66,-.60,'#ee453d'); pot_peinture(b,-.30,-.72,'#ffc928'); pot_peinture(b,.06,-.62,'#3f8fe0')
    v=lambda t:np.array([.36+.62*t,-.70+.26*t,.045]); jonc(b,[v(0),v(.55)],[.022,.032],'#e0a55e'); b.tube([v(.55),v(.72)],[.036,.040],'#cfd5dd',16); b.tube([v(t) for t in(.72,.80,.90,1.0,1.06)],[.040,.052,.046,.026,.003],'#ee453d',16)
    prisme(b,tache(.13,.085,1.),(1.10,-.42,.004),np.eye(3),.02,'#ee453d'); touffe(b,.9,-.75,.8)
    b.toile=[q(sx*TOILE[0]/2,-.045,1.10+sz*TOILE[1]/2) for sx,sz in((-1,1),(1,1),(1,-1),(-1,-1))]; return b,
# ---------- dessin libre : une feuille pendue à un fil ----------
FEUILLE=(1.14,1.10,.80)   # la feuille : largeur, hauteur, hauteur du centre
def crayon(b, p, d, c, l=.50, r=.062):
    p, d = np.array(p, float), norm(np.array(d, float))
    b.tube([p, p + d * l], [r, r], c, 18)
    b.tube([p + d * l, p + d * (l + .10)], [r, r * .42], '#f3d3a2', 18)
    b.tube([p + d * (l + .10), p + d * (l + .15)], [r * .42, .004], c, 14)
def dessin():
    b = B(); L, H, Z = FEUILLE
    R = rotm(-.34, 0, 0)
    q = lambda x, y, z: R @ np.array([x, y, z])
    haut = Z + H / 2 + .07
    for s in (-1, 1):
        jonc(b, [q(s * .80, .04, -.05), q(s * .80, .04, haut + .12)], .062, BOIS2)
        b.ball(q(s * .80, .04, haut + .15), .088, '#ee453d' if s < 0 else '#ffc928', 4)
        touffe(b, s * .80, -.10, 1.0)
        touffe(b, s * .70, -.04, .7)
    b.tube([q(x, .0, haut - .035 * (1 - (x / .80) ** 2)) for x in np.linspace(-.80, .80, 24)], .016, '#f4ead2', 10)
    b.box(q(0, .0, Z), (L, .035, H), '#fffdf6', R, r=.016)
    for x, c in ((-.40, '#3f8fe0'), (.40, '#46b35a')):   # pinces à linge
        for k in (-1, 1):
            b.box(q(x + k * .028, -.045, haut - .045), (.05, .075, .20), c, R @ rotm(0, k * .10, 0), r=.018)
    # pot de crayons, au pied du poteau de droite
    x, y = .62, -.22
    b.tube([(x, y, -.02), (x, y, .27)], [.165, .195], '#8a6be0', 32, False)
    anneau(b, (x, y, .27), .193, .024, '#a48bf0')
    b.tube([(x, y, .20), (x, y, .21)], [.17, .17], '#4a3590', 28)
    for dx, dy, c in ((-.075, .02, '#ee453d'), (.0, .06, '#ffc928'), (.085, .01, '#3f8fe0'), (.01, -.06, '#46b35a')):
        crayon(b, (x + dx * .6, y + dy * .6, .10), (dx * 1.5, dy * .8, .5), c, .34)
    crayon(b, (-.66, -.30, .06), (1, .22, .0), '#ff7eb6', .40)
    touffe(b, .84, -.24, .7)
    # la place du vrai dessin : la feuille, sous les pinces
    b.toile = [q(sx * (L / 2 - .05), -.02, z) for sx, z in ((-1, Z + H / 2 - .13), (1, Z + H / 2 - .13), (1, Z - H / 2 + .05), (-1, Z - H / 2 + .05))]
    return b,
# ---------- robot ----------
def robot():
    b=B(); g=B(); c,c2,cl,no='#3f9bec','#2c78c6','#f3f7fc','#1d2a44'
    for s in(-1,1): galet(b,(s*.23,-.08,.11),(.20,.27,.125),c2,.7); galet(b,(s*.23,-.20,.075),(.185,.16,.08),cl,.7); b.tube([(s*.19,0,.18),(s*.18,0,.40)],.085,'#9fb2cf',18); [anneau(b,(s*.187,0,z),.088,.02,'#7d92b4') for z in(.25,.32)]
    galet(b,(0,0,.62),(.42,.33,.32),cl,.72,c2='#d3deec'); anneau(b,(0,0,.40),.33,.03,c,rotm(0,0,0)@np.diag([1.08,.86,1])); T=rotm(-.18,0,0); prisme(b,rect(.50,.34,.09),(0,-.305,.63),T@DEB,.05,no,.02); prisme(g,arrondi([(-.15,-.045),(.02,-.045),(.02,-.115),(.17,0),(.02,.115),(.02,.045),(-.15,.045)],.025),(0,-.352,.63),T@DEB,.03,'#ffd23a')
    b.tube([(0,0,.90),(0,0,1.02)],.13,'#9fb2cf',20); [anneau(b,(0,0,z),.135,.022,'#7d92b4') for z in(.93,.985)]
    # bras : l'un pend, l'autre salue
    for P,h in(([(-.38,0,.76),(-.56,-.06,.68),(-.63,-.16,.50)],-1),([(.38,0,.76),(.60,-.04,.80),(.70,-.12,1.02)],1)):
        Q=courbe(P,16); b.ball(P[0],.115,c,4); b.tube(Q,.062,'#9fb2cf',16); [anneau(b,Q[i],.066,.016,'#7d92b4',np.eye(3)) for i in(5,9,12)]; m=np.array(P[-1]); d=norm(Q[-1]-Q[-3]); b.ball(m+d*.05,(.115,.105,.115),c,4)
        galet(b,m+d*.12,(.105,.085,.115),cl,.8); jonc(b,[m+d*.10,m+d*.13+np.array([-h*.0-np.sign(m[0])*.12,-.03,.03])],.040,cl)
    H=rotm(-.20,0,.0); o=np.array([0,-.02,1.36]); q=lambda x,y,z:o+H@np.array([x,y,z]); galet(b,o,(.58,.42,.41),c,.66,H,c2='#2f86d8'); prisme(b,rect(.90,.54,.20),q(0,-.375,-.01),H@DEB,.05,cl,.02); prisme(b,rect(.80,.44,.16),q(0,-.42,-.01),H@DEB,.035,no,.014)
    for s in(-1,1):
        prisme(g,rect(.135,.205,.066),q(s*.19,-.455,.035),H@DEB,.02,'#7df3ff'); prisme(g,rect(.045,.06,.02),q(s*.19-.022,-.475,.085),H@DEB,.012,'#ffffff',.004); prisme(g,rect(.10,.05,.025),q(s*.31,-.455,-.105),H@DEB,.014,'#ff8fb0')
        b.tube([q(s*.54,.0,.0),q(s*.66,.0,.0)],[.17,.155],'#ffc928',28); b.tube([q(s*.655,.0,.0),q(s*.69,.0,.0)],[.09,.075],'#f09a1c',24); [b.ball(q(s*.42,-.33,z),(.022,.022,.022),'#d5e6f8',3) for z in(.27,)]
    b.tube([q(math.sin(t)*.10,-.465,-.09-.055*math.cos(t)) for t in np.linspace(-1.15,1.15,14)],.016,'#7df3ff',10)
    b.tube([q(0,.02,.40),q(0,.02,.45)],[.12,.09],'#ffc928',24); jonc(b,[q(0,.02,.44),q(0,.02,.64)],.03,'#9fb2cf'); g.ball(q(0,.02,.70),.095,'#ff5a4f',4); return b,('GLOW',g)
# ---------- memory ----------
def memory():
    b=B(); L,l=2.56,1.95; n,m=80,60; x,y=np.meshgrid(np.linspace(-L/2,L/2,n+1),np.linspace(-l/2,l/2,m+1),indexing='ij'); x,y=x.ravel(),y.ravel(); z=lambda x,y:.05+.022*np.sin(x*3.1+.5)+.018*np.cos(y*4+x)+.03*smooth_(.9,1.05,np.maximum(abs(x)/(L/2),abs(y)/(l/2)))*np.sin(x*9+y*7)
    xx=x*(1+.012*np.sin(y*7)); yy=y*(1+.016*np.sin(x*6)); V=np.stack([xx,yy,z(x,y)],1); i=np.floor((x+L/2)/(L/10)+1e-6).astype(int)%2; j=np.floor((y+l/2)/(l/8)+1e-6).astype(int)%2; pal=np.array([lin('#fffaf2'),lin('#f7a49b'),lin('#ec5a52')]); w=m+1; F=[(p*w+q,(p+1)*w+q,(p+1)*w+q+1,p*w+q+1) for p in range(n) for q in range(m)]
    # une couleur par carreau : sommets propres à chaque facette
    F=np.array(F); c=V[F].mean(1); ci=np.floor((x[F].mean(1)+L/2)/(L/10)).astype(int)%2; cj=np.floor((y[F].mean(1)+l/2)/(l/8)).astype(int)%2; gx=np.gradient(V[:,2].reshape(n+1,w),L/n,axis=0).ravel(); gy=np.gradient(V[:,2].reshape(n+1,w),l/m,axis=1).ravel(); N=norm(np.stack([-gx,-gy,1+0*gx],1)); b.add(V[F].reshape(-1,3),np.arange(len(F)*4).reshape(-1,4).tolist(),np.repeat(pal[ci+cj],4,0),N[F].reshape(-1,3))
    for k in range(38):
        for s in(-1,1): u=-L/2+.03+k*(L-.06)/37; p=np.array([u,s*l/2,.04]); jonc(b,[p,p+np.array([.008*math.sin(k*3),s*.05,-.025])],.015,'#fff6ec',8)
    for k,(x0,y0,rz,av,inc) in enumerate(((-.78,.46,.07,0,.10),(0,.48,-.05,1,.10),(.78,.45,.06,0,.10),(-.77,-.43,-.06,0,.10),(.01,-.42,.05,0,.10),(.79,-.42,-.08,1,.10))):
        R=rotm(0,0,rz)@rotm(inc,0,0); q=lambda a,c_,h=0:R@np.array([a,c_,h])+np.array([x0,y0,.13]); prisme(b,rect(.60,.74,.09),q(0,0,-.02),R,.055,'#ffffff',.014)
        if av:
            prisme(b,rect(.52,.66,.07),q(0,0,.034),R,.006,'#fff3d6',.002); b.ball(q(-.06,-.035,.06),(.135,.155,.07),'#e9342f',4,R); b.ball(q(.06,-.035,.06),(.135,.155,.07),'#e9342f',4,R); b.ball(q(-.10,.03,.125),(.03,.045,.012),'#ff9a8f',3,R); jonc(b,[q(0,.09,.09),q(.02,.22,.09)],.017,BOIS3,8); b.ball(q(.10,.185,.08),(.09,.042,.02),'#58b84a',4,R@rotm(0,0,.45))
        else:
            prisme(b,rect(.52,.66,.07),q(0,0,.034),R,.008,'#8765e6',.003); anneau(b,q(0,0,.04),.20,.013,'#b7a1f7',R); astre(b,etoile(.165),q(0,-.005,.04),R,.035,'#ffd544'); [b.ball(q(sx*.20,sy*.27,.044),(.02,.02,.01),'#b7a1f7',2,R) for sx in(-1,1) for sy in(-1,1)]
    return b,
# ---------- ranger ----------
def lapin(b,p,s,col,ear,echarpe,ventre='#ffffff'):
    H=rotm(-.26,0,0); w=lambda *v:np.array(p)+np.array(v,float)*s; h=lambda x,y,z:np.array(p)+(np.array([0,-.03,.66])+H@np.array([x,y,z]))*s; e=lambda *v:tuple(np.array(v)*s)
    b.ball(w(0,.03,.27),e(.215,.20,.27),col,4); b.ball(w(0,-.09,.25),e(.15,.12,.19),ventre,4); b.ball(w(0,.23,.16),e(.09,.09,.09),'#ffffff',4,bump=.12,bf=4)
    for k in(-1,1):
        b.ball(w(k*.125,-.17,.055),e(.075,.125,.058),col,4); b.ball(w(k*.125,-.285,.06),e(.045,.02,.036),ear,3); b.ball(w(k*.155,-.135,.30),e(.052,.085,.05),col,4,rotm(.5,0,k*.5))
        E=H@rotm(.10,k*.20,0); b.ball(h(k*.105,.02,.32),e(.068,.045,.225),col,4,E); b.ball(h(k*.108,-.022,.315),e(.040,.022,.165),ear,4,E)
        b.ball(h(k*.066,-.185,-.055),e(.078,.05,.058),ventre,4,H); b.ball(h(k*.155,-.150,-.045),e(.046,.028,.03),'#ffb3c0',3,H); b.ball(h(k*.098,-.178,.045),e(.040,.026,.050),'#241a20',4,H); b.ball(h(k*.098-.013,-.203,.066),e(.014,.008,.016),'#ffffff',3,H); b.ball(h(k*.098+.012,-.202,.025),e(.007,.005,.008),'#ffffff',2,H)
    b.ball(h(0,0,0),e(.225,.20,.195),col,4,H); b.ball(h(0,-.228,-.018),e(.030,.018,.021),'#f0718a',3,H); b.box(h(0,-.212,-.098),e(.052,.018,.036),'#ffffff',H,r=.006*s)
    anneau(b,w(0,-.01,.485),.155*s,.045*s,echarpe,rotm(-.1,0,0)); b.box(w(.09,-.19,.38),e(.075,.04,.17),echarpe,rotm(.12,-.25,0),r=.018*s)
def ranger():
    b=B()
    for x,h,c,c2,s,k,e,t in((-.84,.24,'#43a0ee','#dff0ff',.76,'#d9a873','#ffc9b4','#ffcf3a'),(-.08,.46,'#ffc933','#fff4cc',1.02,'#fdf8f2','#ffb9c4','#43a0ee'),(.84,.72,'#ee514a','#ffdfda',1.36,'#b9b3c4','#ffc3cf','#46b35a')):
        r=.31+.07*s; b.tube([(x,0,-.03),(x,0,h-.05),(x,0,h-.012),(x,0,h)],[r,r,r-.015,r-.05],c,44); anneau(b,(x,0,.03),r,.028,c); b.tube([(x,0,h-.004),(x,0,h+.008)],[r-.06,r-.07],c2,40); lapin(b,(x,.02,h),s,k,e,t); touffe(b,x-r-.02,-.12,.7,6)
        for i in range(round((h-.05)/.22)+0): astre(b,etoile(.085),(x,-r+.012,.13+.215*i),DEB,.035,c2)
    return b,
# ---------- morpion ----------
def croix(b,p,s=1.0):
    for a,z in((.785,0),(-.785,.006)): b.box(np.array(p)+np.array([0,0,z]),(.64*s,.155*s,.12*s),'#ee433d',rotm(0,0,a),r=.056*s)
def morpion():
    b=B(); g=B(); u=.82; r=np.random.default_rng(8); b.box((0,0,.0),(3*u+.26,3*u+.26,.10),'#8f8776',r=.045)
    for i in(-1,0,1):
        for j in(-1,0,1): t=mix('#d9d1c0','#c6bdab',r.random()); b.box((i*u,j*u,.07),(u-.065,u-.065,.15),t,rotm(r.normal()*.008,r.normal()*.008,r.normal()*.01),r=.06,jit=.05); [b.ball((i*u+r.uniform(-.3,.3),j*u+r.uniform(-.3,.3),.143),(.018,.014,.004),'#b3aa97',2) for _ in range(4)]
    for x,y in((-1,1),(0,0),(1,-1)): croix(g,(x*u,y*u,.205))
    for x,y in((1,1),(-1,-1),(0,1)): anneau(g,(x*u,y*u,.205),.205,.075,'#2f8ce2')
    L=B(); P=[]
    for _ in range(420):
        k=r.integers(2); v=r.choice([-.5,.5])*u+r.normal()*.012; t=r.uniform(-1.5,1.5)*u
        if math.sin(t*5+v*9+k*2)>.25: P.append((v,t) if k else (t,v))
    P=np.array(P); X=np.c_[P,r.uniform(.07,.15,len(P))]; q=r.random((len(X),1)); L.cards(X,np.tile([0,-.3,1.],(len(X),1)),.032,lin('#4f9f3a')*(1-q)+lin('#a4dc5a')*q)
    for x,y in((-1.36,-1.1),(1.38,-1.25),(-1.38,1.0),(1.37,.6),(-.5,-1.42)): touffe(b,x,y,.9)
    bouton_fleur(b,(-1.40,-1.34,.13),rotm(.6,0,0),.085,'#ffffff'); return b,('LISSE',g),('LEAF',L)
# ---------- pendu : la fleur qui perd ses pétales ----------
def petale(b,o,R,a,l,larg,c,c2,creux=.10,n=14,m=9,leve=.25,rond=False):
    """Pétale galbé : large au bout, pli au milieu."""
    t=np.sin(np.linspace(0,math.pi/2,n)) if rond else np.linspace(0,1,n); u=np.linspace(-1,1,m); T,U=np.meshgrid(t,u,indexing='ij'); w=larg*(np.sin(np.clip(T**.72,0,1)*math.pi*.93+.12) if not rond else np.where(T<.60,.16+.84*np.sin(np.clip(T/.60,0,1)*math.pi/2)**1.3,np.sqrt(np.clip(1-((T-.60)/.401)**2.4,0,1)))); x=T*l+.0*U; x=x-(.10*l*(1-np.cos(U*math.pi))*.0)-.05*l*np.exp(-(U/.25)**2)*T**6; y=U*w; z=leve*l*np.sin(T*2.1)*.55-.10*l*T**3+creux*l*(U**2)*np.sin(T*math.pi)*.9
    P=np.stack([x,y,z],-1); du=np.gradient(P,axis=0); dv=np.gradient(P,axis=1); N=norm(np.cross(du,dv)+1e-12).reshape(-1,3); N[N[:,2]<0]*=-1; S=R@rotm(0,0,a); C=lin(c2)[None]*(1-T.ravel()[:,None]**1.1)+lin(c)[None]*T.ravel()[:,None]**1.1; C=C*(1-.10*np.exp(-(U.ravel()/.12)**2))[:,None]; F=[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)]
    b.add(P.reshape(-1,3)@S.T+np.array(o),F,np.clip(C,0,1),N@S.T)
def coeur(b,o,R,r,c,c2,n=60):
    b.ball(np.array(o),(r,r,r*.42),c,4,R)
    for i in range(n): q=r*.92*math.sqrt((i+.5)/n); a=i*2.39996; z=r*.42*math.sqrt(max(0,1-(q/r)**2)); b.ball(np.array(o)+R@np.array([q*math.cos(a),q*math.sin(a),z]),r*.075,c2,2)
def feuille(b,o,R,l,larg,c='#56ad3e',c2='#8ed65a'): petale(b,o,R,0,l,larg,c2,c,creux=.18,leve=.45)
def pendu():
    b=B(); T=[]; prof=[(-.03,.24),(.0,.27),(.40,.375),(.415,.38),(.42,.44),(.56,.455),(.575,.44),(.575,.37),(.52,.365)]; b.tube([(0,.1,z) for z,_ in prof[:7]],[r for _,r in prof[:7]],'#d2713f',48,cap=False); anneau(b,(0,.1,.565),.415,.032,'#e08450'); b.tube([(0,.1,.50),(0,.1,.545)],[.385,.375],'#5f3a24',40)
    r=np.random.default_rng(2); [b.ball((.33*math.sqrt(r.random())*math.cos(a),.1+.33*math.sqrt(r.random())*math.sin(a),.55),.026+.02*r.random(),['#6f4529','#8a5a36'][i%2],2) for i,a in enumerate(r.uniform(0,6.28,40))]
    for i in range(9): a=-math.pi/2+(i-4)*.36; b.ball((math.cos(a)*.435,.1+math.sin(a)*.435,.49),(.034,.034,.034),'#ffe2c4',3)
    b.tube(courbe([(0,.1,.5),(.06,.1,.85),(.05,.06,1.2),(0,.02,1.46)]),.052,'#4f9f3c',18)
    for s,z,l in((-1,.72,.46),(1,.86,.42)): feuille(b,(.05,.08,z),rotm(.35,-.35 if s>0 else .35,0)@rotm(0,0,0 if s>0 else math.pi),l,.15)
    R=rotm(.80,0,0); o=np.array([0,-.02,1.52])
    for i in range(8):
        if i==6: continue
        petale(b,o,R,i/8*2*math.pi+.39,.58,.205,'#ff78b0','#ffd0e2',leve=.18,rond=True,n=20,m=13)
    coeur(b,o+R@np.array([0,0,.07]),R,.20,'#ffc02a','#f08e12'); petale(b,(.52,.02,.03),rotm(0,0,.3),0,.52,.19,'#ff78b0','#ffd0e2',leve=.22,rond=True,n=20,m=13)
    for i,x in enumerate((-.62,0,.62)):
        R2=rotm(-.55,0,rng.normal()*.03); p=np.array([x,-.64,.25]); b.box(p,(.52,.16,.52),'#f1d3a0',R2,r=.06,jit=.05); prisme(b,rect(.42,.42,.07),p+R2@np.array([0,-.078,0]),R2@DEB,.012,'#fffaf0',.005)
        if i==1: T.append(lettre('A',.44,'#2f7fd8',p+R2@np.array([0,-.10,0]),R2@DEB,.022))
        else: jonc(b,[p+R2@np.array([-.12,-.10,-.12]),p+R2@np.array([.12,-.10,-.12])],.022,'#8d7f6d')
    touffe(b,-.42,-.1); touffe(b,.40,.0,.8); return b,*[('LISSE',t) for t in T]
# ---------- hibou ----------
def hibou(b,p,s):
    H=rotm(-.30,0,0); w=lambda *v:np.array(p)+np.array(v,float)*s; e=lambda *v:tuple(np.array(v)*s); h=lambda x,y,z:np.array(p)+(np.array([0,-.02,.86])+H@np.array([x,y,z]))*s; br,br2='#a5683a','#7c4a28'
    b.ball(w(0,.02,.44),e(.36,.30,.43),br,4,c2='#8f5730'); b.ball(w(0,-.13,.38),e(.265,.19,.31),'#f8e4bf',4)
    for j,z in enumerate((.56,.45,.34,.23)):
        for i in range(4-(j%2)): x=(i-(3-(j%2))/2)*.115; y=-.13-.19*math.sqrt(max(0,1-(x/.265)**2-((z-.38)/.31)**2)); b.ball(w(x,y,z),e(.042,.014,.034),'#e0b070',3)
    for k in(-1,1):
        for i,(z,l) in enumerate(((.52,.30),(.42,.27),(.32,.22))): b.ball(w(k*(.345-.012*i),.03+.02*i,z-.05),e(.06+.012*(2-i),.17,l*.72),[br2,'#8c5630','#9a6036'][i],4,rotm(.18,k*.13,0))
        for i in(-1,0,1): jonc(b,[w(k*.14+i*.05,-.20,.035),w(k*.14+i*.062,-.31,.028)],.030*s,'#ffab2e',10)
    b.ball(h(0,0,0),e(.375,.30,.275),br,4,H)
    for k in(-1,1):
        P=[h(k*.20,-.03,.20),h(k*.30,-.05,.33),h(k*.37,-.05,.44)]; b.tube(P,[.10*s,.062*s,.006*s],br2,16); b.ball(h(k*.155,-.205,.0),e(.190,.10,.195),'#f8e4bf',4,H); b.ball(h(k*.150,-.262,.01),e(.130,.065,.135),'#ffc42e',4,H); b.ball(h(k*.140,-.300,.01),e(.086,.040,.092),'#1f171b',4,H); b.ball(h(k*.140-.028,-.334,.045),e(.029,.014,.031),'#ffffff',3,H); b.ball(h(k*.140+.03,-.334,-.03),e(.013,.007,.014),'#ffffff',2,H)
        b.box(h(k*.17,-.235,.205),e(.20,.07,.05),br2,H@rotm(0,k*.02,0),r=.022*s)
    b.tube([h(0,-.27,-.055),h(0,-.345,-.10),h(0,-.355,-.17)],[.056*s,.040*s,.004*s],'#ff9d1f',16)
def devine():
    b=B(); souche(b,.50,.24,0,.05); hibou(b,(0,.06,.24),1.12); T=[]
    for x,y,rz,t,u,c in((-.76,-.44,.20,'3','5','#43a0ee'),(.74,-.46,-.18,'7','2','#ee514a')):
        R=rotm(0,0,rz); p=np.array([x,y,.27]); b.box(p,(.56,.56,.56),c,R,r=.085); prisme(b,rect(.42,.42,.08),p+R@np.array([0,-.275,0]),R@DEB,.012,'#ffffff',.005); prisme(b,rect(.42,.42,.08),p+R@np.array([0,0,.275]),R,.012,'#ffffff',.005); T.append(lettre(t,.46,c,p+R@np.array([0,-.292,0]),R@DEB,.016)); T.append(lettre(u,.46,c,p+R@np.array([0,0,.292]),R,.016))
    T.append(lettre('?',.86,'#ffb81f',(.80,.12,1.20),rotm(0,.16,0)@rotm(-.55,0,0)@DEB,.07,.035)); touffe(b,-.36,-.44,.8); touffe(b,.33,-.46,.8); return b,*[('LISSE',t) for t in T]
# ---------- coffre ----------
def coffre():
    b=B(); g=B(); L_,P_=1.62,.96; or_,or2='#f4b62c','#d08f17'
    for k in range(3): b.box((0,0,.105+.195*k),(L_,P_,.19),[ '#a4643a','#96582f','#a4643a'][k],r=.025,jit=.20)
    ray=.50; ang=np.linspace(-math.pi/2,math.pi/2,10)
    for i in range(9): a=(ang[i]+ang[i+1])/2; b.box((0,math.sin(a)*(P_/2-.035),.61+math.cos(a)*.36),(L_,.185,.075),['#a4643a','#b17044'][i%2],rotm(-a*.93,0,0),r=.022,jit=.20)
    for s in(-1,1):
        n=24; t=np.linspace(-math.pi/2,math.pi/2,n); prisme(b,[(math.sin(a)*(P_/2-.05),math.cos(a)*.34) for a in t],(s*(L_/2-.03)-(.05 if s<0 else 0),0,.61),np.array([[0,0,1.],[1,0,0],[0,1,0]]),.05,'#8f532d')
        x=s*.60
        for y,sy in((-P_/2,-1),(P_/2,1)): g.box((x,y+.0,.30),(.15,.05,.60),or_,r=.018)
        for i in range(len(t)-1): a=(t[i]+t[i+1])/2; g.box((x,math.sin(a)*(P_/2+.008),.61+math.cos(a)*.405),(.15,.085,.045),or_,rotm(-a*.93,0,0),r=.014)
        for z in(.12,.32,.50): g.ball((x,-P_/2-.03,z),(.026,.018,.026),or2,3)
        for a in(-1.05,-.65,-.2,.3): g.ball((x,math.sin(a)*(P_/2+.02),.61+math.cos(a)*.435),.024,or2,3)
        for z in(.06,): g.box((s*(L_/2-.07),-P_/2-.004,z+.02),(.18,.05,.15),or_,r=.02)
    g.box((0,0,.605),(L_+.05,P_+.05,.055),or_,r=.022); p=np.array([0,-.66,.36]); R=rotm(-.30,0,0); t=np.linspace(0,math.pi,24); Q=[p+R@np.array([.165,0,.14])]+[p+R@np.array([math.cos(a)*.165,0,.24+math.sin(a)*.20]) for a in t]+[p+R@np.array([-.165,0,.14])]
    g.box((0,-P_/2-.02,.62),(.30,.06,.24),or2,r=.03); g.tube(Q,.050,'#c3cbd8',18); g.box(p,(.60,.22,.48),'#ffc92e',R,r=.10); prisme(g,rect(.46,.34,.10),p+R@np.array([0,-.108,0]),R@DEB,.012,'#ffdc6a',.006); g.ball(p+R@np.array([0,-.12,.045]),(.062,.022,.062),'#6a3b16',4,R); g.box(p+R@np.array([0,-.12,-.05]),(.052,.035,.15),'#6a3b16',R,r=.018)
    b.box((0,-1.07,.05),(1.66,.42,.14),BOIS,r=.055,jit=.16)
    for x,c in((-.60,'#ee433d'),(-.20,'#3a8ee6'),(.20,'#45b85a'),(.60,'#ff9a2a')): b.tube([(x,-1.07,.115),(x,-1.07,.124)],[.165,.165],BOIS3,30); g.ball((x,-1.07,.215),.150,c,5)
    touffe(b,-.92,-.5); touffe(b,.95,-.42); touffe(b,.93,-1.05,.8); return b,('LISSE',g)
# ---------- ardoise des mots ----------
def ardoise():
    b=B(); a=.36; R=rotm(-a,0,0); q=lambda x,y,z:R@np.array([x,y,z])+np.array([0,-.1,0]); D=R@DEB
    for s in(-1,1): jonc(b,[q(s*.70,.03,-.03),q(s*.70,.03,1.50)],[.062,.056],BOIS2); jonc(b,[(s*.70,.85,-.03),q(s*.70,.06,1.40)],.05,BOIS3); b.ball(q(s*.70,.03,1.54),.075,'#ffcf3a'); touffe(b,s*.72,-.18,.9)
    l,h=1.46,.92; b.box(q(0,-.0,.86),(l+.04,.07,h+.04),'#2f6b57',R,r=.02)
    for x,z,L_,H_ in((0,h/2+.045,l+.20,.10),(0,-h/2-.045,l+.20,.10),(-l/2-.05,0,.10,h),(l/2+.05,0,.10,h)): b.box(q(x,-.02,.86+z),(L_,.13,H_),BOIS,R,r=.03,jit=.15)
    for x,z,rx,rz,g_ in((-.30,.24,.34,.10,1.),(.40,-.26,.26,.07,2.4)): prisme(b,tache(rx,rz,g_),q(x,-.0355,.86+z),D,.0015,'#3c7a65',.0005)
    b.box(q(0,-.15,.31),(1.46,.24,.05),BOIS,R,r=.02,jit=.14); b.box(q(0,-.265,.335),(1.46,.03,.07),BOIS2,R,r=.012)
    for x,c in((-.42,'#ffffff'),(-.20,'#ffd84a'),(.02,'#ff9cc4')): p=q(x,-.17,.37); jonc(b,[p-R@np.array([.075,0,0]),p+R@np.array([.075,0,0])],.028,c)
    b.box(q(.44,-.16,.385),(.30,.13,.055),'#e0a860',R,r=.02); b.box(q(.44,-.16,.350),(.30,.13,.05),'#5a6472',R,r=.02); T=lettre('avec',.47,'#ffffff',q(-.07,-.040,.91),D,.004,.003)
    W=[q(x,-.042,.60+.018*math.sin(x*16)) for x in np.linspace(-.46,.40,40)]; b.tube(W,.014,'#ffe066',8); o=np.array([.60,1.18]); [b.tube([q(.58+math.cos(t)*.035+math.cos(k)*.055,-.042,1.17+math.sin(t)*.035+math.sin(k)*.055) for t in np.linspace(0,6.28,14)],.0085,'#ff9cc4',7) for k in np.arange(5)*1.2566]; b.ball(q(.58,-.042,1.17),(.022,.008,.022),'#ffe066',3); return b,('MAT',T)
# ---------- livre ----------
def livre():
    b=B(); souche(b,.52,.24); R0=rotm(.62,0,0); o=np.array([0,-.02,.60]); T=[]; w=lambda x,y,z:o+R0@np.array([x,y,z]); ht=1.12
    prof=lambda x:.17*np.exp(-((abs(x)-.16)/.24)**2)*(abs(x)>.0)+.05*(1-abs(x)/1.05)-.10*np.exp(-(x/.07)**2)
    for s in(-1,1):
        X=np.linspace(.0,1.02,26); 
        for k,(ex,z0,c) in enumerate(((.075,-.075,'#1f9a86'),)): Y=np.linspace(-ht/2-.06,ht/2+.06,3); P=[(x*(1+ex)*s,-.075-.02*x) for x in X]
        b.box(w(s*.56,0,-.085),(1.16,ht+.14,.055),'#1f9a86',R0@rotm(0,s*.035,0),r=.026)
        for k,(dx,dz,c) in enumerate(((.0,.0,'#fffdf5'),(-.018,-.028,'#efe4cb'),(-.0,-.052,'#fffaf0'))):
            x=X*(1+dx); z=prof(x)+dz; n=len(x); yy=np.linspace(-ht/2,ht/2,2); V=np.array([(s*x[i],y,z[i]) for i in range(n) for y in yy]); d=np.gradient(z,x); N=norm(np.array([(-s*d[i],0,1.) for i in range(n) for _ in yy])); F=[(2*i,2*i+2,2*i+3,2*i+1) if s>0 else (2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)]; b.add(V@R0.T+o,F,lin(c),N@R0.T)
            V=np.array([(s*x[i],-ht/2,z[i]-q_) for i in range(n) for q_ in(0,.030)]); b.add(V@R0.T+o,[(2*i,2*i+1,2*i+3,2*i+2) if s>0 else (2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],lin(['#f2e8d2','#d9ccb0','#efe5cf'][k]),np.tile(R0@np.array([0,-1.,0]),(2*n,1)))
            V=np.array([(s*x[-1],y,z[-1]-q_) for y in yy for q_ in(0,.030)]); b.add(V@R0.T+o,[(0,2,3,1) if s<0 else (0,1,3,2)],lin('#e8dcc2'),np.tile(R0@np.array([s,0,0.]),(4,1)))
        pz=float(prof(np.array([.56]))[0]); inc=math.atan(float(np.gradient(prof(np.linspace(.50,.62,3)),.06)[1])); R=R0@rotm(0,-s*inc,0); T.append(lettre('A' if s<0 else 'a',.84,'#ee4f48' if s<0 else '#3a8ee6',w(s*.56,.03,pz+.035),R,.028,.014))
        for k in range(3): u=.24+.07*(k==2); b.tube([w(s*x,-.45,float(prof(np.array([x]))[0])+.004) for x in np.linspace(.26,.86,14)],.010,['#ffb9b4','#b8d9fa'][s>0],6) if k==0 else None
    b.tube(courbe([w(.0,.56,-.03),w(.02,.0,.0),w(.03,-.58,.0),w(.06,-.74,-.08),w(.05,-.92,-.16)]),.026,'#ffcf33',10); coccinelle(b,w(.86,.40,float(prof(np.array([.86]))[0])+.0),R0@rotm(0,0,.9),1.25); touffe(b,-.62,-.34,.9); touffe(b,.62,-.36,.9); return b,*[('LISSE',t) for t in T]
# ---------- le potager : huit espèces, une par série ----------
def tige(b,h,feu=True,c='#4f9f3c'):
    b.tube(courbe([(0,0,-.03),(.012,0,h*.5),(0,-.01,h)],10),.0155,c,12)
    if feu:
        for s in(-1,1): feuille(b,(0,0,h*.18),rotm(.25,0,0)@rotm(0,-.55*s,0)@rotm(0,0,0 if s>0 else math.pi),.15,.045)
def plante(k):
    b=B(); h=.27; R=rotm(.66,0,0); o=np.array([0,-.012,h])
    def rose(n,l,la,c,c2,r_,cc,cg,leve=.18,dec=0.,n2=0,rond=False):
        tige(b,h)
        for i in range(n): petale(b,o,R,(i+dec)/n*2*math.pi,l,la,c,c2,leve=leve,n=12,m=7,rond=rond)
        for i in range(n2): petale(b,o+R@np.array([0,0,.012]),R,(i+.5)/n2*2*math.pi,l*.66,la*.85,c2,c,leve=leve+.2,n=9,m=5)
        coeur(b,o+R@np.array([0,0,.014]),R,r_,cc,cg,22)
    if k==0: rose(8,.135,.046,'#ff62a0','#ffc0da',.036,'#ffc52e','#f0951a',rond=True)
    if k==2: rose(13,.140,.026,'#ffffff','#fff6e0',.044,'#ffc52e','#f0951a',.10,rond=True)
    if k==3: rose(10,.125,.034,'#3f86f0','#a9d0ff',.032,'#2a4fae','#7fb2ff',.30,0,7)
    if k==4: rose(15,.140,.027,'#ffc21e','#ffa515',.058,'#7a4522','#4f2a14',.10,0,0)
    if k==5: rose(12,.135,.031,'#ff8a2b','#ffc46a',.038,'#ffd44a','#e06a12',.16,0,9)
    if k in(1,7):
        c,c2=(('#ee3a44','#ff8078') if k==1 else ('#a45cf0','#d3a6ff')); b.tube([(0,0,-.03),(0,0,.24)],.0165,'#4f9f3c',12)
        for s in(-1,1): feuille(b,(s*.008,0,.0),rotm(.12,0,0)@rotm(0,-.80*s,0)@rotm(0,0,0 if s>0 else math.pi),.24,.036)
        for n_,rr,dz,q in((3,.030,.0,0.),(3,.040,-.006,.5)):
            for i in range(n_): a=(i+q)/n_*2*math.pi-math.pi/2; b.ball((math.cos(a)*rr,math.sin(a)*rr,.30+dz),(.042,.034,.078),c if q else c2,4,rotm(0,0,a)@rotm(0,.10,0),c2=c if not q else '#c22334' if k==1 else '#7c3fd0')
    if k==6: # pensée
        tige(b,h)
        for a,l,la,c,c2 in((math.pi/2+.5,.125,.062,'#7a3fd6','#b48af2'),(math.pi/2-.5,.125,.062,'#7a3fd6','#b48af2'),(math.pi+.12,.125,.058,'#ffd23a','#7a3fd6'),(-.12,.125,.058,'#ffd23a','#7a3fd6'),(-math.pi/2,.135,.078,'#ffd23a','#5c2bb0')): petale(b,o+R@np.array([0,0,.004*(c=='#ffd23a')]),R,a,l,la*1.08,c,c2,leve=.12,n=14,m=9,rond=True)
        b.ball(o+R@np.array([0,0,.018]),.017,'#ff9a1e',3)
    return b
COULEURS=['#ff62a0','#ee3a44','#ffffff','#3f86f0','#ffc21e','#ff8a2b','#7a3fd6','#a45cf0']   # une par série, comme plante(k)
def bouton(k):
    """Deuxième jour réussi : un bouton bien droit, qui laisse voir la couleur de la fleur à venir."""
    b=B(); c=COULEURS[k]; b.tube(courbe([(0,0,-.03),(.008,0,.10),(0,-.01,.20)],10),.0165,'#4f9f3c',12)
    for i in range(5): a=i/5*2*math.pi-math.pi/2; b.ball((math.cos(a)*.017,-.01+math.sin(a)*.017,.285),(.036,.032,.066),mix(c,'#ffffff',.22*(i%2)),4,rotm(0,0,a)@rotm(0,-.12,0))
    for i in range(5): a=i/5*2*math.pi-math.pi/2+.63; b.ball((math.cos(a)*.030,-.01+math.sin(a)*.030,.243),(.017,.028,.056),['#6cbc4a','#58a83d'][i%2],3,rotm(0,0,a)@rotm(0,.22,0))
    for s in(-1,1): feuille(b,(0,0,.04),rotm(.25,0,0)@rotm(0,-.55*s,0)@rotm(0,0,0 if s>0 else math.pi),.15,.045)
    return b
def refermee():
    b=B(); b.tube(courbe([(0,0,-.03),(.0,0,.13),(.035,-.01,.23),(.075,-.02,.255)],14),.0165,'#4f9f3c',12); R=rotm(0,.95,0)
    for i in range(5): a=i/5*2*math.pi; b.ball(np.array([.105,-.03,.262])+R@np.array([math.cos(a)*.018,math.sin(a)*.018,.035]),(.030,.026,.062),['#c79af7','#b07ef0'][i%2],4,R@rotm(0,0,a))
    for i in range(4): a=i/4*2*math.pi+.4; b.ball(np.array([.095,-.028,.260])+R@np.array([math.cos(a)*.026,math.sin(a)*.026,.004]),(.020,.013,.044),'#6cbc4a',3,R@rotm(0,0,a))
    for s in(-1,1): feuille(b,(0,0,.05),rotm(.25,0,0)@rotm(0,-.5*s,0)@rotm(0,0,0 if s>0 else math.pi),.15,.045)
    return b
def pousse():
    b=B(); b.tube([(0,0,-.03),(0,0,.10)],[.019,.015],'#79c84f',12)
    for s in(-1,1): feuille(b,(0,-.004,.095),rotm(.22,0,0)@rotm(0,-.42*s,0)@rotm(0,0,0 if s>0 else math.pi),.135,.052,'#6cc044','#b2ec74')
    return b
def arrosoir():
    b=B(); c,c2='#3fb6a8','#2b9388'; b.tube([(0,0,0),(0,0,.04),(0,0,.42),(0,0,.46)],[.29,.31,.27,.25],c,40,False); b.tube([(0,0,.40),(0,0,.41)],[.25,.25],'#58bfe8',36); [anneau(b,(0,0,z),r_,.022,c2) for z,r_ in((.05,.31),(.45,.26))]
    P=courbe([(-.26,-.04,.12),(-.44,-.07,.26),(-.60,-.10,.50)]); b.tube(P,np.linspace(.075,.045,len(P)),c,18); d=norm(P[-1]-P[-2]); b.tube([P[-1],P[-1]+d*.07],[.05,.12],c2,24); b.tube([P[-1]+d*.07,P[-1]+d*.085],[.12,.115],'#d9f3ee',24)
    jonc(b,courbe([(.25,.02,.12),(.48,.03,.22),(.46,.03,.44),(.24,.02,.42)]),.034,c2); jonc(b,courbe([(-.22,0,.45),(-.08,0,.66),(.12,0,.66),(.22,0,.45)]),.030,c2); bouton_fleur(b,(.02,-.30,.24),rotm(1.45,0,0),.10,'#ffffff'); touffe(b,.22,-.26,.8); return b
