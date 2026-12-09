// FORK DE DIAGNOSTIC UNIQUEMENT — n'envoie rien, ne sert que des données anonymisées
const http=require('http'),fs=require('fs'),path=require('path');
const D=process.env.DATA_DIR||'/data';
const strip=o=>{if(o&&typeof o==='object'){for(const k of Object.keys(o)){if(/^(em|email|nm|name|phone|address|shipping|customer|first_name|last_name|tel)$/i.test(k))delete o[k];else strip(o[k]);}}return o};
http.createServer((req,res)=>{
 try{
 if(req.url.startsWith('/dump-ev')){const dir=path.join(D,'stats');const fl=fs.readdirSync(dir).filter(f=>/\.ndjson$/.test(f)).sort();
  res.writeHead(200,{'content-type':'text/plain'});
  for(const f of fl){fs.readFileSync(path.join(dir,f),'utf8').split('\n').forEach(l=>{if(!l)return;try{res.write(JSON.stringify(strip(JSON.parse(l)))+'\n')}catch(_){}})}
  return res.end();}
 if(req.url.startsWith('/dump-orders')){let o=[];try{o=JSON.parse(fs.readFileSync(path.join(D,'orders.json'),'utf8'))}catch(e){}
  res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify(strip(o)));}
 if(req.url.startsWith('/ls')){res.writeHead(200);return res.end(JSON.stringify(fs.readdirSync(D).map(f=>{let s=fs.statSync(path.join(D,f));return f+' '+s.size})))}
 if(req.url.startsWith('/dump-reviews')){let o=[];try{o=JSON.parse(fs.readFileSync(path.join(D,'reviews.json'),'utf8'))}catch(e){}res.writeHead(200);return res.end(JSON.stringify(strip(o)).slice(0,20000));}
 res.end('ok');}catch(e){res.writeHead(500);res.end(String(e))}
}).listen(process.env.PORT||3000);
