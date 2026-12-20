"""Re-encode every image inside a GLB as WebP (EXT_texture_webp), keeping RGB under transparent pixels (exact=True) so
alpha-tested/blended hair does not get dark fringes. usage: glb_webp.py IN.glb OUT.glb [quality=82] [max_size=1024] [max_size_alpha=2048]"""
import sys, json, struct, io
from PIL import Image
src,out=sys.argv[1],sys.argv[2]; Q=int(sys.argv[3]) if len(sys.argv)>3 else 82; MX=int(sys.argv[4]) if len(sys.argv)>4 else 1024; MXA=int(sys.argv[5]) if len(sys.argv)>5 else 2048
b=open(src,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bo=20+jl; bl=struct.unpack('<I',b[bo:bo+4])[0]; binb=b[bo+8:bo+8+bl]
views=j['bufferViews']; chunks=[]; imgview={im['bufferView']:i for i,im in enumerate(j.get('images',[])) if 'bufferView' in im}
newbin=bytearray()
for vi,v in enumerate(views):
    data=binb[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    if vi in imgview:
        im=Image.open(io.BytesIO(data)); rgba=im.mode in('RGBA','LA') and im.getchannel('A').getextrema()[0]<250
        im=im.convert('RGBA' if rgba else 'RGB'); m=MXA if rgba else MX
        if max(im.size)>m: im=im.resize((im.width*m//max(im.size),im.height*m//max(im.size)),Image.LANCZOS)
        o=io.BytesIO(); im.save(o,'WEBP',quality=Q+4 if rgba else Q,method=6,exact=True) ; data=o.getvalue(); j['images'][imgview[vi]]['mimeType']='image/webp'
    while len(newbin)%4: newbin.append(0)
    v['byteOffset']=len(newbin); v['byteLength']=len(data); newbin+=data
while len(newbin)%4: newbin.append(0)
j['buffers'][0]['byteLength']=len(newbin)
for t in j.get('textures',[]):
    if 'source' in t: t.setdefault('extensions',{})['EXT_texture_webp']={'source':t.pop('source')}
for k in ('extensionsUsed','extensionsRequired'):
    if 'EXT_texture_webp' not in j.setdefault(k,[]): j[k].append('EXT_texture_webp')
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
open(out,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(newbin))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(newbin),0x004E4942)+bytes(newbin))
print('webp',out,12+8+len(js)+8+len(newbin))
