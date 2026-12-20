(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = (sel, parent=document) => [...parent.querySelectorAll(sel)];
  const main = document.querySelector('main');
  const words = JSON.parse(main.dataset.words);
  const isDemo = main.dataset.mode === 'demo';
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !$('ideas').hidden) {showIdeas(false);$('inspire').focus()}
  });

  const form=$('weddingForm'), box=$('weddingError'), btn=$('weddingBtn'), desk=$('weddingFormPanel');
  const self=$('myName'), email=$('partnerEmail'), vow=$('myVow'), witness=$('myWitness');
  const dlg=$('bookDialog'), names=all('.left .name'), vows=all('.left .vow');
  const inputs=[self,email,vow,witness];
  const radios=all('input[name="regType"]',form);
  let submitted=false, both=false, busy=false, previousVow='', hasExample=false;
  function read(){
    return {
      name:self.value.trim(), address:email.value.trim().toLowerCase(),
      vow:vow.value.trim(), witness:witness.value.trim(),
      tier:radios.find(r=>r.checked).value
    }
  }
  function refresh(){
    updateExample();
    const value=read();
    names.forEach(el=>{
      el.textContent=value.name||words.yourName;
      el.classList.toggle('long',el.textContent.length>14);
    });
    vows.forEach(el=>{
      el.textContent=value.vow || (submitted?'':words.yourLine);
      el.classList.toggle('long',el.textContent.length>28 || el.textContent.includes('\n'));
    });
    all('.left .witness').forEach(el=>el.textContent=value.witness?words.witnessLine+value.witness:'');
    all('.right .name').forEach(el=>el.textContent=both?words.demoPartner:words.partnerName);
    all('.right .vow').forEach(el=>{
      el.textContent=both?words.three:(submitted?words.await:words.blankPage);
      el.classList.toggle('long',both);
    });
    radios.forEach(r=>r.parentElement.classList.toggle('selected',r.checked));
    $('terms').textContent=value.tier==='free'?words.freeDetail:words.permDetail;
    const full=dlg.querySelector('.full');
    full.querySelector('strong').textContent=value.name;
    const ps=all('p',full);
    ps[0].textContent=value.vow;
    ps[1].textContent=value.witness?words.witnessLine+value.witness:'';
    const clip=all('.left .entry',$('spread')).some(e=>e.scrollHeight>e.clientHeight+1 || e.scrollWidth>e.clientWidth+1);
    $('snippet').hidden=!clip;
    full.hidden=!clip && window.innerWidth>650;
  }
  function openBook(){
    refresh();
    dlg.showModal();
  }
  $('mobileBook').addEventListener('click',openBook);
  $('bookZoom').addEventListener('click',openBook);
  $('enlarge').addEventListener('click',openBook);
  $('dismiss').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{
    if(e.target!==dlg) return;
    const r=dlg.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dlg.close();
  });
  function showIdeas(shown){
    $('ideas').hidden=!shown;
    $('inspire').setAttribute('aria-expanded',String(shown));
  }
  $('inspire').addEventListener('click',()=>showIdeas($('ideas').hidden));
  all('button',$('ideas')).forEach(b=>b.addEventListener('click',()=>{
    previousVow=vow.value;
    vow.value=b.textContent;
    $('undo').hidden=false;
    showIdeas(false);
    refresh();
    vow.focus();
  }));
  $('undo').addEventListener('click',()=>{
    vow.value=previousVow; $('undo').hidden=true;
    refresh();vow.focus();
  });
  function updateExample(){
    if(!isDemo)return;
    $('example').hidden=!hasExample && inputs.some(el=>el.value.trim());
    $('example').textContent=hasExample?words.clear:words.example;
  }
  form.addEventListener('input',e=>{
    if(e.target===vow) $('undo').hidden=true;
    if(e.target===self) self.setCustomValidity('');
    if(inputs.includes(e.target)) hasExample=false;
    box.hidden=true;
    refresh();
  });
  radios.forEach(r=>r.addEventListener('change',refresh));
  window.addEventListener('resize',refresh);
  window.addEventListener('pageshow',refresh);
  function present(){
    submitted=true;
    form.hidden=true;
    $('weddingConfirm').hidden=false;
    if(!isDemo) $('weddingConfirmDetail').textContent=words.pendingLine;
    desk.classList.add('sent');
    $('weddingConfirm').focus({preventScroll:true});
    desk.scrollIntoView({block:'start'});
    refresh();
  }
  function showError(message,login=false){
    box.querySelector('span').textContent=message;
    box.querySelector('.authLink').hidden=!login;
    box.hidden=false;
    box.focus();
  }

  // The preview bundle has no remote client and never sends a request.
    function client(){
    return typeof supabaseClient !== 'undefined' ? supabaseClient : null;
  }
  async function active(db,id){
    const {data,error}=await db.from('wedding_registrations')
      .select('id').or('initiator_id.eq.'+id+',partner_id.eq.'+id)
      .eq('status','confirmed').maybeSingle();
    if(error) throw error;
    return !!data;
  }
  async function send(v){
    const db=client();
    if(!db)throw new Error('unavailable');
    const auth=await db.auth.getSession();
    if(auth.error)throw auth.error;
    const user=auth.data.session?.user;
    if(!user){showError(words.logFirst,true);return false}
    if(v.address===user.email?.toLowerCase()){showError(words.self);return false}
    if(await active(db,user.id)){showError(words.already);return false}
    const {data:partner,error}=await db.from('residents').select('id').eq('email',v.address).maybeSingle();
    if(error)throw error;
    if(!partner){showError(words.missing);return false}
    if(partner.id===user.id){showError(words.self);return false}
    if(await active(db,partner.id)){showError(words.taken);return false}
    const {error:insertError}=await db.from('wedding_registrations').insert({
      initiator_id:user.id,initiator_name:v.name,initiator_vow:v.vow||null,
      initiator_witness:v.witness||null,partner_email:v.address,partner_id:partner.id,
      registration_type:v.tier,status:'pending'
    });
    if(insertError)throw insertError;
    return true;
  }
  async function availability(){
    try{
      const result=await client().auth.getSession();
      if(result.error)throw result.error;
      $('loginNote').hidden=!!result.data.session?.user;
    }catch{
      showError(words.fail);
    }
  }
  availability();

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy || submitted) return;
    box.hidden=true;
    const value=read();
    if(!value.name){
      self.setCustomValidity(words.invalid);self.reportValidity();return;
    }
    if(!form.reportValidity()) return;
    busy=true;
    $('fields').disabled=true;
    const normal=btn.textContent;
    btn.textContent=words.sending;
    try{
      if(await send(value)) present();
    }catch{
      showError(words.fail);
    }finally{
      busy=false;
      $('fields').disabled=false;
      btn.textContent=normal;
      if(!box.hidden)box.focus();
    }
  });
    $('copyPrompt').addEventListener('click',async ()=>{
    const target=$('prompt');
    const feedback=$('feedback');
    try{
      await navigator.clipboard.writeText(target.textContent);
      feedback.textContent=words.copied;
    }catch{
      const range=document.createRange();
      range.selectNodeContents(target);
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      feedback.textContent=words.fallback;
    }
  });

    // Static samples never change the registration or the choice made in a resident account.
  const samples=$('certificates'), stage=$('sampleStage');
  const pages=all('.samplePage',samples), tabs=all('.sampleTab',samples);
  let current=0;
  function chooseSample(index) {
    current=(index+pages.length)%pages.length;
    pages.forEach((page,n)=>{page.hidden=n!==current;});
    $('sampleNumber').textContent=pages[current].dataset.caption;
  }
  function showGrid(restoreFocus=false){
    $('sampleFocus').hidden=true;
    $('sampleGrid').hidden=false;
    if(restoreFocus)tabs[current].focus();
  }
  function openSample(index){
    $('sampleGrid').hidden=true;
    $('sampleFocus').hidden=false;
    chooseSample(index);
    $('allDesigns').focus({preventScroll:true});
    samples.scrollTop=0;
  }
  $('allDesigns').addEventListener('click',()=>showGrid(true));
  function showSamples() {
    if(!samples.open){
      showGrid();
      samples.showModal();
      samples.scrollTop=0;
    }
  }
  all('.seeSamples').forEach(button=>button.addEventListener('click',showSamples));
  $('prevSample').addEventListener('click',()=>chooseSample(current-1));
  $('nextSample').addEventListener('click',()=>chooseSample(current+1));
  tabs.forEach((button,index)=>button.addEventListener('click',()=>openSample(index)));
  samples.addEventListener('keydown',e=>{
    if(!$("sampleGrid").hidden || e.metaKey||e.altKey||e.ctrlKey)return;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    chooseSample(e.key==='Home'?0:e.key==='End'?pages.length-1:current+(e.key==='ArrowRight'?1:-1));
  });
  let start=null;
  stage.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{start=null});
  stage.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>42&&Math.abs(dx)>1.5*Math.abs(dy))chooseSample(current+(dx<0?1:-1));
    start=null;
  },{passive:true});
  $('closeSamples').addEventListener('click',()=>samples.close());
  samples.addEventListener('click',e=>{
    if(e.target!==samples)return;
    const r=samples.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)samples.close();
  });
  samples.addEventListener('close',()=>{
    start=null;
    if(window.location.hash==='#certificates'){
      try{history.replaceState(history.state,'',window.location.pathname+window.location.search)}catch{}
    }
  });
  function fromBookmark(){
    if(window.location.hash==='#certificates')showSamples();
    else if(samples.open)samples.close();
  }
  window.addEventListener('hashchange',fromBookmark);
  fromBookmark();

  $('fields').disabled=false;
  refresh();
})();
