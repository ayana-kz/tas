import bpy as b, math, random
from math import sin,cos,pi
random.seed(17)
o=b.ops
o.object.select_all(action='SELECT')
o.object.delete()
def finish(obj,name,w=0):
 obj.name=name
 if w:
  m=obj.modifiers.new('edge','BEVEL');m.width=w;m.segments=3;m.limit_method='ANGLE'
  obj.modifiers.new('weighted','WEIGHTED_NORMAL')
 return obj
def cyl(name,r,h,z,w=.01,n=112):
 o.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=(0,0,z))
 return finish(b.context.object,name,w)
def ring(name,inner,outer,z,h,start=0,end=2*pi,n=128,w=.006):
 verts=[];faces=[]
 full=end-start>=2*pi
 for i in range(n+int(not full)):
  a=start+(end-start)*i/n
  for r,d in [(inner,0),(outer,0),(outer,h),(inner,h)]:
   verts.append((r*cos(a),r*sin(a),d))
 for i in range(n):
  j=(i+1)%n if full else i+1
  for k in range(4):
   l=(k+1)%4
   faces.append((4*i+k,4*j+k,4*j+l,4*i+l))
 if not full: faces.extend([(0,1,2,3),tuple(range(n*4+3,n*4-1,-1))])
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 ob=b.data.objects.new(name,mesh);b.context.collection.objects.link(ob);ob.location.z=z
 return finish(ob,name,w)
cut=cyl('tool',.94,5,-1,0)
for name,a,c in [('Solid',-1.76,1.76),('Back',0,1.76),('Front',-1.76,0)]:
 o.mesh.primitive_cube_add(location=(0,(a+c)/2,-.93))
 obj=b.context.object;obj.dimensions=(4.38,c-a,1.86);o.object.transform_apply(location=False,rotation=False,scale=True)
 m=obj.modifiers.new('bore','BOOLEAN');m.object=cut;m.operation='DIFFERENCE';o.object.modifier_apply(modifier=m.name)
 finish(obj,name,.025)
b.data.objects.remove(cut,do_unlink=True)
cyl('Core',.817,1.83,-.93,.022)
ring('Barrel',.85,.907,.97,3.62)
ring('Lip',.846,.915,.96,.055)
for i in range(14):
 a=2*pi*i/14
 ring('Segment',.824,.939,.76,.205,a+.032,a+2*pi/14-.032,12,.009)
for z,h,r,name in [(1.08,.017,.909,'Groove'),(1.14,.012,.909,'Groove'),(3.45,.072,.914,'Band'),(3.57,.021,.911,'Band'),(4.33,.035,.914,'Groove'),(4.58,.18,.937,'Cap'),(4.76,.09,.77,'Hub'),(4.85,.18,.5,'Hub'),(5.03,.36,.355,'Nut'),(5.39,.65,.265,'Hub')]:
 if z<4.58:ring(name,.9,r,z,h,w=.003)
 else:cyl(name,r,h,z+h/2,.018,6 if name=='Nut' else 96)
for i in range(112):
 a=random.random()*pi*2;r=.95+random.random()**2*.8
 s=.007+.061*random.random()**4
 o.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s,location=(r*cos(a),r*sin(a),s*.34))
 ob=b.context.object;ob.scale=(1,.72,.57);ob.rotation_euler.z=a*4;ob.name='Chip'
o.object.select_all(action='DESELECT')
for ob in b.context.scene.objects:
 if ob.name.startswith('Chip'):ob.select_set(True)
o.object.join()
b.context.scene.objects['Solid'].hide_set(True)
b.context.preferences.filepaths.save_version=0
o.wm.save_as_mainfile(filepath='/workspace/diamond.blend')
o.export_scene.gltf(filepath='/workspace/site/assets/diamond.glb',export_apply=True,use_visible=False,export_format='GLB')
