const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
// aperçu
{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('response',r=>r.status()>=400&&r.url().includes('4600')&&console.log(r.status(),r.url()));
await p.goto('http://localhost:4600/index.html');await p.waitForTimeout(1500);await p.screenshot({path:'s/pv1.jpg',type:'jpeg',quality:85});
for(const k of['duo','routine'])
{await p.evaluate(k=>document.querySelector(`.op[data-b="${k}"]`).click(),k)}
await p.evaluate(()=>document.querySelector('#buy').click());await p.waitForTimeout(300);console.log('panier',await p.evaluate(()=>[document.querySelector('#pn').textContent,document.querySelector('.pl.on').dataset.set,document.querySelector('#buy').textContent].join('|')));
await p.evaluate(()=>document.querySelector('#vl').scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(9000);await p.screenshot({path:'s/pv2.jpg',type:'jpeg',quality:85});
await p.evaluate(()=>document.querySelector('#lq').scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(1900);await p.screenshot({path:'s/pv3.jpg',type:'jpeg',quality:85});await c.close()}
// vraie page : ajout au panier des trois formules
{const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:4321/produits/serum-anti-age-peptides');await p.waitForTimeout(1500);
for(const k of['solo','duo','routine']){await p.evaluate(k=>document.querySelector(`.op[data-b="${k}"]`).click(),k);await p.evaluate(()=>document.querySelector('#buy').click());await p.waitForTimeout(2300)}
console.log(await p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/cart|panier/i.test(k)))).then(s=>s.slice(0,700)));await c.close()}
await b.close()})()
