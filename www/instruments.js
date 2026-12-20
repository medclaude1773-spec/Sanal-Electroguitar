const kits = {
  baglama: {
    tuning:[57,50,55], wave:[0,1,.68,.32,.45,.16,.28,.1,.15],
    help:'Kara düzen · Alt La3, orta Re3, üst Sol3. Her sıra bir tel grubunu temsil eder. 0 açık, 1–7 yarım seslik perdelerdir.',
    lessons:[
      {name:'Açık teller', steps:['10','20','30','20','10']},
      {name:'La ezgisi', steps:['10','12','13','15','13','12','10']},
      {name:'Çift sesler', steps:['x00','0x0','00x']}
    ]
  },
  harp: {
    tuning:[60,62,64,65,67,69,71,72], wave:[0,1,.24,.11,.045,.02,.01,.005,.002],
    help:'Do majör · Soldan sağa Do4 ile Do5 arasındaki sekiz dikey teli çal. Birlikte gösterilen telleri aynı anda çek.',
    lessons:[
      {name:'Do majör dizisi',steps:['10','20','30','40','50','60','70','80']},
      {name:'Arpej',steps:['10','30','50','80','50','30','10']},
      {name:'Üçlü akorlar',steps:['xxx0x0x0','0x0x0xxx','x0x0x0xx']}
    ]
  },
  drums: {
    tuning:[0,1,2,3,4,5], labels:['Bas davul','Trampet','Hi-hat','Tom','Pes tom','Zil'],
    help:'Kamerada ellerin bagete dönüşür; pedlere vur, tıkla veya 1–6 tuşlarını kullan. Yeşil pedleri birlikte vur. Mikrofon bas davul, trampet ve hi-hat için yaklaşık bir tahmin verir.',
    lessons:[
      {name:'Dört vuruş',steps:['10','20','10','20']},
      {name:'Tom geçişi',steps:['40','40','50','50','60']},
      {name:'Eşzamanlı vuruşlar',steps:['xxx0x0','xxx00x','xxx0x0','xxx00x']}
    ]
  }
}
function kitPosition(mode,s){
  if(mode==='harp')return [175+110*s,0]
  if(mode==='drums')return [265+295*(s%3),s<3?-110:110]
  return [0,80-s*80]
}
function kitHit(mode,x,y){
  for(let s=0;s<kits[mode].tuning.length;s++){
    const [cx,cy]=kitPosition(mode,s)
    if(mode==='baglama'){
      const f=Math.round((895-x)/90)
      if(Math.abs(y-cy)<38 && f>=0 && f<=7)return {s,f}
    }else if(mode==='harp'?Math.abs(x-cx)<50 && Math.abs(y)<185:Math.hypot(x-cx,y-cy)<96){
      return {s,f:0}
    }
  }
}
function drumBuffer(ac,s){
  const duration=[.42,.25,.1,.36,.48,.8][s]
  const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate)
  const data=buffer.getChannelData(0)
  let phase=0,prev=0
  for(let i=0;i<data.length;i++){
    const t=i/ac.sampleRate, noise=Math.random()*2-1
    phase+=2*Math.PI*([55,185,0,143,100,0][s]+95*Math.exp(-t*42))/ac.sampleRate
    const tone=Math.sin(phase)
    const sample=s===1?.35*tone+.65*noise:s===2||s===5?(noise-prev)*.5:tone
    data[i]=sample*Math.exp(-6*t/duration)
    prev=noise
  }
  return buffer
}
function drumHits(db,rate){
  const peaks=[-Infinity,-Infinity,-Infinity]
  for(let i=1;i<db.length;i++){
    const f=i*rate/(2*db.length)
    const band=f>=40&&f<110?0:f>=150&&f<350?1:f>=5000&&f<12000?2:-1
    if(band>=0)peaks[band]=Math.max(peaks[band],db[i])
  }
  return peaks.flatMap((v,i)=>v>-55&&v>=Math.max(...peaks)-18?[i]:[])
}
function guitarBuffer(ac,freq,duration=2.2){
  const len=Math.ceil(ac.sampleRate*duration)
  const buffer=ac.createBuffer(1,len,ac.sampleRate)
  const data=buffer.getChannelData(0)
  const n=Math.max(2,Math.round(ac.sampleRate/freq))
  const ring=new Float32Array(n)
  let sum=0
  for(let i=0;i<n;i++){
    const prev=i?ring[i-1]:0
    ring[i]=.65*(Math.random()*2-1)+.35*prev
    sum+=ring[i]
  }
  const mean=sum/n
  for(let i=0;i<n;i++)ring[i]-=mean
  let p=0, peak=0
  for(let i=0;i<len;i++){
    const s=ring[p]
    data[i]=s
    if(Math.abs(s)>peak)peak=Math.abs(s)
    const next=(p+1)%n
    ring[p]=.9965*.5*(ring[p]+ring[next])
    p=next
  }
  if(peak>0){
    const gain=Math.min(.95,.95/peak)
    for(let i=0;i<len;i++)data[i]*=gain
  }
  return buffer
}
if(typeof module!=='undefined')module.exports={kits,kitHit,kitPosition,drumHits,drumBuffer,guitarBuffer}
