const {chromium}=require('playwright'),fs=require('fs');const B='http://localhost:4336';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const U=new Set();let html='';
for(const [w,h,m] of [[1440,900,false],[390,844,true]]){const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,locale:'fr-FR',deviceScaleFactor:m?2:1});const p=await c.newPage();
p.on('request',r=>{if(r.url().startsWith(B)&&/image|stylesheet|font/.test(r.resourceType()))U.add(r.url().slice(B.length))});
await p.goto(B+'/',{waitUntil:'load'});await p.waitForTimeout(2000);await p.getByText('Refuser').first().click().catch(()=>{});
for(let i=4;i>=0;i--){await p.locator('#abTabs button').nth(i).click();await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#abGrid').scrollIntoView());await p.waitForTimeout(600)}
const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=500){await p.evaluate(y=>document.body.scrollTop=y,y);await p.waitForTimeout(250)}
html=await p.evaluate(()=>{document.body.scrollTop=0;document.querySelector('#acT').innerHTML='Stress, pollution, nuits courtes… <em>votre peau est en burn-out.</em>';document.querySelector('#manifeste').classList.remove('js');document.querySelectorAll('.toast,#oc').forEach(e=>e.remove());return document.documentElement.outerHTML});
if(!m)fs.writeFileSync('/tmp/f/snap-pc.html',html);await c.close()}
fs.writeFileSync('/tmp/f/snap.html',html);fs.writeFileSync('/tmp/f/urls.json',JSON.stringify([...U]));await b.close()})()
