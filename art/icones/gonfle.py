"""Gonfle un dessin plat en objet de pâte à modeler, éclairé comme les mondes (soleil doux en haut à gauche).
python3 gonfle.py <dossier de calques> <sortie> [taille]"""
import base64,glob,io,json,os,sys
import cv2,numpy as np
N=512
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def dome(a,r):
    """Bord arrondi : hauteur 0 au bord, plateau bombé dedans."""
    m=(a>.5).astype('u1'); d=cv2.distanceTransform(np.pad(m,1),cv2.DIST_L2,5)[1:-1,1:-1]; R=min(r,max(d.max(),1)); u=np.clip(d/R,0,1); h=np.sqrt(np.clip(1-(1-u)**2,0,1))*R; h=h+.10*np.minimum(d,90)*(d>0); s=max(1.5,R*.16); k=cv2.GaussianBlur(m.astype('f'),(0,0),s); return np.where(m>0,cv2.GaussianBlur(h.astype('f'),(0,0),s)/np.maximum(k,.35)*np.clip(d/3,0,1)**.5,0)
def gonfle(calques,rayon=46,force=1.0):
    Z=np.zeros((N,N),'f'); C=np.zeros((N,N,3)); A=np.zeros((N,N))
    for L in calques:
        a=L[...,3]/255.; c=lin(L[...,:3]/255.); air=(a>.5).sum()
        if air<8: continue
        opaque=np.percentile(a[a>.02],80); m=(a>.35*opaque)
        if opaque>.55:   # une forme pleine : elle se pose sur ce qui est dessous, avec son propre relief
            r=rayon*np.clip((air/9000)**.5,.12,1); h=dome(a/opaque,r); base=cv2.GaussianBlur(Z,(0,0),6); f=np.clip((a/opaque-.35)/.4,0,1); sous=(A*m).sum()/max(m.sum(),1)
            Z=np.where(m,Z*(1-f)+f*(base*(.96 if sous>.5 else 0)+h*(.62 if sous>.5 else 1.)),Z)
        k=a[...,None]; C=c*k+C*(1-k)*1.0; A=a+A*(1-a)
        C=np.where(A[...,None]>1e-4,C,0)
    Z=cv2.GaussianBlur(Z.astype('f'),(0,0),2.2)*force; cp=C/np.maximum(A[...,None],1e-3)
    gx=cv2.Sobel(Z,cv2.CV_32F,1,0,ksize=5)/128; gy=cv2.Sobel(Z,cv2.CV_32F,0,1,ksize=5)/128; n=np.dstack([-gx,-gy,np.full_like(Z,1.05)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    l=np.array([-.50,-.62,.72]); l/=np.linalg.norm(l); dif=np.clip(n@l,0,1)
    omb=np.zeros_like(Z)    # ombre portée d'un relief sur l'autre
    for t in range(3,46,3): omb=np.maximum(omb,np.clip((np.roll(Z,(int(t*.62),int(t*.50)),(0,1))-Z-t*.95)/7,0,1))
    omb=cv2.GaussianBlur(omb,(0,0),4); ao=np.clip((cv2.GaussianBlur(Z,(0,0),13)-Z)/34,0,.55)
    ciel=.5+.5*np.clip(-n[...,1]*.8+n[...,2]*.6,0,1); lum=(dif*.80*(1-.50*omb))[...,None]*np.array([1.06,1.0,.92])+(ciel*.66*(1-ao*.8))[...,None]*np.array([.86,.95,1.12])
    h=l+np.array([0,0,1]); h/=np.linalg.norm(h); s=np.clip(n@h,0,1); spec=(.17*s**38+.07*s**8)*(1-omb)
    out=cp*lum*.98+spec[...,None]; out=out*(1-.0)+0
    g=out.mean(2,keepdims=True); out=np.clip(g+(out-g)*1.10,0,None); im=np.dstack([srgb(out),A]); return im
def lit(f): return [cv2.cvtColor(cv2.imdecode(np.frombuffer(base64.b64decode(s),'u1'),cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype('f') for s in json.load(open(f))]
def reduit(im,t):
    p=im.copy(); p[...,:3]*=p[...,3:]; q=cv2.resize(p,(t,t),interpolation=cv2.INTER_AREA); q[...,:3]/=np.maximum(q[...,3:],1e-4); return (np.clip(q,0,1)*255+.5).astype('u1')
if __name__=='__main__':
    from PIL import Image
    src,dst=sys.argv[1:3]; t=int(sys.argv[3]) if len(sys.argv)>3 else 192; os.makedirs(dst,exist_ok=True)
    for f in sorted(glob.glob(f'{src}/*.json')): Image.fromarray(reduit(gonfle(lit(f)),t)).save(f'{dst}/{os.path.basename(f)[:-5]}.webp',quality=86,method=6)
