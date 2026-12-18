;(()=>{
 const key='beauville.novel.'
 const get=k=>{try{return localStorage.getItem(key+k)}catch{return null}}
 const set=(k,v)=>{try{localStorage.setItem(key+k,v)}catch{}}
 const $=sel=>document.querySelector(sel)
 function layout(style){
  const type=style==='list'?'list':'grid'
  $('#entries').classList.toggle('list',type==='list')
  document.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===type)))
 }
 let recent
 function update(){
  const cta=$('#read')
  const part=recent||get('part')
  const link=Array.from(document.querySelectorAll('#entries a')).find(a=>a.dataset.part===part)
  if(link){
   cta.href=link.href
   cta.dataset.part=part
   $('#read span').textContent=cta.dataset.resume+' 1.'+part
  }
  layout(get('layout'))
 }
 function record(event){
  const link=event.target.closest('a[data-part]')
  if(!link||event.defaultPrevented)return
  recent=link.dataset.part
  set('part',recent)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-layout]')
  if(b){set('layout',b.dataset.layout);layout(b.dataset.layout)}
  record(e)
 })
 document.addEventListener('auxclick',e=>{if(e.button===1)record(e)})
 function sync(){recent=get('part')||recent;update()}
 window.addEventListener('pageshow',sync)
 window.addEventListener('focus',sync)
 window.addEventListener('storage',sync)
 if(document.referrer){
  const src=new URL(document.referrer)
  const match=src.pathname.match(/^\/novel-1-(\d+)(?:-zh)?\.html$/)
  if(match && src.origin===location.origin && !performance.getEntriesByType('navigation')[0]?.type.includes('reload')){
   recent=match[1];set('part',recent)
  }
 }
 update()
})()
