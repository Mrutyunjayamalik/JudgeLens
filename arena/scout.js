// Generate domain-specific candidates, then learn a local failure-risk ranking
// from the current run. No code, prompts or tests leave this page for analysis.
function scout(id,task,tests,results,limit=3){
 const pool=[]
 const key=s=>s.trim().split(/\s+/).join(' ')
 const seen=new Set(tests.map(c=>key(c.input)))
 const add=(input,reason)=>{
   if(seen.has(key(input)))return
   const expected=task.judge(input).expected
   pool.push({input,reason,expected})
   seen.add(key(input))
 }
 for(let i=2;i<15;i++){
   if(id==='pair'){
     add('3 '+(2*i)+'\n'+i+' '+(i+1)+' '+(i+2),'The half-target occurs once. Reusing its index gives a false match.')
     add('4 '+(2*i)+'\n1 '+i+' '+i+' '+(3*i),'Equal values are legal when their positions differ.')
     add('3 1000000000\n'+i+' 1000000000 '+(1000000000-i),'The matching pair spans the array and includes a large value.')
   }else if(id==='maze'){
     add(i+' 1\nB\n'+'.\n'.repeat(i-2)+'A','A single column forces upward movement and tests row stride.')
     add('2 '+i+'\n'+'#'.repeat(i-1)+'A\nB'+'#'.repeat(i-1),'Consecutive cells in flattened memory are separated by a row boundary.')
     add('3 '+(i+2)+'\nA'+'#'.repeat(i)+'B\n.'+'#'.repeat(i)+'.\n'+'.'.repeat(i+2),'A shortest path must first move away from the destination.')
   }else if(id==='roads'){
     add((i+2)+' 4\n1 2\n2 3\n3 1\n3 4','A cycle must leave the count unchanged before the next merge.')
     add((i+4)+' 3\n1 2\n3 4\n2 4','Two equal components merge while isolated cities remain.')
     add((i+2)+' 1\n1 '+(i+2),'The last city uses the highest valid one-based index.')
   }else if(id==='pal'){
     add('Z'.repeat(2*i)+'A'.repeat(3),'The only odd-frequency character must occupy the center.')
     add('Z'.repeat(2*i)+'ABC','Three odd counts make a palindrome impossible.')
     add('AZ'.repeat(2*i),'Both alphabet endpoints must survive rearrangement.')
   }
 }
 function vector(s){
   const t=key(s).split(' '),x=t.map(Number)
   const v=[Math.log2(1+s.length)/5,new Set(t).size/t.length]
   if(id==='pair')return v.concat(x[1]>=1e8?1:0,Number(x.slice(2).includes(x[1]/2)),Number(new Set(x.slice(2)).size<x[0]))
   if(id==='roads')return v.concat(x[1]/x[0],Number(x[1]===1),Number(x.slice(2).includes(x[0])))
   if(id==='maze')return v.concat(Number(x[1]===1),Number(x[0]===1),(s.split('#').length-1)/(x[0]*x[1]))
   const f={}
   for(const c of s.trim())f[c]=(f[c]||0)+1
   return v.concat(Object.values(f).filter(n=>n%2).length/3,Number(s.includes('Z')))
 }
 const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
 const training=results.map(r=>({x:vector(r.input),failed:Number(!r.pass)}))
 const context=tests.map(c=>vector(c.input)),picked=[],used=new Set()
 while(picked.length<limit&&pool.length){
   for(const p of pool){
     const v=vector(p.input)
     const near=training.map(r=>({weight:1/(0.05+distance(v,r.x)),y:r.failed})).sort((a,b)=>b.weight-a.weight).slice(0,3)
     const risk=near.reduce((s,r)=>s+r.y*r.weight,0)/(near.reduce((s,r)=>s+r.weight,0)||1)
     p.score=2*risk+Math.min(2,...context.map(x=>distance(v,x)))-(used.has(p.reason)?5:0)
   }
   const best=pool.sort((a,b)=>b.score-a.score)[0]
   picked.push(pool.shift());context.push(vector(best.input));used.add(best.reason)
 }
 return picked
}
if(typeof module!=='undefined')module.exports=scout
