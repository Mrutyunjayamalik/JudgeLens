const fs=require('node:fs')
const engine=require('./engine')
const catalog=require('./catalog')
function benchmark(){
  return catalog.map((p,id)=>{
    const a=engine.audit(engine.defaults(id)), b=engine.audit(a.repair)
    return {id,title:p[0],inputs:a.checked,mutants:a.total,escaped:a.escaped,strictFailures:a.falseRejects,
      added:a.fixes,after:b.escaped,afterStrict:b.strict,operators:a.candidates.map(m=>m.name)}
  })
}
function markdown(a){
  const lines=['## JudgeLens · '+a.title,'',a.checked+' inputs · '+a.tests.length+' tests · '+a.killed+'/'+a.total+' seeded defects rejected',
    '', '| Fault | Suite verdict | Smallest input | Allowed | Returned |','|---|---|---|---|---|']
  for(const m of a.candidates)lines.push('| '+[m.name,m.escaped?'Pass (incorrect)':'Fail',JSON.stringify(m.example.a),m.example.valid.join(' or '),m.example.actual].join(' | ')+' |')
  lines.push('', 'Over-strict inputs in domain: '+a.strict, ...a.notes.map(n=>'- '+n),'',
    'Suggested checker: '+a.repair.checker,'','Add inputs: `'+JSON.stringify(a.fixes)+'`',
    '','Finite check only. Arrays of length 1–4 over integers −2 to 2.')
  return lines.join('\n')
}
if(require.main===module){
  const [cmd,path]=process.argv.slice(2)
  if(cmd==='benchmark'||cmd==='verify'){
    const rows=benchmark()
    const data=JSON.stringify(rows,null,2)+'\n'
    if(cmd==='benchmark')fs.writeFileSync('data/benchmark.json',data)
    else if(fs.readFileSync('data/benchmark.json','utf8').replace(/\r/g,'')!==data)throw Error('Benchmark drift')
    const sum=k=>rows.reduce((n,r)=>n+r[k],0)
    console.log({tasks:rows.length,inputs:sum('inputs'),mutants:sum('mutants'),escaped:sum('escaped'),added:rows.reduce((s,r)=>s+r.added.length,0),strictFailures:sum('strictFailures'),after:sum('after')})
    if(rows.some(x=>x.after||x.afterStrict||x.mutants!==4))process.exitCode=1
  }else if(['audit','check','repair'].includes(cmd)&&path){
    const a=engine.audit(JSON.parse(fs.readFileSync(path,'utf8').replace(/^\uFEFF/,'')))
    if(cmd==='repair')console.log(JSON.stringify(a.repair,null,2))
    else console.log(markdown(a))
    if(cmd==='check'&&(a.escaped||a.strict||a.notes.length))process.exitCode=1
  }else{
    console.error('node cli.js benchmark | verify | audit FILE | check FILE | repair FILE')
    process.exitCode=2
  }
}
module.exports={benchmark,markdown}
