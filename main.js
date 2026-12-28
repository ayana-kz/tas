const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const form=$('form'), pairs=all('.pair'),tabs=all('.switch button'),fields=all('input')
let mode=0
function update(){
 const [a,b]=[...pairs[mode].querySelectorAll('input')].map(i=>i.value||'___')
 const work=mode?'Алмазная резка бетона.\nДлина реза — '+a.replace('.',',')+' м, толщина бетона — '+b+' мм.':'Алмазное бурение.\nКоличество отверстий — '+b+', диаметр — Ø '+a+' мм.'
 $('output').value='Здравствуйте, Адлет! Прошу рассчитать стоимость работ.\n\nОбъект — '+(form.city.value.trim()||'___')+'\n'+work+(form.note.value.trim()?'\nКомментарий — '+form.note.value.trim():'')
}
function select(i){
 mode=i
 pairs.forEach((p,j)=>{
  p.hidden=j!==i
  tabs[j].setAttribute('aria-pressed',i===j)
  p.querySelectorAll('input').forEach(el=>{el.disabled=i!==j;el.required=i===j})
 })
 update()
}
tabs.forEach((t,i)=>t.onclick=()=>select(i))
all('[data-type]').forEach(a=>a.onclick=()=>select(+a.dataset.type))
function fill(batch){
 fields[0].value=batch?160:110
 fields[1].value=batch?84:12
 form.city.value=batch?'Семей, ул. Абая, 10':'Семей'
 form.note.value=batch?'Вентиляция, 2 корпуса':''
 select(0)
}
all('.example').forEach(a=>a.onclick=()=>fill(false))
$('.batch').onclick=()=>fill(true)
form.oninput=update
form.onsubmit=e=>{
 e.preventDefault()
 update()
 window.open('https://wa.me/77479879872?text='+encodeURIComponent($('output').value),'_blank','noopener,noreferrer')
}
select(0)
const dialog=$('dialog')
all('[data-photo]').forEach((el,i)=>el.onclick=()=>{dialog.classList.toggle('right',!!i);dialog.showModal()})
dialog.onclick=()=>dialog.close()
gsap.registerPlugin(ScrollTrigger)
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const state=window.viewState={p:0}
const tl=gsap.timeline({scrollTrigger:{trigger:'#stage',pin:true,start:'top top',end:'+=1340',scrub:reduce?true:.46}})
tl.to(state,{p:1,duration:1,ease:'power1.inOut',onUpdate:()=>window.paint?.()},0)
.to('#intro',{autoAlpha:0,y:-75,duration:.41},0)
.fromTo('#service',{autoAlpha:0,y:55},{autoAlpha:1,y:0,duration:.35},.56)
if(!reduce)for(const el of all('#builder>*, #works>*, .steps>div,#steps h2')){
 gsap.from(el,{scrollTrigger:{trigger:el,start:'top 94%',fastScrollEnd:true,once:true},opacity:0,y:36,duration:.65,ease:'power2.out'})
}
all('a[href^="#"]').forEach(el=>el.addEventListener('click',e=>{
 e.preventDefault()
 const hash=el.hash
 const y=hash==='#intro'?0:hash==='#service'?tl.scrollTrigger.end:$(hash).getBoundingClientRect().top+scrollY-102
 window.scrollTo({top:y,behavior:reduce?'instant':'smooth'})
}))
document.fonts.ready.then(()=>ScrollTrigger.refresh())
