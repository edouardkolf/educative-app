"""Formes soignées pour les objets vus de près (le jardin) : blocs aux arrondis exacts, bouts ronds, feuilles galbées, bois veiné.
Importer ce module améliore aussi B.box, B.ball, B.tube et B.cards pour tout ce qui est construit ensuite (cabane, arbres…)."""
import os
from kit import *
def _axe(h,r,n):
    i=h-r; e=i+r*np.tan(np.linspace(0,math.pi/4,5)); m=np.linspace(-i,i,n+1)[1:-1] if i>1e-4 else []
    return np.unique(np.round(np.r_[-e,m,e],6))
def bloc(s,p,size,c,R=None,r=.03,jit=0):
    h=np.array(size,float)/2; r=min(r,h.min()*.98); g=int(np.argmax(h)); K=[]
    for a in range(3): K.append(_axe(h[a],r,(max(3,min(40,int(2*h[a]/(.11 if a==g else .022)))) if jit else 1)))
    V=[];N=[];F=[];k=0
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3; A,Bb=np.meshgrid(K[u],K[v],indexing='ij'); nu,nv=A.shape
        for sg in(-1,1):
            q=np.zeros((nu*nv,3)); q[:,u]=A.ravel(); q[:,v]=Bb.ravel(); q[:,ax]=sg*h[ax]; i=h-r; cl=np.clip(q,-i,i); n=norm(q-cl); V.append(cl+n*r); N.append(n)
            j,l=np.meshgrid(np.arange(nu-1),np.arange(nv-1),indexing='ij'); o=(k+j*nv+l).ravel(); t=[o,o+nv,o+nv+1,o+1]; F+=np.stack(t if sg>0 else t[::-1],1).tolist(); k+=nu*nv
    q=np.concatenate(V); n=np.concatenate(N); cc=np.repeat(lin(c)[None],len(q),0)
    if jit:
        f=np.full(3,13.); f[g]=.9; z=rng.random()*90; cc=cc*(1+jit*(1.5*fbm(q*f,1,2,z)+.5*np.sin((q[:,(g+1)%3]+q[:,(g+2)%3])*70+5*fbm(q*np.array([1.5]*3),1,2,z))*.5))[:,None]
    if R is not None: q=q@R.T; n=n@R.T
    B.add(s,q+np.array(p),[],np.clip(cc,0,1),n); s.f+=[tuple(x+s.k-len(q) for x in y) for y in F]; return s
_ball,_tube=B.ball,B.tube
def balle(s,p,r,c,sub=3,*a,**k): return _ball(s,p,r,c,max(sub,3 if np.max(r)<.05 else 4),*a,**k)
def tuyau(s,pts,rad,c,n=10,cap=True,ridge=0):
    n=max(n,18); pts=np.asarray(pts,float); _tube(s,pts,rad,c,n,False,ridge)
    if cap:
        rr=np.broadcast_to(np.asarray(rad,float),(len(pts),)); V=s.v[-1]; C=s.c[-1]
        for i,d,o in((0,pts[0]-pts[1],-1),(len(pts)-1,pts[-1]-pts[-2],1)):
            if rr[i]<.004: continue
            q=V[i*n:(i+1)*n]; f=tuple(range(n)); B.add(s,q.copy(),[f if o>0 else f[::-1]],C[i*n:(i+1)*n],np.tile(norm(d),(n,1)))
    return s
def jonc(s,pts,rad,c,n=18):
    """Tige aux deux bouts ronds."""
    P=np.asarray(pts,float); rr=np.broadcast_to(np.asarray(rad,float),(len(P),)); t=np.linspace(math.pi/2*.96,0,7)[:-1]; a=norm(P[0]-P[1]); b=norm(P[-1]-P[-2])
    Q=np.r_[P[0]+a*(rr[0]*np.sin(t))[:,None],P,P[-1]+b*(rr[-1]*np.sin(t[::-1]))[:,None]]; return _tube(s,Q,np.r_[rr[0]*np.cos(t),rr,rr[-1]*np.cos(t[::-1])],c,n,True)
def courbe(P,n=24):
    """Points lissés (Catmull-Rom) passant par P."""
    P=np.asarray(P,float); Q=np.r_[[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]; o=[]
    for i in range(1,len(Q)-2):
        t=np.linspace(0,1,max(3,n//(len(P)-1)),endpoint=False)[:,None]; a,b,c,d=Q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    return np.r_[np.concatenate(o),P[-1:]]
def anneau(s,p,R0,r,c,R=np.eye(3),n=48,m=18):
    a,b=np.meshgrid(np.arange(n)/n*2*math.pi,np.arange(m)/m*2*math.pi,indexing='ij'); a,b=a.ravel(),b.ravel(); N=np.stack([np.cos(a)*np.cos(b),np.sin(a)*np.cos(b),np.sin(b)],1); V=np.stack([np.cos(a)*R0,np.sin(a)*R0,0*a],1)+N*r
    return s.add(V@R.T+np.array(p),[(i*m+j,(i+1)%n*m+j,(i+1)%n*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)],lin(c),N@R.T)
def galet(s,p,r,c,e=.62,R=np.eye(3),c2=None):
    """Volume entre la boule et la boîte (e = 1 : boule)."""
    v,f=ico(5); q=np.sign(v)*np.abs(v)**e; q=q/np.maximum(np.abs(q).max(),1e-9); k=(np.sum(np.abs(v)**(2/e),1))**(-e/2); q=v*k[:,None]*np.array(r); C=lin(c)
    if c2: t=smooth_(-.5,.6,v[:,2])[:,None]; C=lin(c2)*(1-t)+lin(c)*t
    return s.add(q@R.T+np.array(p),f,C)
def smooth_(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def prisme(s,poly,p,R,ep,c,bis=.012):
    """Contour découpé, posé à plat, tranche adoucie."""
    P=np.array(poly,float); x,y=P.T; P=P if np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)>0 else P[::-1]; n=len(P); R=np.asarray(R); bis=min(bis,ep*.8); d=norm(np.roll(P,-1,0)-np.roll(P,1,0)); I=P-np.stack([d[:,1],-d[:,0]],1)*bis; O=np.stack([d[:,1],-d[:,0],0*d[:,0]],1); Z=np.tile([0,0,1.],(n,1))
    V=[np.c_[P,np.zeros(n)],np.c_[P,np.full(n,ep-bis)],np.c_[I,np.full(n,ep)],np.c_[I,np.full(n,ep)]]; N=[O,O,norm(O+Z),Z]
    F=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(2) for i in range(n)]+[tuple(range(3*n,4*n))]
    return s.add(np.concatenate(V)@R.T+np.array(p),F,lin(c),np.concatenate(N)@R.T)
def astre(s,poly,p,R,ep,c):
    """Contour étoilé bombé : une arête par branche, la pointe au centre."""
    P=np.array(poly,float); x,y=P.T; P=P if np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)>0 else P[::-1]; n=len(P); R=np.asarray(R); d=norm(np.roll(P,-1,0)-np.roll(P,1,0)); O=np.stack([d[:,1],-d[:,0],0*d[:,0]],1)
    V=np.r_[np.c_[P,np.zeros(n)],np.c_[P,np.full(n,ep*.45)],np.c_[P,np.full(n,ep*.45)],[[0,0,ep]]]; N=np.r_[O,O,norm(O*.55+np.array([0,0,1.])),[[0,0,1.]]]
    return s.add(V@R.T+np.array(p),[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(2*n+i,2*n+(i+1)%n,3*n) for i in range(n)],lin(c),N@R.T)
def etoile(r,k=.52,n=5): return arrondi([((r if i%2==0 else r*k)*math.sin(i*math.pi/n),(r if i%2==0 else r*k)*math.cos(i*math.pi/n)) for i in range(2*n)],r*.16)
def arrondi(P,r,m=5):
    P=np.array(P,float); o=[]
    for i in range(len(P)):
        a,b,c=P[i-1],P[i],P[(i+1)%len(P)]; u,v=a-b,c-b; q=min(r,.45*np.linalg.norm(u),.45*np.linalg.norm(v)); A,C=b+norm(u)*q,b+norm(v)*q
        for t in np.linspace(0,1,m): o.append((1-t)**2*A+2*t*(1-t)*b+t*t*C)
    return o
def rect(l,h,r): return arrondi([(-l/2,-h/2),(l/2,-h/2),(l/2,h/2),(-l/2,h/2)],r,7)
def tache(rx,ry,g,k=.16,n=40): return [(rx*math.cos(a)*(1+k*math.sin(3*a+g)+k*.5*math.sin(5*a+2*g)),ry*math.sin(a)*(1+k*math.sin(3*a+g)+k*.5*math.sin(5*a+2*g))) for a in np.arange(n)/n*2*math.pi]
def feuilles(s,P,N,size,C,up=None,asp=.62,nmix=1.0,tilt=.38):
    """Feuilles pointues à huit côtés, pliées sur la nervure."""
    k=len(P); N=norm(N); D=norm(N+tilt*rng.normal(size=(k,3))); a=norm(np.cross(D,rng.normal(size=(k,3)))) if up is None else norm(up-D*np.sum(up*D,1,keepdims=True)); b=np.cross(D,a); sz=(np.asarray(size)*(.75+.5*rng.random(k)))[:,None]
    o=[(1,0,-.10),(.52,.58,.13),(-.05,.80,.17),(-.58,.55,.10),(-.86,0,0),(-.58,-.55,.10),(-.05,-.80,.17),(.52,-.58,.13)]; V=np.stack([P+(a*x+b*y*asp*1.25+D*z)*sz for x,y,z in o],1).reshape(-1,3); NN=np.stack([norm(N*nmix+D*(1-nmix)+.35*b*np.sign(-y)) for x,y,z in o],1).reshape(-1,3)
    i=np.arange(k)*8; s.add(V,[f for j in i for f in((j,j+1,j+2,j+3,j+4),(j,j+4,j+5,j+6,j+7))],np.repeat(np.clip(C,0,1),8,0)*np.tile([[1.12],[1],[.97],[.95],[.85],[.95],[.97],[1]],(k,1)),NN); return s
_leafy=B.leafy
def touffu(s,blobs,size,dark,light,dens=1.0,core=True,hi=None,squash=1.0): return _leafy(s,blobs,size*.80,dark,light,dens*.82,core,hi,squash)
B.box,B.ball,B.tube,B.cards,B.leafy=bloc,balle,tuyau,feuilles,touffu
_F=[None]
def contours(t,h):
    """Contours des lettres, repris à pas régulier : le chanfrein ne fait plus d'épines aux points trop serrés."""
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    if _F[0] is None: _F[0]=TTFont(os.environ.get('FREDOKA','/tmp/fredoka.ttf'))
    f=_F[0]; gs=f.getGlyphSet(); cm=f.getBestCmap(); k=h/f['head'].unitsPerEm; X=0; out=[]
    for ch in t:
        n=cm[ord(ch)]; pen=DecomposingRecordingPen(gs); gs[n].draw(pen); C=[]
        for op,a in pen.value:
            if op=='moveTo': C=[np.array(a[0],float)]
            elif op=='lineTo': C+=[C[-1]+(np.array(a[0],float)-C[-1])*q for q in np.linspace(.1,1,10)]
            elif op=='qCurveTo':
                P=[np.array(q,float) for q in a]
                for i in range(len(P)-1): e=P[-1] if i==len(P)-2 else (P[i]+P[i+1])/2; o=C[-1]; C+=[(1-q)**2*o+2*q*(1-q)*P[i]+q*q*e for q in np.linspace(.1,1,10)]
            elif op in('closePath','endPath'):
                P=np.array(C+[C[0]]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; g=L>=0; g[1:]=np.diff(L)>1e-6; P,L=P[g],L[g]; q=np.linspace(0,L[-1],max(16,int(L[-1]*k/(h*.018))))[:-1]; P=np.stack([np.interp(q,L,P[:,0]),np.interp(q,L,P[:,1])],1)
                for _ in range(3): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
                out.append((P+[X,0])*k)
        X+=f['hmtx'][n][0]
    return out
def lettre(t,h,col,p,R,ep=.035,bis=.012):
    """Texte en relief dans la police de l'app (Fredoka, voir police.py), posé en p, tourné par R."""
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=ep; c.bevel_depth=bis; c.bevel_resolution=4
    for P in contours(t,h): q=c.splines.new('POLY'); q.points.add(len(P)-1); q.points.foreach_set('co',np.c_[P,np.zeros(len(P)),np.ones(len(P))].ravel()); q.use_cyclic_u=True; q.use_smooth=True
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); m=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    V=np.array([v.co[:] for v in m.vertices]); V[:,:2]-=(V[:,:2].max(0)+V[:,:2].min(0))/2; V=V@np.asarray(R).T+np.array(p); m.vertices.foreach_set('co',V.ravel().astype('f')); a=m.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.tile(np.r_[lin(col),1],len(V)).astype('f')); m.materials.clear(); m.update(); m.set_sharp_from_angle(angle=.6); return m
