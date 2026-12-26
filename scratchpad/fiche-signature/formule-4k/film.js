// node film.js pc|mob url sel seconds fps outdir [hoverStart]
const {chromium}=require('playwright');const fs=require('fs');const F='/tmp/fnt/node_modules/@fontsource/';
const css=['400','500','600','700'].map(w=>`@font-face{font-family:'DM Sans';font-weight:${w};src:url(/__f/dm-sans/files/dm-sans-latin-${w}-normal.woff2)}`).join('')+['normal','italic'].map(s=>`@font-face{font-family:'DM Serif Display';font-style:${s};src:url(/__f/dm-serif-display/files/dm-serif-display-latin-400-${s}.woff2)}`).join('');
(async()=>{const [,,dev,url,sel,secs,fps,dir,hs]=process.argv;const m=dev==='mob';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:m?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:m?3:2,isMobile:m,hasTouch:m});await c.addInitScript(()=>{window.__clk=1000;window.__dbg=1});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route(/(paypal|googletagmanager|google-analytics|stripe|tiktok|facebook|accounts\.google)/,r=>r.abort());await p.route('**/fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:css}));await p.route('**/__f/**',r=>r.fulfill({path:F+r.request().url().split('/__f/')[1]}));
await p.goto(url,{waitUntil:'load'});await p.addStyleTag({content:'#oc,.oc,.ox,.sk,#sticky,.header,header{display:none!important}'});await p.waitForTimeout(1200);
await p.evaluate(async(S)=>{for(let y=0;y<14000;y+=500){const e=document.querySelector(S);if(e&&e.getBoundingClientRect().top<innerHeight)break;scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,90))}},sel);await p.waitForTimeout(400);
await p.evaluate((S)=>{const e=document.querySelector(S);window.__S=new Map();window.__st=d=>{window.__clk+=d;if(window.__frameFX)window.__frameFX();for(const a of document.getAnimations()){if(!__S.has(a)){a.pause();__S.set(a,window.__clk)}a.currentTime=window.__clk-__S.get(a)}};scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'})},sel);
await p.waitForFunction(()=>window.__fxS&&window.__fxS().big,null,{timeout:60000});await p.waitForTimeout(1500);
const box=await (await p.$(sel)).boundingBox();const st=await (await p.$('#fxSt')).boundingBox();const n=Math.round(secs*fps),H=hs?+hs:-1;
for(let i=0;i<n;i++){const t=i/fps;
 if(H>0&&t>=H&&t<H+4.6){const u=(t-H)/4.6,a=u*Math.PI*2*1.15;await p.mouse.move(st.x+st.width*(.5+.27*Math.cos(a)*Math.sin(u*3.1+.4)),st.y+st.height*(.48+.26*Math.sin(a*1.3)));}
 else if(H>0&&t>=H+4.6&&t<H+4.6+1/fps)await p.mouse.move(box.x+box.width-60,box.y+60);
 await p.evaluate(d=>__st(d),1000/fps);await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93,clip:box});
 if(i%100===0)console.log('frame',i,'/',n)}
await b.close();console.log('done')})();
