import bpy,sys,math,numpy as np,os
from mathutils import Vector
sys.path.insert(0,'/home/claude/v8');import geo
mode=sys.argv[1];frames=eval(sys.argv[2]);res=int(sys.argv[3]);spp=int(sys.argv[4]);out=sys.argv[5];os.makedirs(out,exist_ok=True)
M=geo.MODES[mode]()
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles
C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=.06;C.adaptive_min_samples=6;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE'
C.max_bounces=7;C.transmission_bounces=6;C.diffuse_bounces=2;C.glossy_bounces=3;C.caustics_reflective=False;C.caustics_refractive=False
S.render.resolution_x=S.render.resolution_y=res;S.view_settings.view_transform='Standard';S.render.use_persistent_data=True;S.render.image_settings.file_format='PNG'
def mat(n,col,rough,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
if mode=='creme':GEL=mat('g',(.80,.80,.80),.24,Coat_Weight=.7,Coat_Roughness=.10,Subsurface_Weight=1,Subsurface_Radius=(1,.9,.85),Subsurface_Scale=.06)
elif mode=='patch':GEL=mat('g',(.78,.78,.78),.09,Coat_Weight=1,Coat_Roughness=.03,Transmission_Weight=.42,IOR=1.36,Subsurface_Weight=1,Subsurface_Radius=(1,1,1),Subsurface_Scale=.12)
else:GEL=mat('g',(1,1,1),.015,Transmission_Weight=1,IOR=1.36,Coat_Weight=.6,Coat_Roughness=.01)
FL=mat('fl',(.030,.030,.030),.13,Coat_Weight=.5,Coat_Roughness=.08)
bpy.ops.mesh.primitive_plane_add(size=60);FO=bpy.context.object;FO.data.materials.append(FL)
def area(loc,to,sx,sy,e):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
k=1.0 if mode in('clair','brume') else .62
area((-2.6,3.4,3.0),(0,0,.1),2.4,1.0,150*k);area((2.9,1.6,3.4),(0,0,.2),.8,2.2,75*k);area((-3.2,-2.4,2.6),(0,0,.2),1.2,1.6,38*k);area((0,-.4,5),(0,0,0),1.2,1.2,26*k)
for o in list(S.objects):
    if o.type=='LIGHT':
        rc=bpy.data.collections.new('r_'+o.name);o.light_linking.receiver_collection=rc;rc.objects.link(FO);rc.collection_objects[0].light_linking.link_state='EXCLUDE'
sp_=area((0,1.0,4.6),(0,.1,0),1.9,1.9,150 if mode in('clair','brume') else 70);sp_.visible_glossy=False
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.35,.35,1);w.node_tree.nodes['Background'].inputs[1].default_value=.34
# bulles d'air dans le gel limpide
if mode=='clair':
    import liq;g=np.random.default_rng(3);n=0;BM=mat('b',(1,1,1),.0,Transmission_Weight=1,IOR=.74)
    while n<46:
        x,z=g.uniform(-1.3,1.3,2);iz=int(round((z+liq.ext)/(2*liq.ext)*(liq.G-1)));ix=int(round((x+liq.ext)/(2*liq.ext)*(liq.G-1)))
        if liq.sd[iz,ix]>-.17 or np.hypot(x-liq.C0[0],z-liq.C0[1])<.34:continue
        r=.008+.026*g.random()**2.4;bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,radius=r,location=(x,z,.022+r+g.random()*.028));bpy.ops.object.shade_smooth();bpy.context.object.data.materials.append(BM);n+=1
cam=bpy.data.cameras.new('c');cam.lens=60;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);el=math.radians({'creme':40,'patch':60}.get(mode,43));dist=4.95;tg=Vector((.03,-.03,{'patch':.30,'creme':.44}.get(mode,.44)))
co.location=tg+Vector((0,-dist*math.cos(el),dist*math.sin(el)));co.rotation_euler=(tg-co.location).to_track_quat('-Z','Y').to_euler();S.camera=co
ob=None
for f in frames:
    fn=f'{out}/{f:03d}.png'
    if os.path.exists(fn):continue
    P,F=M.mesh(f)
    me=bpy.data.meshes.new('m');me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype(np.float32).ravel());n=len(F);me.loops.add(n*3)
    me.loops.foreach_set('vertex_index',(F[:,::-1] if mode!='brume' else F).astype(np.int32).ravel());me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(0,n*3,3,dtype=np.int32))
    me.update();me.validate();me.polygons.foreach_set('use_smooth',np.ones(n,bool));me.materials.append(GEL)
    if ob:old=ob.data;ob.data=me;bpy.data.meshes.remove(old)
    else:ob=bpy.data.objects.new('liq',me);S.collection.objects.link(ob)
    S.render.film_transparent=False;FO.hide_render=False;C.samples=spp;C.use_denoising=True;S.render.image_settings.color_mode='RGB';S.render.filepath=fn;bpy.ops.render.render(write_still=True)
    # masque de la matière seule (alpha), pour la recolorer soin par soin
    S.render.film_transparent=True;FO.hide_render=True;C.samples=4;C.use_denoising=False;b=C.max_bounces;C.max_bounces=0;S.render.image_settings.color_mode='RGBA';tb=C.film_transparent_glass;C.film_transparent_glass=False
    S.render.filepath=f'{out}/m{f:03d}.png';bpy.ops.render.render(write_still=True);C.max_bounces=b
