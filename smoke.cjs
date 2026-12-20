const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const app=spawn('./Sanal-Gitar.exe',[],{env:{...process.env,ProgramFiles:'','ProgramFiles(x86)':'',LOCALAPPDATA:''}})
async function run(){
  const timer=setTimeout(()=>app.kill(),30000)
  const [data]=await require('node:events').once(app.stdout,'data')
  clearTimeout(timer)
  const url=data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const browser=await chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
  try {
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await page.goto(url)
    assert.equal(await page.textContent('#note'),'Fa4')
    await page.selectOption('#lesson',{index:3})
    for(const key of ['a','s','d'])await page.keyboard.press(key)
    assert.match(await page.textContent('#coach'),/tamamladın/)
    await page.click('#mic')
    await page.getByText('Mikrofonu kapat').waitFor()
    await page.click('#cam')
    await page.getByText(/El takibi açık/).waitFor({timeout:60000})
    await page.click('#cam')
    for(const [mode,keys] of [['baglama','12321'],['harp','12345678'],['drums','1212']]){
      await page.selectOption('#instrument',mode)
      for(const key of keys)await page.keyboard.press(key)
      assert.match(await page.textContent('#coach'),/tamamladın/)
      await page.selectOption('#lesson',{index:2})
      for(const key of mode==='drums'?'asas':'asd')await page.keyboard.press(key)
      assert.match(await page.textContent('#coach'),/tamamladın/)
      await page.click('#listen')
      await page.waitForFunction(()=>document.querySelector('#heard').textContent.includes('Mikrofon'))
    }
    await page.click('#mic')
    await page.selectOption('#instrument','guitar')
    assert.equal(await page.textContent('#note'),'Fa4')
    assert.deepEqual(errors,[])
    console.log('Windows EXE + Edge OK')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.kill())
