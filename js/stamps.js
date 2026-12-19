/* Travel souvenir printing. One fixed ink impression per trip. */
const SERIF='"Source Serif 4",Georgia,"Times New Roman","Liberation Serif","Songti SC","Noto Serif CJK SC",SimSun,serif'
const SANS='"Source Sans 3",Arial,"Liberation Sans","PingFang SC","Microsoft Yahei","Noto Sans CJK SC",sans-serif'
const inks=['#ad3b2d','#205493','#007265']
const printCopy={
 en:{journal:'TRAVEL JOURNAL',pair:'JOURNEY FOR TWO',single:'HAPPY TRAVELS',arc:[2.11,1.97]},
 zh:{journal:'旅行纪念册',pair:'双人同行',single:'旅途愉快',arc:[1.18,1.18]},
 fr:{journal:'CARNET DE VOYAGE',pair:'VOYAGE À DEUX',single:'BON VOYAGE',arc:[2.06,1.89]}
}
function setType(c,px,face,bold=500){c.font=bold+' '+px+'px '+face;c.textAlign='center';c.textBaseline='middle'}
function fit(c,text,x,y,px,max,face=SERIF,bold=600,gap=0){
 c.save();if('letterSpacing' in c)c.letterSpacing=gap+'px'
 setType(c,px,face,bold)
 if(c.measureText(text).width>max)setType(c,Math.max(px*.59,px*max/c.measureText(text).width),face,bold)
 c.fillText(text,x+gap/2,y,max);c.restore()
}
function path(c,pts,fill=false){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
 if(fill){c.closePath();c.fill()}else c.stroke()
}
function circ(c,x,y,r,fill=false){c.beginPath();c.arc(x,y,r,0,2*Math.PI);fill?c.fill():c.stroke()}
function sparkle(c,x,y,d,n=4){
 const p=[];for(let i=0;i<2*n;i++){const a=i*Math.PI/n,r=i%2?d*.38:d;p.push([x+r*Math.sin(a),y-r*Math.cos(a)])}path(c,p,true)
}
function curved(c,word,rad,span,below,size){
 c.save();setType(c,size,SANS,700)
 const dir=below?-1:1
 for(let i=0;i<word.length;i++){
  const angle=dir*(i/(word.length-1)-.5)*span
  c.save();c.rotate(angle);c.fillText(word[i],0,-rad*dir);c.restore()
 }
 c.restore()
}
function waves(c,y,w,rows){
 c.lineWidth=3
 for(let j=0;j<rows;j++){
  const p=[]
  for(let i=-w+10*j;i<=w-j*10;i++)p.push([i,y+9*j+2*Math.sin(i*.16+.9*j)])
  path(c,p)
 }
}
function gull(c,x,y,r){
 c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-r*.4,y-r*.1,x,y+r*.4);c.quadraticCurveTo(x+r*.45,y-r*.28,x+r,y-1);c.stroke()
}
function vignette(c,theme){
 c.lineWidth=4
 if(theme===0){
  path(c,[[-48,-79],[44,-79],[30,-66],[-33,-66]],true)
  path(c,[[-3,-87],[-3,-143]])
  path(c,[[-10,-136],[-46,-86],[-10,-86]],true)
  path(c,[[4,-129],[4,-86],[39,-86]],true)
  gull(c,53,-120,13);gull(c,73,-101,10)
  waves(c,-60,83,1)
 }else if(theme===1){
  path(c,[[-105,-62],[-51,-121],[-32,-98],[4,-143],[30,-108],[50,-127],[109,-62]],false)
  path(c,[[-98,-62],[-51,-117],[-68,-81],[-47,-88],[-33,-72],[4,-138],[-4,-103],[7,-111],[36,-75],[50,-123],[55,-93],[100,-62]],true)
  circ(c,-43,-144,10,true);sparkle(c,79,-115,9)
 }else{
  c.lineWidth=4;circ(c,40,-103,18)
  for(let i=0;i<10;i++){let a=i*Math.PI/5;path(c,[[40+25*Math.cos(a),-103+25*Math.sin(a)],[40+31*Math.cos(a),-103+31*Math.sin(a)]])}
  path(c,[[-23,-67],[-28,-92],[-43,-115],[-33,-93],[-32,-67]],true)
  for(const [x,y] of [[-88,-114],[-71,-143],[-14,-147],[0,-118],[-10,-99],[-70,-88]]){
   c.beginPath();c.moveTo(-43,-115);c.quadraticCurveTo((x-43)/2,y-21,x,y);c.quadraticCurveTo((x-43)/2,y-5,-43,-115);c.fill()
  }
  c.beginPath();c.moveTo(-87,-65);c.quadraticCurveTo(-23,-84,26,-65);c.fill();waves(c,-59,88,1)
 }
}
function stamp(canvas,trip){
 const c=canvas.getContext('2d'),ink=inks[trip.theme]
 c.clearRect(0,0,512,512);c.save();c.translate(256,256);c.rotate(-.135)
 c.fillStyle=c.strokeStyle=ink;c.lineJoin=c.lineCap='round'
 c.lineWidth=8;circ(c,0,0,224)
 c.lineWidth=2.2;circ(c,0,0,214)
 c.lineWidth=3.5;circ(c,0,0,169);c.lineWidth=2
 for(let i=0;i<144;i++){
  if((i>26&&i<42)||(i>102&&i<118)){
   c.save();c.rotate(i*Math.PI/72);path(c,[[0,-205],[0,-(i%3===0?188:197)]]);c.restore()
  }
 }
 curved(c,'BEAUVILLE SEZ',191,1.80,false,30)
 const lang=trip.printLanguage||'en',copy=printCopy[lang]
 curved(c,trip.pair?copy.pair:copy.single,191,copy.arc[trip.pair?0:1],true,lang==='zh'?30:26)
 if(lang==='zh'){
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const a=side*(.79+j*.083)
    circ(c,191*Math.sin(a),191*Math.cos(a),j===1?3.4:2.2,true)
   }
  }
 }
 for(let x of [-1,1]){
  sparkle(c,x*166,-95,10,5);sparkle(c,x*178,72,9,5)
 }
 vignette(c,trip.theme)
 c.lineWidth=4
 path(c,[[-159,-42],[159,-42]]);path(c,[[-159,45],[159,45]])
 const title=trip.place
 setType(c,51,SERIF,700)
 if(c.measureText(title).width>490){
  const a=Array.from(title);let k=Math.ceil(a.length/2)
  const split=a.map((ch,i)=>ch===' '?i:-1).filter(i=>i>=k*.5&&i<=1.45*k).sort((a,b)=>Math.abs(a-k)-Math.abs(b-k))[0]
  k=split||k
  fit(c,a.slice(0,k).join('').trim(),0,-18,34,299,SERIF,700)
  fit(c,a.slice(k).join('').trim(),0,20,34,299,SERIF,700)
 }else fit(c,title,0,3,59,301,SERIF,700,1.2)
 fit(c,trip.date.replaceAll('-',' · '),0,83,27,262,SANS,700,2.2)
 if(trip.pair){
  c.lineWidth=3.8;circ(c,-10,125,15);circ(c,10,125,15)
  for(let i of [1,-1]){path(c,[[i*37,125],[i*76,125]]);sparkle(c,i*85,125,5)}
 }else{sparkle(c,0,126,17,8);path(c,[[-68,126],[-25,126]]);path(c,[[25,126],[68,126]])}
 c.restore()
 // Sparse gaps and tiny scattered pinholes give the hand stamp its dry ink edge.
 let n=9371+trip.theme
 const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 const data=c.getImageData(0,0,512,512)
 for(let i=3;i<data.data.length;i+=4)if(data.data[i])data.data[i]*=.74+.26*rand()
 c.putImageData(data,0,0);c.save();c.globalCompositeOperation='destination-out'
 for(let i=0;i<5300;i++){
  c.globalAlpha=.26+rand()*.65
  circ(c,rand()*512,rand()*512,rand()**3*2.1+.18,true)
 }
 c.restore()
}
function paper(canvas,bg,trip,index){
 const language=trip.printLanguage||'en'
 const c=canvas.getContext('2d'),x=1152,navy='#143b51'
 c.save();c.drawImage(bg,0,0,1536,1024)
 c.fillStyle=navy;fit(c,'BEAUVILLE SEZ',x,115,45,470,SERIF,600,6)
 c.fillStyle=c.strokeStyle='#98672d'
 fit(c,printCopy[language].journal,x,166,language==='zh'?24:language==='fr'?18:19,310,SANS,600,language==='zh'?10:3.6)
 c.lineWidth=1.7
 for(let d of [-1,1]){path(c,[[x+d*165,165],[x+d*241,165]]);sparkle(c,x+d*248,165,5)}
 const holder=trip.names[index],other=trip.names[1-index]
 const withName={zh:'与 '+other+' 同行',en:'With '+other,fr:'Avec '+other}
 const solo={zh:'独自旅行',en:'Solo journey',fr:'Voyage en solo'}
 c.fillStyle='#173f57';fit(c,holder,x,229,46,533,SERIF,600,1)
 c.fillStyle='#285f6b';fit(c,trip.pair?withName[language]:solo[language],x,281,26,505,SANS,500,1)
 // Keep the sailing boat and both wings unobstructed.
 c.fillStyle=navy;fit(c,'BeauvilleSEZ.org',x,960,26,300,SERIF,600,1.7)
 c.restore()
}
function impress(canvas,mark){
 const c=canvas.getContext('2d');c.save();c.globalCompositeOperation='multiply';c.drawImage(mark,896,291);c.restore()
}

'use strict'
const content={
 zh:{title:'旅行纪念章',tagline:'两本护照，一段共同的旅程。',single:'想去的地方，都可以先在这里留一枚章。',solo:'独自旅行',pair:'双人同行',destination:'目的地',day:'旅行日期',name:'我的昵称',companion:'旅伴昵称',style:'印章款式',sail:'帆影',peaks:'山峦',isle:'椰岛',press:'盖上纪念章',save:'保存当前页（PNG）',both:'保存两页（ZIP）',edit:'修改',again:'下一站',note:'博维尔数字护照 · 旅行纪念，非出入境记录',policy:'仅在本机生成，离开前请保存。',large:'放大',close:'关闭',empty:'请填写此项。',bad:'图片未能载入，请重新打开本页。',saveError:'未能保存，请重试或单独保存当前页。',draft:'印章预览 · 点昵称可翻看各自的纪念页。',draft1:'印章预览 · 可填写真实或想象中的目的地。',sealed:'两页已盖章，点昵称可切换。',sealed1:'已盖章，记得保存这段旅行。',saving:'正在准备文件…',where:'例如 温哥华',open:'查看旅行纪念页',samples:['洛阿岛','林安','阿斯特拉']},
 en:{title:'Travel stamps',tagline:'Two passports, one journey.',single:'A keepsake for every place you dream of visiting.',solo:'Solo trip',pair:'Together',destination:'Destination',day:'Travel date',name:'Your name',companion:'Travel partner',style:'Stamp design',sail:'Sailboat',peaks:'Peaks',isle:'Island',press:'Stamp the page',save:'Save this page (PNG)',both:'Save both pages (ZIP)',edit:'Edit',again:'Next stop',note:'Beauville digital passport · Souvenir only, not a border record',policy:'Created on your device. Save before leaving.',large:'Enlarge',close:'Close',empty:'Please fill in this field.',bad:'Could not load the artwork. Please reopen this page.',saveError:'Please try again or save each page separately.',draft:'Preview · Select a name to see each page.',draft1:'Preview · Choose a real or imaginary destination.',sealed:'Both pages stamped. Select a name to switch.',sealed1:'Stamped. Save your keepsake before leaving.',saving:'Preparing your download…',where:'e.g. Vancouver',open:'View travel page',samples:['Loa Island','Alex Lin','Astra']},
 fr:{title:'Tampons de voyage',tagline:'Deux passeports, un voyage à deux.',single:'Un souvenir pour chaque lieu qui vous fait rêver.',solo:'En solo',pair:'À deux',destination:'Destination',day:'Date du voyage',name:'Votre nom',companion:'Partenaire',style:'Motif du tampon',sail:'Voilier',peaks:'Sommets',isle:'Île',press:'Apposer le tampon',save:'Cette page (PNG)',both:'Les deux pages (ZIP)',edit:'Modifier',again:'Autre escale',note:'Passeport de Beauville · Souvenir sans valeur officielle',policy:'Créé sur cet appareil. Enregistrez avant de partir.',large:'Agrandir',close:'Fermer',empty:'Veuillez remplir ce champ.',bad:'Illustration indisponible. Rouvrez la page.',saveError:'Réessayez ou enregistrez chaque page séparément.',draft:'Aperçu · Sélectionnez un nom pour voir sa page.',draft1:'Aperçu · Choisissez un lieu réel ou imaginaire.',sealed:'Deux pages tamponnées. Sélectionnez un nom.',sealed1:'Page tamponnée. Pensez à l’enregistrer.',saving:'Préparation du fichier…',where:'Par ex. Vancouver',open:'Voir le carnet de voyage',samples:['Île de Loa','Alex Lin','Astra']}
}
content.zh.printLanguage='印章语言'
content.en.printLanguage='Stamp language'
content.fr.printLanguage='Langue du tampon'
// ZIP, stored entries. The PNG images are already compressed.
function pack(files){
 const local=[],directory=[]
 let offset=0,len=0
 for(const item of files){
  const name=new TextEncoder().encode(item.name),data=item.data
  let crc=0xffffffff
  for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const header=new Uint8Array(30),h=new DataView(header.buffer)
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,33,true)
  h.setUint32(14,~crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true)
  local.push(header,name,data)
  const entry=new Uint8Array(46),e=new DataView(entry.buffer)
  e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);entry.set(header.subarray(4),6);e.setUint32(42,offset,true)
  directory.push(entry,name);offset+=header.length+name.length+data.length;len+=entry.length+name.length
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer)
 v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,len,true);v.setUint32(16,offset,true)
 return new Blob([...local,...directory,end],{type:'application/zip'})
}
const $=id=>document.getElementById(id)
const fields=[$('place'),$('name1'),$('name2')],form=$('trip'),plate=$('plate'),day=$('day')
const now=new Date()
day.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
let language='zh',printLanguage='en',pair=true,which=0,ready=false,issued=false,saving=false,broken=false
const words=()=>content[language]
const clean=s=>s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ')
function snapshot(){
 const [place,a,b]=fields.map(f=>clean(f.value)||'…')
 return {place,names:[a,b],date:day.value||'····-··-··',pair,printLanguage,theme:Number(form.elements.theme.value)}
}
function status(){
 $('status').textContent=words()[broken?'bad':saving?'saving':(issued?'sealed':'draft')+(pair?'':'1')]
}
function select(id,active){$(id).setAttribute('aria-pressed',String(active))}
function update(){
 const data=snapshot()
 $('journal').textContent=printCopy[printLanguage].journal
 $('journal').lang=printLanguage
 for(const b of document.querySelectorAll('[data-print]'))b.setAttribute('aria-pressed',String(b.dataset.print===printLanguage))
 $('second').hidden=!pair;$('otherField').hidden=!pair;$('name2').disabled=!pair
 $('first').textContent=data.names[0];$('second').textContent=data.names[1]
 select('first',which===0);select('second',which===1);select('one',!pair);select('two',pair)
 document.querySelector('.subtitle').textContent=pair?words().tagline:words().single
 $('results').hidden=!issued;$('press').hidden=issued
 $('saveBoth').hidden=!pair;$('save').classList.toggle('primary',!pair)
 $('save').disabled=$('saveBoth').disabled=$('edit').disabled=$('again').disabled=saving
 $('press').disabled=$('zoom').disabled=!ready
 status()
 $('paper').setAttribute('aria-label',[words().title,data.names[which],data.place,data.date].join(' · '))
 if(ready){paper($('paper'),plate,data,which);stamp($('ink'),data)}
}
function draft(){issued=false;$('book').classList.remove('sealed');update()}
function translate(code){
 fields.forEach((f,i)=>{if(!issued&&!f.dataset.edited&&f.value===words().samples[i])f.value=content[code].samples[i];f.setCustomValidity('')})
 language=code;document.documentElement.lang=code;document.title='Beauville · '+words().title
 document.querySelectorAll('[data-label]').forEach(el=>el.textContent=words()[el.dataset.label])
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===code)))
 $('place').placeholder=words().where;$('close').setAttribute('aria-label',words().close)
 $('travellers').setAttribute('aria-label',words().pair)
 update()
}
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>translate(b.dataset.lang)
for(const b of document.querySelectorAll('[data-print]'))b.onclick=()=>{
 if(printLanguage===b.dataset.print)return
 printLanguage=b.dataset.print;draft()
}
for(const f of fields)f.addEventListener('focus',()=>f.select())
for(const [id,val] of [['one',false],['two',true]])$(id).onclick=()=>{if(pair===val)return;pair=val;which=0;draft()}
for(const [id,i] of [['first',0],['second',1]])$(id).onclick=()=>{which=i;update()}
form.addEventListener('input',e=>{if(fields.includes(e.target))e.target.dataset.edited='1';e.target.setCustomValidity('');draft()})
form.addEventListener('submit',e=>{
 e.preventDefault()
 if(saving||!ready||issued)return
 for(const f of fields)f.setCustomValidity(!f.disabled&&!clean(f.value)?words().empty:'')
 if(!form.reportValidity())return
 issued=true;update()
 $('book').classList.add('sealed')
 if(matchMedia('(max-width:850px)').matches)$('book').scrollIntoView({block:'center',behavior:'instant'})
 ;(pair?$('saveBoth'):$('save')).focus({preventScroll:true})
})
$('edit').onclick=()=>{draft();$('place').focus()}
$('again').onclick=()=>{$('place').value='';which=0;draft();$('place').focus()}
function compose(canvas,trip,index,mark){
 paper(canvas,plate,trip,index)
 impress(canvas,mark)
}
$('zoom').onclick=()=>{
 const data=snapshot()
 compose($('full'),data,which,$('ink'))
 $('viewTitle').textContent=data.names[which]+' · '+data.place
 $('viewer').showModal()
}
$('close').onclick=()=>$('viewer').close()
$('viewer').addEventListener('click',e=>{if(e.target===$('viewer'))$('viewer').close()})
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function exportTrip(both){
 if(!issued||saving||!ready)return
 const trip=snapshot(),active=which,mark=document.createElement('canvas'),page=document.createElement('canvas')
 page.width=1536;page.height=1024;mark.width=mark.height=512;stamp(mark,trip)
 saving=true;update()
 let error=false
 try{
  const items=[]
  for(const i of (both?[0,1]:[active])){
   compose(page,trip,i,mark)
   const blob=await new Promise((resolve,reject)=>page.toBlob(b=>b?resolve(b):reject(Error('png')),'image/png'))
   const filename='Beauville-'+trip.date+'-'+(i+1)+'.png'
   if(!both)download(blob,filename)
   else items.push({name:filename,data:new Uint8Array(await blob.arrayBuffer())})
  }
  if(both)download(pack(items),'Beauville-'+trip.date+'.zip')
 }catch{error=true}
 finally{saving=false;update();if(error)$('status').textContent=words().saveError}
}
$('save').onclick=()=>exportTrip(false)
$('saveBoth').onclick=()=>exportTrip(true)
translate(document.documentElement.lang==='zh'?'zh':document.documentElement.lang==='fr'?'fr':'en')
plate.decode().then(()=>{ready=true;update()}).catch(()=>{broken=true;status()})
