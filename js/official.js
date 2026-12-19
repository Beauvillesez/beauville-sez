/* Beauville SEZ / Official Documents. Presentation only, with no account access. */
(()=>{
 'use strict'
 const doc=document,root=doc.documentElement
 const by=id=>doc.getElementById(id)
 const all=sel=>Array.from(doc.querySelectorAll(sel))
 const sections=all('.clause'),items=all('.jump'),langs=all('.parallel a')
 if(!sections.length || items.length!==sections.length)return
 const toc=by('toc'),index=by('open-index'),side=by('side')
 const progress=by('progress'),mobile=matchMedia('(max-width:940px)')
 const toast=by('toast'),last=sections.at(-1)
 let timer, frame=0,active=-1,size=0
 function message(s){
  toast.hidden=false
  toast.textContent=s
  clearTimeout(timer)
  timer=setTimeout(()=>{toast.hidden=true},2800)
 }
 function open(btn,panel,state){
  btn.setAttribute('aria-expanded',String(state))
  panel.classList.toggle('shown',state)
 }
 function closeAll(){open(index,toc,false)}
 function reveal(){
  const row=items[active],r=row.getBoundingClientRect(),v=toc.getBoundingClientRect()
  if(!v.height)return
  if(r.bottom>v.bottom || r.top<v.top)toc.scrollTop+=r.top-v.top-v.height*.38
 }
 index.addEventListener('click',()=>{
  open(index,toc,!toc.classList.contains('shown'))
  if(toc.classList.contains('shown'))reveal()
 })
 doc.addEventListener('click',e=>{
  if(!index.contains(e.target)&&!toc.contains(e.target))open(index,toc,false)
 })
 doc.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(toc.classList.contains('shown'))index.focus()
   closeAll()
  }
 })
 doc.addEventListener('focusin',e=>{
  if(!side.contains(e.target))open(index,toc,false)
 })
 function showSection(i){
  if(active===i)return
  active=i
  for(const [n,row] of items.entries()){
   if(n===i)row.setAttribute('aria-current','location')
   else row.removeAttribute('aria-current')
  }
  by('current').textContent=items[i].lastElementChild.textContent
  by('count').textContent=String(i+1).padStart(2,'0')+' / '+sections.length
  if(!mobile.matches)reveal()
  for(const a of langs)a.hash='#'+sections[i].id
 }
 function sync(){
  frame=0
  const offset=mobile.matches?side.getBoundingClientRect().height:0
  const threshold=offset+Math.min(125,innerHeight*.18)
  const start=sections[0].getBoundingClientRect().top
  const end=last.getBoundingClientRect().bottom
  const atEnd=end<=innerHeight && start<threshold
  let i=0
  while(i<sections.length-1 && sections[i+1].getBoundingClientRect().top<=threshold)i++
  if(atEnd)i=sections.length-1
  showSection(i)
  const pct=Math.max(0,Math.min(1,(offset-start)/Math.max(1,end-start-innerHeight+offset)))
  progress.style.transform='scaleX('+pct+')'
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
 for(const [i,row] of items.entries()){
  row.addEventListener('click',()=>{
   closeAll()
   showSection(i)
   sections[i].focus({preventScroll:true})
  })
 }
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 mobile.addEventListener('change',()=>{closeAll();schedule()})
 matchMedia('(max-width:1140px)').addEventListener('change',closeAll)
 addEventListener('hashchange',schedule)
 addEventListener('load',schedule)
 function applySize(n){
  size=n
  root.dataset.scale=String(n)
  for(const b of all('.size')){
   const opts=b.dataset.choices.split('|')
   b.title=opts[n]
   b.setAttribute('aria-label',opts[n])
   b.querySelector('b').style.fontSize=(1.5+.13*n)+'rem'
  }
 }
 try{const saved=Number(localStorage.getItem('bsez-charter-scale'));applySize([0,1,2].includes(saved)?saved:0)}catch{applySize(0)}
 for(const b of all('.size'))b.addEventListener('click',()=>{
  const at=sections[active]
  const keep=at.getBoundingClientRect().top<innerHeight*.35
  let target=at
  if(keep)for(const p of at.querySelectorAll('p'))if(p.getBoundingClientRect().top<innerHeight*.25)target=p
  const old=target.getBoundingClientRect().top
  applySize((size+1)%3)
  if(keep)window.scrollBy(0,target.getBoundingClientRect().top-old)
  try{localStorage.setItem('bsez-charter-scale',String(size))}catch{}
  message(b.dataset.confirm.split('|')[size])
  schedule()
 })
 const reader=by('reader')
 for(const button of all('.copy')){
  button.addEventListener('click',async()=>{
   const sec=button.closest('.clause')
   const url=new URL(reader.dataset.canonical||location.href,location.href)
   url.hash=sec.id
   try{
    await navigator.clipboard.writeText(url.href)
    message(reader.dataset.copied)
   }catch{
    const field=by('copy-url')
    field.value=url.href
    by('copy-dialog').showModal()
    field.select()
   }
  })
 }
 by('print').addEventListener('click',()=>window.print())
 sync()
})()
