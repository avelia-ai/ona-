const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1440,height:800}});p.on('console',m=>console.log(m.text()));
await p.goto('http://localhost:4501/skin.html?w=1440&h=760&x=390&y=560&z=420');await p.waitForFunction('window.ok');console.log(await p.title());
for(const [i,R] of [[0,-400],[1,300],[2,760],[3,2400]]){await p.evaluate(R=>go(R,3,R>2000?1:0),R);await (await p.$('#c')).screenshot({path:`/home/claude/v7/sk${i}.png`})}
await b.close()})();
