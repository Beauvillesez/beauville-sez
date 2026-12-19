function getStartingBalance(now=Date.now()){
 const on=now>=Date.parse('2026-08-20T00:00:00Z')&&now<Date.parse('2027-02-01T00:00:00Z')
 return on?{balance:2000,type:'pioneer'}:{balance:1500,type:'standard'}
}
function mountResidency(memberPreview=false){
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
 const form=$('#registrationForm'),sheet=$('.sheet'),popup=$('#passport'),alias=$('#alias'),nick=$('#sampleAlias')
 const submit=$('#submitBtn'),fail=$('#formError'),lang=document.documentElement.lang
 const words=JSON.parse($('main').dataset.copy)
 const live=$('main').dataset.release==='site' && location.protocol==='https:' && ['beauvillesez.org','www.beauvillesez.org'].includes(location.hostname)
 const ctrl=new AbortController()
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:ctrl.signal})
 let step=0,busy=false,done=false,painted=false,mode='checking',member=null,receipt=null
 let revision=0,failedImage=false,refresh=()=>location.reload()
 const mine=()=>member||receipt
 const canRegister=()=>mode==='guest'&&!busy&&!done
 const sample=()=>({name:fallback,type:'human',edition:null})
 function offer(){
  const {balance,type}=getStartingBalance()
  $('[data-bonus]').textContent='B$'+(lang==='fr'?balance.toLocaleString('fr-FR').replace(/\s/g,' '):balance.toLocaleString('en-US'))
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
 const print=$('#residentCanvas')
 const download=$('#residentDownload')
 function draw(isPopup){
  if(!painted||ctrl.signal.aborted)return
  const who=mine()
  if(who){
   drawBeauville(isPopup?spread:member?print:$('.mini canvas'),plate,seal,who.name,lang,who.type,who.edition)
   return
  }
  if(mode!=='guest')return
  const name=(isPopup?nick:alias).value.trim()||fallback
  const type=isPopup?$('[name=tryType]:checked').value:kind()
  drawBeauville(isPopup?spread:$('.mini canvas'),plate,seal,name,lang,type==='agent'?'ai':'human',null)
 }
 function redraw(){draw(false);if(popup.open)draw(true)}
 function clearAccount(){
  ++revision
  if(popup.open)popup.close()
  for(const target of [print,spread,$('.mini canvas')])target.width=target.width
  member=receipt=null
  nick.value=''
  $('#my-title').textContent='';$('#editionName').textContent=''
  $('#review-name').textContent='';$('#review-type').textContent=''
  form.reset();alias.setCustomValidity('')
  $('#password').value='';$('#password').type='password'
  $('#reveal').setAttribute('aria-pressed','false')
  $('#submitConfirm').hidden=true
  step=0;done=false;form.hidden=false;submit.disabled=false
  submit.textContent=live?words.submit:words.demoSubmit
  fail.hidden=true
  all('[data-panel]').forEach((el,i)=>el.hidden=i!==0)
  progress()
 }
 function render(next,data=null,logout=false){
  if(ctrl.signal.aborted)return
  if(next==='guest'&&mode==='guest'&&!logout)return
  if(next==='member'&&member&&member.name===data.name&&member.edition===data.edition&&member.type===data.type)return
  if(next!=='guest'&&popup.open)popup.close()
  if(logout||member||receipt||next==='member')clearAccount()
  mode=next;member=data
  const guest=next==='guest',signed=next==='member'
  all('[data-guest]').forEach(e=>e.hidden=!guest)
  all('[data-resident]').forEach(e=>e.hidden=!signed)
  all('[data-general]').forEach(e=>e.hidden=signed)
  all('[data-login]').forEach(e=>e.hidden=signed)
  $('#sessionPanel').hidden=guest||signed
  $('#sessionMessage').textContent=words[next]||''
  $('#retryGroup').hidden=next==='checking'||guest||signed
  $('#residentDemo').hidden=!signed||live
  $('.fields').disabled=!guest||done||busy
  $('.cover-hit').disabled=!(guest||signed)
  $('.cover-hit').setAttribute('aria-label',signed?words.mine:words.sample)
  if(signed){
   $('#my-title').textContent=member.name
   $('#editionName').textContent=!live?words.sample:member.edition==='pioneer'?words.residentPioneer:words.residentStandard
  }
  typeChanged()
 }
 Promise.all([plate.decode(),seal.decode()]).then(()=>{
  if(ctrl.signal.aborted)return
  painted=true;redraw();$('#save').disabled=download.disabled=false
  if(document.fonts)document.fonts.ready.then(redraw)
 }).catch(()=>{
  if(ctrl.signal.aborted)return
  failedImage=true;$('#privacy').textContent=words.failed;$('#imageIssue').hidden=false
 })
 function typeChanged(){
  const ai=kind()==='agent'
  $('#agentFields').hidden=$('#agentFields').disabled=!ai
  $('#humanFields').hidden=$('#humanFields').disabled=ai
  draw(false)
 }
 on(alias,'input',()=>{alias.setCustomValidity('');draw(false)})
 for(const node of all('[name=applicantType]'))on(node,'change',typeChanged)
 function openBook(){
  if(!['member','guest'].includes(mode)||busy)return
  const who=mine()
  if(!who){
   nick.value=alias.value.trim()
   all('[name=tryType]').forEach(r=>r.checked=r.value===kind())
  }
  $('#use').hidden=!!who||done
  $('.maker').hidden=!!who
  popup.dataset.mode=who?'resident':'guest'
  $('#previewTitle').textContent=who?words.mine:words.sample
  $('#privacy').textContent=failedImage?words.failed:who&&live?words.memberText:words.sampleText
  $('#save span').textContent=who&&live?words.saveMember:words.save
  popup.showModal();popup.scrollTop=0;draw(true)
 }
 for(const node of all('[data-open]'))on(node,'click',openBook)
 on($('#close'),'click',()=>popup.close())
 on(popup,'click',e=>{
  if(e.target!==popup)return
  const b=popup.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()
 })
 on(nick,'input',()=>draw(true))
 all('[name=tryType]').forEach(r=>on(r,'change',()=>draw(true)))
 function save(){
  if(!painted||!['member','guest'].includes(mode))return
  const stamp=revision,issued=!!mine()&&live
  const error=()=>{$('#privacy').textContent=words.failed;$('#imageIssue').hidden=false}
  draw(true)
  try{
   spread.toBlob(blob=>{
    if(stamp!==revision||ctrl.signal.aborted)return
    if(!blob){error();return}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob);a.download=issued?'Beauville-E-Resident.png':'Beauville-Sample.png'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   },'image/png')
  }catch{error()}
 }
 on($('#save'),'click',save)
 on(download,'click',save)
 on($('#use'),'click',()=>{
  if(!canRegister())return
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
  if(!canRegister()||n<0||n>2)return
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
  if(!canRegister()||submit.disabled)return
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
  if(outcome==='existing'){
   clearAccount();render('checking');refresh();return
  }
  if(['demoBody','success','confirm'].includes(outcome)){
   done=true
   if(live)receipt={name:data.get('alias').trim(),type:data.get('applicantType')==='agent'?'ai':'human',edition:starting.type}
   redraw();progress();form.hidden=true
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
 if(live){
  render('checking')
  on($('#retry'),'click',()=>{render('checking');refresh()})
  if(typeof watchBeauville==='function')refresh=watchBeauville(render,()=>busy,ctrl.signal)
  else render('problem')
 }else{
  render(memberPreview?'member':'guest',memberPreview?sample():null)
  on($('#tryMember'),'click',()=>{render('member',sample());window.scrollTo({top:0})})
  on($('#tryGuest'),'click',()=>{render('guest');window.scrollTo({top:0})})
 }
 on(window,'pageshow',typeChanged)
 return ()=>{ctrl.abort();clearInterval(timer)}
}
