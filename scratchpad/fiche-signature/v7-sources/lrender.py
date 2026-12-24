import bpy,sys,math,numpy as np,os,json
from mathutils import Vector
sys.path.insert(0,'/home/claude/v7');import liq
frames=eval(sys.argv[1]);res=int(sys.argv[2]);spp=int(sys.argv[3]);out=sys.argv[4]
W=np.load('waves.npy')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles
C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=.06;C.adaptive_min_samples=6;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=5;C.transmission_bounces=4;C.diffuse_bounces=2;C.glossy_bounces=3;C.caustics_reflective=False;C.caustics_refractive=False
S.render.resolution_x=S.render.resolution_y=res;S.view_settings.view_transform='Standard';S.render.use_persistent_data=True;S.render.image_settings.file_format='PNG'
S.render.use_motion_blur=False
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(n,col,rough,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
GEL=mat('gel','#fb9f9b',.07,Coat_Weight=1,Coat_Roughness=.015,Subsurface_Weight=1,Subsurface_Radius=(1,.38,.32),Subsurface_Scale=.085,IOR=1.4,Emission_Strength=.30)
# couleur : la vraie photo de texture, projetee du dessus, pour la flaque ; corail pour le reste
from PIL import Image as PI
from scipy.ndimage import gaussian_filter as gf
ph=PI.open('/home/claude/ona-/goutte-peptides.webp').convert('RGBA');a=np.asarray(ph).astype(float);al=a[...,3:]/255
rgb=a[...,:3]
def bl(x,r):return np.stack([gf(x[...,i],r) for i in range(x.shape[2])],-1)
lo=bl(rgb*al,26)/np.maximum(bl(al,26),1e-3);lo=lo*.52+np.array([250,138,134])*.48;hi=np.clip(rgb-bl(rgb*al,5)/np.maximum(bl(al,5),1e-3),-60,34)*(al>.9)
tx=np.clip(lo*np.array([1.0,.93,.93])+hi*.9,0,255).astype(np.uint8);PI.fromarray(tx).save('/home/claude/v7/tex.png')
nt=GEL.node_tree;N_=nt.nodes;Lk=nt.links;im=N_.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/claude/v7/tex.png');im.extension='EXTEND'
ge=N_.new('ShaderNodeNewGeometry');sp=N_.new('ShaderNodeSeparateXYZ');cb=N_.new('ShaderNodeCombineXYZ');Lk.new(ge.outputs['Position'],sp.inputs[0])
for ax in 'XY':
    m=N_.new('ShaderNodeMath');m.operation='MULTIPLY_ADD';m.inputs[1].default_value=1/2.9;m.inputs[2].default_value=.5;Lk.new(sp.outputs[ax],m.inputs[0]);Lk.new(m.outputs[0],cb.inputs[ax])
Lk.new(cb.outputs[0],im.inputs[0]);mr=N_.new('ShaderNodeMapRange');mr.inputs[1].default_value=.12;mr.inputs[2].default_value=.26;Lk.new(sp.outputs['Z'],mr.inputs[0])
mx=N_.new('ShaderNodeMix');mx.data_type='RGBA'
mx.inputs[7].default_value=lin('#fb9b96');Lk.new(mr.outputs[0],mx.inputs[0]);Lk.new(im.outputs[0],mx.inputs[6])
b=N_['Principled BSDF'];Lk.new(mx.outputs[2],b.inputs['Base Color']);Lk.new(mx.outputs[2],b.inputs['Emission Color'])
FL=mat('fl','#5a1631',.13,Coat_Weight=.5,Coat_Roughness=.08)
bpy.ops.mesh.primitive_plane_add(size=60);FO=bpy.context.object;FO.data.materials.append(FL)
sc=[x for x in (lambda d:d['products'] if isinstance(d,dict) else d)(json.load(open('/home/claude/ona-/products.json'))) if x['id']=='serum-anti-age-peptides'][0]['science']
PE=[]
for s in sc:
    x=(s['x']/100-.5)*2.9;z=-(s['y']/100-.5)*2.9
    m=mat('p',s['c'],.12,Metallic=.0,Coat_Weight=1,Transmission_Weight=.45,IOR=1.45,Emission_Color=lin(s['c']),Emission_Strength=.5)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.074);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);PE.append((o,x,z))
def area(loc,to,sx,sy,e,col='#ffffff'):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=lin(col)[:3];o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-2.6,3.4,3.0),(0,0,.1),2.4,1.0,150,'#fff4ee')   # contre-jour : lisere et transparence
area((2.9,1.6,3.4),(0,0,.2),.8,2.2,75,'#ffe6df')
area((-3.2,-2.4,2.6),(0,0,.2),1.2,1.6,38,'#ffd9dd')
area((0,-.4,5),(0,0,0),1.2,1.2,26,'#ffffff')
for o in list(S.objects):
    if o.type=='LIGHT':
        rc=bpy.data.collections.new('r_'+o.name);o.light_linking.receiver_collection=rc;rc.objects.link(FO);rc.collection_objects[0].light_linking.link_state='EXCLUDE'
sp_=area((0,1.2,4.6),(0,.1,0),1.6,1.6,85,'#ff8fa6');sp_.visible_glossy=False   # halo rose sur le sol
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#5a1832');w.node_tree.nodes['Background'].inputs[1].default_value=.34
cam=bpy.data.cameras.new('c');cam.lens=60;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);el=math.radians(43);dist=4.95;tg=Vector((.03,-.03,.44))
co.location=tg+Vector((0,-dist*math.cos(el),dist*math.sin(el)));co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler();S.camera=co
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view as wc
g=lambda v:int(round((v+liq.ext)/(2*liq.ext)*(liq.G-1)))
P2=[]
for o,x,z in PE:
    a=wc(S,co,Vector((x,z,.13)));P2.append([round(a.x*100,2),round((1-a.y)*100,2)])
json.dump(P2,open('pins.json','w'));print('pins',P2)
ob=None
for f in frames:
    fn=f'{out}/{f:03d}.png'
    if os.path.exists(fn):continue
    P,F=liq.mesh(f,W);P=P[:,[0,1,2]]
    me=bpy.data.meshes.new('m');me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype(np.float32).ravel())
    n=len(F);me.loops.add(n*3);me.loops.foreach_set('vertex_index',F[:,::-1].astype(np.int32).ravel());me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(0,n*3,3,dtype=np.int32))
    me.update();me.validate();me.polygons.foreach_set('use_smooth',np.ones(n,bool));me.materials.append(GEL)
    if ob:old=ob.data;ob.data=me;bpy.data.meshes.remove(old)
    else:ob=bpy.data.objects.new('liq',me);S.collection.objects.link(ob)
    for o,x,z in PE:o.location=(x,z,.100+W[f][g(z),g(x)]*1.0)
    S.render.filepath=fn;bpy.ops.render.render(write_still=True)
