// Do major, 1 = middle C. A dash extends the previous note by one beat.
const melodies=[
  // https://notesandsargam.com/twinkle-twinkle-little-star/
  ['Küçük Yıldız','1155665-4433221-5544332-5544332-1155665-4433221-'],
  // https://melodymakers.ae/blog/ode-to-joy-piano-notes
  ['Neşeye Övgü · Tema','3345543211233.22-3345543211232.11-'],
  // https://www.elenco.com/wp-content/uploads/2013/04/SCS-185_Manual.pdf#page=22
  ['Mary’nin Kuzusu','3212333-222-355-3212333322321---']
].map(([name,pattern])=>{
  const keys=[],beats=[]
  for(const symbol of pattern){
    if(symbol==='-')beats[beats.length-1]++
    else if(symbol==='.')beats[beats.length-1]=1.5
    else{keys.push(+symbol);beats.push(beats.at(-1)===1.5 ? .5 : 1)}
  }
  return {name,keys,beats,guitar:keys.map(k=>['21','23','10','11','13','15'][k-1])}
})
const pianoShortcuts='12345678WETYU'
const kits = {
  piano:{
    tuning:[60,62,64,65,67,69,71,72,61,63,66,68,70],
    wave:[0,1,.42,.22,.12,.06,.035,.018,.01],
    help:'Kamerada açık parmağını tuşa getir, bükerek çal ve açarak bırak. Beyaz tuşlar 1–8, siyah tuşlar W E T Y U. Aynı notayı tekrarlamak için bırakıp yeniden bas.',
    lessons:[
      {name:'Do majör dizisi',steps:Array.from('12345678',k=>k+'0')},
      {name:'Arpej',steps:Array.from('1358531',k=>k+'0')},
      {name:'Akorlar · Do, Fa, Sol',steps:['xxx0x0x0','0x0x0xxx','x0x0x0xx']},
      ...melodies.map(({name,keys})=>({name,steps:keys.map(k=>k+'0')}))
    ]
  },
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
    tuning:[0,1,2,3,4,5,6,7], labels:['Bas davul','Trampet','Hi-hat','Üst tom','Orta tom','Pes tom','Crash zil','Ride zil'],
    help:'Full ekipman bateri · Kamerada ellerin bagete dönüşür; davul ve zillere vur, tıkla veya 1–8 tuşlarını kullan. Yeşil hedefleri birlikte vur.',
    lessons:[
      {name:'Dört vuruş',steps:['10','20','10','20']},
      {name:'Tom geçişi',steps:['40','40','50','50','60']},
      {name:'Eşzamanlı vuruşlar',steps:['xxx0x0','xxx00x','xxx0x0','xxx00x']},
      {name:'🥁 We Will Rock You',steps:['10','10','20','10','10','20']},
      {name:'🥁 Billie Jean (Pop/Rock)',steps:['xxxxx0x0','xxxxx0xx','xxxxx00x','xxxxx0xx']},
      {name:'🥁 Back in Black (Groove)',steps:['x0xxx0x0','xxxxx0xx','xxxxx00x','xxxxx0xx','xxxxx0x0','xxxxx0xx','xxxxx00x','xxxxx0xx']},
      {name:'🥁 Seven Nation Army',steps:['xxxxx0x0','xxxxx0x0','xxxxx00x','xxxxx0x0']},
      {name:'🥁 Smells Like Teen Spirit',steps:['x0xxx0x0','xxxxx00x','xxxxx0x0','xxxxx00x','0xxxx0x0','xxxxx00x']}
    ]
  }
}
function drumRadius(s){
  return [102,76,66,66,70,82,80,86][s]||80
}
function kitPosition(mode,s){
  if(mode==='piano')return s<8?[140+120*s,88]:[80+120*[1,2,4,5,6][s-8],-90]
  if(mode==='harp')return [175+110*s,0]
  if(mode==='drums')return [[560,110],[365,95],[175,15],[445,-75],[675,-75],[805,105],[245,-160],[915,-145]][s]||[560,0]
  return [0,80-s*80]
}
function kitHit(mode,x,y){
  if(mode==='piano'){
    if(y< -160||y>160||x<80||x>=1040)return
    if(y<25)for(let s=8;s<13;s++)if(Math.abs(x-kitPosition(mode,s)[0])<34)return {s,f:0}
    return {s:Math.floor((x-80)/120),f:0}
  }
  let best, bestD=Infinity
  for(let s=0;s<kits[mode].tuning.length;s++){
    const [cx,cy]=kitPosition(mode,s)
    if(mode==='baglama'){
      const f=Math.round((895-x)/90)
      if(Math.abs(y-cy)<38 && f>=0 && f<=7)return {s,f}
    }else if(mode==='harp'){
      if(Math.abs(x-cx)<50 && Math.abs(y)<185)return {s,f:0}
    }else{
      const dist=Math.hypot(x-cx,y-cy)
      if(dist<drumRadius(s)+12 && dist<bestD){bestD=dist;best={s,f:0}}
    }
  }
  return best
}
function drumBuffer(ac,s){
  const duration=[.45,.26,.11,.36,.44,.54,1.1,1.3][s]||.35
  const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate)
  const data=buffer.getChannelData(0)
  let phase=0,prev=0,p2=0
  for(let i=0;i<data.length;i++){
    const t=i/ac.sampleRate, noise=Math.random()*2-1
    if(s===0){
      phase+=2*Math.PI*(44+86*Math.exp(-t*28))/ac.sampleRate
      data[i]=Math.max(-1,Math.min(1,(Math.sin(phase)+.18*noise*Math.exp(-t*45))*Math.exp(-5.5*t/duration)))
    }else if(s===1){
      phase+=2*Math.PI*(190+60*Math.exp(-t*35))/ac.sampleRate
      data[i]=Math.max(-1,Math.min(1,(.38*Math.sin(phase)+.62*(noise-.4*prev))*Math.exp(-6.5*t/duration)))
    }else if(s===2||s===6||s===7){
      const hp=(noise-prev)*.65-(p2*.2)
      const bell=s===7?Math.sin(2*Math.PI*740*t)*.22*Math.exp(-t*5)+Math.sin(2*Math.PI*1110*t)*.14*Math.exp(-t*7):0
      data[i]=Math.max(-1,Math.min(1,(hp*(s===2?.8:.65)+bell)*Math.exp(-(s===2?9:4.2)*t/duration)))
    }else{
      const baseF=[195,145,105][s-3]||140, span=[60,50,40][s-3]||45
      phase+=2*Math.PI*(baseF-span*(1-Math.exp(-t*14)))/ac.sampleRate
      data[i]=(.9*Math.sin(phase)+.1*noise*Math.exp(-t*30))*Math.exp(-5.2*t/duration)
    }
    p2=prev; prev=noise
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
if(typeof module!=='undefined')module.exports={melodies,kits,kitHit,kitPosition,drumRadius,drumHits,drumBuffer,guitarBuffer}
