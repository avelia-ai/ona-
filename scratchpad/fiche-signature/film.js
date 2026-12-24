const {chromium}=require('playwright');const fs=require('fs');const F='/tmp/fnt/node_modules/@fontsource/';
const css=['400','500','600','700'].map(w=>`@font-face{font-family:'DM Sans';font-weight:${w};src:url(/__f/dm-sans/files/dm-sans-latin-${w}-normal.woff2)}`).join('')+['normal','italic'].map(s=>`@font-face{font-family:'DM Serif Display';font-style:${s};src:url(/__f/dm-serif-display/files/dm-serif-display-latin-400-${s}.woff2)}`).join('');
(async()=>{const V=process.argv[3]==='vl',ID=V?'#vl':'#lq',FN=V?'__frame2':'__frame';const m=process.argv[2]==='mob',dir='/tmp/fr-'+(V?'vl-':'')+process.argv[2];fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:m?{width:390,height:844}:{width:1280,height:800},deviceScaleFactor:m?1.5:1,isMobile:m,hasTouch:m});await c.addInitScript(()=>{window.__clk=1});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:css}));await p.route('**/__f/**',r=>r.fulfill({path:F+r.request().url().split('/__f/')[1]}));
await p.goto('http://localhost:4321/produit-signature.html',{waitUntil:'load'});await p.addStyleTag({content:'#oc,.oc,.ox,.sk{display:none!important}.hd{position:static!important}'});await p.waitForTimeout(1500);
await p.evaluate(async([ID])=>{for(let y=0;y<9000;y+=600){if(document.querySelector(ID).getBoundingClientRect().top<innerHeight+100)break;scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,120))}},[ID]);await p.waitForTimeout(500);
await p.evaluate(([ID,FN])=>{const e=document.querySelector(ID);window.__S=new Map();window.__st=d=>{window.__clk+=d;window[FN]();for(const a of document.getAnimations()){if(!__S.has(a)){a.pause();__S.set(a,window.__clk)}a.currentTime=window.__clk-__S.get(a)}};scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'})},[ID,FN]);
await p.waitForTimeout(500);
for(let i=0;i<(V?290:340);i++){if(i===215&&!V)await p.evaluate(()=>document.querySelectorAll('.pn')[3].click());await p.evaluate(()=>__st(1000/30));await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}
await b.close()})();
