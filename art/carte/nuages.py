from monde import *; from objets_ciel import *; import nuage_frontiere
ouvre(3); S,ND,LX=M.S,M.ND,M.LX; CIEL=mat_ciel(); EMI=material('emi',.5,.1,emit=1.0); NUA=material('nua',.9,.1,emit=.16)
PAL=[(0,'#9fd6fb'),(.16,'#8ccbfa'),(.30,'#bfe0f3'),(.38,'#ffe0b4'),(.47,'#ffc3a6'),(.56,'#ff9fb4'),(.66,'#b98be0'),(.77,'#6d61c6'),(.89,'#383c92'),(1,'#20265f')]
CLAIR=[(0,'#e6eef8'),(.3,'#e9eef6'),(.40,'#fbe6d2'),(.54,'#f9d6de'),(.66,'#ddcbf2'),(.78,'#b9b2ea'),(1,'#a3a8e2')]; OMBRE=[(0,'#b4cbe6'),(.3,'#b9cbe2'),(.40,'#eeb28a'),(.54,'#dd8fae'),(.66,'#9a7dcb'),(.78,'#6a62b8'),(1,'#4c50a0')]
hx=lambda c:'#'+''.join('%02x'%int(round(255*float(np.clip(v*12.92 if v<=.0031308 else 1.055*v**(1/2.4)-.055,0,1)))) for v in c); ton=lambda pal,t:hx(rampe(np.array([t]),pal)[0])
sun,mo=LX['sun'],LX['moon']
P,F=grille(-60,W+60,M.TOP-20,M.BOT+20,6); C=rampe(np.clip(altitude(P[:,1])+.012*nz(P,.006,2),0,1),PAL)
for (x,y),c,R,k in(((sun['x'],sun['y']),'#fff0b8',150,.85),((sun['x'],sun['y']),'#ffcf7a',300,.4),((mo['x'],mo['y']),'#8f90e6',150,.55),((LX['rainbow']['cx'],LX['rainbow']['y']),'#ffffff',260,.25)): g=k*np.exp(-(np.hypot(P[:,0]-x,P[:,1]-y)/R)**2)[:,None]; C=C*(1-g)+lin(c)*g
nappe(P,F,np.zeros(len(P)),C,CIEL,'ciel',loin=80)
# chemin de nuages : boules moelleuses, puis une allée lisse et claire sur le dessus
seg=S[(S[:,1]<M.bot-14)]; cum=np.r_[0,np.cumsum(np.hypot(*np.diff(seg,axis=0).T))]; T=norm(np.gradient(seg,axis=0)); N=np.stack([-T[:,1],T[:,0]],1); b=B(); last=-99; v0,f0=ico(3)
e=M.WD['end']; seg_ok=seg[:,1]>e['y']+4
for i in range(len(seg)):
    if cum[i]-last<11 or not seg_ok[i]: continue
    last=cum[i]; t=np.clip(altitude(seg[i,1]),0,1); c1,c2=rampe(np.array([t]),CLAIR)[0],rampe(np.array([t]),OMBRE)[0]
    for u in(-1,0,1):
        p=seg[i]+N[i]*u*(17+r.normal()*1.5)+r.normal(size=2)*1.5; R=(.36 if u else .40)*(1+.16*r.normal()*.6); h=np.clip(v0[:,2:3]*.6+.5,0,1); vv=v0*R; tz=.20+.035*r.random(); vv[:,2]=np.where(vv[:,2]>0,tz*np.tanh(vv[:,2]/tz),vv[:,2]); b.add(vv+w(p[0],p[1],0),f0,c2*(1-h)+c1*h)
put(b.mesh('chemin',M.GR)); al=B(); us=np.linspace(-1,1,17); wob=nz(seg,.03,60)*1.6; V=[];C=[]
for u in us: X=seg+N*(u*(17+wob))[:,None]; t=np.clip(altitude(X[:,1]),0,1); V.append(wv(X,.30-.36*abs(u)**4.5)); C.append(rampe(t,CLAIR)*.62+lin('#ffffff')*.42)
m=len(us); al.add(np.stack(V,1).reshape(-1,3),[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(len(seg)-1) if seg_ok[i] for j in range(m-1)],np.clip(np.stack(C,1).reshape(-1,3),0,1)); put(al.mesh('allee',NUA))
pris.append((M.WD['sign']['x'],M.WD['sign']['y']-20,38))
def objet(f,x,y,s=1,tilt=0,loin=0,flip=False,incl=1.0,mats=None):
    for i,q in enumerate(f if isinstance(f,tuple) else (f,)): face(q if not isinstance(q,B) else q.mesh('o',M.MAT if i==0 else EMI),x,y,s,tilt,loin,0,flip,incl)
# grands lieux
q=LX['rainbow']; objet(rainbow(q['r']/U),q['cx'],q['y'],1,0,3); pris.extend([(q['cx']+math.cos(a)*(q['r']-20),q['y']-math.sin(a)*(q['r']-20),30) for a in np.linspace(0,math.pi,12)])
assombrit=lambda c:'#'+''.join('%02x'%int(int(c[i:i+2],16)*.95) for i in(1,3,5)); NU=lambda k,t,n=9:cloud(k,n,assombrit(ton(CLAIR,t)),assombrit(ton(OMBRE,t))).mesh('nu',NUA)
for sd in(-1,1): put(NU(20+sd,altitude(q['y'])),w(q['cx']+sd*(q['r']-20),q['y']+8,0),.92); pris.append((q['cx']+sd*(q['r']-20),q['y'],46))
sb=B(); so=B(); sb.ball((0,0,0),1.0,'#ffd257',4,c2='#ffae3d'); [(sb.ball((s*.27,-.93,.27),(.080,.045,.115),'#5a2c0c',3,vernis=1),sb.ball((s*.27-.03,-.975,.315),(.030,.012,.036),'#ffffff',2),sb.ball((s*.27+.028,-.975,.225),(.015,.008,.018),'#ffffff',1)) for s in(-1,1)]; [sb.ball((s*.47,-.84,.10),(.12,.05,.075),'#ff8f5a',3) for s in(-1,1)]; sb.tube([(x_,-1.005*math.sqrt(1-x_*x_-z_*z_),z_) for x_,z_ in((math.sin(a)*.25,.18-.17*math.cos(a)) for a in np.linspace(-1.1,1.1,15))],.030,'#7a3a0e',7)
for i in range(14): a=i/14*2*math.pi+.1; d=np.array([math.cos(a),0,math.sin(a)]); L_=1.44 if i%2 else 1.33; so.tube([d*q_+[0,.3,0] for q_ in(1.10,1.13,(1.12+L_)/2,L_-.03,L_)],[.05,.085,.080,.070,.03],'#f7a01e',12)
objet((sb,so),sun['x']+4,sun['y']-14,1.05,0,4); put(NU(31,altitude(sun['y']),12),w(sun['x']-2,sun['y']+44,.2),1.12); pris.append((sun['x'],sun['y'],70))
objet(moon(),mo['x']+16,mo['y'],1.05,.12,4); pris.append((mo['x']+10,mo['y'],56))
ba=LX['balloon']; objet(balloon(passager=rabbit),ba['x'],ba['y']+34,1.0,.05,0,incl=.55); pris+= [(ba['x'],ba['y']-28,46),(ba['x'],ba['y']+16,24)]
ro=LX['rocket']; objet(rocket(),ro['x']-8,ro['y']+26,1.12,.5,0); pris.append((ro['x'],ro['y'],56))
sh=LX['shooting']; tr=B(); [tr.tube([(.1+dx,0,.05+dz),(1.75+dx*2,0,.85+dz)],[.05-.012*i,.002],['#fff3b0','#ffd76a','#ffb3d0'][i],7) for i,(dx,dz) in enumerate(((0,0),(.12,-.14),(-.06,.14)))]; objet(tr.mesh('trainee',EMI),sh['x'],sh['y'],1.0,0,1); objet(star(),sh['x'],sh['y'],.62,.2,0); pris.append((sh['x']+20,sh['y']-14,44))
# château, au bout du chemin
for i,(x,y,s) in enumerate(((-92,34,1.1),(92,36,1.15),(-60,52,.85),(66,54,.85),(-112,4,.9),(114,2,.9),(0,-26,1.3))): put(NU(40+i,1,11),w(e['x']+x,e['y']+y,-.1 if i<4 else -.5),s,flip=i%2==1)
for i,q_ in enumerate(castle()): put(q_.mesh('chateau',M.MAT if i==0 else M.GLOW),w(e['x'],e['y']-2,.18),1.28)
pris+= [(e['x'],e['y']-60,110),(e['x'],e['y']-150,80)]; put(unicorn().mesh('licorne',M.MAT),w(e['x']-92 if e['x']>200 else e['x']+92,e['y']+32,.62),1.5,.1,flip=False)
# nuages de décor, du plus gros au plus petit
for i,q_ in enumerate(LX['banks']):
    x=q_['x']; x=-14 if x<206 else W+14
    if q_['y']<430: continue
    if not any((x-a)**2+(q_['y']-c)**2<(d+50)**2 for a,c,d in pris): put(NU(50+i,altitude(q_['y']),12),w(x,q_['y'],-.4,2),1.55*(.9+.2*r.random()),flip=i%2==0); pris.append((x,q_['y']-6,62))
def lance(n,ya,yb,rad,f,essais=260):
    for i in range(int(round(n))):
        p=place(ya,yb,rad,dy=0,n=essais,pm=10,nm=8,bord=-6)
        if p: f(i,*p)
grands=[(lambda:balloon(('#46b3ff','#ffffff','#7a6bff','#ffffff'),lambda:rabbit('#c99a6b','#ffc2b0','#f6e6ca')),.05,.30,40,.8,dict(incl=.55,tilt=-.06)),(plane,.18,.34,42,1.05,dict(incl=.45,tilt=-.12)),(kite,.06,.36,30,1.0,dict(tilt=.25)),(lambda:balloon(('#ff9fc4','#fff0c0','#ff7fb0','#fff0c0'),marmot),.40,.62,40,.85,dict(incl=.55,tilt=.05)),(planet,.80,.93,44,.95,dict()),(lambda:star(face=True),.66,.8,24,.95,dict(tilt=.15))]
for f,a,b_,rad,s,kw in grands:
    p=place(Y(b_),Y(a),rad,dy=0,n=5000,pm=8,nm=6)
    if p: objet(f(),p[0],p[1]+(rad*.6 if rad==40 else 0),s,**kw)
    else: print('pas de place',rad)
lance(9*M.k,Y(.93),M.bot-90,46,lambda i,x,y:put(NU(70+i,altitude(y)),w(x,y,-.4,1.5),.85,flip=i%2==0)); lance(26*M.k,Y(.95),M.bot-80,26,lambda i,x,y:put(NU(90+i,altitude(y),6),w(x,y,-.3,1),.44+.12*r.random(),flip=i%2==0))
OI=[bird(c).mesh('oi',M.MAT) for c in('#46a6ff','#ff6b6b','#ffb02e')]; lance(9*M.k,Y(.5),M.bot-80,33,lambda i,x,y:face(OI[i%3],x,y,1.35,r.normal()*.12,0,0,r.random()<.5,.3))
ET=star().mesh('et',EMI); PT=B().ball((0,0,0),.028,'#fff6d8',1).mesh('pt',EMI)
lance(26*M.k,M.TOP+10,Y(.62),12,lambda i,x,y:face(ET,x,y,.22+.16*r.random(),r.random()*1.2,1),160)
for i in range(int(330*M.k)):
    y=M.TOP+(Y(.52)-M.TOP)*r.random()**1.25; put(PT,w(r.uniform(-5,W+5),y,0,60),.5+1.1*r.random()**2)
def mot(b): p=B(); p.box((0,0,0),(.80,.012,.42),'#8ccbfa',r=.006); b.joint(p); b.joint(cloud(3,7),(0,-.05,-.12),.30)
sg=M.WD['sign']; nuage_frontiere.banc(M,w,put,r); put(panneau(mot,'#ffffff').mesh('pan',M.MAT),w(sg['x'],sg['y']-6,.78),1.35,-.05); rendu()
