"""Keep rotation tracks + hips translation only. usage: anim_strip.py IN.glb OUT.glb HIPS_NODE_NAME"""
import sys, json, struct
src,out,hips=sys.argv[1:4]
b=open(src,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); rest=b[20+jl:]
n=0
NAMES='ClimbUp Consume CrouchIdle CrouchWalk Dance Death Drive HitChest HitHead Hook Idle IdleFoldArms IdleLantern IdleTorch Interact JumpLand JumpLoop JumpStart Knockback No OpenChest OverhandThrow PickUp PistolIdle PistolReload PistolShoot PunchCross PunchJab Push RadioTalk Repair Roll Run ShieldBash ShieldIdle SitIdle SitTalk Sprint SwordAttack SwordBlock SwordCombo SwordIdle SwordSlashA SwordSlashB Talk Throw WakeUp Walk WalkCarry WalkFormal Yes ZombieAttack ZombieIdle ZombieWalk'.split()
seen=set(); keepa=[]
for a in j.get('animations',[]):
    if a.get('name') in NAMES and a['name'] not in seen: seen.add(a['name']); keepa.append(a)
keepa.sort(key=lambda a:a['name']); j['animations']=keepa; print('missing',[x for x in NAMES if x not in seen])
for a in j.get('animations',[]):
    keep=[]
    for ch in a['channels']:
        nm=j['nodes'][ch['target']['node']].get('name'); p=ch['target']['path']
        if p=='rotation' or (p=='translation' and nm==hips): keep.append(ch)
        else: n+=1
    a['channels']=keep
# start every clip at t=0 (Blender's NLA export leaves the first key at one frame)
import array
rest=bytearray(rest); bstart=8; done=set()
for an in j.get('animations',[]):
    for sm in an['samplers']:
        ai=sm['input']
        if ai in done: continue
        done.add(ai); acc=j['accessors'][ai]; t0=acc['min'][0]
        if abs(t0)<1e-6: continue
        bv=j['bufferViews'][acc['bufferView']]; off=bstart+bv.get('byteOffset',0)+acc.get('byteOffset',0); n=acc['count']
        vals=array.array('f'); vals.frombytes(bytes(rest[off:off+4*n])); vals=array.array('f',[v-t0 for v in vals]); rest[off:off+4*n]=vals.tobytes()
        acc['min']=[0.0]; acc['max']=[acc['max'][0]-t0]
rest=bytes(rest)
j.pop('meshes',None); j.pop('skins',None); j.pop('materials',None); j.pop('textures',None); j.pop('images',None)
for nd in j['nodes']: nd.pop('mesh',None); nd.pop('skin',None)
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
open(out,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(js)+len(rest))+struct.pack('<II',len(js),0x4E4F534A)+js+rest); print('stripped',n,'channels; clips',len(j.get('animations',[])))
