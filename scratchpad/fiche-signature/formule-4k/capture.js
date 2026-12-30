const ID=process.argv[2];const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const B=p=>fs.readFileSync('/tmp/fnt/node_modules/@fontsource/'+p+'.woff2').toString('base64');
const css=`@font-face{font-family:'DM Serif Display';src:url(data:font/woff2;base64,${B('dm-serif-display/files/dm-serif-display-latin-400-normal')})}@font-face{font-family:'DM Serif Display';font-style:italic;src:url(data:font/woff2;base64,${B('dm-serif-display/files/dm-serif-display-latin-400-italic')})}@font-face{font-family:'DM Sans';font-weight:400;src:url(data:font/woff2;base64,${B('dm-sans/files/dm-sans-latin-400-normal')})}`;
for(const [n,w,h,m] of [['ordinateur',1440,900,false],['telephone',390,844,true]]){const g=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:m?2:1,isMobile:m,hasTouch:m})).newPage();
await g.route('**/*',r=>r.request().url().startsWith('http://localhost')?r.continue():r.abort());
await g.goto('http://localhost:4335/produits/'+ID+'?lang=fr');await g.addStyleTag({content:css+'#onae-cookies,.oc,[aria-label="Choix de mesure d’audience"],.sk{display:none!important}'});
await g.evaluate(()=>document.querySelector('#lq').scrollIntoView());await g.waitForTimeout(9000);await g.evaluate(()=>document.querySelector('#lq').scrollIntoView());await g.waitForTimeout(2500);console.log(ID,n,await g.evaluate(()=>getComputedStyle(document.querySelector('#lq .fx-st, #lq .go')).borderRadius));
await g.locator('#lq').screenshot({path:'/home/claude/vid/Coins droits '+ID+' '+n+'.png'})}
await b.close()})()
