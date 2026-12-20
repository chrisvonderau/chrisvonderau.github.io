"""Set glTF alpha modes by material name. usage: glb_alpha.py IN.glb OUT.glb [mask_regex]  (default: hair|brow|lash|beard|moustache)"""
import sys, json, struct, re
src,out=sys.argv[1],sys.argv[2]; MODE=sys.argv[4] if len(sys.argv)>4 else 'MASK'; rx=re.compile(sys.argv[3] if len(sys.argv)>3 else r'hair|brow|lash|beard|moustache|afro|braid|bob0|ponytail|long0|short0',re.I)
b=open(src,'rb').read(); magic,ver,total=struct.unpack('<III',b[:12]); jl,jt=struct.unpack('<II',b[12:20]); j=json.loads(b[20:20+jl]); rest=b[20+jl:]
for m in j.get('materials',[]):
    if rx.search(m.get('name','')):
        m['alphaMode']=MODE; m['doubleSided']=True
        if MODE=='MASK': m['alphaCutoff']=0.4
        else: m.pop('alphaCutoff',None)
    else:
        m.pop('alphaMode',None); m.pop('alphaCutoff',None)
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
open(out,'wb').write(struct.pack('<III',magic,ver,12+8+len(js)+len(rest))+struct.pack('<II',len(js),jt)+js+rest)
