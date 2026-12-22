"""Planche-contact : tous les animaux (ou les objets) à la lumière de la carte, pour les juger à l'œil.
python3 planche.py [--sortie=/tmp/planche.png] [nom…] ; sans nom : tous les animaux."""
import sys,os,time
from objets_foret import *; import betes
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lumiere.py')).read())
A=[a for a in sys.argv[1:] if not a.startswith('--')] or list(betes.TOUS); S=next((a.split('=')[1] for a in sys.argv if a.startswith('--sortie=')),'/tmp/planche.png')
sc=reset(); M=material('m',.7,.25); N=min(6,len(A)); L=math.ceil(len(A)/N); PX=330
for i,a in enumerate(A):
    t=time.time(); b=betes.TOUS[a](); V=np.concatenate(b.v); c=(V.max(0)+V.min(0))/2; e=1.12/max(np.ptp(V[:,0]),np.ptp(V[:,2])*.67+np.ptp(V[:,1])*.74); print(a,len(V),round(time.time()-t,1),'s',flush=True)
    x,y=(i%N)*1.3,-(i//N)*1.3/math.sin(math.radians(48)); put(b.mesh(a,M),(x-c[0]*e,y-c[1]*e,max(0,-V[:,2].min()*e)),e)
W_,H_=N*1.3,L*1.3; g=B().add([(-20,-40,-.01),(30,-40,-.01),(30,20,-.01),(-20,20,-.01)],[(0,1,2,3)],lin('#8cc95a')); put(g.mesh('g',M)); light(sc,3.1,.72); e=math.radians(48)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(W_,H_); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-e,0,0); o.location=np.array([(N-1)*.65,-(L-1)*.65/math.sin(e),.35])+50*np.array([0,-math.cos(e),math.sin(e)]); sc.camera=o
sc.render.resolution_x=int(PX*N); sc.render.resolution_y=int(PX*L); sc.cycles.samples=16; sc.render.filepath=S; bpy.ops.render.render(write_still=True)
