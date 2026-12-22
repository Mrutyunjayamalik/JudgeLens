const test=require('node:test'),assert=require('node:assert/strict')
const {tasks}=require('./tasks'),r=require('./runner')
test('distinct positions and multiple correct pairs',()=>{
 const j=tasks.pair.judge('4 6\n3 3 2 4')
 assert.ok(j.accept('2 1')&&j.accept('3 4'))
 for(const x of ['1 1','IMPOSSIBLE','0 2','1 2 3'])assert.ok(!j.accept(x))
})
test('path simulation rejects row wrapping, walls and non-shortest paths',()=>{
 const j=tasks.maze.judge('2 2\nA.\n.B')
 assert.ok(j.accept('YES 2 RD')&&j.accept('YES 2 DR'))
 assert.ok(!j.accept('YES 4 RLRD'))
 assert.ok(tasks.maze.judge('2 3\n##A\nB##').accept('NO'))
 assert.ok(!tasks.maze.judge('2 2\nA#\n.B').accept('YES 2 RD'))
})
test('palindrome requires exact multiset',()=>{
 const j=tasks.pal.judge('ABBA')
 assert.ok(j.accept('BAAB')&&!j.accept('AAAA')&&!j.accept('AABB'))
})
test('cycles preserve connectivity; reject duplicate edges',()=>{
 assert.ok(tasks.roads.judge('3 3\n1 2\n2 3\n3 1').accept('2 2\n1 3\n1 3'))
 assert.throws(()=>tasks.roads.judge('3 2\n1 2\n2 1'))
})
test('filter duplicates and invalid model cases',()=>{
 const c={task:'pair',inputs:['1 1\n1']}
 assert.deepEqual(r.suggestions(c,{analysis:'x',inputs:['1 1 1','2 3\n1','2 3\n1 2']}).inputs,['2 3\n1 2'])
})
test('reject source paths outside allowed directories',()=>{
 assert.throws(()=>r.audit({task:'pal',inputs:['A'],program:'../test.py'}),/trusted/)
})
test('captured live AI cases are valid and independently checked',()=>{
 const {result,checked}=require('../data/live-maze.json')
 assert.equal(result.inputs.length,3)
 result.inputs.forEach((s,i)=>assert.ok(tasks.maze.judge(s).accept(checked.rows[i].actual)))
})
test('stress generators match the problem constraints',()=>{
 for(const t of Object.values(tasks))assert.ok(t.judge(t.stress()).expected)
})
