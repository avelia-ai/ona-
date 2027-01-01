const{chromium}=require('playwright'),fs=require('fs');
const css=`<meta charset=utf8><link rel=stylesheet href="/tmp/fnt/node_modules/@fontsource/dm-serif-display/400.css"><link rel=stylesheet href="/tmp/fnt/node_modules/@fontsource/dm-serif-display/400-italic.css"><link rel=stylesheet href="/tmp/fnt/node_modules/@fontsource/dm-sans/500.css"><style>*{margin:0}body{color:#3a2a10;background:transparent}p{position:absolute;white-space:nowrap}.a{font:400 118px/1.06 'DM Serif Display';letter-spacing:-.012em}.b{font:400 158px/1 'DM Serif Display';letter-spacing:-.01em}.h{font:400 124px/1 'DM Serif Display';letter-spacing:-.01em}.s{font:500 46px/1.28 'DM Sans';color:#4b3918}.k{font:500 36px/1 'DM Sans';color:#4b3918}.t{font:400 104px/1.06 'DM Serif Display';letter-spacing:-.012em}.f{font:400 80px/1.06 'DM Serif Display'}</style>`;
const P=[['bk','bt','bs']];
const S=[ // id, titre, phrase, petite ligne
['hyd','Hydrater','Une peau gorgée d’eau,<br>tout en confort'],['lis','Lisser','Des rides et ridules<br>visiblement atténuées'],['raf','Raffermir','Une peau qui paraît<br>plus ferme'],['ton','Tonifier','Un visage reposé,<br>plein d’énergie'],['ecl','Raviver','Les extraits végétaux<br>réveillent l’éclat du teint']];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux-arm64/chrome'});
for(const [n,H,ty,by,ey] of [['fiche',1440,72,.655,84],['story',1920,230,.60,250]]){const p=await b.newPage({viewport:{width:1080,height:H}});const y=Math.round(H*by),X=80;
let h='';const add=(id,c,x,yy,t)=>h+=`<p id=${id} class=${c} style="left:${x}px;top:${yy}px">${t}</p>`;
add('t1','a',X,ty,'Une peau souple');add('t2','a',X,ty+127,'<i>toute la journée</i>');
add('hya_t','t',X,y+44,'Acide hyaluronique');add('hya_s','s',X,y+186,'De plusieurs poids moléculaires,<br>il retient l’eau en surface');
for(const [id,t,s] of S){add(id+'_t','b',X,y,t);add(id+'_s','s',X,y+186,s)}
add('e1','f',X,ey,'Crème Visage de Jour');add('e2','f',X,ey+90,'<i>Anti-âge Hydratante</i>');
await p.setContent('');fs.writeFileSync('t.html',css+h);await p.goto('file://'+__dirname+'/t.html');await p.evaluate(()=>document.fonts.ready);
const ids=await p.$$eval('p',e=>e.map(x=>x.id));const box={};
for(const id of ids){const r=await p.evaluate(id=>{document.querySelectorAll('p').forEach(x=>x.style.visibility=x.id==id?'visible':'hidden');const r=document.getElementById(id).getBoundingClientRect();return[r.x,r.y,r.width,r.height]},id);
const c={x:Math.max(0,Math.floor(r[0]-20)),y:Math.max(0,Math.floor(r[1]-20)),width:Math.ceil(r[2]+40),height:Math.ceil(r[3]+50)};box[id]=[c.x,c.y,r[0]+r[2]];await p.screenshot({path:`${n}_${id}.png`,clip:c,omitBackground:true})}
fs.writeFileSync(n+'.json',JSON.stringify(box));console.log(n,Object.entries(box).map(([k,v])=>k+':'+Math.round(v[2])).join(' '))}
await b.close()})()
