function createEngine(catalog){
  const alphabet=[0,1,-1,2,-2]
  const key=a=>JSON.stringify(a)
  const domain=[]
  let level=[[]]
  for(let i=1;i<=4;i++){
    level=level.flatMap(a=>alphabet.map(x=>[...a,x]))
    const cost=a=>a.reduce((s,x)=>s+Math.abs(x),0)
    level.sort((a,b)=>cost(a)-cost(b))
    domain.push(...level)
  }
  const allowed=new Set(domain.map(key))
  const mutations=[
    ['Skips the last entry',(a,solve)=>solve(a.length>1?a.slice(0,-1):a)],
    ['Clamps negatives to zero',(a,solve)=>solve(a.map(x=>Math.max(0,x)))],
    ['Drops repeated values',(a,solve)=>solve([...new Set(a)])],
    ['Reverses the input',(a,solve)=>solve([...a].reverse())],
    ['Sorts before solving',(a,solve)=>solve([...a].sort((x,y)=>x-y))],
    ['Loses the sign',(a,solve)=>solve(a.map(Math.abs))],
    ['Uses a zero sentinel',(a,solve)=>solve(a.concat(0))],
    ['Adds one to the result',(a,solve)=>solve(a)+1],
    ['Subtracts one from the result',(a,solve)=>solve(a)-1],
    ['Returns zero on singletons',(a,solve)=>a.length===1?0:solve(a)],
    ['Returns -1 on singletons',(a,solve)=>a.length===1?-1:solve(a)]
  ]
  function defaults(id=0){
    const p=catalog[id]
    if(!Number.isInteger(id)||!p)throw Error('Unknown exercise')
    return {id,statement:p[1],tests:[[1,0,-1],[0,0],[2,1,0],[1,2,0]],checker:'exact'}
  }
  function validate(c){
    if(!c||!Number.isInteger(c.id)||!catalog[c.id]||typeof c.statement!=='string'||c.statement.length>4000||
       !Array.isArray(c.tests)||c.tests.length>780||!['exact','contract'].includes(c.checker))
      throw Error('Expected an exercise ID, statement, checker and up to 780 tests.')
    if(c.tests.some(a=>!allowed.has(key(a))))throw Error('Use arrays of 1–4 integers from −2 to 2.')
    if(new Set(c.tests.map(key)).size!==c.tests.length)throw Error('Duplicate input. Keep each test once.')
    return {id:c.id,statement:c.statement,checker:c.checker,tests:c.tests,...(c.expanded===true?{expanded:true}:{})}
  }
  function outputs(rule,a,n){
    if(rule==='max'||rule==='min'){
      const best=Math[rule](...a)
      return a.flatMap((x,i)=>x===best?[i]:[])
    }
    return [n]
  }
  const holdout=[
    ['Treats 1 as 0',(a,solve)=>solve(a.map(x=>x===1?0:x))],
    ['Truncates to two entries',(a,solve)=>solve(a.slice(0,2))],
    ['Swaps first and last',(a,solve)=>{const x=a[0];a[0]=a.at(-1);a[a.length-1]=x;return solve(a)}],
    ['Clips to unit range',(a,solve)=>solve(a.map(Math.sign))],
    ['Duplicates the first entry',(a,solve)=>solve([a[0],...a])],
    ['Returns zero for pairs',(a,solve)=>a.length===2?0:solve(a)],
    ['Returns one for triples',(a,solve)=>a.length===3?1:solve(a)],
    ['Returns -1 for pairs',(a,solve)=>a.length===2?-1:solve(a)]
  ]
  function audit(config,custom,extra=false){
    const c=validate(config)
    extra=extra||(!custom&&c.expanded===true)
    const [title,text,ref,alt,rule]=custom||catalog[c.id]
    const run=(f,a)=>{
      const value=f([...a])
      if(!Number.isSafeInteger(value))throw Error('Expected an integer result for '+key(a))
      return value
    }
    const selected=new Set(c.tests.map(key))
    const rows=domain.map(a=>{
      const expected=run(ref,a),other=run(alt,a),valid=outputs(rule,a,expected)
      if(!valid.includes(expected)||!valid.includes(other))
        throw Error('Reference disagreement at '+key(a)+': '+expected+' vs '+other+'. Review both implementations.')
      return {a,expected,other,valid,tested:selected.has(key(a))}
    })
    const accept=(r,n)=>c.checker==='exact'?n===r.expected:r.valid.includes(n)
    const candidates=[]
    const seen=new Set()
    const pool=custom?custom[5]:extra?mutations.concat(holdout):mutations
    for(const [name,f] of pool){
      if(extra&&candidates.length===4&&mutations.some(m=>m[0]===name))continue
      const results=rows.map(r=>run(a=>f(a,b=>run(ref,b)),r.a))
      const signature=key(results)
      const bad=rows.findIndex((r,i)=>!r.valid.includes(results[i]))
      if(!custom&&(seen.has(signature)||bad<0))continue
      seen.add(signature)
      const misses=rows.filter((r,i)=>!r.valid.includes(results[i]))
      const failed=rows.findIndex((r,i)=>r.tested&&!accept(r,results[i]))
      const covered=misses.filter(r=>r.tested)
      const witness=bad<0?failed:bad
      candidates.push({name,source:String(f),invalid:bad>=0,escaped:bad>=0&&failed<0,
        detected:failed>=0,covered:covered.length,misses:misses.length,
        example:witness<0?null:{...rows[witness],actual:results[witness]},
        rejected:failed<0?null:{...rows[failed],actual:results[failed]}})
      if(!custom&&candidates.length===(extra?6:4))break
    }
    const strict=rows.filter(r=>r.valid.some(x=>!accept(r,x)))
    const first=strict.find(r=>r.tested)||strict[0]
    const rejection=first?{...first,actual:first.valid.find(x=>!accept(first,x))}:null
    const notes=[]
    if(!c.statement.trim())notes.push('The statement is empty.')
    if(rule&&!/\bany\b/i.test(c.statement))notes.push('State that any matching index is valid.')
    if(rule&&/\b(first|last|leftmost|rightmost)\b/i.test(c.statement))notes.push('A tie restriction conflicts with the any-index contract.')
    if(rule&&/one.based|1.based/i.test(c.statement))notes.push('The contract uses zero-based indexing.')
    if(!custom&&c.statement.trim()!==text)notes.push('Edited wording needs human review against the original contract.')
    const missing=new Map()
    for(const m of candidates)if(m.invalid&&!m.covered)missing.set(key(m.example.a),m.example.a)
    const fixes=[...missing.values()]
    const repair={...c,tests:c.tests.concat(fixes),checker:rejection?'contract':c.checker}
    const total=candidates.filter(m=>m.invalid).length
    const killed=candidates.filter(m=>m.invalid&&m.detected).length
    return {title,contract:text,rule:rule||'integer',config:c,checked:rows.length,tests:rows.filter(r=>r.tested),
      candidates,notes,total,killed,escaped:total-killed,rejection,strict:strict.length,
      falseRejects:strict.filter(r=>r.tested).length,fixes,repair,
      reference:String(ref),alternative:String(alt)}
  }
  function measure(id){
    const a=audit(defaults(id)), b=audit(a.repair)
    const fresh=c=>audit(c,null,true).candidates.slice(4)
    const before=fresh(a.config),after=fresh(a.repair)
    if(before.length!==2)throw Error('Incomplete validation pool')
    return {id,title:a.title,inputs:a.checked,mutants:a.total,escaped:a.escaped,strictFailures:a.falseRejects,
      added:a.fixes,after:b.escaped,afterStrict:b.strict,operators:a.candidates.map(m=>m.name),
      unseen:before.map(m=>m.name),unseenEscaped:before.filter(m=>m.escaped).length,unseenAfter:after.filter(m=>m.escaped).length}
  }
  return {domain,defaults,validate,audit,measure}
}
if(typeof module!=='undefined')module.exports=createEngine(require('./catalog'))


