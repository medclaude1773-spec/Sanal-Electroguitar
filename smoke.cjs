const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const app=spawn('./Sanal-Gitar.exe',[],{env:{...process.env,ProgramFiles:'','ProgramFiles(x86)':'',LOCALAPPDATA:''}})
async function run(){
  const timer=setTimeout(()=>app.kill(),30000)
  const [data]=await require('node:events').once(app.stdout,'data')
  clearTimeout(timer)
  const url=data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0]
  const browser=await chromium.launch({channel:'msedge'})
  try {
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await page.goto(url)
    assert.equal(await page.textContent('#note'),'Fa4')
    await page.selectOption('#lesson',{index:3})
    for(const key of ['a','s','d'])await page.keyboard.press(key)
    assert.match(await page.textContent('#coach'),/tamamladın/)
    assert.deepEqual(errors,[])
    console.log('Windows EXE + Edge OK')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.kill())
