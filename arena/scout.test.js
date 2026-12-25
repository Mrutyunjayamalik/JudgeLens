const test=require('node:test'),assert=require('node:assert/strict')
const scout=require('./scout'),{tasks}=require('./tasks')
for(const [id,t] of Object.entries(tasks)){
 test('scout produces distinct legal inputs · '+id,()=>{
  const suite=t.cases.map(input=>({input}))
  for(const history of [[],suite.map((v,i)=>({...v,pass:i!==1}))]){
   const picks=scout(id,t,suite,history)
   assert.equal(picks.length,3)
   assert.equal(new Set([...suite,...picks].map(x=>x.input)).size,suite.length+3)
   for(const p of picks)assert.equal(t.judge(p.input).expected,p.expected)
  }
 })
}
