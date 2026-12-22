"""La mer de nuages entre la montagne et le ciel : mêmes nuages, au même endroit, dans les deux rendus."""
import numpy as np, objets_ciel as OC
def banc(M,w,put,_):
    import monde; q=monde.D['worlds'][3]; y0=q['band']['bottom']; X=q['passageIn']['x']; r=np.random.default_rng(77); L=[OC.cloud(100+k,11,'#e6eef8','#b4cbe6').mesh('banc',M.MAT) for k in range(6)]
    for rang,(dy,s,d) in enumerate(((-34,1.35,46),(-14,1.5,52),(10,1.4,50),(30,1.15,44))):
        for i,x in enumerate(np.arange(-30+rang*17,450,d)):
            if abs(x-X)<30 and rang>=2: continue
            put(L[(i*3+rang)%6],w(x+r.normal()*6,y0+dy+r.normal()*4,0),s*(.9+.2*r.random()),r.normal()*.1,flip=r.random()<.5)
