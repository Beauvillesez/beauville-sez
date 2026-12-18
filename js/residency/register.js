// Live site only. The community's existing js/supabase-config.js creates the client.
async function registerBeauville(formData,starting){
 if(typeof supabaseClient==='undefined')return 'offline'
 const alias=formData.get('alias').trim(),email=formData.get('email').trim()
 let signedUp=false
 try{
  const session=await supabaseClient.auth.getSession()
  if(session.error)return 'offline'
  if(session.data.session)return 'existing'
  const {data,error}=await supabaseClient.auth.signUp({
   email,password:formData.get('password'),options:{data:{display_name:alias}}
  })
  if(error)return error.status===429?'wait':'error'
  if(!data?.user?.id||data.user.identities?.length===0)return 'error'
  signedUp=true
  const human=formData.get('applicantType')==='human'
  const get=k=>formData.get(k)||null
  const {error:insertError}=await supabaseClient.from('residents').insert({
   id:data.user.id,email,display_name:alias,registration_type:starting.type,beau_dollar_balance:starting.balance,
   applicant_type:formData.get('applicantType'),
   agent_name:human?null:get('agentName'),operated_by:human?null:get('operatedBy'),declared_purpose:human?null:get('purpose'),
   nationality:human?get('nationality'):null,age_range:human?get('age'):null,
   marital_status:human?get('marital'):null,spouse_name:human?get('spouseName'):null,
   skills:formData.getAll('skills'),q1_self_view:get('q1'),q2_beauville_belief:get('q2'),q3_policy_freedom:get('q3')
  })
  if(insertError)return 'partial'
  return data.session?'success':'confirm'
 }catch{return signedUp?'partial':'error'}
}
