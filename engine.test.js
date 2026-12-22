const test=require('node:test'),assert=require('node:assert/strict')
const e=require('./engine'),catalog=require('./catalog')
const a=e.audit(e.defaults())
test('domain is complete, unique and ordered by size then magnitude',()=>{
  assert.equal(new Set(e.domain.map(JSON.stringify.bind(JSON))).size,780)
  const weight=a=>a.length*100+a.reduce((s,x)=>s+Math.abs(x),0)
  assert.ok(e.domain.every((v,i)=>!i||weight(v)>=weight(e.domain[i-1])))
})
test('peak example reproduces both types of error',()=>{
  assert.equal(a.escaped,3)
  assert.deepEqual(a.fixes,[[0,1],[-1,0],[0,0,1]])
  assert.deepEqual(a.rejection.a,[0,0])
  assert.equal(a.rejection.actual,1)
  assert.equal(a.falseRejects,1)
})
test('repaired checker alone cannot close test gaps',()=>{
  const x=e.audit({...a.config,checker:'contract'})
  assert.equal(x.strict,0);assert.equal(x.escaped,3)
})
test('every selected fault has a witness and repairs are idempotent',()=>{
  assert.equal(catalog.length,50)
  for(const [id] of catalog.entries()){
    const x=e.audit(e.defaults(id)),y=e.audit(x.repair)
    assert.equal(x.total,4)
    assert.ok(x.candidates.every(m=>!m.example.valid.includes(m.example.actual)))
    assert.equal(y.escaped+y.strict+y.notes.length,0)
    assert.deepEqual(y.repair,x.repair)
  }
})
test('invalid or duplicated inputs fail closed',()=>{
  for(const tests of [[[3]],[[0],[0]],[[]],[["1"]],[[1,2,0,1,2]]])
    assert.throws(()=>e.audit({...a.config,tests}))
})
test('disagreement stops audit',()=>{
  assert.throws(()=>e.audit(e.defaults(),['x','x',()=>1,()=>2,null,[]]),/disagreement/)
})
test('lint warns on contradictory indexing and tie rules',()=>{
  assert.ok(e.audit({...a.config,statement:'Return first one-based index'}).notes.length>=3)
})
test('valid alternatives and invalid candidates are separate',()=>{
  const x=e.audit(e.defaults(),[...catalog[0],[['rightmost',catalog[0][3]],['wrong',()=>99]]])
  assert.equal(x.total,1);assert.equal(x.candidates[0].invalid,false)
  assert.equal(x.candidates[0].detected,true)
})
test('empty suite exposes all defects',()=>assert.equal(e.audit({...a.config,tests:[]}).escaped,4))
