const test=require('node:test'),assert=require('node:assert/strict')
const e=require('./engine'),r=require('./review')
test('review proposals are measured and do not replace the checker',()=>{
  const x=r.assess(e.defaults(),require('./data/reviewer-example.json'))
  assert.equal(x.after.escapes,0)
  assert.ok(x.after.strictConflicts>0)
  assert.equal(x.suite.checker,'exact')
})
test('review adapter rejects duplicate, oversized and out-of-domain proposals',()=>{
  for(const inputs of [[[0,0]],[[9]],Array(9).fill([0]),['code']])
    assert.throws(()=>r.assess(e.defaults(),{analysis:'fixture',inputs}))
})
test('held-out witness can be replayed, repaired and rechecked',()=>{
  const clean=e.audit(e.defaults(6)).repair
  const more=e.audit({...clean,expanded:true})
  assert.equal(more.total,6)
  assert.equal(more.escaped,1)
  assert.equal(e.audit(more.repair).escaped,0)
})
test('review prompt excludes held-out implementation names',()=>{
  assert.ok(!r.request(e.defaults()).includes('Treats 1 as 0'))
})
