/* burn-out : porcelaine craquelée, l'or remonte dans les fêlures, le sérum passe, la peau redevient soie */
const SKF=`/*FRAG*/`;
function SKIN(cv){const g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!g)return null;const P=g.createProgram();
try{for(const[t,c]of[[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,SKF]]){const h=g.createShader(t);g.shaderSource(h,c);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw 0;g.attachShader(P,h)}g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw 0}catch(_){return null}
g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
const U={};['rs','t','R','z','fin','src','pt'].forEach(k=>U[k]=g.getUniformLocation(P,k));
return o=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.rs,o.w,o.h);g.uniform1f(U.t,o.t);g.uniform1f(U.R,o.R);g.uniform1f(U.z,o.z);g.uniform1f(U.fin,o.fin);g.uniform2f(U.src,...o.src);g.uniform3f(U.pt,...o.pt);g.drawArrays(g.TRIANGLE_STRIP,0,4)}}
function VL(){const root=$('#vl'),cv=$('#cv2'),bg=$('#sk0'),clk=()=>(window.__clk??performance.now())/1000,li=[...$('#fa').children],N=[.684,.5];
$('#po').innerHTML=Array.from({length:22},(_,i)=>{const z=2+(i*5)%4;return `<i style="left:${(i*37+6)%100}%;width:${z}px;height:${z}px;--dx:${(i*29)%80-40}px;--t:${9+(i*3)%8}s;--w:${-((i*1.7)%12)}s;--o:${.35+((i*3)%5)/10}"></i>`}).join('');
const draw=SKIN(bg);if(!draw){bg.remove();root.classList.add('nogl')}
let W=0,H=0,Z=1,SRC=[0,0],FAR=1,D2=[],q=1;
let LP=null;const size=()=>{const r=root.getBoundingClientRect(),c=cv.getBoundingClientRect();W=r.width;H=r.height;const m=W<981;Z=m?236:430;const px=Math.min(m?1.25:1,Math.sqrt((m?620e3:1.15e6)/(W*H)))*q;const bw=Math.round(W*px),bh=Math.round(H*px);if(bg.width!==bw||bg.height!==bh){bg.width=bw;bg.height=bh}
SRC=[c.left-r.left+c.width*N[0],c.top-r.top+c.height*N[1]];FAR=Math.hypot(Math.max(SRC[0],W-SRC[0]),Math.max(SRC[1],H-SRC[1]))+Z*.7;D2=li.map(l=>{const b=l.getBoundingClientRect();return Math.hypot(b.left-r.left+60-SRC[0],b.top-r.top+30-SRC[1])})};
const pt=[.4,.3,0];let pz=0;root.addEventListener('pointermove',e=>{const r=root.getBoundingClientRect();pt[0]=(e.clientX-r.left)/r.width;pt[1]=(e.clientY-r.top)/r.height;pz=1},{passive:true});
size();addEventListener('resize',()=>{size();LP&&draw&&draw({...LP,w:W,h:H,src:SRC})});
if(matchMedia('(prefers-reduced-motion:reduce)').matches){cv.hidden=true;$('#fb2').hidden=false;root.classList.add('b0','b1','bz');li.forEach(l=>l.classList.add('on'));draw&&draw({w:W,h:H,t:3,R:9e3,z:Z,fin:1,src:SRC,pt:[.4,.3,0]});return}
let D=null,t0=0,vis=0,last=0,nf=0,ft=0;const rip=[[0,0,-9],[0,0,-9],[0,0,-9],[0,0,-9]];let ri=0;const drop=(x,y)=>{rip[ri]=[x,y,clk()-t0];ri=(ri+1)%4};
let lm=0;const at=e=>{const b=cv.getBoundingClientRect();drop((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)};cv.addEventListener('pointermove',e=>{const n=clk();if(n-lm>.16){lm=n;at(e)}});cv.addEventListener('pointerdown',at);
const S=1.35,DUR=4.2;let pn=0;
function fr(){if(!vis)return;const n=clk(),a=n-t0;
if(!window.__clk){requestAnimationFrame(fr);if(a>S+DUR+1&&(pn^=1))return;const now=performance.now();if(ft&&a<S+DUR){nf=nf*.9+(now-ft)*.1;if(nf>30&&q>.55&&a>.6){q*=.82;nf=16;size()}}ft=now}
if(a>S&&!root.classList.contains('b1')){size();root.classList.add('b1');drop(...N);last=a}
const u=Math.max(0,Math.min(1,(a-S-.15)/DUR)),Rr=a<S+.15?-Z*1.2:-Z*.25+(FAR+Z*.25)*(.30*u+.70*u*u*(3-2*u));
li.forEach((l,i)=>{if(a>S+.4&&Rr>D2[i]+Z*.25)l.classList.add('on')});if(a>S+2.6)root.classList.add('bz');if(a-last>4.2&&a>S){last=a;drop(...N)}
pt[2]+=((pz?1:0)-pt[2])*.05;
LP={w:W,h:H,t:a,R:Rr,z:Z,fin:Math.max(0,Math.min(1,(u-.93)/.07)),src:SRC,pt};draw&&draw(LP);
let e=Math.max(0,Math.min(1,(a-S)/2.3));e=1-Math.pow(1-e,2.6);D&&D(a,e,rip,[9,9],[1,.6,.6])}window.__frame2=fr;
GEL(cv,'/serum-verse-flaque.webp',$('#fb2'),N,d=>{D=d});
draw&&draw({w:W,h:H,t:0,R:-Z*1.2,z:Z,fin:0,src:SRC,pt});
new IntersectionObserver(E=>{const y=E[0].isIntersecting;if(y&&!t0&&E[0].intersectionRatio>.3){size();t0=clk();root.classList.add('b0')}const w=vis;vis=y&&!!t0;if(vis&&!w)fr()},{threshold:[0,.32,.6]}).observe(root)}
