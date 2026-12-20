"""Headless animation retargeting with bpy (world-space rotation transfer + scaled hip motion).
usage: python retarget.py TARGET.(glb|fbx) SOURCE.(glb|fbx|bvh) OUT.glb [Clip1,Clip2,...|ALL] [--inplace] [--keep-existing]
Works between any two humanoid rigs whose bones are named like one of the RIGS below (add a row for a new rig).
The source file's REST pose and the target's rest pose should both be roughly T/A-pose; limb directions are aligned automatically."""
import bpy, sys, os, traceback
from mathutils import Matrix, Vector, Quaternion
KEYS=['hips','spine','chest','upperchest','neck','head']+[k+s for s in 'LR' for k in ('shoulder','upperarm','forearm','hand','thigh','shin','foot','toe')]
def lr(fmt): return lambda s: fmt.format(s=s, side={'L':'Left','R':'Right'}[s])
RIGS={
 'ual/rigify':  dict(hips='DEF-hips',spine='DEF-spine.001',chest='DEF-spine.002',upperchest='DEF-spine.003',neck='DEF-neck',head='DEF-head',
                shoulder='DEF-shoulder.{s}',upperarm='DEF-upper_arm.{s}',forearm='DEF-forearm.{s}',hand='DEF-hand.{s}',thigh='DEF-thigh.{s}',shin='DEF-shin.{s}',foot='DEF-foot.{s}',toe='DEF-toe.{s}'),
 'rocketbox':   dict(hips='Bip01 Pelvis',spine='Bip01 Spine',chest='Bip01 Spine1',upperchest='Bip01 Spine2',neck='Bip01 Neck',head='Bip01 Head',
                shoulder='Bip01 {s} Clavicle',upperarm='Bip01 {s} UpperArm',forearm='Bip01 {s} Forearm',hand='Bip01 {s} Hand',thigh='Bip01 {s} Thigh',shin='Bip01 {s} Calf',foot='Bip01 {s} Foot',toe='Bip01 {s} Toe0'),
 'mixamo':      dict(hips='mixamorig:Hips',spine='mixamorig:Spine',chest='mixamorig:Spine1',upperchest='mixamorig:Spine2',neck='mixamorig:Neck',head='mixamorig:Head',
                shoulder='mixamorig:{side}Shoulder',upperarm='mixamorig:{side}Arm',forearm='mixamorig:{side}ForeArm',hand='mixamorig:{side}Hand',thigh='mixamorig:{side}UpLeg',shin='mixamorig:{side}Leg',foot='mixamorig:{side}Foot',toe='mixamorig:{side}ToeBase'),
 'cmu-bvh':     dict(hips='Hips',spine='LowerBack',chest='Spine',upperchest='Spine1',neck='Neck',head='Head',
                shoulder='{side}Shoulder',upperarm='{side}Arm',forearm='{side}ForeArm',hand='{side}Hand',thigh='{side}UpLeg',shin='{side}Leg',foot='{side}Foot',toe='{side}ToeBase'),
 'ual2/unreal': dict(hips='pelvis',spine='spine_01',chest='spine_02',upperchest='spine_03',neck='neck_01',head='Head',
                shoulder='clavicle_{sl}',upperarm='upperarm_{sl}',forearm='lowerarm_{sl}',hand='hand_{sl}',thigh='thigh_{sl}',shin='calf_{sl}',foot='foot_{sl}',toe='ball_{sl}'),
 'quaternius-modular': dict(hips='Hips',spine='Abdomen',chest='Torso',neck='Neck',head='Head',
                shoulder='Shoulder.{s}',upperarm='UpperArm.{s}',forearm='LowerArm.{s}',hand='Hand.{s}',thigh='UpperLeg.{s}',shin='LowerLeg.{s}',foot='Foot.{s}',toe='Toes.{s}'),
}
CHILD={'shoulder':'upperarm','upperarm':'forearm','forearm':'hand','thigh':'shin','shin':'foot','foot':'toe'}
def expand(rig):
    m={}
    for k,v in rig.items():
        if '{' in v:
            for s in 'LR': m[k+s]=v.format(s=s,sl=s.lower(),side={'L':'Left','R':'Right'}[s])
        else: m[k]=v
    return m
def detect(arm):
    names={b.name for b in arm.data.bones}; best=None
    for rn,r in RIGS.items():
        m={k:v for k,v in expand(r).items() if v in names}
        if best is None or len(m)>len(best[1]): best=(rn,m)
    return best
def load(path):
    before=set(bpy.data.objects); ext=path.lower().rsplit('.',1)[-1]
    if ext in('glb','gltf'): bpy.ops.import_scene.gltf(filepath=path)
    elif ext=='fbx': bpy.ops.import_scene.fbx(filepath=path)
    elif ext=='bvh': bpy.ops.import_anim.bvh(filepath=path, rotate_mode='NATIVE', global_scale=0.01*2.54*2.2)  # CMU units -> ~metres
    new=[o for o in bpy.data.objects if o not in before]
    arms=[o for o in new if o.type=='ARMATURE']
    return max(arms,key=lambda a:len(a.data.bones)), new
def set_action(obj,act):
    if not obj.animation_data: obj.animation_data_create()
    obj.animation_data.action=act
    if act is not None and hasattr(obj.animation_data,'action_slot') and getattr(act,'slots',None):
        try: obj.animation_data.action_slot=act.slots[0]
        except Exception: pass
code=1
try:
    a=[x for x in sys.argv[1:] if not x.startswith('--')]; flags=[x for x in sys.argv[1:] if x.startswith('--')]
    tpath,spath,out=a[0],a[1],a[2]; want=a[3] if len(a)>3 else 'ALL'
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    tgt,_=load(tpath)
    if '--keep-existing' not in flags:
        for act in list(bpy.data.actions): bpy.data.actions.remove(act)
        if tgt.animation_data:
            for t in list(tgt.animation_data.nla_tracks): tgt.animation_data.nla_tracks.remove(t)
    pre=set(bpy.data.actions)
    src,srcobjs=load(spath)
    def bone_curves(a):
        try: fc=list(a.fcurves)
        except Exception: fc=[c for l in a.layers for st in l.strips for cb in st.channelbags for c in cb.fcurves]
        return sum(1 for c in fc if c.data_path.startswith('pose.bones'))
    clips=[x for x in bpy.data.actions if x not in pre and bone_curves(x)>10]
    stem=os.path.splitext(os.path.basename(spath))[0]
    if len(clips)==1 and ('Take 001' in clips[0].name or clips[0].name.startswith('Armature')): clips[0].name=stem.replace('.max','')
    if want!='ALL': clips=[c for c in clips if c.name in want.split(',')]
    import json
    opt={f.split('=',1)[0]:f.split('=',1)[1] for f in flags if '=' in f}
    cmap=json.load(open(opt['--map'])) if '--map' in opt else None
    if cmap: clips=[c for c in clips if c.name in cmap]
    inplace_set=set(opt.get('--inplace-list','').split(','))
    tr,tm=detect(tgt); sr,sm=detect(src); keys=[k for k in KEYS if k in tm and k in sm]
    print('target rig',tr,len(tm),'| source rig',sr,len(sm),'| mapped',len(keys),'| clips',len(clips))
    set_action(src,None); set_action(tgt,None)
    for arm in (src,tgt):
        arm.data.pose_position='REST'
    bpy.context.view_layer.update()
    wq=lambda arm,n:(arm.matrix_world@arm.data.bones[n].matrix_local).to_quaternion()
    wh=lambda arm,n: arm.matrix_world@arm.data.bones[n].head_local
    empties={}; AL={}
    for k in keys:
        A=Quaternion()
        base=k[:-1] if k[-1] in 'LR' and k[:-1] in CHILD else None
        if base:
            ck=CHILD[base]+k[-1]
            if ck in tm and ck in sm:
                ds=(wh(src,sm[ck])-wh(src,sm[k])); dt=(wh(tgt,tm[ck])-wh(tgt,tm[k]))
                if ds.length>1e-6 and dt.length>1e-6: A=dt.normalized().rotation_difference(ds.normalized())
        AL[k]=A
        if k[:-1] in ('hand','toe'):                       # leaf bones follow their parent's limb alignment
            A=AL.get({'hand':'forearm','toe':'foot'}[k[:-1]]+k[-1],A)
        tal=A@wq(tgt,tm[k])
        e=bpy.data.objects.new('rt_'+k,None); sc.collection.objects.link(e)
        e.parent=src; e.parent_type='BONE'; e.parent_bone=sm[k]
        bpy.context.view_layer.update()
        e.matrix_world=Matrix.Translation(wh(src,sm[k]))@tal.to_matrix().to_4x4()
        empties[k]=e
    bpy.context.view_layer.update()
    s_hip0=wh(src,sm['hips']).copy(); t_hip0=wh(tgt,tm['hips']).copy()
    up=2
    leg=lambda arm,m: sum((wh(arm,m[a+s])-wh(arm,m[b+s])).length for s in 'LR' for a,b in (('thigh','shin'),('shin','foot')))
    scale=leg(tgt,tm)/leg(src,sm) if all(k+s in tm and k+s in sm for s in 'LR' for k in ('thigh','shin','foot')) else 1.0
    floor=lambda arm,m: min(wh(arm,m[k+s])[up] for s in 'LR' for k in ('foot','toe') if k+s in m)
    s_h=s_hip0[up]-floor(src,sm); bvh_like=abs(s_hip0[up])<0.2*abs(s_h)
    print('hip scale',round(scale,4),'source hip height',round(s_h,3),'bvh_like',bvh_like)
    H=bpy.data.objects.new('rt_hiploc',None); sc.collection.objects.link(H)
    for arm in (src,tgt): arm.data.pose_position='POSE'
    for k in keys:
        c=tgt.pose.bones[tm[k]].constraints.new('COPY_ROTATION'); c.name='rt'; c.target=empties[k]; c.owner_space='WORLD'; c.target_space='WORLD'
    c=tgt.pose.bones[tm['hips']].constraints.new('COPY_LOCATION'); c.name='rt'; c.target=H; c.owner_space='WORLD'; c.target_space='WORLD'
    bpy.context.view_layer.objects.active=tgt
    for o in bpy.data.objects: o.select_set(o is tgt)
    done=[]
    for clip in clips:
        set_action(src,clip); f0,f1=int(round(clip.frame_range[0])),int(round(clip.frame_range[1]))
        set_action(H,None); H.animation_data_clear()
        origin=None
        for f in range(f0,f1+1):
            sc.frame_set(f)
            p=src.matrix_world@src.pose.bones[sm['hips']].head
            if origin is None: origin=p.copy()
            # sources whose rest hips sit at the origin (BVH) animate in absolute floor coordinates
            d=Vector((p[0]-origin[0],p[1]-origin[1],p[2]-s_h))*scale if bvh_like else (p-s_hip0)*scale
            if '--inplace' in flags or (cmap or {}).get(clip.name,clip.name) in inplace_set: d[0]=0; d[1]=0
            H.location=t_hip0+d; H.keyframe_insert('location',frame=f)
        set_action(tgt,None)
        bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.select_all(action='DESELECT')
        for k in keys:
            b=tgt.data.bones[tm[k]]; b.select=True
        bpy.ops.nla.bake(frame_start=f0,frame_end=f1,step=1,only_selected=True,visual_keying=True,clear_constraints=False,use_current_action=False,bake_types={'POSE'})
        bpy.ops.object.mode_set(mode='OBJECT')
        new=tgt.animation_data.action; nm=clip.name; clip.name='src_'+nm; nm=(cmap or {}).get(nm,nm); new.name=nm; new.use_fake_user=True; done.append(new)
        set_action(tgt,None)
    for pb in tgt.pose.bones:
        for c in [c for c in pb.constraints if c.name=='rt']: pb.constraints.remove(c)
    for o in srcobjs+list(empties.values())+[H]:
        try: bpy.data.objects.remove(o)
        except Exception: pass
    for act in list(bpy.data.actions):
        if act.name.startswith('src_') or act not in done and '--keep-existing' not in flags: bpy.data.actions.remove(act)
    for act in done:
        t=tgt.animation_data.nla_tracks.new(); t.name=act.name; t.strips.new(act.name,int(act.frame_range[0]),act)
    if '--keep-existing' in flags:
        have={t.name for t in tgt.animation_data.nla_tracks}
        for act in bpy.data.actions:
            if act not in done and act.name not in have and not act.name.startswith('src_'):
                t=tgt.animation_data.nla_tracks.new(); t.name=act.name; t.strips.new(act.name,int(act.frame_range[0]),act)
    if '--anim-only' in flags:
        for o in list(bpy.data.objects):
            if o is not tgt: bpy.data.objects.remove(o)
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85,export_animations=True,
        export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_optimize_animation_size=True,export_yup=True)
    print('OK',out,os.path.getsize(out),'clips',[x.name for x in done]); code=0
except Exception: traceback.print_exc()
finally:
    sys.stdout.flush(); os._exit(code)
