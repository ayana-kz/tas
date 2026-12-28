const canvas=document.querySelector('canvas')
const options={alpha:true,antialias:true,preserveDrawingBuffer:true}
if(canvas.getContext('webgl2',options)){
 import('./scene.js').catch(err=>{
  console.warn(err)
  const next=canvas.cloneNode(false)
  canvas.replaceWith(next)
  sequence(next)
 })
}else sequence(canvas)

function sequence(el){
 el.width=1512
 el.height=843
 el.style.top='102px'
 el.style.width='1512px'
 el.style.height='843px'
 const ctx=el.getContext('2d')
 const frames=[]
 let last=-1
 window.paint=()=>{
  const p=viewState.p
  document.querySelector('#stage').style.setProperty('--shadow',Math.max(0,p*3-2))
  const id=Math.round(80*p)
  for(let d=0;d<=80;d++){
   const i=frames[id-d]?id-d:id+d
   if(!frames[i])continue
   if(last===i)return
   ctx.clearRect(0,0,1512,843)
   ctx.drawImage(frames[i],372,0)
   el.classList.add("loaded")
   last=i
   return
  }
 }
 async function load(i){
  const img=new Image()
  img.src='frames/'+i+'.webp'
  await img.decode()
  frames[i]=img
  window.paint()
 }
 const indices=[0,80]
 for(let step=40;step>=5;step/=2)for(let i=step;i<80;i+=2*step)indices.push(i)
 for(let i=1;i<80;i++)if(i%5)indices.push(i)
 async function worker(){while(indices.length)await load(indices.shift())}
 for(let i=0;i<4;i++)worker()
}
