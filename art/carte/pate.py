"""Pâte à modeler : des volumes fondus les uns dans les autres (champs de distance), au lieu de boules empilées.
Repère du kit : x à droite, z en haut, l'animal regarde vers -y (la caméra). Même outil que les fêtes 3D de Petits Lecteurs."""
from kit import *
from skimage import measure
I3=np.eye(3); F=np.float32
def ell(p,r,R=None):
    p=np.array(p,float); r=np.array([r]*3 if np.isscalar(r) else r,float)
    def f(q):
        d=q-p.astype(F)
        if R is not None: d=d@R.astype(F)
        k0=np.linalg.norm(d/r.astype(F),axis=-1); k1=np.linalg.norm(d/(r*r).astype(F),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
    f.c,f.R=p,r.max(); return f
def cap(a,b,ra,rb=None):
    """Membre : capsule conique."""
    a,b=np.array(a,float),np.array(b,float); rb=ra if rb is None else rb; ab=(b-a).astype(F); L=max(float(ab@ab),1e-9)
    def f(q): d=q-a.astype(F); t=np.clip((d@ab)/L,0,1); return np.linalg.norm(d-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
    f.c,f.R=(a+b)/2,np.linalg.norm(b-a)/2+max(ra,rb); return f
def chaine(P,r):
    """Tube souple le long de points, rayon variable (queue, corne, tentacule)."""
    P=np.array(P,float); n=max(2,len(P)*8); t=np.linspace(0,len(P)-1,n); i=np.arange(len(P)); r=np.interp(t,i,np.broadcast_to(np.asarray(r,float),(len(P),)))
    k=np.clip(t.astype(int),0,len(P)-2); u=(t-k)[:,None]; Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); a,b,c,d=Q[k],Q[k+1],Q[k+2],Q[k+3]
    P=.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3); C=[cap(P[j],P[j+1],r[j],r[j+1]) for j in range(n-1)]
    def f(q): return np.min([c(q) for c in C],0)
    f.c=(P.max(0)+P.min(0))/2; f.R=np.linalg.norm(P-f.c,axis=1).max()+r.max(); return f
class Pate:
    """add() ajoute de la matière, creuse() en retire, peint() pose une tache. repere() change de repère : tout ce qui suit est
    placé dans une tête, une aile… qu'on peut pencher d'un bloc."""
    def __init__(s): s.P=[]; s.pose=[]; s.b=B(); s.repere()
    def repere(s,o=(0,0,0),R=I3,e=1.0): s.o,s.R,s.e=np.array(o,float),np.array(R,float),e; return s
    def _f(s,f):
        o,R,e=s.o.astype(F),s.R.astype(F),s.e; g=lambda q:f((q-o)@R/e)*e; g.c,g.R=s.R@f.c*e+s.o,f.R*e; return g
    def add(s,f,c,k=.05,bord=.018): s.P.append((s._f(f),lin(c),k*s.e,'u',bord)); return s
    def creuse(s,f,k=.02): s.P.append((s._f(f),None,k*s.e,'s',0)); return s
    def peint(s,f,c,flou=.02): s.P.append((s._f(f),lin(c),0,'p',flou*s.e)); return s
    def deux(s,fn): fn(-1); fn(1); return s
    def oeil(s,x,z,r,os=None,blanc=False,y0=-2,ferme=False): s.pose.append(('oeil',s.o,s.R,s.e,x,z,r,blanc,y0,ferme)); return s
    def yeux(s,x,z,r,**k): return s.oeil(-x,z,r,**k).oeil(x,z,r,**k)
    def nez(s,z,r,c='#3a2620',x=0): s.pose.append(('nez',s.o,s.R,s.e,x,z,r,c)); return s
    def sourire(s,z,l,h=.35,e=.008,c='#5a2a2a',x=0): s.pose.append(('sourire',s.o,s.R,s.e,x,z,l,h,e,c)); return s
    def champ(s,q):
        q=q.astype(F); d=np.full(q.shape[:-1],9.,F)
        for f,_,k,op,_ in s.P:
            if op=='p': continue
            if q.ndim==4:   # grille : on ne calcule que là où la forme peut agir
                far=np.abs(q.reshape(-1,3).mean(0)-f.c).max()-f.R-k-.5*np.ptp(q.reshape(-1,3),axis=0).max()
                if far>.05: continue
            e=f(q)
            if op=='s': h=np.clip(.5-.5*(d+e)/k,0,1); d=d*(1-h)-e*h+k*h*(1-h)
            else: h=np.clip(.5+.5*(d-e)/k,0,1); d=d*(1-h)+e*h-k*h*(1-h)
        return d
    def _sur(s,o,R,e,x,z,y0=-2):
        """Point de la peau vu de face, au droit de (x, z) dans le repère donné, et sa normale."""
        T=np.linspace(y0,.5,1200); q=np.stack([np.full(1200,x),T,np.full(1200,z)],1)*e@R.T+o; D=s.champ(q); j=int(np.argmax(D<0)) or 600; p=q[j]; h=.006; g=np.array([s.champ((p+I3[i]*h)[None])[0]-s.champ((p-I3[i]*h)[None])[0] for i in range(3)]); return p,norm(g)
    def maille(s,pas=.015,grain=.05):
        A=[f for f,_,_,op,_ in s.P if op=='u']; lo=np.min([f.c-f.R for f in A],0)-.05; hi=np.max([f.c+f.R for f in A],0)+.05; ax=[np.arange(l,h+pas,pas) for l,h in zip(lo,hi)]; D=np.full([len(a) for a in ax],9.,F); n=24
        for i in range(0,len(ax[0]),n):
            for j in range(0,len(ax[1]),n):
                for k in range(0,len(ax[2]),n): D[i:i+n,j:j+n,k:k+n]=s.champ(np.stack(np.meshgrid(ax[0][i:i+n],ax[1][j:j+n],ax[2][k:k+n],indexing='ij'),-1))
        v,f,_,_=measure.marching_cubes(D,0,spacing=(pas,)*3); v=v+lo; E=np.stack([g(v.astype(F)) for g in A],-1); W=np.exp(-(E-E.min(1,keepdims=True))/np.array([b for *_,op,b in s.P if op=='u'])); W/=W.sum(1,keepdims=True); C=W@np.array([c for _,c,_,op,_ in s.P if op=='u'])
        for g,c,_,op,fl in s.P:
            if op=='p': t=np.clip(.5-g(v.astype(F))/fl/2,0,1); t=(t*t*(3-2*t))[:,None]; C=C*(1-t)+c*t
        if grain: C=C*(1+grain*fbm(v,9,2,3.))[:,None]
        s.b.add(v,f[:,::-1].tolist(),np.clip(C,0,1)); 
        for q in s.pose: getattr(s,'_'+q[0])(*q[1:])
        return s.b
    def _oeil(s,o,R,e,x,z,r,blanc,y0,ferme):
        p,n=s._sur(o,R,e,x,z,y0); r=r*e; n=norm(n*.55+R@np.array([0,-1.,0])*.45); u=norm(np.cross(n,[0,0,1.])); h=np.cross(u,n); T=np.stack([u,-n,h],1); u=-u if u@np.array([1.,0,0])<0 else u
        if ferme: s.b.tube([p+n*.012*e+u*r*1.2*t+h*r*(.35*t*t-.2) for t in np.linspace(-1,1,9)],r*.22,'#2a1a14',6); return
        if blanc: s.b.ball(p-n*r*.25,(r*1.45,r*.9,r*1.6),'#ffffff',3,T); p=p+n*r*.62
        s.b.ball(p-n*r*.22,(r*.98,r*.62,r*1.14),'#21130f',3,T,vernis=1); s.b.ball(p+n*r*.32-u*r*.30+h*r*.42,r*.34,'#ffffff',2,vernis=1); s.b.ball(p+n*r*.33+u*r*.32-h*r*.40,r*.17,'#ffffff',1,vernis=1)
    def _nez(s,o,R,e,x,z,r,c): p,n=s._sur(o,R,e,x,z); s.b.ball(p,(r*1.2*e,r*.8*e,r*.9*e),c,3,R,vernis=1); s.b.ball(p+n*r*.6*e+R@np.array([-.3*r,0,.45*r])*e,r*.26*e,'#ffffff',1)
    def _sourire(s,o,R,e,x,z,l,h,ep,c):
        Q=[]
        for t in np.linspace(-1,1,13): p,n=s._sur(o,R,e,x+l*t,z+l*h*(t*t-1)); Q.append(p+n*ep*.3*e)
        s.b.tube(Q,[ep*e*(.45+.55*math.sin(math.pi*(k+.5)/13)) for k in range(13)],c,7)
