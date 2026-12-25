const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const dest='public-site/dist/'
fs.mkdirSync(dest,{recursive:true})
const write=(p,v)=>fs.writeFileSync(dest+p,v)
const layout=read('arena/index.html')
const policy="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src https://wandbox.org; base-uri 'none'; form-action 'none'; object-src 'none'"
const head=layout.slice(0,layout.indexOf('<main')).replace(/<meta name="session".*?>/,'<meta http-equiv="Content-Security-Policy" content="'+policy+'">').replace('Local runner','Online edition').replace('/legacy','./audits.html').replaceAll('href="/','href="./')
write('index.html',head+read('arena/public.html'))
write('style.css',read('style.css'))
write('lab.css',read('arena/lab.css')+'\nbody{font-size:16px}#source{background:#191d35;color:#f3efff;font-size:14px;line-height:1.55;tab-size:2} .grid{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)} .small,label,.btn,.link{font-size:14px} .pad pre{max-height:220px} .labhero a{font-size:14px} .pad{overflow-wrap:anywhere} .settings select{margin:6px 0} .small input{display:inline;width:auto} #summary{white-space:pre-wrap} .hero{margin-top:20px} .tag{white-space:normal}')
const samples={}
for(const name of ['Pair.cpp','PairBug.cpp','Roads.java','maze.py','pal.py'])samples[name]=read('examples/'+name).replace('public class Roads','class Main')
write('contest.js',read('arena/tasks.js').split('module.exports')[0]+'\nconst samples='+JSON.stringify(samples)+';\n'+read('arena/scout.js')+'\n'+read('arena/online.js')+'\n'+read('arena/assistant.js'))
write('audits.html',read('index.html').replace(/default-src[^"]+/,policy.replace('https://wandbox.org',"'none'")))
for(const file of ['engine.js','catalog.js'])write(file,read(file))
let app=read('app.js').replace(/if\(id==='page3'\)[\s\S]*?if\(id.startsWith\('page'\)\)/,"if(id==='page3'){location.href='./index.html';return}\n  if(id.startsWith('page'))")
app=app.replace(/function studio\(\)[\s\S]*?async function update/,"function studio(){location.href='./index.html'}\nfunction compute(c){return Promise.resolve(engine.audit(c))}\nasync function update").replace(/case 'execute':[\s\S]*?case 'apply':/,"case 'apply':").replaceAll("'Custom JavaScript'","'Contest lab'").replaceAll("'Edit code'","'Contest lab'").replace('or enter two independent solvers and up to eight candidates','or try the online contest lab').replace('Only run JavaScript you trust. The worker has a time limit and is not a security sandbox.','Custom JavaScript execution is disabled online.')
write('app.js',app)


