const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const app=process.env.GITAR_SOURCE?spawn(process.execPath,['serve.cjs','--server-only']):spawn('./Sanal-Gitar.exe',['--server-only'])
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
    await page.click('#soundBtn')
    await page.waitForFunction(()=>typeof outAnalyser!=='undefined'&&!!outAnalyser&&voices.size===6,null,{timeout:10000})
    const sigOk=await page.evaluate(()=>{
      const samples=new Float32Array(outAnalyser.fftSize)
      outAnalyser.getFloatTimeDomainData(samples)
      return ac.state!=='running'||samples.some(x=>Math.abs(x)>.01)
    })
    assert.ok(sigOk)
    await page.evaluate(()=>clearStrings())
    assert.deepEqual(await page.evaluate(()=>{
      strumCool.fill(-Infinity)
      stroke('camera',{y:-40})
      stroke('camera',{y:40},new Map(),new Set([3]))
      const result=[...voices.keys()]
      clearStrings();resetHands();step(0,false)
      return result
    }),[0,1,2,3,4,5])
    await page.click('#panelBtn')
    assert.equal(await page.textContent('#note'),'Re3')
    await page.click('#closeDrawer')
    await page.locator('#board').click({position:await page.locator('#board').evaluate(c=>{
      const p=world().transformPoint(new DOMPoint(X(0),Y(3)))
      return {x:c.clientWidth*p.x/1120,y:c.clientHeight*p.y/630}
    })})
    await page.click('#panelBtn')
    assert.equal(await page.textContent('#note'),'Fa3')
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
    assert.deepEqual(errors,[])
    console.log(process.env.GITAR_SOURCE?'Kaynak + Edge OK':'Windows EXE + Edge OK')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.kill())
