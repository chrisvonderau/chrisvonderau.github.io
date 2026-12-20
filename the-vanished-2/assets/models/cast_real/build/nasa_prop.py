"""Join + decimate + re-material an untextured NASA model. usage: nasa_prop.py IN.glb OUT.glb TARGET_TRIS BASE_DIAMETER_M"""
import bpy, sys, math
from mathutils import Vector
src,out,tgt,diam=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
ms=[o for o in bpy.data.objects if o.type=='MESH']
for o in bpy.data.objects: o.select_set(o in ms)
bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for x in list(bpy.data.objects):
    if x is not o: bpy.data.objects.remove(x)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.0005); bpy.ops.object.mode_set(mode='OBJECT')
o.data.calc_loop_triangles(); n=len(o.data.loop_triangles)
m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,tgt/n); bpy.ops.object.modifier_apply(modifier='d')
vs=[o.matrix_world@v.co for v in o.data.vertices]; mn=Vector((min(v.x for v in vs),min(v.y for v in vs),min(v.z for v in vs))); mx=Vector((max(v.x for v in vs),max(v.y for v in vs),max(v.z for v in vs)))
s=diam/max(mx.x-mn.x,mx.y-mn.y); c=(mn+mx)/2
for v in o.data.vertices: v.co=Vector(((v.co.x-c.x)*s,(v.co.y-c.y)*s,(v.co.z-mn.z)*s))
# three plain PBR materials chosen by the original slot index (no textures, no markings)
pal=[((0.10,0.10,0.11),0.85,0.42),((0.42,0.43,0.45),0.9,0.35),((0.55,0.12,0.08),0.2,0.6),((0.75,0.76,0.78),0.95,0.3)]
for i,sl in enumerate(o.material_slots):
    mt=bpy.data.materials.new(f'capsule_{i%4}') if f'capsule_{i%4}' not in bpy.data.materials else bpy.data.materials[f'capsule_{i%4}']
    mt.use_nodes=True; b=mt.node_tree.nodes['Principled BSDF']; col,met,ro=pal[i%4]; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=met; b.inputs['Roughness'].default_value=ro; sl.material=mt
bpy.ops.object.shade_smooth(); o.name='mercury_capsule'
o.data.calc_loop_triangles(); print('tris',n,'->',len(o.data.loop_triangles),'size',[round((mx[i]-mn[i])*s,2) for i in range(3)])
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False)
