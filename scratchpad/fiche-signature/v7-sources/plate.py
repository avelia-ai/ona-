import bpy,math,sys,os
sys.argv=sys.argv
mode=sys.argv[1]; res=int(sys.argv[2]); spp=int(sys.argv[3]); out=sys.argv[4]
if mode!='solo':res,spp=1100,36
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=.02
C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=8;C.caustics_reflective=False;C.caustics_refractive=False
S.render.resolution_x=S.render.resolution_y=res;S.view_settings.view_transform='Standard'
S.render.image_settings.file_format='PNG'
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(n,col,rough=.5,metal=0,coat=0,sss=0,emit=None,es=0,trans=0,spec=.5):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12;b.inputs['Specular IOR Level'].default_value=spec
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.25,.1,.08);b.inputs['Subsurface Scale'].default_value=.3
    if trans:b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=1.38
    if emit:b.inputs['Emission Color'].default_value=lin(emit);b.inputs['Emission Strength'].default_value=es
    return m
WALL=mat('wall','#f6cfd2',.62,sss=0);NICHE=mat('niche','#fbdcd8',.6);FLOOR=mat('floor','#f3c3c9',.24,coat=.45)
POD=mat('pod','#fbe0df',.3,coat=.6);GOLD=mat('gold','#f3c987',.24,1);CREAM=mat('cream','#fbe7df',.45,coat=.2)
def put(o,m):
    o.data.materials.clear();o.data.materials.append(m);return o
# ── mur percé d'une arche
def arch(w,h,z0,n=64):
    r=w/2;P=[(-r,z0)]
    for i in range(n+1):
        a=math.pi-math.pi*i/n;P.append((r*math.cos(a),h-r+r*math.sin(a)))
    P.append((r,z0));return P
def curve(name,polys,ext=0,bev=0,fill='BOTH',cyc=True):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='2D' if fill!='NONE' else '3D'
    for P in polys:
        s=cu.splines.new('POLY');s.points.add(len(P)-1)
        for p,q in zip(s.points,P):p.co=(q[0],q[1],0,1)
        s.use_cyclic_u=cyc
    if cu.dimensions=='2D':cu.fill_mode=fill
    cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=5
    o=bpy.data.objects.new(name,cu);S.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);return o
AW,AH=3.15,4.95
w=curve('wall',[[(-9,-1),(9,-1),(9,10),(-9,10)],arch(AW,AH,-1)],.34,.02);w.location=(0,1.6,0);put(w,WALL)
f=curve('frame',[arch(AW+.36,AH+.18,-1),arch(AW,AH,-1)],.06,.018);f.location=(0,1.2,0);put(f,CREAM)
for ww,hh,y,b in((AW+.40,AH+.20,1.15,.03),(AW-.02,AH-.01,1.13,.028)):
    g=curve('g',[arch(ww,hh,-1)],0,b,'NONE',False);g.location=(0,y,0);put(g,GOLD)
bpy.ops.mesh.primitive_plane_add(size=12,location=(0,2.35,3),rotation=(math.pi/2,0,0));put(bpy.context.object,NICHE)
bpy.ops.mesh.primitive_plane_add(size=30,location=(0,-8,0));put(bpy.context.object,FLOOR)
# ── podiums
def cyl(r,z0,z1,m,b=.045,y=0,x=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=z1-z0,location=(x,y,(z0+z1)/2));o=bpy.context.object
    md=o.modifiers.new('b','BEVEL');md.width=b;md.segments=5;md.limit_method='ANGLE';md.angle_limit=.9
    bpy.ops.object.shade_smooth();o.data.set_sharp_from_angle(angle=.7);return put(o,m)
def ring(r,z,b=.012,y=0,x=0):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=b,major_segments=200,location=(x,y,z));o=bpy.context.object;bpy.ops.object.shade_smooth();return put(o,GOLD)
cyl(1.92,0,.34,POD);ring(1.922,.07);cyl(1.22,.34,.62,POD);ring(1.222,.40)
TOP=.62
# ── flacons : volumes invisibles à l'image (ombres et reflets justes)
def proxy(x,y,z,h,col,r):
    m=mat('px','%s'%col,.3)
    for rr,a,b,mm in((r,0,.63,m),(r*.76,.63,.86,mat('wh','#ffffff',.3)),(r*.58,.86,1,mat('wh','#ffffff',.3))):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=rr,depth=h*(b-a),location=(x,y,z+.012+h*(a+b)/2));o=put(bpy.context.object,mm);o.visible_camera=False;o.visible_transmission=False
SETS={'solo':[(0,0,TOP,3.42,'#f0a49c',.59)],
'duo':[(-.42,0,TOP,3.12,'#f0a49c',.54),(.62,-.08,TOP,3.2,'#f4f4f8',.31)],
'routine':[(0,.05,TOP,3.12,'#f0a49c',.54),(-1.42,-.62,.34,2.86,'#f4f4f8',.28),(1.42,-.62,.34,2.3,'#f4f4f8',.45)]}
for a in SETS[mode]:proxy(*a)
# ── gouttes de sérum
GEL=mat('gel','#f7a49d',.05,coat=1,sss=.8,trans=.3)
def dropl(x,y,z,r,fl=.62):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=(x,y,z+r*fl*.62));o=bpy.context.object;o.scale=(1.05,1,fl);bpy.ops.object.shade_smooth();put(o,GEL)
D=[(1.55,-.9,.34,.17),(1.22,-1.25,.34,.08),(2.3,-1.75,0,.27),(2.78,-1.35,0,.12),(-2.42,-1.7,0,.16)]
if mode!='solo':D=D[2:]
for d in D:dropl(*d)
# ── lumière
def area(loc,rot,sz,e,col='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=lin(col)[:3];l.size=sz
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=loc
    from mathutils import Vector
    o.rotation_euler=(Vector(rot)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-5.5,-6,6.5),(0,0,1.8),3.6,620,'#fff6f0')
area((6,-5,3.5),(0,0,1.6),4.5,260,'#ffeeec')
area((0,1.7,5.6),(0,2.2,1.5),2.2,75,'#fff3e6',.5)           # lueur dans la niche
sun=bpy.data.lights.new('s','SUN');sun.energy=1.75;sun.angle=.03;sun.color=lin('#ffe9d2')[:3];so=bpy.data.objects.new('s',sun);S.collection.objects.link(so)
from mathutils import Vector
sd=Vector((.62,.95,-.72)).normalized();so.rotation_euler=sd.to_track_quat('-Z','Y').to_euler()
# croisée de fenêtre : la lumière tombe en biais sur le mur
def bar(c,sx,sz):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.scale=(sx,.02,sz);o.visible_camera=False;o.visible_glossy=False
cx=Vector((.25,1.2,2.3))-sd*9
for i in range(-1,2):bar((cx.x+i*1.55,cx.y,cx.z),.12,7)
for k in(-1.7,.1,1.9):bar((cx.x,cx.y,cx.z+k),7,.12)
bar((cx.x-5.35,cx.y,cx.z),6,12);bar((cx.x+5.35,cx.y,cx.z),6,12);bar((cx.x,cx.y,cx.z+5.2),16,5);bar((cx.x,cx.y,cx.z-4.9),16,5)
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=lin('#ffe9ea');W.node_tree.nodes['Background'].inputs[1].default_value=.62
cam=bpy.data.cameras.new('c');cam.lens=62;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);co.location=(0,-10.6,3.1)
co.rotation_euler=(Vector((0,0,2.36))-co.location).to_track_quat('-Z','Y').to_euler();S.camera=co
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
import json
J=[]
for (x,y,z,h,col,r) in SETS[mode]:
    a=wc(S,co,Vector((x,y-r*.55,z)));b=wc(S,co,Vector((x,y,z+h)));J.append([a.x,1-a.y,b.x,1-b.y])
json.dump(J,open(out+'.json','w'));print(J)
S.render.filepath=out;bpy.ops.render.render(write_still=True)
