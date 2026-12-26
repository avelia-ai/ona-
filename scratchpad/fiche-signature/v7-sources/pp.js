// 4X PayPal (onae-4x.js) avec un SDK simulé : éligible sans message (cas réel du 25/12), avec message, non éligible.
const {chromium}=require('playwright');const B=process.env.BASE||'http://localhost:4331';
const sdk=(el,msg)=>`(function(){var P={FUNDING:{PAYLATER:'paylater',PAYPAL:'paypal'},isFundingEligible:f=>f==='paypal'||${el},Buttons:o=>({isEligible:()=>${el},render:()=>Promise.resolve()}),Messages:o=>({render:e=>{window.__amt=o.amount;e.innerHTML='';const f=document.createElement('iframe');f.style.cssText='width:100%;height:0;border:0;display:block';e.append(f);if(${msg}===1||${msg}===3)setTimeout(()=>f.style.height='32px',300);if(${msg}===2)setTimeout(()=>{f.style.height='32px';/* comme PayPal : visible à moins de 90 % au moment où il arrive = transparent */new IntersectionObserver((E,o)=>{const e=E[0];o.disconnect();f.style.setProperty('opacity',e.intersectionRatio<.9&&e.intersectionRatio>0?'0':'1','important')}).observe(f)},300);if(${msg}===3)setTimeout(()=>f.style.setProperty('opacity','0','important'),1500);return Promise.resolve()}})};window.paypalMsg=P;window.paypal=P})()`;
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});let bad=0;
const run=async(tag,url,el,msg,m,opt={})=>{const c=await b.newContext({viewport:m?{width:390,height:844}:{width:1440,height:900},isMobile:!!m,hasTouch:!!m,deviceScaleFactor:2,timezoneId:opt.tz||'Europe/Paris'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/api/paypal/config',r=>r.fulfill({json:{enabled:true,clientId:'test'}}));await p.route('**/www.paypal.com/sdk/js**',r=>r.fulfill({contentType:'text/javascript',body:sdk(el,msg)}));
if(opt.cart)await p.addInitScript(()=>{});await p.goto(B+url);
if(opt.cart){await p.evaluate(()=>OnaeCart.add('serum-anti-age-peptides--routine'));await p.reload()}
await p.waitForTimeout(5000);const id=opt.cart?'#pp4xW':'#pd4xW';await p.evaluate(i=>document.querySelector(i).scrollIntoView({block:'center'}),id);await p.waitForTimeout(2000);
const g=()=>p.evaluate(i=>{const W=document.querySelector(i);return{h:W.offsetHeight,in:W.classList.contains('in'),msg:W.classList.contains('has-msg'),txt:W.offsetHeight?!!W.querySelector('.x4-o').offsetHeight:false,amt:window.__amt,ov:document.documentElement.scrollWidth-innerWidth,t:W.offsetHeight?W.innerText.replace(/\s+/g,' '):''}},id);
let r=await g();const ok=el?r.h>60&&r.in&&r.txt&&r.msg===(msg===1||msg===2):r.h===0;if(!ok||errs.length||r.ov>0)bad++;console.log(ok?'OK ':'KO ',tag,JSON.stringify(r),errs.join('|'));
if(el){const box=await p.locator(id).boundingBox();await p.screenshot({path:'/tmp/sig/n4-'+tag+'.png',clip:{x:0,y:Math.max(0,box.y-90),width:m?390:1440,height:box.height+180}})}
await c.close()};
const S='/produits/serum-anti-age-peptides',C='/produits/creme-anti-age-peptides',N='/produits/huile-fortifiante-romarin';
await run('sig-mob',S,1,0,1);await run('sig-pc',S,1,0,0);await run('sig-msg',S,1,1,1);await run('sig-non',S,0,0,1);await run('sig-observe',S,1,2,1);await run('sig-observe-pc',S,1,2,0);await run('sig-efface',S,1,3,1);await run('creme-observe',C,1,2,1);await run('panier-observe','/panier.html',1,2,1,{cart:1});
await run('creme-mob',C,1,0,1);await run('creme-pc',C,1,0,0);await run('creme-msg',C,1,1,1);await run('huile-mob',N,1,0,1);
await run('panier-mob','/panier.html',1,0,1,{cart:1});await run('panier-pc','/panier.html',1,0,0,{cart:1});
await run('en-eur','/en'+S,1,0,1);await run('en-usd','/en'+C,1,0,1,{tz:'America/New_York'});
console.log('echecs',bad);await b.close()})()
