"""HDR equirect -> display-ready JPGs. usage: $BPY sky_make.py IN.hdr OUT_PREFIX EXPOSURE_STOPS [sat=1.0] [tint=#ffffff] [maxbytes=1200000]"""
import bpy, sys, io, numpy as np
from PIL import Image
src,pre,ev=sys.argv[1],sys.argv[2],float(sys.argv[3]); sat=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
tint=sys.argv[5] if len(sys.argv)>5 else '#ffffff'; MAXB=int(sys.argv[6]) if len(sys.argv)>6 else 1200000
img=bpy.data.images.load(src); W,H=img.size; a=np.empty(W*H*4,dtype=np.float32); img.pixels.foreach_get(a); a=a.reshape(H,W,4)[::-1,:,:3]*(2.0**ev)
lum=(a@np.array([0.2126,0.7152,0.0722],dtype=np.float32))[...,None]; a=lum+(a-lum)*sat
t=np.array([int(tint.lstrip('#')[i:i+2],16)/255 for i in (0,2,4)],dtype=np.float32); a=a*t
a=np.clip(a,0,None); a=np.clip((a*(2.51*a+0.03))/(a*(2.43*a+0.59)+0.14),0,1)**(1/2.2)       # ACES-fitted filmic curve
im=Image.fromarray((a*255+0.5).astype('uint8'))
big=im.resize((4096,2048),Image.LANCZOS)
for q in (90,86,82,78,74,70,66,62,58):
    o=io.BytesIO(); big.save(o,'JPEG',quality=q,optimize=True,progressive=True)
    if o.tell()<=MAXB: break
open(pre+'_4k.jpg','wb').write(o.getvalue()); im.resize((1024,512),Image.LANCZOS).save(pre+'_1k.jpg',quality=86,optimize=True)
print(pre,'q',q,o.tell(),'mean',round(float(a.mean()),3))
