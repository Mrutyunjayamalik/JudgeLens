// Original validators, generators and semantic checkers for public contest formats.
const words=s=>s.trim()?s.trim().split(/\s+/):[]
const check=(ok,msg='Input violates problem constraints')=>{if(!ok)throw Error(msg)}
const uint=s=>/^\d+$/.test(s)?Number(s):NaN
const exact=expected=>out=>words(out).join(' ')===expected
function pair(s){
 const [n,x,...a]=words(s).map(uint)
 check(n===a.length&&n>0&&n<=200000&&x>=1&&x<=1e9&&a.every(v=>v>=1&&v<=1e9))
 let expected='IMPOSSIBLE'
 const seen=new Map()
 for(let i=0;i<n;i++){
   if(seen.has(x-a[i])){expected=seen.get(x-a[i])+' '+(i+1);break}
   seen.set(a[i],i+1)
 }
 return {expected,accept(out){
   if(expected==='IMPOSSIBLE')return out.trim()===expected
   const t=words(out),[i,j]=t.map(uint)
   return t.length===2&&i!==j&&a[i-1]+a[j-1]===x
 }}
}
function palindrome(s){
 const a=s.trim()
 check(/^[A-Z]{1,1000000}$/.test(a))
 const count=t=>{const f=new Int32Array(26);for(let i=0;i<t.length;i++)f[t.charCodeAt(i)-65]++;return f}
 const f=count(a)
 let half='',mid=''
 f.forEach((v,i)=>{const c=String.fromCharCode(i+65);half+=c.repeat(v>>1);if(v%2)mid+=c})
 const expected=mid.length>1?'NO SOLUTION':half+mid+[...half].reverse().join('')
 return {expected,accept(out){
   const t=out.trim()
   if(expected==='NO SOLUTION')return t===expected
   if(!/^[A-Z]+$/.test(t)||t.length!==a.length)return false
   for(let i=0;i<t.length/2;i++)if(t[i]!==t[t.length-1-i])return false
   return count(t).every((v,i)=>f[i]===v)
 }}
}
function maze(s){
 const [h,w,...rows]=words(s),n=uint(h),m=uint(w)
 check(n>=1&&n<=1000&&m>=1&&m<=1000&&rows.length===n&&rows.every(row=>row.length===m&&/^[A.B#]+$/.test(row)))
 const g=rows.join(''),start=g.indexOf('A'),end=g.indexOf('B')
 check(start>=0&&end>=0&&start===g.lastIndexOf('A')&&end===g.lastIndexOf('B'))
 const d=new Int32Array(g.length).fill(-1),q=new Int32Array(g.length),delta=[1,-1,m,-m]
 const step=(p,i)=>i<0||(i===0&&p%m===m-1)||(i===1&&p%m===0)?-1:p+delta[i]
 q[0]=start;d[start]=0
 for(let l=0,r=1;l<r;l++){
   const p=q[l]
   for(let i=0;i<4;i++){
     const u=step(p,i)
     if(d[u]===-1&&g[u]!=='#'){d[u]=d[p]+1;q[r++]=u}
   }
 }
 return {expected:d[end]===-1?'NO':'YES '+d[end]+' (any shortest path)',accept(out){
   if(d[end]===-1)return out.trim()==='NO'
   const t=words(out)
   if(t.length!==3||t[0]!=='YES'||uint(t[1])!==d[end]||t[2].length!==d[end])return false
   let p=start
   for(const c of t[2]){p=step(p,'RLDU'.indexOf(c));if(!g[p]||g[p]==='#')return false}
   return p===end
 }}
}
function roads(s){
 const [n,m,...a]=words(s).map(uint)
 check(n>=1&&n<=100000&&m>=1&&m<=200000&&a.length===2*m)
 const p=new Int32Array(n+1).fill(-1),out=[],seen=new Set()
 function root(i){while(p[i]>0)i=p[i];return i}
 let groups=n,largest=1
 for(let i=0;i<a.length;i+=2){
   const u=a[i],v=a[i+1],id=Math.min(u,v)*(n+1)+Math.max(u,v)
   check(u>=1&&u<=n&&v>=1&&v<=n&&u!==v&&!seen.has(id))
   seen.add(id)
   let x=root(u),y=root(v)
   if(x!==y){
     if(p[x]>p[y])[x,y]=[y,x]
     p[x]+=p[y];p[y]=x;groups--;largest=Math.max(largest,-p[x])
   }
   out.push(groups,largest)
 }
 const expected=out.join(' ')
 return {expected,accept:exact(expected)}
}
const tasks={
 pair:{title:'Sum of Two Values',id:1640,topic:'Hash maps',program:'Pair.cpp',judge:pair,
 statement:'Read n and target x, then n positive integers. Print any two distinct 1-based indices summing to x, or IMPOSSIBLE. n ≤ 200000. Values and target ≤ 10^9.',
 cases:['4 7\n1 3 6 9','1 8\n4','2 10\n5 5','5 6\n1 2 3 4 5','4 1000000000\n999999999 4 5 1'],
 stress:()=> '200000 1000000000\n'+'1 '.repeat(199999)+'999999999'},
 maze:{title:'Labyrinth',id:1193,topic:'Shortest paths',program:'maze.py',judge:maze,
 statement:'Read n m and n rows of m cells (. floor, # wall, one A and one B). Print NO if unreachable, otherwise YES, shortest length and an optimal path using UDLR. Both dimensions 1–1000.',
 cases:['2 3\nA..\n.#B','1 2\nAB','3 3\nA..\n...\n..B','2 2\nA#\n#B','3 4\n..#B\n.#..\nA..#'],
 stress:()=> '1000 1000\nA'+'.'.repeat(999)+'\n'+('.'.repeat(1000)+'\n').repeat(998)+'.'.repeat(999)+'B'},
 roads:{title:'Road Construction',id:1676,topic:'Union–find',program:'Roads.java',judge:roads,
 statement:'Read n m and m distinct undirected edges between different vertices 1..n. Start isolated. After each edge output component count and largest size. n ≤ 100000, m ≤ 200000.',
 cases:['4 2\n1 2\n3 4','3 3\n1 2\n2 3\n3 1','6 5\n1 2\n3 4\n5 6\n4 6\n1 5','2 1\n2 1'],
 stress:()=> '100000 200000\n'+[1,2,3].flatMap(d=>Array.from({length:d===3?3:100000-d},(_,i)=>(i+1)+' '+(i+1+d))).join('\n')},
 pal:{title:'Palindrome Reorder',id:1755,topic:'Strings',program:'pal.py',judge:palindrome,
 statement:'One uppercase A–Z string of length 1 to 1000000. Print any palindrome using all letters exactly once or NO SOLUTION.',
 cases:['ABBA','A','AAABBB','BBBAA','CCCCDDDD','ABBCAC'],
 stress:()=> 'Z'.repeat(500000)+'A'.repeat(500000)}
}
module.exports={tasks,words,exact,check}

