(()=>{
'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const root=document.documentElement, zh=root.lang==='zh'
const sections=all('.chapter'), leaves=all('.leaf'), links=all('.toc-scroll a')
const byId=new Map(sections.map(s=>[s.id,s]))
const bar=$('.tools'), start=$('#start'), lang=all('[data-alt]'), alt=lang[0].getAttribute('href')
const readKey='mark.'+root.lang
const get=k=>{try{return localStorage.getItem('beauville.rider.'+k)}catch{return null}}
const save=(k,v)=>{try{localStorage.setItem('beauville.rider.'+k,v)}catch{}}
let current, page, queued=false,lastSaved='',size=Number(get('size'))||100,bookmark=null
const bounds=(x,min,max)=>Math.max(min,Math.min(x,max))
function getMark(){
 let a=null
 try{a=JSON.parse(get(readKey))}catch{}
 if(a&&byId.has(a.id)&&Number.isInteger(a.p))bookmark=a
 updateStart()
}
function updateStart(){
 const c=bookmark&&byId.get(bookmark.id)
 const use=c&&(c!==sections[0]||bookmark.p>0)
 start.setAttribute('href','#'+(use?c.id:sections[0].id))
 $('#start span').textContent=use?start.dataset.label+' · '+(zh?c.dataset.part:c.dataset.part.replace('Part ',''))+' '+c.dataset.num:start.dataset.begin
}
function setMode(use){
 root.classList.toggle('night',use)
 const b=$('[data-do=mode]'),label=use?b.dataset.day:b.dataset.night
 b.setAttribute('aria-label',label);b.title=label
}
function scale(v){
 size=bounds(v,80,150);root.style.setProperty('--size',size/100)
 $('#scale').textContent=size+'%'
 $('[data-do=smaller]').disabled=size<=80
 $('[data-do=larger]').disabled=size>=150
}
function topOffset(){return bar.offsetHeight+2}
function locate(c){
 if(!c)return -1
 const y=topOffset()+14
 const ps=c.querySelectorAll('.prose p')
 let i=ps.length-1
 while(i>=0&&ps[i].getBoundingClientRect().top>y)i--
 return i
}
function setScale(v){
 const enabled=current&&bar.getBoundingClientRect().top<=2
 const p=enabled?current.querySelectorAll('.prose p')[locate(current)]:null
 const y=p&&p.getBoundingClientRect().top
 scale(v);save('size',size)
 if(p)window.scrollBy(0,p.getBoundingClientRect().top-y)
}
function active(c){
 if(c===current)return
 if(current)links[Number(current.dataset.index)].removeAttribute('aria-current')
 current=c
 const d=c.dataset
 links[Number(d.index)].setAttribute('aria-current','location')
 $('#part').textContent=d.part+' · '+d.partName
 $('#number').textContent=d.num+' / '+(d.index<23?'23':'14')
 const a=$('#location')
 a.setAttribute('href','#'+c.id)
 a.setAttribute('aria-label',d.part+' · '+c.querySelector('h2').textContent)
}
function tick(){
 queued=false
 const reading=bar.getBoundingClientRect().top<=2
 const group=page.querySelectorAll('.chapter')
 let found=group[0]
 for(const item of group){
  if(item.getBoundingClientRect().top<=topOffset()+22)found=item
 }
 active(found)
 lang.forEach(a=>a.setAttribute('href',alt+(reading?'#'+current.id:'')))
 const box=current.getBoundingClientRect()
 const frac=bounds((topOffset()-box.top+innerHeight*.23)/box.height,0,1)
 const val=(Number(current.dataset.index)+frac)/sections.length
 $('.progress').style.transform='scaleX('+(reading?val:0)+')'
 if(reading){
  const m={id:current.id,p:locate(current)},token=JSON.stringify(m)
  if(lastSaved!==token){bookmark=m;lastSaved=token;save(readKey,token);updateStart()}
 }
}
function frame(){if(!queued){queued=true;requestAnimationFrame(tick)}}
function find(hash){
 const id=hash.replace(/^#/,'').toLowerCase()
 if(byId.has(id))return byId.get(id)
 const old=id.match(/^(?:panel-)?([ab])-?(\d)$/)
 if(old)return document.getElementById('panel-'+old[1]+old[2])?.querySelector('.chapter')
 return null
}
function goto(hash,mode,resume){
 const el=find(hash), c=el||sections[0]
 page=c.closest('.leaf')
 for(const l of leaves)l.hidden=l!==page
 active(c)
 if(mode==='push'&&location.hash!==hash){
  try{history.pushState(null,'',hash)}catch{location.hash=hash}
 }
 if(el){
  const p=resume&&bookmark&&bookmark.id===c.id&&bookmark.p>=0?c.querySelectorAll('.prose p')[bookmark.p]:null
  c.focus({preventScroll:true})
  if(p)window.scrollTo(0,Math.max(0,scrollY+p.getBoundingClientRect().top-topOffset()-8))
  else c.scrollIntoView({block:'start'})
 }else if(mode!=='init')window.scrollTo(0,0)
 tick()
}
function openBox(id){
 const d=document.getElementById(id)
 if(id==='share')$('#notice').textContent=''
 d.showModal()
 if(id==='toc'){
  const focusLink=links[Number(current.dataset.index)]
  const scroll=$('.toc-scroll')
  scroll.scrollTop=0
  if(Number(current.dataset.index)>3)scroll.scrollTop=focusLink.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientHeight*.38
 }
}
async function copyBook(){
 const input=$('#share input'), note=$('#notice')
 try{
  await navigator.clipboard.writeText(input.value);note.textContent=note.dataset.ready
 }catch{
  input.focus();input.select();input.setSelectionRange(0,input.value.length)
  let ok=false
  try{ok=document.execCommand('copy')}catch{}
  note.textContent=ok?note.dataset.ready:note.dataset.manual
 }
}
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 const a=event.target.closest('a[href^="#"]')
 if(a){
  const h=a.getAttribute('href')
  if(h!=='#cover'&&!find(h))return
  event.preventDefault()
  a.closest('dialog')?.close()
  goto(h,'push',a===start)
  return
 }
 const node=event.target.closest('[data-do]')
 if(!node)return
 const action=node.dataset.do
 switch(action){
  case 'toc':case 'settings':case 'share':openBox(action);break
  case 'close':node.closest('dialog').close();break
  case 'mode':setMode(!root.classList.contains('night'));save('night',root.classList.contains('night')?'1':'0');break
  case 'smaller':setScale(size-10);break
  case 'larger':setScale(size+10);break
  case 'reset':setScale(100);break
  case 'copy':copyBook();break
 }
})
all('dialog').forEach(d=>d.addEventListener('click',ev=>{
 if(ev.target!==d)return
 const r=d.getBoundingClientRect()
 if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()
}))
try{history.scrollRestoration='manual'}catch{}
window.addEventListener('hashchange',()=>goto(location.hash,'history',false))
window.addEventListener('scroll',frame,{passive:true})
window.addEventListener('resize',frame)
window.addEventListener('pageshow',e=>{if(e.persisted){getMark();frame()}})
setMode(get('night')==='1');scale(size);getMark()
goto(location.hash,'init',false)
})()
