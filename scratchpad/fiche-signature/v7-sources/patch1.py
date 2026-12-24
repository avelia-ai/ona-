s=open('lrender.py').read()
R=[
("GEL=mat('gel','#fb9f9b',.07,Coat_Weight=1,Coat_Roughness=.02,Subsurface_Weight=1,Subsurface_Radius=(.5,.17,.14),Subsurface_Scale=.32,Transmission_Weight=.18,IOR=1.4,Emission_Color=lin('#f0686f'),Emission_Strength=.10)",
"""GEL=mat('gel','#fb9f9b',.07,Coat_Weight=1,Coat_Roughness=.015,Subsurface_Weight=1,Subsurface_Radius=(1,.38,.32),Subsurface_Scale=.085,IOR=1.4,Emission_Strength=.30)
# couleur : la vraie photo de texture, projetee du dessus, pour la flaque ; corail pour le reste
from PIL import Image as PI
from scipy.ndimage import gaussian_filter as gf
ph=PI.open('/home/claude/ona-/goutte-peptides.webp').convert('RGBA');a=np.asarray(ph).astype(float);al=a[...,3:]/255
rgb=a[...,:3]
def bl(x,r):return np.stack([gf(x[...,i],r) for i in range(x.shape[2])],-1)
lo=bl(rgb*al,26)/np.maximum(bl(al,26),1e-3);hi=np.clip(rgb-bl(rgb*al,5)/np.maximum(bl(al,5),1e-3),-60,34)*(al>.9)
tx=np.clip(lo*np.array([1.0,.90,.90])+hi*.9,0,255).astype(np.uint8);PI.fromarray(tx).save('/home/claude/v7/tex.png')
nt=GEL.node_tree;N_=nt.nodes;Lk=nt.links;im=N_.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/claude/v7/tex.png');im.extension='EXTEND'
ge=N_.new('ShaderNodeNewGeometry');sp=N_.new('ShaderNodeSeparateXYZ');cb=N_.new('ShaderNodeCombineXYZ');Lk.new(ge.outputs['Position'],sp.inputs[0])
for ax in 'XY':
    m=N_.new('ShaderNodeMath');m.operation='MULTIPLY_ADD';m.inputs[1].default_value=1/2.9;m.inputs[2].default_value=.5;Lk.new(sp.outputs[ax],m.inputs[0]);Lk.new(m.outputs[0],cb.inputs[ax])
Lk.new(cb.outputs[0],im.inputs[0]);mr=N_.new('ShaderNodeMapRange');mr.inputs[1].default_value=.12;mr.inputs[2].default_value=.26;Lk.new(sp.outputs['Z'],mr.inputs[0])
mx=N_.new('ShaderNodeMix');mx.data_type='RGBA'
mx.inputs[7].default_value=lin('#fb9b96');Lk.new(mr.outputs[0],mx.inputs[0]);Lk.new(im.outputs[0],mx.inputs[6])
b=N_['Principled BSDF'];Lk.new(mx.outputs[2],b.inputs['Base Color']);Lk.new(mx.outputs[2],b.inputs['Emission Color'])"""),
("FL=mat('fl','#4a1128',.16,Coat_Weight=.6,Coat_Roughness=.1)","FL=mat('fl','#5a1631',.13,Coat_Weight=.5,Coat_Roughness=.08)"),
("bpy.context.object.data.materials.append(FL)","FO=bpy.context.object;FO.data.materials.append(FL)"),
("radius=.082","radius=.074"),("Subsurface_Weight=.3,Subsurface_Scale=.05,Emission_Color=lin(s['c']),Emission_Strength=.35","Transmission_Weight=.45,IOR=1.45,Emission_Color=lin(s['c']),Emission_Strength=.5"),
("w=bpy.data.worlds.new('w')","""for o in list(S.objects):
    if o.type=='LIGHT':
        rc=bpy.data.collections.new('r_'+o.name);o.light_linking.receiver_collection=rc;rc.objects.link(FO);rc.collection_objects[0].light_linking.link_state='EXCLUDE'
sp_=area((0,1.2,4.6),(0,.1,0),1.2,1.2,34,'#ff9fb0');sp_.visible_glossy=False   # halo rose sur le sol
w=bpy.data.worlds.new('w')"""),
("cam.lens=58","cam.lens=60"),("el=math.radians(36);dist=6.3;tg=Vector((0,.02,.52))","el=math.radians(43);dist=5.55;tg=Vector((0,-.02,.46))"),
]
for a,b in R:
    assert a in s,a[:50];s=s.replace(a,b)
open('lrender.py','w').write(s)
l=open('liq.py').read()
R=[("N=108","N=104"),("lob=.80+.20*np.cos(11*an+.6)+.07*np.cos(5*an+1.7)","lob=.84+.15*np.cos(10*an+.6)+.05*np.cos(3*an+1.7)"),(")-.033*lob",")-.041*lob"),("cw=smin(cw,bead,.03)","cw=smin(cw,bead,.05)")]
for a,b in R:
    assert a in l,a;l=l.replace(a,b)
open('liq.py','w').write(l)
