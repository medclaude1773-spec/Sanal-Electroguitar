const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const app=spawn('./Sanal-Gitar.exe',['--server-only'])
async function run(){
  const timer=setTimeout(()=>app.kill(),30000)
  const [data]=await require('node:events').once(app.stdout,'data')
  clearTimeout(timer)
  const url=data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const browser=await chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
  try {
    const page=await browser.newPage()
    const errors=[]
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
    page.on('pageerror',e=>errors.push(String(e)))
    await page.goto(url)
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
    await page.selectOption('#instrument','guitar')
    assert.equal(await page.textContent('#note'),'Re3')
    assert.deepEqual(errors,[])
    console.log('Windows EXE + Edge OK')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.kill())
