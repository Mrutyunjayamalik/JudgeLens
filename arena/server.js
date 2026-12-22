const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {randomUUID}=require('node:crypto')
const {tasks}=require('./tasks')
const {files,audit,review,tools}=require('./runner')
const port=Number(process.env.JUDGELENS_PORT||4179)
const host='127.0.0.1:'+port,origin='http://'+host,token=randomUUID()
const assets={'/':'arena/index.html','/lab.js':'arena/lab.js','/lab.css':'arena/lab.css','/style.css':'style.css','/legacy':'JudgeLens.html'}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 if(req.url!=='/legacy')res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 const respond=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))}
 try{
   if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin)return respond(403,{error:'Local requests only'})
   if(req.method==='GET'&&Object.hasOwn(assets,req.url)){
     const filename=assets[req.url],type=filename.endsWith('.js')?'text/javascript':filename.endsWith('.css')?'text/css':'text/html'
     const content=fs.readFileSync(path.join(__dirname,'..',filename),'utf8')
     res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});return res.end(content.replace('__TOKEN__',token))
   }
   if(req.method!=='POST'||req.headers.origin!==origin||req.headers['x-judgelens']!==token||req.headers['content-type']!=='application/json')
     return respond(403,{error:'Refresh this local page and retry.'})
   let text=''
   req.setEncoding('utf8')
   for await(const part of req){
     text+=part
     if(text.length>8000000)return respond(413,{error:'Case file exceeds 8 million characters.'})
   }
   const c=JSON.parse(text)
   if(req.url==='/api/list')return respond(200,{tasks,files:files(),codex:!!tools.codex})
   if(req.url==='/api/run')return respond(200,audit(c))
   if(req.url==='/api/review')return respond(200,review(c))
   respond(404,{error:'Unknown route'})
 }catch(e){respond(400,{error:e.message})}
})
server.listen(port,'127.0.0.1',()=>{
 console.log('JudgeLens Contest Lab · '+origin+' · Ctrl+C to stop')
 if(process.argv.includes('--open')&&process.platform==='win32')
   require('node:child_process').spawn('explorer.exe',[origin],{windowsHide:true})
})


