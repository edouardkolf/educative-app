import bpy, bmesh, numpy as np, math
from mathutils import Vector, noise
rng=np.random.default_rng(7)
def lin(h):
    if not isinstance(h,str): return np.array(h,float)
    c=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def mix(a,b,t): return lin(a)*(1-t)+lin(b)*t
def norm(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rotm(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
_ico={}
def ico(s):
    if s not in _ico:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=s,radius=1); bm.verts.ensure_lookup_table()
        _ico[s]=(np.array([v.co[:] for v in bm.verts]),[tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()
    return _ico[s]
_cube={}
def cube(n=5):
    if n not in _cube:
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=n,use_grid_fill=True); bm.verts.ensure_lookup_table()
        _cube[n]=(np.array([v.co[:] for v in bm.verts]),[tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()
    return _cube[n]
def fbm(p,f=1.0,o=3,s=0.0): return np.array([noise.fractal(Vector((q[0]*f+s,q[1]*f-s,q[2]*f+s*.5)),1.0,2.0,o) for q in p])
class B:
    """Accumule des formes colorées par sommet en un seul maillage."""
    def __init__(s): s.v=[];s.f=[];s.c=[];s.n=[];s.k=0;s.g=[]
    def add(s,v,f,c,n=None,vernis=0):
        v=np.asarray(v,float); c=np.asarray(c,float); s.g.append(np.full(len(v),1.-vernis))
        if c.ndim==1: c=np.repeat(c[None],len(v),0)
        s.v.append(v); s.c.append(c); s.n.append(np.zeros_like(v) if n is None else n)
        s.f+= [tuple(i+s.k for i in q) for q in f]; s.k+=len(v); return s
    def ball(s,p,r,c,sub=3,R=None,bump=0,bf=2,c2=None,seed=0,vernis=0):
        v,f=ico(sub); r=np.array([r]*3 if np.isscalar(r) else r,float); q=v.copy()
        if bump: q=q*(1+bump*fbm(v,bf,3,seed))[:,None]
        cc=lin(c)
        if c2 is not None: t=np.clip(v[:,2]*.5+.5,0,1)[:,None]; cc=lin(c2)*(1-t)+lin(c)*t
        q=q*r
        if R is not None: q=q@R.T
        return s.add(q+np.array(p),f,cc,vernis=vernis)
    def box(s,p,size,c,R=None,r=.03,jit=0):
        v,f=cube(4); h=np.array(size,float)/2; r=min(r,h.min()*.98); inn=h-r; q=v*h; cl=np.clip(q,-inn,inn); d=q-cl
        q=cl+norm(d)*r*(np.linalg.norm(d,axis=1)>1e-9)[:,None]
        cc=np.repeat(lin(c)[None],len(q),0)
        if jit: cc=cc*(1+jit*fbm(q*np.array([1.5,1.5,1.5]),6,2,rng.random()*50))[:,None]
        if R is not None: q=q@R.T
        return s.add(q+np.array(p),f,np.clip(cc,0,1))
    def tube(s,pts,rad,c,n=10,cap=True,ridge=0):
        pts=np.asarray(pts,float); m=len(pts); rad=np.broadcast_to(np.asarray(rad,float),(m,)); T=norm(np.gradient(pts,axis=0))
        V=[];C=[]; ref=np.array([0,1.,0]) if abs(T[0][1])<.9 else np.array([1.,0,0]); c=np.asarray(c) if not isinstance(c,str) else lin(c)
        u=norm(np.cross(T[0],ref))
        for i in range(m):
            u=norm(u-T[i]*np.dot(u,T[i])); w=np.cross(T[i],u); a=np.arange(n)/n*2*np.pi
            rr=rad[i]*(1+ridge*np.sin(a*5+.6*np.sin(i*.8))+ridge*.6*np.sin(a*9+i*.5))
            V.append(pts[i]+rr[:,None]*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*w))
            ci=c if c.ndim==1 else c[i]; C.append(np.repeat(ci[None],n,0)*(1+ (1.6*ridge*np.sin(a*5+.6*np.sin(i*.8)))[:,None]))
        V=np.concatenate(V);C=np.concatenate(C)
        f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m-1) for j in range(n)]
        if cap: f+=[tuple(range(n))[::-1],tuple((m-1)*n+j for j in range(n))]
        return s.add(V,f,np.clip(C,0,1))
    def cards(s,P,N,size,C,up=None,asp=.62,nmix=1.0,tilt=.38):
        """Feuilles : petits losanges bombés posés sur une surface, normales de la surface (rendu doux)."""
        k=len(P); N=norm(N); D=norm(N+tilt*rng.normal(size=(k,3))); a=norm(np.cross(D,rng.normal(size=(k,3)))) if up is None else norm(up-D*np.sum(up*D,1,keepdims=True)); b=np.cross(D,a)
        sz=np.asarray(size)*(.75+.5*rng.random(k)); sz=sz[:,None]
        o=[a*sz, a*.25*sz+b*asp*sz+D*.12*sz, -a*.75*sz+b*.28*sz, -a*.75*sz-b*.28*sz, a*.25*sz-b*asp*sz+D*.12*sz]
        V=np.stack([P+x for x in o],1).reshape(-1,3); NN=np.repeat(norm(N*nmix+D*(1-nmix)),5,0)
        i=np.arange(k)*5; s.add(V,[(j,j+1,j+2,j+3,j+4) for j in i],np.repeat(np.clip(C,0,1),5,0),NN); return s
    def joint(s,o,p=(0,0,0),e=1.0,R=np.eye(3)):
        """Ajoute un autre objet (réduit, tourné) : un passager, un motif de panneau…"""
        s.v+=[(v*e)@R.T+np.array(p) for v in o.v]; s.c+=o.c; s.g+=o.g; s.n+=[n@R.T for n in o.n]; s.f+=[tuple(i+s.k for i in q) for q in o.f]; s.k+=o.k; return s
    def leafy(s,blobs,size,dark,light,dens=1.0,core=True,hi=None,squash=1.0):
        top=max(b[0][2]+b[1] for b in blobs); bot=min(b[0][2]-b[1] for b in blobs); cen=np.mean([b[0] for b in blobs],0)
        for p,r in blobs:
            p=np.array(p,float)
            if core: s.ball(p,(r*.93,r*.93,r*.93*squash),dark,3)
            n=int(dens*4*math.pi*r*r/(size*size)*1.15); N=norm(rng.normal(size=(n,3))); P=p+N*np.array([1,1,squash])*r*(1+.05*rng.normal(size=(n,1)))
            keep=np.ones(n,bool)
            for q,rr in blobs:
                if q is not p: keep&=np.linalg.norm((P-np.array(q))/np.array([1,1,squash]),axis=1)>rr*.9
            P=P[keep];N=N[keep]
            t=np.clip((P[:,2]-bot)/(top-bot),0,1)*.6+np.clip(N[:,2]*.5+.5,0,1)*.4; t=np.clip(t+.10*rng.normal(size=len(t)),0,1)[:,None]
            c=lin(dark)*(1-t)+lin(light)*t
            if hi is not None: h=(rng.random(len(t))<.07)&(t[:,0]>.55); c[h]=lin(hi)
            s.cards(P,norm(N*.7+.3*norm(P-cen)+np.array([0,0,.12])),size,c)
        return s
    def mesh(s,name,mat):
        m=bpy.data.meshes.new(name); V=np.concatenate(s.v); m.from_pydata(V.tolist(),[],s.f); m.update()
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT'); C=np.concatenate(s.c); a.data.foreach_set('color',np.concatenate([C,np.concatenate(s.g)[:,None]],1).astype('f').ravel())
        m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool)); N=np.concatenate(s.n)
        if np.any(N): m.normals_split_custom_set_from_vertices([tuple(x) for x in N])
        m.materials.append(mat); return m
def material(name,rough=.75,spec=.25,emit=0,trans=False,rand=.0,bump=0,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='Col'; out=at.outputs[0]
    if rand:
        oi=nt.nodes.new('ShaderNodeObjectInfo'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=1-rand; mr.inputs['To Max'].default_value=1+rand
        hs=nt.nodes.new('ShaderNodeHueSaturation'); nt.links.new(oi.outputs['Random'],mr.inputs['Value']); nt.links.new(mr.outputs[0],hs.inputs['Value'])
        mh=nt.nodes.new('ShaderNodeMapRange'); mh.inputs['To Min'].default_value=.5-rand*.10; mh.inputs['To Max'].default_value=.5+rand*.10; nt.links.new(oi.outputs['Random'],mh.inputs['Value']); nt.links.new(mh.outputs[0],hs.inputs['Hue'])
        nt.links.new(out,hs.inputs['Color']); out=hs.outputs[0]
    nt.links.new(out,p.inputs['Base Color']); p.inputs['Specular IOR Level'].default_value=spec
    g=nt.nodes.new('ShaderNodeMapRange'); g.inputs['To Min'].default_value=.12; g.inputs['To Max'].default_value=rough; nt.links.new(at.outputs['Alpha'],g.inputs['Value']); nt.links.new(g.outputs[0],p.inputs['Roughness'])
    if emit: nt.links.new(out,p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump; g=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(g.outputs['Object'],t.inputs['Vector']); b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.03; nt.links.new(t.outputs[0],b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal'])
    return m
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'
    sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=3; sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.render.image_settings.file_format='PNG'
    return sc
def put(mesh,p=(0,0,0),s=1.0,rz=0,name='o',flip=False):
    o=bpy.data.objects.new(name,mesh); o.location=p; o.scale=(-s if flip else s,s,s); o.rotation_euler=(0,0,rz); bpy.context.scene.collection.objects.link(o); return o
