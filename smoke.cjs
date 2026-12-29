const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const app=process.env.GITAR_SOURCE?spawn(process.execPath,['serve.cjs','--server-only']):spawn(process.env.GITAR_EXE||'./Sanal-Gitar.exe',['--server-only'])
async function run(){
  const timer=setTimeout(()=>app.kill(),30000)
  const [data]=await require('node:events').once(app.stdout,'data')
  clearTimeout(timer)
  const url=data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const browser=await chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']})
  try {
    const page=await browser.newPage()
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())})
    if(process.env.GITAR_CANVAS)await page.addInitScript(()=>{
      // Headless Windows runners may have no audio endpoint. Keep the real
      // Web Audio graph and its clock running with a silent output sink.
      window.AudioContext=class extends AudioContext{
        constructor(opts){super({...opts,sinkId:{type:'none'},sampleRate:48000})}
      }
      const query=navigator.permissions.query.bind(navigator.permissions)
      navigator.permissions.query=opts=>opts.name==='camera'?Promise.resolve({state:'prompt'}):query(opts)
      const media=navigator.mediaDevices, original=media.getUserMedia.bind(media)
      media.getUserMedia=async options=>{
        if(!options.video)return original(options)
        const canvas=document.createElement('canvas')
        canvas.width=640;canvas.height=360
        const ctx=canvas.getContext('2d')
        const stream=canvas.captureStream(15)
        const interval=setInterval(()=>{
          if(!stream.active)return clearInterval(interval)
          ctx.fillRect(0,0,640,360)
        },65)
        return stream
      }
    })
    await page.goto(url)
    assert.deepEqual(await page.evaluate(()=>{
      const p=world().transformPoint(new DOMPoint(X(1),Y(4)))
      const result=[2,1,0].map(level=>{tolLevel=level;return locateHand(p.x,p.y)})
      tolLevel=2
      return result
    }),[{s:3,f:0},{s:3,f:0},{s:4,f:1}])
    assert.deepEqual(await page.evaluate(()=>{
      const read=()=>[index,$('lessonResult').dataset.state]
      checkMicrophone([40]);checkMicrophone([40])
      const wrong=read()
      for(let i=0;i<8;i++)checkMicrophone([50])
      const correct=read()
      checkMicrophone([53]);checkMicrophone([53])
      const next=read()
      $('auto').checked=false
      checkMicrophone([55]);checkMicrophone([55])
      const manual=read()
      $('auto').checked=true
      quiet();step(0,false)
      return [wrong,correct,next,manual]
    }),[[0,'miss'],[1,'hit'],[2,'hit'],[2,'hit']])
    if(process.env.GITAR_CANVAS){
      await page.evaluate(async()=>{
        unlockAudio()
        await ac.resume()
        const media=navigator.mediaDevices, original=media.getUserMedia
        const device=ac.createMediaStreamDestination()
        window.testString=ac.createOscillator()
        testString.frequency.value=hz(50)
        testString.connect(device)
        media.getUserMedia=async opts=>opts.audio?device.stream:original(opts)
        await $('mic').onclick()
        media.getUserMedia=original
        testString.start()
      })
      await page.waitForFunction(()=>index===1,null,{timeout:15000}).catch(async err=>{
        console.error(await page.evaluate(()=>[ac.state,ac.currentTime,heard,$('heard').textContent,index]),errors)
        throw err
      })
      await page.waitForTimeout(600)
      assert.equal(await page.evaluate(()=>index),1)
      await page.evaluate(()=>testString.frequency.value=hz(53))
      await page.waitForFunction(()=>index===2,null,{timeout:5000})
      await page.evaluate(()=>{testString.stop();quiet();step(0,false)})
      console.log('Mikrofon Re3 → Fa3 → Sol3 OK')
    }
    await page.click('#soundBtn')
    // Camera startup also writes #status. Check the sound itself.
    await page.waitForFunction(()=>{
      if(!outAnalyser)return false
      outAnalyser.getByteTimeDomainData(meterBuf)
      return meterBuf.some(v=>Math.abs(v-128)>2)
    },null,{timeout:10000})
    await page.evaluate(()=>clearStrings())
    assert.deepEqual(await page.evaluate(()=>{
      strumCool.fill(-Infinity)
      stroke('camera',{y:-40})
      stroke('camera',{y:40},new Map(),new Set([3]))
      const result=[...voices.keys()]
      if(index!==1||!$('lessonResult').textContent.includes('Fa3'))throw Error('Pena hedefi ilerletmedi')
      clearStrings();resetHands();step(0,false)
      return result
    }),[3])
    await page.click('#panelBtn')
    assert.equal(await page.textContent('#note'),'Re3')
    await page.click('#closeDrawer')
    await page.locator('#board').click({position:await page.locator('#board').evaluate(c=>{
      const p=world().transformPoint(new DOMPoint(X(0),Y(3)))
      return {x:c.clientWidth*p.x/1120,y:c.clientHeight*p.y/630}
    })})
    await page.click('#panelBtn')
    assert.equal(await page.textContent('#note'),'Fa3')
    assert.match(await page.textContent('#lessonResult'),/✓ Re3.*2\/.*Fa3/)
    assert.deepEqual(await page.evaluate(()=>{
      step(0,false);clearStrings();strumCool.fill(-Infinity)
      for(const y of [-35,-18,-8,0,10,20,35])stroke('camera',{y})
      const result=[index,$('lessonResult').dataset.state]
      clearStrings();resetHands()
      return result
    }),[1,'hit'])
    await page.selectOption('#lesson',{index:3})
    for(const key of ['a','s','d'])await page.keyboard.press(key)
    assert.match(await page.textContent('#coach'),/tamamladın/)
    await page.click('#mic')
    await page.getByText('Mikrofonu kapat').waitFor()
    await page.waitForFunction(()=>!document.querySelector('#cam').disabled)
    if((await page.textContent('#cam'))==='Kamerayı kapat')await page.click('#cam')
    await page.click('#cam')
    await page.waitForFunction(()=>/El takibi açık|Ayna aktif|başlatılamadı|açılamadı/.test(document.querySelector('#status').textContent),null,{timeout:60000})
    assert.match(await page.textContent('#status'),/El takibi açık|Ayna aktif/)
    await page.click('#cam')
    for(const [mode,keys] of [['baglama','12321'],['harp','12345678'],['drums','1212']]){
      await page.selectOption('#instrument',mode)
      await page.click('#closeDrawer')
      const pos={baglama:[895,80],harp:[175,0],drums:[560,110]}[mode]
      const board=page.locator('#board')
      const position=await board.evaluate((c,[x,y])=>({x:c.clientWidth*x/1120,y:c.clientHeight*(315+y)/630}),pos)
      await board.click({position})
      for(const key of keys.slice(1))await page.keyboard.press(key)
      await page.click('#panelBtn')
      assert.match(await page.textContent('#coach'),/tamamladın/)
      await page.selectOption('#lesson',{index:2})
      for(const key of mode==='drums'?'asas':'asd')await page.keyboard.press(key)
      assert.match(await page.textContent('#coach'),/tamamladın/)
      await page.click('#listen')
      await page.waitForFunction(()=>document.querySelector('#heard').textContent.includes('Mikrofon'))
    }
    await page.click('#mic')
    assert.deepEqual(await page.evaluate(()=>{
      clearStrings();resetHands();step(0,false)
      const hand=(x,y)=>Array.from({length:21},()=>({x:1-x/1120,y:y/630,z:0}))
      const frame=(x,y)=>track([hand(x,y)])
      frame(270,360);frame(350,385);frame(355,410)
      const sideways=voices.size
      frame(355,365);frame(355,405)
      const down=[...voices.keys()]
      clearStrings()
      return [sideways,down]
    }),[0,[1]])
    await page.selectOption('#lesson',{index:4})
    assert.equal(await page.evaluate(()=>{clearInterval(kickTimer);kickBeat();return autoKick}),true)
    assert.equal(await page.evaluate(()=>index),0)
    await page.keyboard.press('3')
    assert.equal(await page.evaluate(()=>index),1)
    await page.selectOption('#instrument','guitar')
    assert.equal(await page.textContent('#note'),'Re3')
    assert.deepEqual(await page.evaluate(()=>{
      clearStrings();step(0,false)
      handLabels=['Left']
      const hand=bent=>{
        const p=world().transformPoint(new DOMPoint(X(1),Y(4)))
        const h=Array.from({length:21},()=>({x:1-p.x/1120,y:(p.y+170)/630,z:0}))
        for(const [i,d] of [[5,95],[6,55],[7,25],[8,bent?85:0]])h[i].y=(p.y+d)/630
        return h
      }
      track([hand(false)])
      track([hand(true)])
      track([hand(true)])
      const result=[index,...[...voices.values()].map(valueOfNote)]
      resetHands();clearStrings();handLabels=[]
      return result
    }),[1,50])
    await page.selectOption('#lesson',{index:9})
    assert.deepEqual(await page.evaluate(()=>{
      $('play').click()
      playNotes('user',[{s:1,f:1}])
      const state=[index,timer,$('note').textContent]
      clearStrings()
      return state
    }),[1,null,'Do4'])
    await page.selectOption('#instrument','piano')
    await page.selectOption('#lesson',{index:3})
    await page.click('#closeDrawer')
    assert.deepEqual(await page.evaluate(()=>{
      const hand=(bent,x=140)=>{
        const h=Array.from({length:21},()=>({x:1-x/1120,y:555/630,z:0}))
        for(const [i,y] of [[5,490],[6,450],[7,425],[8,bent?485:403]])h[i].y=y/630
        return h
      }
      track([hand(false)])
      track([hand(true)])
      const first=voices.get(0)
      for(let i=0;i<8;i++)track([hand(true)])
      const held=[index,first===voices.get(0),first.o.frequency.value]
      track([hand(false)])
      track([hand(true)])
      const result=[...held,index,$('note').textContent]
      clearStrings();resetHands()
      return result
    }),[1,true,Math.fround(261.625565),2,'Sol4'])
    assert.deepEqual(await page.evaluate(()=>{
      clearStrings()
      playNotes('wrong',[{s:7,f:0}])
      const silent=voices.size===0&&index===2
      const near=locateHand(694,403)
      playNotes('near',[near,{s:1,f:0}])
      const result=[silent,index,...[...voices.values()].map(valueOfNote)]
      clearStrings();step(2,false)
      return result
    }),[true,3,67])
    await page.keyboard.press('5')
    assert.equal(await page.evaluate(()=>index),3)
    await page.keyboard.press('w')
    assert.equal(await page.evaluate(()=>voices.has(8)),false)
    assert.equal(await page.getAttribute('#lessonResult','data-state'),'miss')
    await page.locator('#board').click({position:await page.locator('#board').evaluate(c=>({x:c.clientWidth*620/1120,y:c.clientHeight*403/630}))})
    assert.equal(await page.evaluate(()=>index),4)
    await page.click('#panelBtn')
    await page.selectOption('#lesson',{index:2})
    for(const key of ['a','s','d'])await page.keyboard.press(key)
    assert.match(await page.textContent('#coach'),/tamamladın/)
    assert.deepEqual(await page.evaluate(()=>{
      clearStrings();resetHands();step(0,false)
      const frame=bent=>{
        const h=Array.from({length:21},()=>({x:.7,y:555/630,z:0}))
        for(const [tip,x] of [[8,140],[12,380],[16,620]]){
          for(const [offset,y] of [[3,490],[2,450],[1,425],[0,bent?485:403]]){
            h[tip-offset]={x:1-x/1120,y:y/630,z:0}
          }
        }
        const world=h.map(()=>({x:0,y:0,z:0}))
        for(const tip of [8,12,16]){
          world[tip-3].y=1;world[tip-2].y=2
          world[tip-1]={x:0,y:bent?2:3,z:bent?1:0}
          world[tip]={x:0,y:bent?2:4,z:bent?2:0}
        }
        track([h],[world])
      }
      frame(false);frame(true);frame(true)
      const result=[index,...voices.keys()]
      frame(false)
      result.push([...voices.values()].every(v=>v.released))
      clearStrings();resetHands()
      return result
    }),[1,0,2,4,true])
    for(const instrument of ['guitar','piano']){
      await page.selectOption('#instrument',instrument)
      for(const title of ['Küçük Yıldız','Neşeye Övgü · Tema','Mary’nin Kuzusu']){
        await page.selectOption('#lesson',{label:title})
        assert.equal(await page.evaluate(()=>{
          $('loop').checked=false
          for(let i=0;i<steps.length;i++){
            if(i!==index)return 'stuck at '+i
            playNotes('performer',targets)
            release('performer')
          }
          clearStrings()
          return $('lessonResult').dataset.state
        }),'done')
      }
    }
    console.log('Piyano · parmak bükme, tekrar, klavye, tıklama ve akorlar OK')
    await page.click('#closeDrawer')
    for(const [width,height] of [[390,844],[844,390],[1440,900]]){
      await page.setViewportSize({width,height})
      assert.equal(await page.evaluate(()=>{
        const b=$('board').getBoundingClientRect()
        return [140,620,980].every(x=>document.elementFromPoint(b.left+x*b.width/1120,b.top+403*b.height/630)===$('board'))
      }),true,'Piyano tuşlarına erişim '+width)
    }
    assert.deepEqual(errors,[])
    console.log(process.env.GITAR_SOURCE?'Kaynak + Edge OK':'Windows EXE + Edge OK')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.kill())
