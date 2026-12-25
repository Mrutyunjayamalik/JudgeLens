const $=id=>document.getElementById(id)
let cases=[],report=[]
const task=()=>tasks[$('task').value]
const el=(parent,kind,text,cls='')=>{const node=document.createElement(kind);node.className=cls;node.textContent=text;parent.append(node);return node}
function clearResults(){
 $('advisor').hidden=!task()
 $('picks').replaceChildren()
 $('how').textContent='Search for missing tests locally. After a run, suggestions learn from your results.'
 report=[];$('rows').replaceChildren();$('summary').textContent='Ready to check your solution.';$('score').textContent='— / '+cases.length;$('mode').textContent='Ready';$('export').disabled=true
}
function show(){
 clearResults();$('cases').replaceChildren()
 cases.forEach(({input},i)=>{
  const row=el($('cases'),'details','')
  el(row,'summary','Case '+(i+1)+'  ·  '+input.length+' characters')
  el(row,'pre',input)
  el(row,'button','Remove','link').onclick=()=>{cases.splice(i,1);show()}
 })
}
function loadSample(){
 const name=$('program').value
 $('source').value=samples[name];$('lang').value=name.split('.').pop()
 clearResults()
}
function reset(){
 const t=task()
 $('topic').textContent=t?'CSES '+t.id+'  /  '+t.topic:'Token comparison'
 $('title').textContent=t?.title||'Custom problem'
 $('statement').textContent=t?.statement||'Supply an input and its expected output. Whitespace is ignored.'
 $('link').hidden=!!(!t);if(t)$('link').href='https://cses.fi/problemset/task/'+t.id+'/'
 $('expected').hidden=$('expectLabel').hidden=!!t
 $('program').replaceChildren()
 for(const name of Object.keys(samples))el($('program'),'option',name).value=name
 $('program').value=t?.id===1640?'PairBug.cpp':t?.program||'Pair.cpp'
 cases=(t?.cases||[]).map(input=>({input}))
 $('input').value=$('expected').value=''
 loadSample();show()
}
for(const [k,t] of Object.entries(tasks))el($('task'),'option',t.title).value=k
el($('task'),'option','Custom problem').value='custom'
$('task').onchange=$('reset').onclick=reset
$('program').onchange=loadSample;$('source').oninput=$('lang').onchange=clearResults
$('add').onclick=()=>{
 const input=$('input').value
 try{
  check(input.trim()&&input.length<=30000&&cases.length<8,'Supply up to 8 cases, each under 30,000 characters.')
  task()?.judge(input)
  cases.push({input,expected:words($('expected').value).join(' ')})
  $('input').value=$('expected').value='';show()
 }catch(e){$('summary').textContent=e.message}
}
async function remote(input){
 try{return await submit(input)}
 catch(e){
  if(e.name!=='TimeoutError'&&!/returned 50[234]/.test(e.message))throw e
  $('summary').textContent='Compiler busy. Retrying once…'
  await new Promise(r=>setTimeout(r,1800))
  return submit(input)
 }
}
async function submit(input){
 const lang=$('lang').value
 const compiler={cpp:'gcc-13.2.0',java:'openjdk-jdk-21+35',py:'cpython-3.12.16'}[lang]
 const r=await fetch('https://wandbox.org/api/compile.json',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(60000),headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({compiler,code:$('source').value,stdin:input+'\n',save:false,...(lang==='cpp'?{options:'c++17'}:{})})})
 if(!r.ok)throw Error('Compiler service returned '+r.status)
 const v=await r.json()
 if(String(v.status)!=='0'||v.signal)throw Error(String(v.compiler_error||v.program_error||v.signal||'Build or execution failed').slice(0,1200))
 return v.program_output||''
}
function fixedBug(input){
 const [,x,...a]=words(input).map(Number),seen=new Map()
 for(const [i,v] of a.entries()){seen.set(v,i+1);if(seen.has(x-v))return (i+1)+' '+seen.get(x-v)}
 return 'IMPOSSIBLE'
}
async function run(demo){
 clearResults()
 const batch=demo?tasks.pair.cases.map(input=>({input})):cases
 const main=document.querySelector('main');main.inert=true
 $('mode').textContent=demo?'Local · fixed bug':'Wandbox'
 try{
  check(batch.length,'Add at least one test.')
  for(const [i,c] of batch.entries()){
   $('summary').textContent='Running case '+(i+1)+' of '+batch.length
   const j=(demo?tasks.pair:task())?.judge(c.input)||{expected:c.expected,accept:exact(c.expected)}
   const output=demo?fixedBug(c.input):await remote(c.input)
   const pass=j.accept(output)
   report.push({input:c.input,expected:j.expected,output:output.slice(0,30000),pass})
   const d=el($('rows'),'details','');d.open=!pass
   el(d,'summary','Case '+(i+1)+' · '+(pass?'Accepted':'Wrong answer'),pass?'green':'red')
   el(d,'pre','Input\n'+c.input+'\nExpected example\n'+j.expected+'\nReturned\n'+output.slice(0,2000))
   $('score').textContent=report.filter(x=>x.pass).length+' / '+batch.length
  }
  $('summary').textContent=demo?'Fixed two-sum demo · The buggy solver stores the current position too early. Case 2 reuses index 1. Your editor was not executed.':'Completed. Alternative valid answers are accepted on supported tasks.'
  $('export').disabled=false
 }catch(e){$('summary').textContent='Run incomplete. '+e.message}
 finally{main.inert=false}
}
$('demo').onclick=()=>run(true)
$('run').onclick=()=>$('confirm').showModal()
$('cancel').onclick=()=>$('confirm').close()
$('send').onclick=()=>{$('confirm').close();run(false)}
$('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({mode:$('mode').textContent,report},null,2)],{type:'application/json'}))
 a.download='judgelens.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
reset()


