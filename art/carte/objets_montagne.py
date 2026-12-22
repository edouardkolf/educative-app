from kit import *; from betes import cow,sheep,ibex,marmot,snowman,eagle
def plankhouse(w=1.3,d=.95,h=.62,roof='#c8553d',snow=False,stone=.28,porte=True):
    b=B(); g=B(); b.box((0,0,stone/2),(w,d,stone),'#a9a49b',r=.03,jit=.3); n=6
    for i in range(n): z=stone+(i+.5)*h/n; b.box((0,0,z),(w*.97,d*.97,h/n*.96),mix('#a96c3a','#c98a4e',(i*.37)%1),r=.03,jit=.15)
    H=.62; top=stone+h
    for s in(-1,1): # pignons avant / arrière
        b.add([(-w*.48,s*d*.47,top-.02),(w*.48,s*d*.47,top-.02),(0,s*d*.47,top+H*.93)],[(0,1,2)],lin('#b87a44'))
    a=math.atan2(H,w*.5); L=math.hypot(H,w*.5)*1.27
    for s in(-1,1):
        R=rotm(0,s*a,0); c=np.array([s*w*.27,0,top+H*.47]); 
        for k in range(6): t=(k-2.5)/6*L; b.box(c+R@np.array([t*s,0,.035*(k%2)*0]),(L/6*1.08,d*1.32,.07),mix(roof,'#7a2e22',(k*.41)%1*.35),R,r=.02)
        if snow: b.box(c+R@np.array([-.02*s,0,.09]),(L*.93,d*1.36,.13),'#ffffff',R,r=.062)
    if snow: b.tube([(0,-d*.68,top+H+.07),(0,d*.68,top+H+.07)],.12,'#ffffff',12)
    yf=-d*.5
    b.box((0,yf-.02,.36),(.30,.06,.56),'#6b3f22',r=.02); b.joint(porte_chalet(snow,yf)) if porte else b.box((0,yf-.045,.35),(.23,.02,.5),'#24130b',r=.008)
    for x in(-.42,.42):
        b.box((x,yf-.02,.60),(.27,.06,.27),'#fff6e6',r=.02); g.box((x,yf-.045,.60),(.2,.03,.2),'#ffd765',r=.01); b.box((x,yf-.065,.60),(.2,.015,.022),'#fff6e6',r=.005); b.box((x,yf-.065,.60),(.022,.015,.2),'#fff6e6',r=.005)
        for s in(-1,1): b.box((x+s*.18,yf-.045,.60),(.085,.03,.27),'#d5463c',r=.01)
        if not snow:
            b.box((x,yf-.1,.43),(.3,.1,.08),'#8a5832',r=.02); [b.ball((x+q*.065,yf-.11,.50),.042,('#ff5a7a','#ffffff','#ff5a7a','#ffd23a')[q%4],2) for q in(-2,-1,0,1,2)]
    g.ball((0,yf-.01,top+.18),(.1,.03,.1),'#ffd765',2); b.box((.36,.15,top+H*.75),(.17,.17,.5),'#9a958c',r=.02,jit=.3)
    if snow: b.ball((.36,.15,top+H*.75+.26),(.12,.12,.06),'#ffffff',2)
    return b,g
def porte_chalet(snow=False,yf=-.475): b=B(); b.box((0,yf-.045,.35),(.23,.04,.5),'#3f8f5c' if not snow else '#d5463c',r=.02); b.ball((.07,yf-.075,.35),.02,'#ffd24a',1); return b
def cairn():
    b=B(); z=0
    for i,s in enumerate((.26,.2,.155,.11,.07)): v,f=ico(3); d=1+.15*fbm(v,1.2,2,i*3.); b.add(v*d[:,None]*np.array([s,s*.85,s*.48])+np.array([.02*(-1)**i,0,z+s*.4]),f,lin(('#b8b3ab','#a39e97','#c7c1b6','#aea89f','#d2ccc0')[i])*(.75+.3*np.clip(v[:,2:3],0,1))); z+=s*.8
    return b
def stonebridge(L=1.5,W=1.0):
    b=B(); r=np.random.default_rng(5); f=lambda t:.08+.2*math.sin(math.pi*t); n=8
    for i in range(n):
        t=(i+.5)/n; k=4+(i%2)
        for j in range(k): x=(j+.5)/k*W-W/2; b.box((x,(t-.5)*L,f(t)),(W/k*.93,L/n*.92,.1),mix('#b9b5ac','#d6d1c6',r.random()),rotm(.5*math.cos(math.pi*t),0,0),r=.03)
    for s in(-1,1):
        for i in range(9): t=(i+.5)/9; b.box((s*W*.53,(t-.5)*L*1.05,f(t)+.13),(.13,L/9*.95,.27),mix('#a7a299','#c6c0b4',r.random()),rotm(.5*math.cos(math.pi*t),0,0),r=.035)
    return b
def flagpole(c='#e8433f',h=1.1):
    b=B(); b.tube([(0,0,-.1),(0,0,h)],[.03,.022],'#f7efe0',8); b.ball((0,0,h+.02),.04,'#ffd23a',2); k=9; V=[(.02+.5*i/(k-1),-.05*math.sin(i*1.0),h-.03-.36*j) for i in range(k) for j in(0,1)]; b.add(V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(k-1)],lin(c)); return b
def sled():
    """Luge à patins recourbés, corde enroulée devant."""
    b=B(); w='#8a5832'
    for s in(-1,1): b.tube([(-.36,s*.17,.24),(-.46,s*.17,.21),(-.47,s*.17,.10),(-.36,s*.17,.03),(-.1,s*.17,.022),(.44,s*.17,.03)],.024,w,8); b.ball((-.355,s*.17,.24),.032,'#ffc933',2)
    for x in(-.20,.26): b.box((x,0,.10),(.05,.36,.14),w,r=.015)
    for k in(-1,0,1): b.box((.03,k*.125,.185),(.80,.112,.042),'#e8433f' if k else '#ff6a5e',r=.018)
    b.tube([(-.45,-.17,.17),(-.62,-.12,.05),(-.70,.02,.02),(-.60,.13,.05),(-.45,.17,.17)],.012,'#f3e6cf',6); return b
