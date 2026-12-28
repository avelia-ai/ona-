const {chromium}=require('playwright'),fs=require('fs');const F='/tmp/fnt/node_modules/@fontsource/outfit/files/outfit-latin-';
const b64=p=>fs.readFileSync(p).toString('base64');const img=n=>`data:image/png;base64,${b64('/tmp/pk/'+n+'.png')}`;
const css=[300,400,500,600].map(w=>`@font-face{font-family:O;font-weight:${w};src:url(data:font/woff2;base64,${b64(F+w+'-normal.woff2')})}`).join('')+`*{margin:0;box-sizing:border-box}body{width:2350px;height:2450px;font-family:O;color:#111;position:relative;overflow:hidden}.a{position:absolute}.c{left:0;width:2350px;text-align:center}`;
// logo : image 625 px ; emblème 133..490 x 46..404
const E=(cx,cy,d,sx=1)=>{const k=d/357;return `left:${cx-(311.5*k)*sx}px;top:${cy-225*k}px;width:${625*k*sx}px;height:${625*k}px`};
const Mo=(cx,top,w)=>{const k=w/450;return `left:${cx-304*k}px;top:${top-420*k}px;width:${625*k}px;height:${625*k}px`};
const leaf=(x,y,s,c,sx=1)=>`<div class=a style="left:${x}px;top:${y}px;width:${s*sx}px;height:${s}px;background:${c};border-radius:66% 0 66% 0"></div>`;
// goutte : tracé relevé sur le logo (repère 625)
const DROP='M311.5 52C311 92 288 126 250 168C212 210 189.500 246 189.500 288C189.500 354 238 385 311.500 385C385 385 433.500 354 433.500 288C433.500 246 411 210 373 168C335 126 312 92 311.500 52Z';
module.exports={E,Mo,leaf,img,css,DROP};
const SOINS=JSON.parse(fs.readFileSync('/tmp/pk/soins.json'));
function A(s){const d=1020,sx=1.07,k=d/357,cx=1175,cy=790;return `<svg class=a style="left:0;top:0" width=2350 height=2450><defs><mask id=m><rect width=2350 height=2450 fill="#fff"/><g transform="translate(${cx-311.5*k*sx} ${cy-225*k}) scale(${k*sx} ${k})"><path d="${DROP}" fill="#000"/></g></mask></defs><rect width=2350 height=2450 fill="#fcfcfe" mask="url(#m)"/><g mask="url(#m)"><ellipse cx=${cx} cy=${cy} rx=${d/2*sx} ry=${d/2} fill="#111"/></g></svg>
${leaf(cx+(338-311.5)*k*sx,cy+(277-225)*k,70*k,s.c,sx)}
<img class=a src="${img('mot')}" style="${Mo(cx,1450,640)}">
<div class="a c" style="top:1790px;font-size:84px;font-weight:500;letter-spacing:.5px;line-height:1.2">${s.n}</div><div class="a c" style="top:1890px;font-size:72px;font-weight:300;line-height:1.25">${s.t}</div>
<div class=a style="left:690px;width:970px;top:2215px;display:flex;justify-content:space-between;font-size:58px;font-weight:400"><span>o&thinsp;·&thinsp;${s.g}</span><span>${s.v}</span></div>`}
function B(s){const d=2420,k=d/357,cx=1175,cy=1175;return `<svg class=a style="left:0;top:0" width=2350 height=2450><path fill="#111" fill-rule=evenodd d="M-900-900H3300V3400H-900Z M0 0" mask="url(#q)"/><defs><mask id=q><rect x=-900 y=-900 width=4300 height=4300 fill="#fff"/><g transform="translate(${cx-311.5*k} ${cy-225*k}) scale(${k})"><path d="${DROP}" fill="#000"/></g></mask></defs></svg>
<img class=a src="${img('mot')}" style="${Mo(cx,1010,800)}">
<div class="a c" style="top:1375px;font-size:92px;font-weight:500">${s.n}</div><div class="a c" style="top:1487px;font-size:72px;font-weight:400;line-height:1.25">${s.t}</div>
<div class=a style="left:745px;top:1905px;font-size:58px;font-weight:500;line-height:1.35">o&thinsp;·&thinsp;${s.g}<br>${s.v}</div>${leaf(1385,1690,360,s.l||s.c,1.1)}`}
function C(s){return `<div class=a style="inset:0;background:#fcfcfe"></div>${leaf(760,980,1560,s.c)}
<img class=a src="${img('emb')}" style="${E(745,330,300,1.05)}"><img class=a src="${img('leaf')}" style="display:none">${leaf(745+(338-311.5)*.84*1.05,330+(277-225)*.84,59,s.c,1.05)}
<div class=a style="left:590px;top:590px;font-size:100px;font-weight:500;line-height:1.12">${s.n}</div><div class=a style="left:590px;top:708px;font-size:70px;font-weight:300;line-height:1.25">${s.t}</div>
<img class=a src="${img('mot')}" style="${Mo(1240,1830,760)}"><div class=a style="left:870px;width:740px;top:2215px;display:flex;justify-content:space-between;font-size:58px;font-weight:400"><span>o&thinsp;·&thinsp;${s.g}</span><span>${s.v}</span></div>`}

const fond=(s,c,l)=>B(s).replace('fill="#111"','fill="'+c+'"').replace(`background:${s.l||s.c}`,`background:${l}`);
const D=s=>fond(s,'#fcfcfe',s.l||s.c);
const G=s=>fond(s,s.c,'#fff');
const H=s=>A(s).replace('ry=${d/2} fill="#111"','').replace('fill="#111"',`fill="${s.c}"`).replace(`background:${s.c}`,'background:#fff');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const p=await b.newPage({viewport:{width:2350,height:2450}});
for(const [n,f] of Object.entries({A,B,C,D,G,H}))for(const s of SOINS){if(process.argv[2]&&!process.argv[2].split(',').includes(n+s.id))continue;await p.setContent(`<style>${css}</style>${f(s)}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:`/tmp/pk/p-${n}${s.id}.png`,omitBackground:true})}await b.close()})();
