function getStartingBalance(now=Date.now()){
 const on=now>=Date.parse('2026-08-20T00:00:00Z')&&now<Date.parse('2027-01-01T00:00:00Z')
 return on?{balance:2000,type:'pioneer'}:{balance:1000,type:'standard'}
}
function mountResidency(){
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
 const form=$('#registrationForm'),sheet=$('.sheet'),popup=$('#passport'),alias=$('#alias'),nick=$('#sampleAlias')
 const submit=$('#submitBtn'),fail=$('#formError'),lang=document.documentElement.lang
 const words=JSON.parse($('main').dataset.copy)
 const live=$('main').dataset.release==='site' && location.protocol==='https:' && ['beauvillesez.org','www.beauvillesez.org'].includes(location.hostname)
 const ctrl=new AbortController()
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:ctrl.signal})
 let step=0,busy=false,done=false,painted=false,edition=null
 function offer(){
  const {balance,type}=getStartingBalance()
  $('[data-bonus]').textContent='B$'+(balance/1000)+(lang==='fr'?' 000':',000')
  all('[data-early]').forEach(e=>e.hidden=type!=='pioneer')
  all('[data-normal]').forEach(e=>e.hidden=type==='pioneer')
 }
 offer()
 on(window,'pageshow',offer);on(document,'visibilitychange',offer)
 const timer=setInterval(offer,60000)
 all('[data-demo]').forEach(e=>e.hidden=live)
 all('[data-live]').forEach(e=>e.hidden=!live)
 if(!live){
  $('#email').defaultValue='alex@example.invalid'
  $('#password').defaultValue='sample'
  for(const el of [$('#email'),$('#password'),$('#reveal')])el.disabled=true
  submit.textContent=words.demoSubmit
 }
 const fallback=lang==='zh'?'林安':lang==='fr'?'Alex Martin':'Alex Lin'
 const kind=()=>$('[name=applicantType]:checked').value
 const plate=$('#engraving'),seal=$('#bz-seal'),spread=$('.book canvas')
 function draw(isPopup){
  if(!painted||ctrl.signal.aborted)return
  const name=(isPopup?nick:alias).value.trim()||fallback
  const type=isPopup?$('[name=tryType]:checked').value:kind()
  drawBeauville(isPopup?spread:$('.mini canvas'),plate,seal,name,lang,type==='agent'?'ai':'human',edition)
 }
 function redraw(){draw(false);if(popup.open)draw(true)}
 Promise.all([plate.decode(),seal.decode()]).then(()=>{
  if(ctrl.signal.aborted)return
  painted=true;redraw();$('#save').disabled=false
  if(document.fonts)document.fonts.ready.then(redraw)
 }).catch(()=>{if(!ctrl.signal.aborted)$('#privacy').textContent=words.failed})
 function typeChanged(){
  const ai=kind()==='agent'
  $('#agentFields').hidden=$('#agentFields').disabled=!ai
  $('#humanFields').hidden=$('#humanFields').disabled=ai
  draw(false)
 }
 on(alias,'input',()=>{alias.setCustomValidity('');draw(false)})
 for(const node of all('[name=applicantType]'))on(node,'change',typeChanged)
 for(const node of all('[data-open]'))on(node,'click',()=>{
  nick.value=alias.value.trim()
  all('[name=tryType]').forEach(r=>r.checked=r.value===kind())
  $('#use').hidden=done||busy
  $('.maker').hidden=!!edition
  if(edition){
   $('#previewTitle').textContent=words.keepsake
   $('#privacy').textContent=words.memberText
  }
  popup.showModal();popup.scrollTop=0;draw(true)
 })
 on($('#close'),'click',()=>popup.close())
 on(popup,'click',e=>{
  if(e.target!==popup)return
  const b=popup.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()
 })
 on(nick,'input',()=>draw(true))
 all('[name=tryType]').forEach(r=>on(r,'change',()=>draw(true)))
 on($('#save'),'click',()=>{
  draw(true)
  try{
   spread.toBlob(blob=>{
    if(!blob){$('#privacy').textContent=words.failed;return}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob);a.download=edition?'Beauville-E-Resident.png':'Beauville-Sample.png'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   },'image/png')
  }catch{$('#privacy').textContent=words.failed}
 })
 on($('#use'),'click',()=>{
  if(busy||done)return
  alias.value=nick.value.trim()||fallback
  alias.setCustomValidity('')
  const type=$('[name=tryType]:checked').value
  all('[name=applicantType]').forEach(r=>r.checked=r.value===type)
  typeChanged();popup.close();go(0);alias.focus({preventScroll:true})
 })
 on($('#reveal'),'click',()=>{
  const show=$('#password').type==='password'
  $('#password').type=show?'text':'password'
  $('#reveal').setAttribute('aria-pressed',String(show))
 })
 function scrollToPanel(target){
  target.focus({preventScroll:true})
  sheet.scrollIntoView({block:'start',behavior:'instant'})
 }
 function firstValid(){
  alias.setCustomValidity(alias.value.length&&!alias.value.trim()?words.empty:'')
  const invalid=all('[data-panel="0"] input,[data-panel="0"] select').find(x=>x.willValidate&&!x.validity.valid)
  if(!invalid)return true
  if(step!==0)go(0)
  invalid.reportValidity();return false
 }
 function progress(){
  all('[data-step]').forEach((btn,i)=>{
   btn.disabled=busy||done||i>step
   if(i===step&&!done)btn.setAttribute('aria-current','step')
   else btn.removeAttribute('aria-current')
   btn.classList.toggle('complete',i<step||done)
  })
 }
 function go(n){
  if(busy||done||n<0||n>2)return
  if(n!==0&&!firstValid())return
  step=n;fail.hidden=true
  if(n!==2)$('#accept').checked=false
  $('#password').type='password';$('#reveal').setAttribute('aria-pressed','false')
  all('[data-panel]').forEach((p,i)=>p.hidden=i!==step)
  $('#review-name').textContent=alias.value.trim()
  $('#review-type').textContent=words[kind()]
  progress()
  scrollToPanel($('[data-panel="'+n+'"] h3'))
 }
 all('[data-go]').forEach(b=>on(b,'click',()=>go(Number(b.dataset.go))))
 all('[data-step]').forEach(b=>on(b,'click',()=>go(Number(b.dataset.step))))
 on(form,'submit',async e=>{
  e.preventDefault()
  if(done||busy)return
  if(step<2){go(step+1);return}
  if(!firstValid()||!$('#accept').reportValidity())return
  fail.hidden=true
  const data=new FormData(form)
  busy=true;progress();submit.textContent=words.loading
  $('.fields').disabled=true
  const starting=getStartingBalance()
  let outcome='demoBody'
  if(live){
   try{outcome=await registerBeauville(data,starting)}catch{outcome='offline'}
  }
  if(ctrl.signal.aborted)return
  busy=false
  if(['demoBody','success','confirm'].includes(outcome)){
   done=true;edition=live?starting.type:null;redraw();progress();form.hidden=true
   $('#password').value=''
   $('#submitConfirm').hidden=false
   $('#submitConfirm h3').textContent=live?words.done:words.demoDone
   $('#submitConfirm p').textContent=words[outcome]
   scrollToPanel($('#submitConfirm h3'))
  }else{
   $('.fields').disabled=false;progress()
   fail.textContent=words[outcome]||words.error
   fail.hidden=false;fail.focus()
   submit.disabled=outcome==='partial'
   submit.textContent=words.submit
   if(outcome==='partial')$('#password').value=''
  }
 })
 on($('#reset'),'click',()=>{
  if(live)return
  done=false;form.reset();form.hidden=false;$('.fields').disabled=false
  $('#submitConfirm').hidden=true
  submit.textContent=words.demoSubmit;typeChanged();go(0)
 })
 $('.fields').disabled=false;typeChanged()
 on(window,'pageshow',typeChanged)
 return ()=>{ctrl.abort();clearInterval(timer)}
}
