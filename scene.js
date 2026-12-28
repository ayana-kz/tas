import * as T from 'three'
import {GLTFLoader} from './assets/GLTFLoader.js'
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),alpha:true,preserveDrawingBuffer:true,antialias:true})
renderer.setSize(1512,843);renderer.domElement.style.top='102px'
const scene=new T.Scene(),cam=new T.OrthographicCamera(-5.2,5.2,3.25,-3.25,.1,60)
const [model,tex]=await Promise.all([new GLTFLoader().loadAsync('assets/diamond.glb'),new T.TextureLoader().loadAsync('assets/concrete.png')])
tex.colorSpace=T.SRGBColorSpace
tex.wrapS=tex.wrapT=T.RepeatWrapping
tex.anisotropy=4
const world=new T.Group(),bit=new T.Group()
scene.add(world);world.add(bit)
const hemi=new T.HemisphereLight(0xf8fbff,0x99958c,1.04)
scene.add(hemi)
function lamp(x,y,z,intensity){
 const l=new T.DirectionalLight(0xfffcf6,intensity)
 l.position.set(x,y,z);scene.add(l)
}
lamp(-5,8,3,2.24);lamp(3,2,-4,.65)
const stone=new T.MeshStandardMaterial({map:tex,roughness:.97,bumpMap:tex,bumpScale:1.1})
const amount={value:0}
stone.onBeforeCompile=shader=>{
 shader.uniforms.amount=amount
 shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=position;')
 shader.fragmentShader='varying vec3 local;uniform float amount;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float z=local.z;
 float r=length(vec2(local.x-.38,z+.16));
 if(local.y>.925) diffuseColor.rgb*=1.-.36*(1.-smoothstep(.55,1.52,r))*(1.-amount);
 `)
}
const metal=new T.ShaderMaterial({
 uniforms:{noiseTex:{value:tex},kind:{value:0}},
 vertexShader:`varying vec3 n; varying vec3 p;void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n; varying vec3 p;uniform sampler2D noiseTex;uniform float kind;
 void main(){
 vec3 N=normalize(n);
 float x=N.x*.91-N.y*.4;
 float g=texture2D(noiseTex,vec2(atan(p.z,p.x)*.32,p.y*1.6)).g;
 float v=.16+.17*(1.-x)+.54*exp(-pow(abs((x+.49)*4.),2.))+.36*exp(-pow(abs((x-.66)*10.),2.))+.33*exp(-pow(abs((x+.94)*15.),2.))-.17*exp(-pow(abs((x-.22)*5.),2.));
 v+=.025*sin(2300.*p.y)+.12*(g-.48);
 if(kind==1.)v=.27+v*.47+.79*(g-.48);
 if(kind==2.)v*=.32;
 if(kind==3.){gl_FragColor=vec4(vec3(1.,.34,.07)*(.62+.58*v),1.);return;}
 v*=.45+.55*smoothstep(-.6,.45,N.z);
 gl_FragColor=vec4(vec3(.96,.98,1.)*v,1.);
 }`})
const metals=[0,1,2,3].map(i=>{const m=metal.clone();m.uniforms.kind.value=i;m.uniforms.noiseTex.value=tex;return m})
let front,core,chips,solid,back
for(const obj of [...model.scene.children]){
 if(!obj.isMesh)continue
 const name=obj.name,g=obj.geometry
 if(/Solid|Front|Back|Core|Chip/.test(name)){
  world.add(obj)
  if(name==='Solid')solid=obj
  if(name==='Back')back=obj
  if(name==='Front')front=obj
  if(name==='Core')core=obj
  if(name.includes('Chip'))chips=obj
  const uv=[],colors=[],pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),nx=Math.abs(g.attributes.normal.getX(i)),ny=Math.abs(g.attributes.normal.getY(i)),nz=Math.abs(g.attributes.normal.getZ(i))
   uv.push((nx>ny&&nx>nz?z+obj.position.z:x)/3.7+.5,(ny>nx&&ny>nz?z+obj.position.z:y)/3.7+.5)
   const val=name.includes('Chip')?.65:name==='Core'?.88:Math.hypot(x,z+obj.position.z)<.98&&ny<.9?.42:1
   colors.push(val,val,val)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  stone.vertexColors=true;obj.material=stone
 }else{
  bit.add(obj)
  obj.material=metals[name.startsWith('Band')?3:name.startsWith('Groove')?2:name.startsWith('Segment')||name==='Lip'?1:0]
 }
}
const base=chips.position.y
window.paint=()=>{
 const t=viewState.p
 solid.visible=t<.001
 front.visible=back.visible=!solid.visible
 document.querySelector('#stage').style.setProperty('--shadow',Math.max(0,t*3-2))
 amount.value=t;
 cam.position.set(4.4-6*t,5.7-1.1*t,10)
 cam.lookAt(0,0,0)
 cam.rotateZ(.32*(1-t))
 cam.zoom=1-.1*t+.08*Math.sin(Math.PI*t)
 cam.setViewOffset(1512,945,0,102,1512,843);cam.updateProjectionMatrix()
 world.position.set(0,0,0)
 world.position.addScaledVector(new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),2.86-.37*t-1.33*Math.sin(Math.PI*t)**4)
 world.position.addScaledVector(new T.Vector3(0,1,0).applyQuaternion(cam.quaternion),-1.46+.87*t)
 bit.position.y=.72+4.8*t
 bit.rotation.y=t*2.9
 front.position.z=.88+5*t
 front.position.y=-.93-3*t
 core.position.y=-1.44+3.31*t
 chips.position.y=base-t*3
 chips.visible=t<.02
 renderer.render(scene,cam)
 renderer.domElement.classList.add("loaded")
}
window.paint()
