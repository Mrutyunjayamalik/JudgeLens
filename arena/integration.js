const {tasks}=require('./tasks'),{audit}=require('./runner')
const assert=require('node:assert/strict')
for(const [task,t] of Object.entries(tasks)){
 const a=audit({task,inputs:t.cases,program:'examples/'+t.program,stress:true})
 console.log(task,a.passed+'/'+a.rows.length,'including stress case',a.rows.at(-1).ms+' ms')
 assert.equal(a.passed,a.rows.length,a.rows.find(x=>x.status!=='Accepted')?.actual)
}
const wrong=audit({task:'pair',program:'examples/PairBug.cpp',inputs:tasks.pair.cases})
assert.equal(wrong.passed,2)
const cross=audit({task:'custom',program:'examples/RangeSums.java',reference:'examples/ranges.py',
 inputs:['4 3\n1 -2 5 9\n1 3\n2 2\n2 4','3 1\n1000000000 1000000000 1000000000\n1 3']})
assert.equal(cross.passed,2)
console.log('PASS · deliberate C++ fault and Java / Python cross-check')

