const {chromium}=require('playwright');const fs=require('fs');const F='/tmp/fnt/node_modules/@fontsource/',O='/home/claude/v7/s/';fs.mkdirSync(O,{recursive:true});
const css=['400','500','600','700'].map(w=>`@font-face{font-family:'DM Sans';font-weight:${w};src:url(/__f/dm-sans/files/dm-sans-latin-${w}-normal.woff2)}`).join('')+['normal','italic'].map(s=>`@font-face{font-family:'DM Serif Display';font-style:${s};src:url(/__f/dm-serif-display/files/dm-serif-display-latin-400-${s}.woff2)}`).join('');
const R=JSON.parse(fs.readFileSync('/home/claude/fiche-v6-sources/reviews.json'));const URL_=process.argv[4]||'http://localhost:4321/produits/serum-anti-age-peptides';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const which=(process.argv[2]||'mob,pc').split(','),what=(process.argv[3]||'top,vl,lq,full').split(',');
for(const [n,vp,m] of [['mob',{width:390,height:844},1],['p360',{width:360,height:740},1],['tab',{width:820,height:1100},1],['pc',{width:1440,height:900},0]]){if(!which.includes(n))continue;
const c=await b.newContext({viewport:vp,deviceScaleFactor:m?2:1,isMobile:!!m,hasTouch:!!m,timezoneId:'Europe/Paris'});const p=await c.newPage();
p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('response',r=>{if(r.status()>=400&&r.url().includes('localhost'))console.log(n,r.status(),r.url())});
await p.route('**/fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:css}));await p.route('**/__f/**',r=>r.fulfill({path:F+r.request().url().split('/__f/')[1]}));
await p.route('**/api/reviews?product=*',r=>r.fulfill({json:R}));
await p.addInitScript(()=>{window.__clk=1000});
await p.goto(URL_,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.addStyleTag({content:'#oc,.oc,.ox{display:none!important}'});
console.log(n,JSON.stringify(await p.evaluate(()=>({buy:Math.round(document.querySelector('#buy').getBoundingClientRect().bottom),h:document.documentElement.scrollHeight,over:document.documentElement.scrollWidth-innerWidth,secs:[...document.querySelectorAll('#sig>main,#sig>section')].map(s=>(s.id||s.className)+':'+s.offsetHeight).join(' ')}))));
if(what.includes('top'))await p.screenshot({path:O+n+'-top.jpg',type:'jpeg',quality:88});
if(what.includes('vl')){await p.evaluate(()=>document.querySelector('#vl').scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(400);const T=(process.env.T||'1.2,2.4,3.6,7').split(',');
 for(const t of T){await p.evaluate(async t=>{t+=1;const a=window.__clk/1000;for(let x=Math.max(a,t-.5);x<=t;x+=.1){window.__clk=x*1000;__frame2()}window.__clk=t*1000;__frame2()},+t);await p.waitForTimeout(t==7?2500:900);await p.evaluate(()=>__frame2());await p.screenshot({path:O+n+`-vl${t}.jpg`,type:'jpeg',quality:88})}
 if(m){await p.evaluate(()=>scrollBy({top:430,behavior:'instant'}));await p.waitForTimeout(500);await p.evaluate(()=>__frame2());await p.screenshot({path:O+n+'-vlb.jpg',type:'jpeg',quality:88})}}
if(what.includes('lq')){await p.evaluate(()=>document.querySelector('#lq').scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(3500);await p.screenshot({path:O+n+'-lq.jpg',type:'jpeg',quality:88});console.log(await p.evaluate(()=>[document.querySelector('#vd').currentTime,document.querySelector('#vd').error&&document.querySelector('#vd').error.message,document.querySelector('#lq').offsetHeight].join(' ')))}
if(what.includes('full')){await p.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=350){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,120))}});await p.waitForTimeout(800);
 await p.evaluate(()=>document.querySelector('#vl').scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(500);await p.evaluate(async()=>{const a=Math.max(window.__clk,1);for(let x=0;x<=10;x+=.25){window.__clk=a+x*1000;window.__frame2&&__frame2()}});await p.waitForTimeout(4500);
 await p.addStyleTag({content:'.sig .sk{display:none!important}.sig .by,.ph0{position:static!important}.header{position:relative!important;top:0!important}'});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(2500);await p.evaluate(()=>window.__frame2&&__frame2());
 await p.screenshot({path:O+n+'-full.jpg',type:'jpeg',quality:86,fullPage:true})}
await c.close()}await b.close()})();
