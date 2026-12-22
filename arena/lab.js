const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let catalog,inputs=[],result,proposal,working=false
const task=()=>$('task').value
function note(message,error=false){
 $('feedback').textContent=message
 $('feedback').className=error?'pad error':'pad'
}
async function api(path,data={}){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-JudgeLens':document.querySelector('meta[name=session]').content},body:JSON.stringify(data)})
 const v=await r.json()
 if(!r.ok)throw Error(v.error)
 return v
}
function config(){
 return {task:task(),program:$('program').value,reference:$('reference').value,inputs,stress:task()!=='custom'&&$('stress').checked}
}
function redraw(){
 const n=inputs.length+Number(config().stress)
 $('score').textContent=result?result.passed+' / '+result.rows.length:'— / '+n
 $('results').textContent=result?'Run results':'Test cases · '+n
 $('export').disabled=!result
 $('rows').innerHTML=Array.from({length:n},(_,i)=>{
   const r=result?.rows[i],stress=i>=inputs.length
   const label=stress?'Maximum size':i===0?'Case 01':'Case '+String(i+1).padStart(2,'0')
   const content=stress?'Generated from contest limits':inputs[i].slice(0,500)
   return '<details '+(r&&r.status!=='Accepted'?'open':'')+'><summary><span>› &nbsp; '+label+'</span>'+
    (r?'<small>'+r.ms+' ms</small><span class="tag '+(r.status==='Accepted'?'good':'bad')+'">'+esc(r.status)+'</span>':'<span class="tag">'+(stress?'Stress':inputs[i].length+' chars')+'</span>')+
    '</summary><div><p>Standard input</p><pre>'+esc(r?.input??content)+'</pre>'+
    (r?'<p>Expected or representative output</p><pre>'+esc(r.expected)+'</pre><p>Program output'+(r.alternative?' · valid alternative':'')+'</p><pre>'+esc(r.actual)+'</pre>':'')+
    (stress?'':'<button class="link" data-remove="'+i+'">Remove case</button>')+'</div></details>'
 }).join('')
}
function reset(){
 result=null;proposal=null;$('proposal').hidden=true
 note('Expand a case to inspect it. Run the suite to compare outputs.')
 redraw()
}
function select(){
 const t=catalog.tasks[task()]
 $('title').textContent=t?.title||'Custom standard I/O'
 $('topic').textContent=t?'CSES '+t.id+'   /   '+t.topic:'Differential testing'
 $('statement').textContent=t?.statement||'Run two trusted programs on the same inputs. Compare output tokens, ignoring whitespace. Use problems with a unique answer.'
 $('link').hidden=!t
 if(t)$('link').href='https://cses.fi/problemset/task/'+t.id+'/'
 $('custom').hidden=!!t;$('full').hidden=!t;$('stress').checked=false
 $('ai').disabled=!catalog.codex
 $('ai').title=!catalog.codex?'Install and sign in to Codex CLI':'Suggest new inputs'
 $('stdin').value=''
 if(t&&catalog.files.some(f=>f.name==='examples/'+t.program&&f.available))$('program').value='examples/'+t.program
 inputs=t?[...t.cases]:[]
 reset()
}
async function init(){
 const first=!catalog,old=$('program').value
 catalog=await api('list')
 if(first)$('task').innerHTML=Object.entries(catalog.tasks).map(([k,t])=>'<option value="'+k+'">'+t.title+'</option>').join('')+'<option value="custom">Custom problem</option>'
 const options=catalog.files.map(f=>'<option value="'+esc(f.name)+'" '+(f.available?'':'disabled')+'>'+esc(f.language+' · '+f.name+(f.available?'':' (unavailable)'))+'</option>').join('')
 $('program').innerHTML=$('reference').innerHTML=options
 if(first)select()
 else{if(catalog.files.some(f=>f.name===old))$('program').value=old;reset();note('Program list refreshed.')}
}
async function lock(fn){
 if(working)return
 working=true
 document.querySelector('main').inert=true
 try{await fn()}catch(e){note(e.message,true)}
 finally{working=false;document.querySelector('main').inert=false}
}
function add(values){
 const all=[...new Set([...inputs,...values])]
 if(all.length>20)throw Error('Up to 20 cases. Remove a case first.')
 if(all.length===inputs.length)throw Error('That case already exists.')
 inputs=all;reset()
}
$('task').onchange=select;$('reset').onclick=select;$('refresh').onclick=()=>lock(init)
for(const id of ['program','reference','stress'])$(id).onchange=reset
$('clear').onclick=()=>{inputs=[];reset()}
$('add').onclick=()=>lock(()=>{if(!$('stdin').value)throw Error('Paste input first.');add([$('stdin').value]);$('stdin').value=''})
$('upload').onclick=()=>$('file').click()
$('file').onchange=()=>lock(async()=>{
 const files=[...$('file').files];$('file').value=''
 if(files.reduce((n,f)=>n+f.size,0)>7500000)throw Error('Choose smaller input files.')
 add(await Promise.all(files.map(f=>f.text())))
})
$('rows').onclick=e=>{
 if(e.target.dataset.remove!==undefined){inputs.splice(Number(e.target.dataset.remove),1);reset()}
}
$('run').onclick=()=>lock(async()=>{
 reset()
 note('Compiling and running locally…')
 const c=config()
 result=await api('run',c)
 redraw()
 note(result.passed===result.rows.length?'Every case passed. This is a sampled check.':'Inspect the expanded cases below to reproduce the failures.')
})
$('ai').onclick=()=>$('confirm').showModal()
$('cancel').onclick=()=>$('confirm').close()
$('send').onclick=()=>lock(async()=>{
 $('confirm').close()
 note('Codex is reviewing your inputs. This can take up to two minutes…')
 const c=config()
 proposal=await api('review',{task:c.task,inputs:c.inputs,statement:c.task==="custom"?document.getElementById("brief").value:undefined})
 $('proposal').hidden=false
 $('proposal').innerHTML='<h3>Codex suggestions</h3><p>'+esc(proposal.analysis)+'</p>'+proposal.inputs.map(s=>'<pre>'+esc(s)+'</pre>').join('')+'<button class="btn primary" id="accept">Add '+proposal.inputs.length+' tests</button>'
 $('accept').onclick=()=>lock(()=>add(proposal.inputs))
 note(c.task==='custom'?'No custom validator. Check every generated input against your constraints before adding it.':'Input constraints checked. Review suggestions before adding them.')
})
$('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({config:config(),result},null,2)],{type:'application/json'}))
 a.download='judgelens-'+task()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
lock(init)

