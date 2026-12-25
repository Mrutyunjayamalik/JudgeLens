// Headless browser acceptance tests against the same file users open.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const browser=process.env.BROWSER_BIN||(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const profile=path.resolve('.browser',String(process.pid)+'-'+Date.now())
const proc=spawn(browser,['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'})
const capture=process.argv.includes('--capture')
let ws,seq=0
const requests=new Map()
async function start(){
  const portFile=path.join(profile,'DevToolsActivePort')
  for(let i=0;i<150&&!fs.existsSync(portFile);i++)await sleep(100)
  const port=fs.readFileSync(portFile,'utf8').split('\n')[0].trim()
  const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject})
  ws.onmessage=({data})=>{
    const m=JSON.parse(data)
    if(m.id&&requests.has(m.id)){requests.get(m.id)(m);requests.delete(m.id)}
  }
}
async function send(method,params={}){
  const id=++seq
  const p=new Promise(r=>requests.set(id,r))
  ws.send(JSON.stringify({method,params,id}))
  const m=await p
  if(m.error)throw Error(m.error.message)
  return m.result
}
async function evaluate(expression){
  const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
  if(x.exceptionDetails)throw Error(x.exceptionDetails.exception?.description||x.exceptionDetails.text)
  return x.result.value
}
async function until(expr){
  for(let i=0;i<14500;i++){if(await evaluate(expr))return;await sleep(50)}
  throw Error('Timed out: '+expr+' '+await evaluate('document.body.innerText.slice(-400)'))
}
async function click(id){
  await evaluate('document.querySelector(\'[data-act="'+id+'"]\').click()')
  await until('!busy')
}
const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
async function shot(name){
  if(!capture)return
  await sleep(350)
  const result=await send('Page.captureScreenshot',{format:'png'})
  fs.writeFileSync(name+'.png',Buffer.from(result.data,'base64'))
}
let lab
async function labCheck(){
  lab=spawn(process.execPath,['arena/server.js'],{env:{...process.env,JUDGELENS_PORT:'14971'},stdio:['ignore','pipe','inherit']})
  await new Promise(resolve=>lab.stdout.once('data',resolve))
  await send('Page.navigate',{url:'http://127.0.0.1:14971/'})
  await sleep(500)
  await until("document.querySelector('#task')?.value==='pair'")
  await evaluate("document.querySelector('#program').value='examples/PairBug.cpp';document.querySelector('#run').click()")
  await until('!working')
  assert.equal(await evaluate('result?.rows[1].status'),'Wrong answer',await evaluate('document.body.innerText.slice(-350)'))
  await shot('contest')
  await evaluate("document.querySelector('#task').value='maze';select();document.querySelector('#run').click()")
  await until('!working')
  assert.equal(await evaluate('result?.passed'),5)
  await evaluate("document.querySelector('#ai').click()")
  await evaluate("document.querySelector('#cancel').click()")
  await size(390,844)
  await shot('lab-mobile')
  assert.ok(await evaluate('document.documentElement.scrollWidth<=390'))
  console.log('PASS · Contest lab C++ failure, Python run and narrow screen')
}
async function run(){
  await start()
  await size(1440,950)
  if(process.argv.includes('--public')){
    await send('Page.navigate',{url:pathToFileURL(path.resolve('public-site/dist/index.html')).href})
    await sleep(500)
    await evaluate("document.querySelector('#suggest').click()")
    assert.equal(await evaluate("document.querySelectorAll('#picks button').length"),3)
    await evaluate("document.querySelector('#picks button').click()")
    assert.equal(await evaluate('cases.length'),6)
    await evaluate("document.querySelector('#demo').click()")
    assert.equal(await evaluate("document.querySelector('#score').textContent"),'2 / 5')
    await evaluate("window.fetch=async()=>({ok:true,json:async()=>({status:'0',program_output:'3 1'})});cases=cases.slice(0,1);run(false)")
    assert.equal(await evaluate('report[0].pass'),true)
    await send('Page.navigate',{url:pathToFileURL(path.resolve('public-site/dist/audits.html')).href})
    await sleep(500)
    assert.equal(await evaluate('issues().length'),4)
    console.log('PASS online demo, simulated remote response, offline audits')
    return
  }
  if(process.argv.includes('--live')){
    await send('Page.navigate',{url:'https://judgelens-contest-lab.happynylon65.chatgpt.site/'})
    await sleep(2200)
    console.log(await evaluate('document.body?.innerText.slice(0,160)'))
    await until("document.querySelector('#suggest')!==null")
    await evaluate("document.querySelector('#suggest').click()")
    assert.equal(await evaluate("document.querySelectorAll('#picks button').length"),3)
    console.log('PASS public AI suggestions',await evaluate('typeof LanguageModel'))
    for(const [task,file] of [['pair','Pair.cpp'],['roads','Roads.java'],['pal','pal.py']].filter(([task])=>!process.env.LIVE_TASK||process.env.LIVE_TASK===task)){
      await evaluate("document.querySelector('#task').value='"+task+"';reset();document.querySelector('#program').value='"+file+"';loadSample();document.querySelector('#suggest').click();document.querySelector('#picks button').click();document.querySelector('#run').click();document.querySelector('#send').click()")
      await until("!document.querySelector('main').inert")
      console.log(file,await evaluate("[document.querySelector('#summary').textContent,document.querySelector('#score').textContent,report.map(x=>x.output)]"))
      await evaluate("document.querySelector('#suggest').click()")
      console.log(await evaluate("document.querySelector('#how').textContent"))
      if(!await evaluate("report.length===cases.length&&report.every(x=>x.pass)"))process.exitCode=1
    }
    return
  }
  if(process.argv.includes('--lab'))return labCheck()
  await send('Page.navigate',{url:pathToFileURL(path.resolve(process.argv.includes('--bundle')?'JudgeLens.html':'index.html')).href})
  await sleep(350)
  await until('document.querySelector(".hero")!==null')
  assert.equal(await evaluate('issues().length'),4)
  await shot('workspace')
  await click('issue1');await shot('negative')
  await click('issue3');await shot('tie')
  await click('repair');await shot('preview')
  await click('confirm');await until('audit.escaped===0 && audit.strict===0')
  await shot('repaired')
  await click('reset');await click('single');await shot('one');assert.equal(await evaluate('audit.tests.length'),5)
  await click('tab1');await click('remove0')
  assert.equal(await evaluate('audit.tests.length'),4)
  await click('tab3');await evaluate("document.querySelector('#statement').value='Return first one-based index'")
  await click('apply');assert.ok(await evaluate('audit.notes.length>=3'))
  await click('reset');await click('tab2');await shot('solutions')
  await click('studio');await shot('studio')
  await evaluate("document.querySelector('#alt').value='a=>99'")
  await click('execute');await until('document.querySelector("#error").textContent.includes("disagreement")')
  assert.equal(await evaluate('custom'),null)
  await evaluate("document.querySelector('#alt').value='a=>a.lastIndexOf(Math.max(...a))'")
  await click('execute');await until('custom!==null')
  await click('picker');await click('pick2');assert.equal(await evaluate('audit.title'),'Signed balance')
  await click('page1');await until('bench?.length===50');await shot('benchmark')
  await click('inspect6');assert.equal(await evaluate('audit.escaped'),1);await shot('holdout')
  await click('repair');await click('confirm');assert.equal(await evaluate('audit.escaped'),0)
  await click('picker');await click('pick0');await click('tab1');await shot('suite')
  await click('tab0');await size(390,844)
  await shot('mobile')
  for(let i=0;i<4;i++){
    await click('tab'+i)
    assert.ok(await evaluate('document.documentElement.scrollWidth<=390'),'mobile overflow '+i)
  }
  console.log('PASS · file launch, repair, edits, JS worker, rollback, catalog, benchmark and mobile width')
}
const guard=setTimeout(()=>{proc.kill();process.exit(1)},900000)
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
  if(lab)lab.kill()
  if(ws?.readyState===1){ws.send(JSON.stringify({id:++seq,method:'Browser.close'}));await sleep(300);ws.close()}
  if(proc.exitCode===null)proc.kill()
  clearTimeout(guard)
})







