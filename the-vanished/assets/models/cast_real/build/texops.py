import numpy as np
from PIL import Image
def hexrgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],dtype=np.float32)
def hsv(a):
    mx=a.max(-1); mn=a.min(-1); d=mx-mn; s=np.where(mx>1e-6,d/np.maximum(mx,1e-6),0)
    r,g,b=a[...,0],a[...,1],a[...,2]; h=np.zeros_like(mx); dd=np.maximum(d,1e-6)
    h=np.where(mx==r,((g-b)/dd)%6,h); h=np.where(mx==g,(b-r)/dd+2,h); h=np.where(mx==b,(r-g)/dd+4,h); h=np.where(d<1e-6,0,h*60)
    return h,s,mx
def skin(a):
    h,s,v=hsv(a); return ((h<42)|(h>345))&(s>0.18)&(s<0.72)&(v>0.3)
def apply_ops(a,ops):
    for op,p in ops:
        if op=='rect': x0,y0,x1,y1=p['box']; a[y0:y1,x0:x1]=hexrgb(p['to'])
        elif op=='patch':
            cx,cy,r=p['c']; yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; d=np.hypot(xx-cx,yy-cy); ring=(d>r+4)&(d<r+22); a[d<=r]=np.median(a[ring],axis=0)
        elif op=='hue':
            h,s,v=hsv(a); lo,hi=p['h']; m=(h>=lo)&(h<=hi)&(s>=p.get('smin',0.3))&(v>=p.get('vmin',0.0))
            if m.any(): ref=np.percentile(v[m],p.get('pct',75)); a[m]=np.clip(hexrgb(p['to'])[None,:]*np.clip(v[m]/ref,0,p.get('max',1.12))[:,None],0,1)
        elif op=='white':
            h,s,v=hsv(a); m=(s<p.get('smax',0.16))&(v>p.get('vmin',0.55))&~skin(a)
            if m.any(): a[m]=np.clip(hexrgb(p['to'])[None,:]*np.clip(v[m]/0.85,0,1.1)[:,None],0,1)
        elif op=='dark':
            h,s,v=hsv(a); m=(v<p.get('vmax',0.3))&(v>0.012)
            if m.any(): a[m]=np.clip(hexrgb(p['to'])[None,:]*np.clip(v[m]/p.get('ref',0.2),0,1.5)[:,None],0,1)
        elif op=='cloth':      # everything that is not skin -> target colour, shading kept (camouflage -> plain khaki etc.)
            h,s,v=hsv(a); lum=a@np.array([0.299,0.587,0.114],dtype=np.float32); m=((v>p.get('vmin',0.02)) if p.get('all') else ~skin(a)&(v>p.get('vmin',0.02)))
            if 'boxes' in p:
                bm=np.zeros(m.shape,bool)
                for x0,y0,x1,y1 in p['boxes']: bm[y0:y1,x0:x1]=True
                m&=bm
            if p.get('blur'):
                from PIL import ImageFilter
                lum=np.asarray(Image.fromarray((np.clip(lum,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(p['blur'])),dtype=np.float32)/255.0
            if 'smax' in p: m&=(s<=p['smax'])
            if 'h' in p: m&=(h>=p['h'][0])&(h<=p['h'][1])
            if m.any():
                ref=np.percentile(lum[m],p.get('pct',70)); k=p.get('contrast',1.0); f=np.clip((lum[m]/ref)**k,0,p.get('max',1.25))
                a[m]=np.clip(hexrgb(p['to'])[None,:]*f[:,None],0,1)
        elif op=='hair':       # recolour dark, low-value hair pixels inside a box (head texture) or everywhere (hair cards)
            lum=a@np.array([0.299,0.587,0.114],dtype=np.float32); m=np.ones(lum.shape,bool)
            if 'box' in p: x0,y0,x1,y1=p['box']; m[:]=False; m[y0:y1,x0:x1]=True
            if p.get('noskin'): m&=~skin(a)
            ref=np.percentile(lum[m],80) if m.any() else 1; a[m]=np.clip(hexrgb(p['to'])[None,:]*np.clip(lum[m]/max(ref,1e-3),0,1.3)[:,None],0,1)
        elif op=='copybox':
            x0,y0,x1,y1=p['box']; dx,dy=p['to']; a[dy:dy+(y1-y0),dx:dx+(x1-x0)]=a[y0:y1,x0:x1]
        elif op=='mul': a*=hexrgb(p['to'])[None,None,:]
        elif op=='gamma': a[:]=np.clip(a,0,1)**p['g']
    return a
