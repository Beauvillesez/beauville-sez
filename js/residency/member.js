// Reads the signed-in resident's profile. This module never creates or updates records.
function watchBeauville(render, registering, signal) {
 const client=typeof supabaseClient==='undefined'?null:supabaseClient
 if(!client){render('problem');return ()=>location.reload()}
 let version=0,active=null,queued=0,subscription
 const current=v=>v===version&&!signal.aborted&&!registering()
 async function refresh(force=false){
  if(signal.aborted||registering())return
  const turn=++version
  const timeout=setTimeout(()=>{
   if(!current(turn))return
   ++version;active=null;render('problem')
  },15000)
  try{
   const session=await client.auth.getSession()
   if(!current(turn))return
   if(session.error)throw session.error
   const id=session.data.session?.user?.id
   if(!id){active=null;render('guest');return}
   if(id===active&&!force)return
   if(active!==id){active=null;render('checking')}
   const verified=await client.auth.getUser()
   if(!current(turn))return
   if(verified.error||verified.data?.user?.id!==id)throw Error('session')
   const result=await client.from('residents')
    .select('display_name,applicant_type,registration_type').eq('id',id).maybeSingle()
   if(!current(turn))return
   if(result.error)throw result.error
   const row=result.data
   const name=typeof row?.display_name==='string'?row.display_name.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g,'').trim():''
   if(!name){active=null;render('missing');return}
   const kind=String(row.applicant_type||'').trim().toLowerCase()
   const type=kind==='human'?'human':['agent','ai'].includes(kind)?'ai':'unspecified'
   const edition=String(row.registration_type||'').trim().toLowerCase()==='pioneer'?'pioneer':'standard'
   active=id
   render('member',{name,type,edition})
  }catch{
   if(current(turn)){active=null;render('problem')}
  }finally{clearTimeout(timeout)}
 }
 function later(force){
  clearTimeout(queued)
  // Never await another auth operation from inside Supabase's auth callback.
  queued=setTimeout(()=>refresh(force),0)
 }
 try{
  subscription=client.auth.onAuthStateChange((event,session)=>{
   if(signal.aborted||event==='INITIAL_SESSION')return
   if(registering())return
   if(event==='SIGNED_OUT'||!session){
    ++version;active=null;clearTimeout(queued);render('guest',null,true);return
   }
   if(session.user?.id!==active){
    ++version;active=null;render('checking')
   }
   later(event==='USER_UPDATED'||event==='TOKEN_REFRESHED')
  }).data.subscription
 }catch{render('problem');return ()=>location.reload()}
 const on=(target,name,fn)=>target.addEventListener(name,fn,{signal})
 on(window,'pageshow',event=>{if(event.persisted)later(true)})
 on(document,'visibilitychange',()=>{if(!document.hidden)later(false)})
 on(window,'pagehide',()=>{clearTimeout(queued);++version;active=null;render('checking')})
 signal.addEventListener('abort',()=>{clearTimeout(queued);subscription.unsubscribe()},{once:true})
 refresh()
 return ()=>refresh(true)
}
