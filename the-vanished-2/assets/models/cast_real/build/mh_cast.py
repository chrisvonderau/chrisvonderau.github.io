"""MakeHuman (MPFB2) cast builder: spec -> clothed, rigged, decimated GLB with recoloured textures.
usage: XDG_CONFIG_HOME=... $BPY -u mh_cast.py SPEC.json OUT.glb < /dev/null"""
import bpy, sys, os, json, importlib, traceback, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from texops import apply_ops
from PIL import Image
def dyn(p,k):
    for m in list(sys.modules):
        if m.endswith(p): return getattr(importlib.import_module(m),k)
    raise ValueError(p)
code=1
try:
    spec=json.load(open(sys.argv[1])); out=sys.argv[2]; tmp=os.path.splitext(out)[0]+'_tex'; os.makedirs(tmp,exist_ok=True); TEX=spec.get('tex',1024)
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
    HS=dyn('mpfb.services.humanservice','HumanService'); AS=dyn('mpfb.services.assetservice','AssetService')
    ES=dyn('mpfb.services.exportservice','ExportService'); OS=dyn('mpfb.services.objectservice','ObjectService'); TS=dyn('mpfb.services.targetservice','TargetService')
    macro=TS.get_default_macro_info_dict()
    for k,v in spec.get('macro',{}).items():
        if k=='race': macro['race'].update(v)
        else: macro[k]=v
    base=HS.create_human(scale=0.1, macro_detail_dict=macro)
    def find(name,sub):
        p=AS.find_asset_absolute_path(name, asset_subdir=sub)
        if p is None: raise RuntimeError(f'asset not found: {sub}/{name}')
        return p
    HS.set_character_skin(find(spec['skin'],'skins'), base, skin_type='GAMEENGINE')
    HS.add_builtin_rig(base, spec.get('rig','mixamo'))
    std=[('eyes','low-poly.mhclo','Eyes'),('eyebrows',spec.get('brows','eyebrow001.mhclo'),'Eyebrows')]
    if spec.get('hair'): std.append(('hair',spec['hair'],'Hair'))
    for c in spec.get('clothes',[]): std.append(('clothes',c,'Clothes'))
    for sub,fname,typ in std: HS.add_mhclo_asset(find(fname,sub), base, asset_type=typ, material_type='GAMEENGINE')
    root=ES.create_character_copy(base, name_suffix='_export'); eb=OS.find_object_of_type_amongst_nearest_relatives(root,'Basemesh')
    ES.bake_modifiers_remove_helpers(eb, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=True)
    kids=[root]+list(OS.get_list_of_children(root)); arm=[o for o in kids if o.type=='ARMATURE'][0]; meshes=[o for o in kids if o.type=='MESH']
    for o in meshes:
        if o.data.shape_keys:
            bpy.context.view_layer.objects.active=o; bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
        for m in [m for m in o.modifiers if m.type=='SUBSURF']: o.modifiers.remove(m)
    height=max((o.matrix_world@v.co).z for o in meshes for v in o.data.vertices)
    hc=lambda tag: print('headcount',tag,sum(1 for v in eb.data.vertices if (eb.matrix_world@v.co).z>0.84*height),len(eb.data.polygons))
    hc('after bake')
    # ---- delete body geometry that sits under clothing (MPFB only masks it for some assets)
    import bmesh
    from mathutils.bvhtree import BVHTree
    body=[o for o in meshes if o is eb][0]; dg=bpy.context.evaluated_depsgraph_get()
    cl=[o for o in meshes if o is not body and not any(x in o.name.lower() for x in ('low-poly','eyebrow','eyelash','hair','short0','long0','bob0','braid','afro','ponytail','beard','moustache','helmet','hat','fedora','cap'))]
    trees=[]
    for o in cl:
        bm=bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world); trees.append(BVHTree.FromBMesh(bm)); bm.free()
    bm=bmesh.new(); bm.from_mesh(body.data); bm.transform(body.matrix_world); bm.normal_update()
    cd=spec.get('cover_dist',0.06); lcd=spec.get('leg_cover_dist',cd); kill=[]
    for v in bm.verts:
        if v.co.z>spec.get('neck_limit',0.80)*height: continue
        d=lcd if (v.co.z<0.56*height and abs(v.co.x)<0.3) else cd
        for t in trees:
            hit=t.ray_cast(v.co+v.normal*0.0005, v.normal, d); near=t.find_nearest(v.co)
            hit2=t.ray_cast(v.co-v.normal*0.0005, -v.normal, 0.03)
            if hit[0] is not None or hit2[0] is not None or (near[3] is not None and near[3]<spec.get('near_dist',0.028)): kill.append(v); break
    import collections
    print('covered kill by band (z/height*10):',sorted(collections.Counter(int(v.co.z/height*10) for v in kill).items()),'trees',[o.name for o in cl])
    zz=[v for v in bm.verts if 0.30*height<v.co.z<0.80*height and abs(v.co.x)<0.2]
    ds=sorted(min((t.find_nearest(v.co)[3] or 9) for t in trees) for v in zz) if trees and zz else []
    print('covered dbg: clothes',[o.name for o in cl],'zone',len(zz),'nearest dist pct',[round(ds[int(len(ds)*q)],3) for q in (0.1,0.5,0.9,0.99)] if ds else None,'killed',len(kill))
    if spec.get('force_zone',True): kill+=[v for v in bm.verts if 0.28*height<v.co.z<0.80*height and abs(v.co.x)<0.17*height*0.5+0.05]
    ks=set(kill); fk=[f for f in bm.faces if all(v in ks for v in f.verts)]
    bmesh.ops.delete(bm,geom=fk,context='FACES'); loose=[v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm,geom=loose,context='VERTS')
    bm.transform(body.matrix_world.inverted()); bm.to_mesh(body.data); bm.free(); print('covered body verts removed:',len(ks))
    hc('after cover')
    # ---- modesty guard: no bare body mesh between knees and collar bones (hands/forearms excluded)
    bad=0
    for v in body.data.vertices:
        w=body.matrix_world@v.co
        if 0.34*height<w.z<0.74*height and abs(w.x)<0.15: bad+=1
    print('body verts in torso/pelvis/thigh zone:',bad)
    if bad>spec.get('allow_bare',0): raise RuntimeError('MODESTY CHECK FAILED: outfit leaves the body exposed')
    # ---- decimate each piece to a triangle budget
    budget=spec.get('budget',{}); dflt={'body':5200,'hair':1500,'short0':1500,'long0':1500,'bob0':1500,'braid':1500,'afro':1500,'ponytail':1500,'boots':1300,'shoes':1300,'beard':700,'moustache':300}
    total=0
    for o in meshes:
        o.data.calc_loop_triangles(); n=len(o.data.loop_triangles); nm=o.name.lower()
        tgt=None
        for k,v in list(budget.items())+list(dflt.items()):
            if (k=='body' and o is body) or (k!='body' and k in nm): tgt=v; break
        if tgt is None: tgt=spec.get('piece_budget',2600) if not any(x in nm for x in ('low-poly','eyebrow','eyelash')) else n
        if o.data.shape_keys:
            bpy.context.view_layer.objects.active=o; bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
        if n>tgt*1.05:
            m=o.modifiers.new('deci','DECIMATE'); m.ratio=tgt/n; m.use_collapse_triangulate=True
            bpy.context.view_layer.objects.active=o
            for mm in [x.name for x in o.modifiers if x.type=='DECIMATE']: bpy.ops.object.modifier_apply(modifier=mm)
            o.data.calc_loop_triangles()
        total+=len(o.data.loop_triangles); print('piece',o.name,n,'->',len(o.data.loop_triangles))
    hc('after decimate')
    # ---- textures: recolour + downsize
    rec=spec.get('recolor',{})
    for img in bpy.data.images:
        if img.source!='FILE' or not img.filepath: continue
        fp=bpy.path.abspath(img.filepath); key=os.path.basename(fp).lower(); ops=None
        for k,v in rec.items():
            if k.lower() in fp.lower(): ops=v
        try: im=Image.open(fp)
        except Exception: continue
        alpha=im.getchannel('A') if im.mode in('RGBA','LA') else None
        a=np.asarray(im.convert('RGB'),dtype=np.float32)/255.0
        if ops:
            W_,H_=im.size
            for op,p in ops:
                for kk in ('fbox','fboxes'):
                    if kk in p:
                        bx=[p[kk]] if kk=='fbox' else p[kk]; bx=[[int(b[0]*W_),int(b[1]*H_),int(b[2]*W_),int(b[3]*H_)] for b in bx]
                        if kk=='fbox': p['box']=bx[0]
                        else: p['boxes']=bx
                if 'fto' in p: p['to']=[int(p['fto'][0]*W_),int(p['fto'][1]*H_)]
                if 'fc' in p: p['c']=[int(p['fc'][0]*W_),int(p['fc'][1]*H_),int(p['fc'][2]*W_)]
            a=apply_ops(a.copy(),ops); print('recoloured',key)
        o=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
        if alpha is not None: o.putalpha(alpha)
        s=min(1.0,TEX/max(o.size)); o=o.resize((max(1,int(o.width*s)),max(1,int(o.height*s))),Image.LANCZOS)
        np_=os.path.join(tmp,os.path.splitext(key)[0]+'.png'); o.save(np_); cs=img.colorspace_settings.name; img.filepath=np_; img.reload(); img.colorspace_settings.name=cs
    for o in meshes:
        for sl in o.material_slots:
            if sl.material: sl.material.name=spec['id']+'_'+sl.material.name.split('.')[-1] if '.' in sl.material.name else spec['id']+'_'+sl.material.name
    # ---- normalise: same local hip height for every character (so one clip library fits all), then scale to the wanted stature
    HREF=1.061; bpy.context.view_layer.update()
    hb=arm.data.bones.get('mixamorig:Hips'); hh=(arm.matrix_world@hb.head_local).z; k=HREF/hh
    bpy.ops.object.select_all(action='DESELECT')
    for c in kids: c.select_set(True)
    bpy.context.view_layer.objects.active=arm; arm.scale=[x*k for x in arm.scale]; bpy.context.view_layer.update()
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    th=spec.get('target_height'); s2=(th/(height*k)) if th else 1.0/k
    arm.scale=(s2,s2,s2); bpy.context.view_layer.update()
    print('normalised: hip',round(hh,3),'k',round(k,3),'final scale',round(s2,3),'world height',round(height*k*s2,3))
    bpy.ops.object.select_all(action='DESELECT')
    for c in kids: c.select_set(True)
    bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='AUTO', export_animations=False, export_yup=True)
    print('OK',out,os.path.getsize(out),'tris',total,'height',round(height,3)); code=0
except Exception: traceback.print_exc()
finally:
    sys.stdout.flush(); os._exit(code)
