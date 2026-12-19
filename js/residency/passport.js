// A fictional, locally rendered keepsake. No account or document identifiers.
function drawBeauville(canvas,plate,seal,alias,lang,kind,edition){
 const c=canvas.getContext('2d'),cx=1150
 const navy='#123953',teal='#195963',gold='#916325'
 const serif='"Source Serif 4", Georgia, "Times New Roman", "Liberation Serif", "Songti SC", "Noto Serif CJK SC", serif'
 const sans='"Source Sans 3",Arial,"Liberation Sans","PingFang SC","Noto Sans CJK SC",sans-serif'
 const terms={
  zh:['数字居民','人类','AI 代理','社区纪念样本 · 非旅行证件'],
  en:['E-RESIDENT','HUMAN','AI AGENT','SAMPLE  ·  NOT A TRAVEL DOCUMENT'],
  fr:['E-RÉSIDENT','HUMAIN','AGENT IA','SPÉCIMEN  ·  NON VALABLE POUR VOYAGER']
 }[lang]
 if(edition){
  const pioneer=edition==='pioneer'
  terms[3]={
   zh:(pioneer?'先驱者纪念版':'数字居民纪念版')+'  ·  非旅行证件',
   en:(pioneer?'PIONEER':'COMMUNITY')+' EDITION  ·  NOT FOR TRAVEL',
   fr:(pioneer?'ÉDITION PIONNIÈRE':'ÉDITION COMMUNAUTAIRE')+'  ·  SOUVENIR DE FICTION'
  }[lang]
 }
 const name=String(alias).trim().replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g,'').trim()||'Alex Lin'
 c.clearRect(0,0,1536,1024)
 c.drawImage(plate,0,0,1536,1024)
 c.save()
 c.globalCompositeOperation='multiply'
 c.drawImage(seal,cx-93,90,186,186)
 c.restore()
 c.textAlign='center';c.textBaseline='middle'
 function line(text,y,size,weight,face,color,space,width=594) {
  c.save()
  c.font=weight+' '+size+'px '+face;c.fillStyle=color
  if('letterSpacing' in c)c.letterSpacing=space+'px'
  c.fillText(text,cx+space/2,y,width)
  c.restore()
 }
 function ornament(y){
  c.strokeStyle='#b58d52';c.lineWidth=1.8;c.beginPath()
  for (const side of [-1,1]){c.moveTo(cx+side*230,y);c.lineTo(cx+side*24,y)}
  c.stroke();c.fillStyle=gold;c.beginPath()
  for(let i=0;i<8;i++){const r=i%2?4:14;c.lineTo(cx+r*Math.cos(i*Math.PI/4),y+r*Math.sin(i*Math.PI/4))}
  c.fill()
 }
 line('BEAUVILLE SEZ',326,60,600,serif,navy,6,508)
 line('DIGITAL PASSPORT',389,26,600,sans,teal,5)
 ornament(431)
 line(name,503,59,500,serif,navy,.4)
 line(kind==='unspecified'?terms[0]:terms[0]+'   ·   '+terms[kind==='ai'?2:1],570,25,600,sans,teal,2.5)
 line(terms[3],635,21,600,sans,gold,1.1)
 line('BeauvilleSEZ.org',960,26,600,serif,navy,1.7,300)
}
