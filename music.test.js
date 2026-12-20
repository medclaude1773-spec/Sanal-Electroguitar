const test=require('node:test')
const assert=require('node:assert/strict')
const {positions,pitch,hz,chords,detect,identify,gestures}=require('./www/music')
const sorted=a=>a.slice().sort((x,y)=>x-y)

// Compute only the bins used by detect, with the browser's Blackman window.
function spectrum(tones,rate=48000){
 const size=16384, bins=new Float32Array(size/2).fill(-Infinity)
 const samples=Float64Array.from({length:size},(_,i)=>{
   const phase=2*Math.PI*i/size
   return tones.reduce((v,[freq,amp])=>v+amp*Math.sin(2*Math.PI*i*freq/rate),0)*
     (.42-.5*Math.cos(phase)+.08*Math.cos(2*phase))
 })
 for(let k=1;k*rate/size<570;k++){
   const delta=2*Math.PI*k/size
   let x=0,y=0
   for(let j=0;j<size;j++){
     x+=samples[j]*Math.cos(j*delta)
     y+=samples[j]*Math.sin(j*delta)
   }
   bins[k]=20*Math.log10(Math.hypot(x,y)/size)
 }
 return bins
}
test('sessizlik',()=>assert.deepEqual(detect(spectrum([]),48000),[]))
test('tek nota',()=>assert.deepEqual(detect(spectrum([[440,.3]]),48000),[69]))
test('kalın Mi ve harmonikleri',()=>{
 const tones=[.4,.19,.1,.06,.04].map((a,i)=>[hz(40)*(i+1),a])
 assert.deepEqual(detect(spectrum(tones),48000),[40])
})
const expected=[[40,47,52,55,59,64],[45,52,57,60,64],[50,57,62,66]]
chords.forEach(({tab,name},i)=>test(name,()=>{
 const notes=expected[i]
 assert.deepEqual(sorted(positions(tab).map(pitch)),notes)
 for(const rate of [44100,48000]){
   const result=detect(spectrum(notes.map(n=>[hz(n),.12]),rate),rate)
   assert.deepEqual(sorted(result),notes)
   assert.equal(identify(result),name)
 }
}))
test('iki el, sıra değişimi, kısa kayıp, bağımsız bırakma',()=>{
 let tracks=[], events=[]
 function hand(x,closed=[]){
   const h=Array.from({length:21},()=>({x,y:.2}))
   h[5]={x,y:.4}; h[9]={x,y:.4}
   for(const tip of [8,12]){
     h[tip-2]={x,y:.5}
     h[tip]={x,y:closed.includes(tip)?.42:.5+tip/100}
   }
   return h
 }
 function frame(t,...hands){
   tracks=gestures(hands,tracks,t,(x,y)=>Math.round(y), (id,p)=>events.push(p),id=>events.push(-id.target))
 }
 frame(0,hand(.2),hand(.8))
 frame(50,hand(.8,[8]),hand(.2,[8,12]))
 frame(100)
 frame(150,hand(.2,[8,12]),hand(.8,[8]))
 assert.deepEqual(events,[365,365,391])
 frame(200,hand(.2,[8]),hand(.8,[8]))
 assert.deepEqual(events,[365,365,391,-391])
 frame(550)
 assert.deepEqual(events.slice(4),[-365,-365])
})
test('parmak bükme hareketiyle başparmağa değmeden tetikleme',()=>{
 let tracks=[], events=[]
 function bentHand(bent){
   const h=Array.from({length:21},()=>({x:.5,y:.5}))
   h[0]={x:.5,y:.7}; h[9]={x:.5,y:.5}; h[4]={x:.2,y:.6}
   h[5]={x:.45,y:.5}; h[6]={x:.45,y:.4}; h[8]=bent?{x:.45,y:.45}:{x:.45,y:.3}
   return h
 }
 tracks=gestures([bentHand(false)],tracks,0,(x,y)=>({s:0,f:1}),(f,p)=>events.push(p.f),()=>events.push(-1))
 assert.deepEqual(events,[])
 tracks=gestures([bentHand(true)],tracks,50,(x,y)=>({s:0,f:1}),(f,p)=>events.push(p.f),()=>events.push(-1))
 assert.deepEqual(events,[1])
 tracks=gestures([bentHand(false)],tracks,100,(x,y)=>({s:0,f:1}),(f,p)=>events.push(p.f),()=>events.push(-1))
 assert.deepEqual(events,[1,-1])
})

const {kits,kitHit,kitPosition,drumBuffer,drumHits,guitarBuffer}=require('./www/instruments')
for(const [mode,kit] of Object.entries(kits)){
 test(mode+' dersleri çalınabilir alanlara düşer',()=>{
   for(const lesson of kit.lessons)for(const v of lesson.steps){
     const notes=v.length>2?positions(v):[{s:+v[0]-1,f:+v[1]}]
     assert.ok(notes.length)
     for(const {s,f} of notes){
       assert.ok(Number.isFinite(kit.tuning[s]))
       const [x,y]=kitPosition(mode,s)
       assert.deepEqual(kitHit(mode,mode==='baglama'?895-90*f:x,y),{s,f})
     }
   }
   assert.equal(kitHit(mode,0,290),undefined)
 })
}
test('arp üst Do ve bağlama açık telleri',()=>{
 for(const notes of [[60,64,67,72],[50,55,57]]){
   assert.deepEqual(sorted(detect(spectrum(notes.map(n=>[hz(n),.15])),48000,72)),notes)
 }
 assert.equal(identify([60,64,67]),'Do majör')
 assert.equal(identify([65,69,72]),'Fa majör')
 assert.equal(identify([62,67,71]),'Sol majör')
 assert.equal(identify([64,67,71]),'Mi minör')
})
test('bateri örnekleri ve eşzamanlı bas davul ile hi-hat',()=>{
 const ac={sampleRate:48000,createBuffer(_,size){
   const data=new Float32Array(size)
   return {getChannelData:()=>data}
 }}
 for(let i=0;i<6;i++){
   const data=drumBuffer(ac,i).getChannelData(0)
   assert.ok(data.every(x=>Math.abs(x)<=1))
   assert.ok(data.some(x=>Math.abs(x)>.1))
 }
 const db=new Float32Array(1024).fill(-Infinity)
 assert.deepEqual(drumHits(db,48000),[])
 db[3]=-26
 db[300]=-38
 assert.deepEqual(drumHits(db,48000),[0,2])
})
test('Karplus-Strong elektro gitar tel sentezi',()=>{
 const ac={sampleRate:48000,createBuffer(_,size){
   const data=new Float32Array(size)
   return {getChannelData:()=>data}
 }}
 for(const n of [40,64]){
   const data=guitarBuffer(ac,hz(n),1.2).getChannelData(0)
   assert.ok(data.length>40000)
   assert.ok(data.every(x=>Math.abs(x)<=1))
   assert.ok(data.some(x=>Math.abs(x)>.2))
 }
})
