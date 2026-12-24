const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');const F='/tmp/fnt/node_modules/@fontsource/';
const css=['400','500','600','700'].map(w=>`@font-face{font-family:'DM Sans';font-weight:${w};src:url(/__f/dm-sans/files/dm-sans-latin-${w}-normal.woff2)}`).join('')+['normal','italic'].map(s=>`@font-face{font-family:'DM Serif Display';font-style:${s};src:url(/__f/dm-serif-display/files/dm-serif-display-latin-400-${s}.woff2)}`).join('');
const R=JSON.parse(fs.readFileSync('/home/claude/fiche-v6-sources/reviews.json'));const m=process.argv[2]==='mob',FPS=30,out=process.argv[3],LIM=+(process.argv[4]||1e9);
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:m?{width:390,height:780}:{width:1280,height:720},deviceScaleFactor:m?1.85:1.25,isMobile:m,hasTouch:m,timezoneId:'Europe/Paris'});
await c.addInitScript(()=>{window.__clk=1000;HTMLMediaElement.prototype.play=function(){this.__on=1;this.__t=0;return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){this.__on=0}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:css}));await p.route('**/__f/**',r=>r.fulfill({path:F+r.request().url().split('/__f/')[1]}));await p.route('**/api/reviews?product=*',r=>r.fulfill({json:R}));
await p.goto('http://localhost:4321/produits/serum-anti-age-peptides',{waitUntil:'load'});await p.addStyleTag({content:'#oc,.oc,.ox{display:none!important}.sig .rv,.sig .rise{}'});
// chargement des images de toute la page, puis retour en haut
await p.evaluate(async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');const v=document.querySelector('#vd');v.preload='auto';v.load();await Promise.all([...document.images].map(i=>i.decode().catch(()=>0)))});await p.waitForTimeout(3000);
const Y=await p.evaluate(()=>{const y=s=>Math.round(document.querySelector(s).getBoundingClientRect().top+scrollY);const f=[...document.querySelectorAll('[data-solo],.fo,#fo')][0];return{vl:y('#vl'),aa:y('#aa'),res:y('#res'),lq:y('#lq'),fi:y('.fi'),buy:y('#buy'),vh:document.querySelector('#vl').offsetHeight}});console.log(JSON.stringify(Y));
await p.evaluate(()=>{window.__S=new Map();window.__st=async d=>{window.__clk+=d;window.__frame2&&__frame2();for(const a of document.getAnimations()){if(!__S.has(a)){a.pause();__S.set(a,window.__clk-d-(+a.currentTime>60?0:+a.currentTime||0))}try{a.currentTime=window.__clk-__S.get(a);const e=a.effect.getComputedTiming();if(a.currentTime>=e.endTime)a.finish()}catch(_){}}
const v=document.querySelector('#vd');if(v.__on){v.__t+=d/1000;const D=v.duration;if(v.__t>=D){v.__on=0;v.__h=1.1}else{await new Promise(r=>{const k=setTimeout(r,400);v.addEventListener('seeked',()=>{clearTimeout(k);r()},{once:true});v.currentTime=Math.min(D-.02,v.__t)})}}else if(v.__h>0){v.__h-=d/1000;if(v.__h<=0){v.onended&&0;v.dispatchEvent(new Event('ended'))}}}});
await p.evaluate(()=>{const o=window.setTimeout;window.setTimeout=(f,t,...a)=>o(f,t===1100?0:t,...a)});
const H=m?58:78;// en-tête collant
const K=m?[[0,0],[2.4,0],[3.9,Y.buy-560],[5.2,Y.buy-560],[7,Y.vl-H],[12.6,Y.vl-H],[14.4,Y.vl-H+Math.max(0,Y.vh-690)],[16.4,Y.vl-H+Math.max(0,Y.vh-690)],[17.8,Y.aa-20],[20.4,Y.aa-20],[22,Y.lq-H],[32.4,Y.lq-H],[34,Y.fi-120],[36,Y.fi-120]]
:[[0,0],[8,0],[9.8,Y.vl-H],[18,Y.vl-H],[19.6,Y.aa-H],[22.4,Y.aa-H],[24.2,Y.lq-H],[34.6,Y.lq-H],[36,Y.fi-120],[37.6,Y.fi-120]];
const T=K[K.length-1][0],ease=u=>u*u*u*(u*(6*u-15)+10);const at=t=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const[a,x]=K[i-1],[b,y]=K[i];return x+(y-x)*ease((t-a)/(b-a))}return K[K.length-1][1]};
const s0=m?[17.8,20.4]:[19.6,22.4];const pick=m?[]:[[2.6,'duo'],[4.6,'routine'],[6.6,'solo']];const done={};
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
const n=Math.min(LIM,Math.round(T*FPS)),t0=Date.now();
for(let i=0;i<n;i++){const t=i/FPS;for(const[a,k]of pick)if(t>=a&&!done[k]){done[k]=1;await p.evaluate(k=>{document.querySelector('.op[data-b="'+k+'"]').click()},k)}
const sl=t>s0[0]&&t<s0[1]?50+38*Math.sin((t-s0[0])/(s0[1]-s0[0])*Math.PI*2):null;
await p.evaluate(async([y,d,sl])=>{scrollTo({top:y,behavior:'instant'});await __st(d);if(sl!==null){const r=document.querySelector('#aa input[type=range]');if(r){r.value=sl;r.dispatchEvent(new Event('input',{bubbles:true}))}}},[at(t),1000/FPS,sl]);
ff.stdin.write(await p.screenshot({type:'jpeg',quality:92}));if(i%150===0)console.log(i,'/',n,Math.round((Date.now()-t0)/1000)+'s')}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})();
