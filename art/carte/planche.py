import sys
from objets_foret import *; import objets_mer as M_,objets_montagne as T_,objets_ciel as C_
exec(open('lumiere.py').read())
sc=reset(); M=material('m',.7,.25); G=material('glow',.5,.2,emit=1.1); L=material('leaf',.6,.2)
A=[M_.palm(1),M_.parasol(),M_.sandcastle(),M_.crab(),M_.starfish(),M_.shell(),M_.chest(),M_.lighthouse(),M_.whale(),M_.boat(),M_.pirate(),M_.dolphin(),M_.turtle(),M_.buoy(),M_.coral(1),M_.fish(),M_.gull(),M_.octopus(),M_.ring(),
 T_.cow(),T_.sheep(),T_.plankhouse(),T_.plankhouse(snow=True),T_.ibex(),T_.marmot(),T_.snowman(),T_.cairn(),T_.eagle(),T_.stonebridge(),T_.sled(),T_.flagpole(),pine(1,snow=True),
 C_.cloud(1),C_.balloon(),C_.star(face=True),C_.moon(),C_.rocket(),C_.castle(),C_.plane(),C_.bird(),C_.planet(),C_.unicorn(),C_.kite()]
x,y=-8,5.2; 
for i,a in enumerate(A):
    a=a if isinstance(a,tuple) else (a,); V=np.concatenate([np.concatenate(q.v) for q in a]); wd=np.ptp(V[:,0])+.45
    if x+wd>9: x=-8; y-=4.1
    for k,q in enumerate(a): put(q.mesh('a',M if k==0 else G),(x-V[:,0].min(),y,max(0,-V[:,2].min()) if i in(15,16,27,34,35,40,42) else 0))
    x+=wd
g=B().add([(-20,-20,-.02),(20,-20,-.02),(20,20,-.02),(-20,20,-.02)],[(0,1,2,3)],lin('#6fb0c0')); put(g.mesh('g',M))
light(sc,3.1,.72); e=math.radians(48); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=18; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.rotation_euler=(math.pi/2-e,0,0); o.location=np.array([.5,-2.2,1])+50*np.array([0,-math.cos(e),math.sin(e)]); sc.camera=o
sc.render.resolution_x=1700; sc.render.resolution_y=1500; sc.cycles.samples=16; sc.render.filepath='/tmp/planche.png'; bpy.ops.render.render(write_still=True)
