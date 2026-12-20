"""Rocketbox cast builder: body avatar (+ optional head from another avatar), texture recolour ops -> GLB (T-pose, no clips).
usage: $BPY rb_cast.py CONFIG.json OUT.glb"""
import bpy, sys, os, glob, re, json, colorsys, numpy as np
from PIL import Image
from mathutils import Vector, Matrix
RB='/tmp/claude-0/s/075360454985/scratchpad/sources-work/dl/rocketbox/Assets/Avatars/'
cfg=json.load(open(sys.argv[1])); out=sys.argv[2]; TEX=cfg.get('tex',1024); tmp=os.path.splitext(out)[0]+'_tex'; os.makedirs(tmp,exist_ok=True)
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
            h,s,v=hsv(a); lum=a@np.array([0.299,0.587,0.114],dtype=np.float32); m=~skin(a)&(v>p.get('vmin',0.02))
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
        elif op=='mul': a*=hexrgb(p['to'])[None,None,:]
        elif op=='gamma': a[:]=np.clip(a,0,1)**p['g']
    return a
def prep(path,ops,name):
    im=Image.open(path); alpha=im.getchannel('A') if im.mode=='RGBA' else None
    a=np.asarray(im.convert('RGB'),dtype=np.float32)/255.0; a=apply_ops(a.copy(),ops or [])
    o=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
    if alpha is not None: o.putalpha(alpha)
    T=TEX*cfg.get('hair_res',2) if alpha is not None else TEX
    if alpha is not None:
        from PIL import ImageFilter
        d=cfg.get('hair_dilate',5); a2=alpha.filter(ImageFilter.MaxFilter(d)).filter(ImageFilter.GaussianBlur(d/3)) if d>1 else alpha
        al=np.asarray(a2,dtype=np.float32)/255.0; al=np.clip(al*cfg.get('hair_alpha',1.3),0,1); o.putalpha(Image.fromarray((al*255).astype('uint8')))
    o=o.resize((T,T*o.height//o.width),Image.LANCZOS); p=os.path.join(tmp,name+'.png'); o.save(p); return p
def imp(av):
    before=set(bpy.data.objects); n=os.path.basename(av); bpy.ops.import_scene.fbx(filepath=os.path.join(RB,av,'Export',n+'.fbx'))
    new=[o for o in bpy.data.objects if o not in before]; arm=[o for o in new if o.type=='ARMATURE'][0]
    meshes=[o for o in new if o.type=='MESH']; hi=[o for o in meshes if 'hipoly' in o.name.lower()] or meshes
    for o in new:
        if o is not arm and o is not hi[0]: bpy.data.objects.remove(o)
    return arm,hi[0]
def del_faces(mesh,pred):
    import bmesh
    bm=bmesh.new(); bm.from_mesh(mesh.data); names=[s.material.name.lower() if s.material else '' for s in mesh.material_slots]
    fs=[f for f in bm.faces if pred(names[f.material_index])]; bmesh.ops.delete(bm,geom=fs,context='FACES'); bm.to_mesh(mesh.data); bm.free()
kind=lambda n: 'opacity' if 'opacity' in n else ('head' if 'head' in n else 'body')
bpy.ops.wm.read_factory_settings(use_empty=True)
arm,mesh=imp(cfg['body']); srcs={'body':cfg['body'],'head':cfg['body'],'opacity':cfg['body']}
if cfg.get('head'):
    arm_h,mesh_h=imp(cfg['head']); bpy.context.view_layer.update()
    del_faces(mesh,lambda n: kind(n)!='body'); del_faces(mesh_h,lambda n: kind(n)=='body')
    P=lambda a,b: a.matrix_world@a.data.bones[b].head_local
    anchor=cfg.get('anchor','Bip01 Head'); delta=P(arm,anchor)-P(arm_h,anchor)+Vector(cfg.get('head_offset',[0,0,0]))
    sc=cfg.get('head_scale',1.0); piv=P(arm_h,anchor)
    for v in mesh_h.data.vertices:
        w=mesh_h.matrix_world@v.co; w=piv+(w-piv)*sc+delta; v.co=mesh_h.matrix_world.inverted()@w
    mw=mesh_h.matrix_world.copy(); mesh_h.parent=arm; mesh_h.matrix_world=mw
    for m in mesh_h.modifiers:
        if m.type=='ARMATURE': m.object=arm
    for o in bpy.data.objects: o.select_set(False)
    mesh_h.select_set(True); mesh.select_set(True); bpy.context.view_layer.objects.active=mesh; bpy.ops.object.join()
    bpy.data.objects.remove(arm_h); srcs['head']=cfg['head']; srcs['opacity']=cfg['head']
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
if cfg.get('drop_opacity'): del_faces(mesh,lambda n: kind(n)=='opacity')
if cfg.get('drop_earrings'):
    import bmesh
    bm=bmesh.new(); bm.from_mesh(mesh.data); bm.verts.ensure_lookup_table()
    hx=(arm.matrix_world@arm.data.bones['Bip01 Head'].head_local); seen=set(); kill=[]
    for v0 in bm.verts:
        if v0.index in seen: continue
        comp=[]; st=[v0]; seen.add(v0.index)
        while st:
            v=st.pop(); comp.append(v)
            for e in v.link_edges:
                o=e.other_vert(v)
                if o.index not in seen: seen.add(o.index); st.append(o)
        ws=[mesh.matrix_world@v.co for v in comp]
        mn=Vector((min(w.x for w in ws),min(w.y for w in ws),min(w.z for w in ws))); mx=Vector((max(w.x for w in ws),max(w.y for w in ws),max(w.z for w in ws)))
        c=(mn+mx)/2; size=max(mx-mn)
        if len(comp)<400 and size<0.09 and abs(c.x-hx.x)>0.06 and c.z>hx.z-0.06 and c.z<hx.z+0.12: kill+=comp; print('dropped island',len(comp),[round(x,3) for x in c-hx],round(size,3))
    bmesh.ops.delete(bm,geom=list(set(kill)),context='VERTS'); bm.to_mesh(mesh.data); bm.free()
used={s.material for s in mesh.material_slots if s.material}
for mat in used:
    k=kind(mat.name.lower()); tdir=os.path.join(RB,srcs[k],'Textures')
    c=[f for f in glob.glob(tdir+'/*.tga') if re.search(rf'_{k}_color',os.path.basename(f))]
    n=[f for f in glob.glob(tdir+'/*.tga') if re.search(rf'_{k}_normal',os.path.basename(f))]
    mat.name=cfg['id']+'_'+{'body':'body','head':'head','opacity':'hair'}[k]
    mat.use_nodes=True; nt=mat.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); b=nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs[0],o.inputs[0])
    b.inputs['Roughness'].default_value=0.8 if k!='head' else 0.6
    if c:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(prep(c[0],cfg.get('ops_'+k),k+'_color')); nt.links.new(t.outputs[0],b.inputs['Base Color'])
        if k=='opacity': nt.links.new(t.outputs[1],b.inputs['Alpha'])
    if n and k!='opacity' and not cfg.get('no_normals'):
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(prep(n[0],None,k+'_normal')); t.image.colorspace_settings.name='Non-Color'
        nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0],nm.inputs['Color']); nt.links.new(nm.outputs[0],b.inputs['Normal'])
    print('mat',mat.name,os.path.basename(c[0]) if c else None)
mesh.name=cfg['id']; mesh.data.name=cfg['id']; arm.name='rig'
s=cfg.get('scale',1.0); arm.scale=[x*s for x in arm.scale]
mesh.data.calc_loop_triangles(); print('tris',len(mesh.data.loop_triangles))
lid=cfg.get('lid',0.3)
if lid:
    bpy.context.view_layer.objects.active=arm; bpy.context.view_layer.update()
    for pb in arm.pose.bones:
        if 'EyeBlinkTop' in pb.name: pb.matrix=Matrix.Translation((0,0,-lid))@pb.matrix
        if 'EyeBlinkBottom' in pb.name: pb.matrix=Matrix.Translation((0,0,lid*0.25))@pb.matrix
    bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='AUTO',export_animations=False,export_yup=True,export_skins=True,export_rest_position_armature=False)
print('OK',out,os.path.getsize(out))
