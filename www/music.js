const tuning = [64, 59, 55, 50, 45, 40]
const chords = [
  {name:'Mi minör', tab:'022000'},
  {name:'La minör', tab:'x02210'},
  {name:'Re majör', tab:'xx0232'}
]
function positions(tab) {
  return [...tab].reverse().flatMap((digit,s)=>digit==='x'?[]:[{s,f:Number(digit)}])
}
const pitch = ({s,f}) => tuning[s]+f
const hz = n => 440*2**((n-69)/12)
const difference = (a,b) => [...new Set(a)].filter(n=>!b.includes(n))
const chordLibrary = [
  {name:'Mi minör', classes:[4,7,11]},
  {name:'La minör', classes:[0,4,9]},
  {name:'Re majör', classes:[2,6,9]},
  {name:'Do majör', classes:[0,4,7]},
  {name:'Fa majör', classes:[0,5,9]},
  {name:'Sol majör', classes:[2,7,11]},
  {name:'La majör', classes:[1,4,9]},
  {name:'Mi majör', classes:[4,8,11]},
  {name:'Re minör', classes:[2,5,9]},
  {name:'Si minör', classes:[2,6,11]}
]
function identify(notes) {
  const classes = notes.map(n=>n%12)
  return chordLibrary.find(({classes:target})=>{
    return !difference(classes,target).length && !difference(target,classes).length
  })?.name
}

// Web Audio Blackman spectrum, in dB. Interpolate local maxima in log space.
function detect(db, rate, highest=71) {
  const width = rate/(2*db.length)
  const peaks = []
  let loudest = -65
  for(let i=1; i<db.length-1 && i*width<hz(highest+1); i++){
    const left=db[i-1], mid=db[i], right=db[i+1]
    if(mid < -65 || mid<=left || mid<right) continue
    const offset = .5*(left-right)/(left-2*mid+right)
    const freq = (i+(Number.isFinite(offset)?offset:0))*width
    const midi = 69+12*Math.log2(freq/440)
    const n = Math.round(midi)
    if(n<40 || n>highest || Math.abs(midi-n)>.42) continue
    peaks.push({freq,n,mid})
    loudest=Math.max(mid,loudest)
  }
  const roots=[]
  for(const peak of peaks){
    if(peak.mid<loudest-24) continue
    // A weaker integer partial may otherwise appear as another string.
    if(roots.some(root=>{
      const k=Math.round(peak.freq/root.freq)
      return k>=2 && Math.abs(peak.freq-k*root.freq)<Math.max(2,peak.freq*.012)
        && peak.mid<root.mid-3
    })) continue
    roots.push(peak)
  }
  return [...new Set(roots.sort((a,b)=>b.mid-a.mid).map(p=>p.n))].slice(0,6)
}

function angle3D(a, b, c) {
  const v1x=a.x-b.x, v1y=a.y-b.y, v1z=(a.z??0)-(b.z??0)
  const v2x=c.x-b.x, v2y=c.y-b.y, v2z=(c.z??0)-(b.z??0)
  const m1=Math.hypot(v1x,v1y,v1z), m2=Math.hypot(v2x,v2y,v2z)
  if(m1<1e-6 || m2<1e-6) return 180
  const dot=Math.max(-1,Math.min(1,(v1x*v2x+v1y*v2y+v1z*v2z)/(m1*m2)))
  return Math.acos(dot)*180/Math.PI
}

function fingerCurl(h, tip, worldHand) {
  if(worldHand && worldHand[tip] && worldHand[tip-1] && worldHand[tip-2] && worldHand[tip-3] && worldHand[0]){
    const pipAng=angle3D(worldHand[tip-3],worldHand[tip-2],worldHand[tip-1])
    const dipAng=angle3D(worldHand[tip-2],worldHand[tip-1],worldHand[tip])
    const mcpAng=angle3D(worldHand[0],worldHand[tip-3],worldHand[tip-2])
    const bent=pipAng<142 || dipAng<145 || (pipAng+dipAng)/2<148
    const released=pipAng>154 && dipAng>152
    const amount=Math.max(0,Math.min(1,(168-Math.min(pipAng,dipAng,mcpAng*.96))/36))
    return {bent,released,amount}
  }
  const d=(a,b)=>Math.hypot((h[a].x-h[b].x)*1120,(h[a].y-h[b].y)*630)
  const mcp=tip-3, pip=tip-2
  const seg=d(mcp,pip)+d(pip,tip)
  const ext=seg>1?d(mcp,tip)/seg:0
  const reach=d(0,tip)/Math.max(1,d(0,mcp))
  const bent=ext<.74 || reach<1.38
  const released=ext>.80 && reach>1.50
  const amount=bent?1:Math.max(0,Math.min(1,Math.max((.88-ext)/.14,(1.62-reach)/.24)))
  return {bent,released,amount}
}

function gestures(hands, tracks, now, locate, press, release, worldHands=[], tolerance=0) {
  const remaining = tracks.slice(), fresh=[]
  hands.forEach((h,idx)=>{
    const wrist=h[0], wh=worldHands[idx]
    const distance=t=>Math.hypot(t.wrist.x-wrist.x,t.wrist.y-wrist.y)
    remaining.sort((a,b)=>distance(a)-distance(b))
    const track=remaining.length && distance(remaining[0])<.21 && now-remaining[0].time<300
      ? remaining.shift() : {fingers:{}}
    for(const tip of [8,12,16,20]){
      const finger=track.fingers[tip]??={}
      const curl=fingerCurl(h,tip,wh)
      finger.curl=curl.amount
      if(curl.released){
        if(finger.down) release(finger)
        finger.down=false
        finger.target=locate((1-h[tip].x)*1120,h[tip].y*630)
      } else if((curl.bent || (tolerance && curl.amount>=(tolerance===2 ? .5 : .68))) && !finger.down){
        if(!finger.target&&tolerance)finger.target=locate((1-h[tip].x)*1120,h[tip].y*630)
        if(!finger.target)continue
        finger.down=true
        press(finger,finger.target)
      }
    }
    fresh.push(Object.assign(track,{wrist,time:now}))
  })
  for(const track of remaining){
    if(now-track.time<300) fresh.push(track)
    else for(const finger of Object.values(track.fingers)) if(finger.down) release(finger)
  }
  return fresh
}
if(typeof module!=='undefined') module.exports={positions,pitch,hz,chords,detect,identify,gestures,angle3D,fingerCurl}
