/* Onaé — « La formule » du Sérum Peptides (27/12/2026) : chaque actif posé sur la vraie photo de texture.
   La photo de Guillaume reste la seule matière : rien n'est redessiné. La carte graphique la filme en direct :
   la goutte du flacon tombe, la texture se pose, puis une loupe de verre glisse d'un actif à l'autre
   (vraie réfraction de la photo, reflet, ombre portée), cerclée d'or, pendant que sa fiche s'ouvre à côté.
   Sur ordinateur, la loupe suit la souris. Sans WebGL : mêmes photos, même loupe, en CSS. « Réduire les animations » respecté.
   OnaeFormule(section, actifs, {id, en}) -> true si la section est prise en charge (sinon la page garde l'ancienne version). */
(function () {
  'use strict';
  /* ── repères posés à la main sur la photo de texture (unité = largeur de la photo) ── */
  const CFG = {
    'serum-anti-age-peptides': {
      tex: 'film-serum-anti-age-peptides-0', drip: 'film-serum-anti-age-peptides-1', drop: [.262, .222],
      box: [.076, .087, .924, .912], blobs: [[.4995, .459], [.2065, .1743], [.7955, .7913]],
      alt: 'La texture du Sérum Visage Anti-âge aux Peptides : un fluide rose et translucide',
      A: [
        { re: /hexapeptide/i, fig: '6', unit: 'acides aminés', sub: "Une chaîne courte, isolée à l'origine dans la levure.", lens: [.621, .303, 2.5], rings: [[.621, .303, .034]], mk: [.705, .228] },
        { re: /hyaluron/i, fig: '2', unit: 'tailles de molécule', sub: "La grande retient l'eau en surface ; la petite pénètre mieux les couches superficielles.", lens: [.781, .468, 2.15], rings: [[.772, .445, .043], [.797, .501, .02]], mk: [.868, .372] },
        { re: /aloe/i, fig: '1er', unit: 'ingrédient de la formule', sub: "La base du sérum : du jus d'aloès, avant même l'eau.", lens: [.298, .618, 2.4], path: 1, mk: [.165, .79] },
        { re: /vitamin/i, fig: 'C + E', unit: 'le duo antioxydant', sub: 'La vitamine C aide la vitamine E à se régénérer.', lens: [.79, .788, 1.75], rings: [[.2065, .1743, .099], [.7955, .7913, .142]], mk: [.335, .085] },
      ],
      /* contour de la flaque principale, relevé sur la photo puis écarté d'une distance constante */
      path: [[0.8185,0.1485],[0.7955,0.131],[0.767,0.1135],[0.729,0.0955],[0.687,0.0825],[0.6425,0.075],[0.6025,0.074],[0.573,0.077],[0.5395,0.084],[0.4945,0.0995],[0.449,0.1235],[0.412,0.1485],[0.3745,0.178],[0.3,0.2465],[0.245,0.275],[0.182,0.3025],[0.16,0.315],[0.1265,0.34],[0.108,0.3595],[0.0935,0.38],[0.071,0.4295],[0.065,0.454],[0.0635,0.4915],[0.0725,0.539],[0.0985,0.6155],[0.1255,0.671],[0.1655,0.7295],[0.1935,0.758],[0.227,0.7855],[0.266,0.8095],[0.304,0.826],[0.3295,0.8345],[0.382,0.845],[0.4305,0.8465],[0.4555,0.844],[0.4825,0.839],[0.5015,0.8335],[0.5325,0.821],[0.556,0.808],[0.5835,0.7885],[0.5975,0.776],[0.6505,0.7215],[0.6665,0.7075],[0.687,0.693],[0.705,0.683],[0.758,0.6585],[0.7755,0.6485],[0.801,0.6315],[0.828,0.6095],[0.8395,0.598],[0.8425,0.592],[0.8695,0.5605],[0.887,0.5305],[0.899,0.502],[0.9065,0.4785],[0.9175,0.4295],[0.921,0.393],[0.921,0.3625],[0.9175,0.328],[0.9125,0.303],[0.9035,0.272],[0.892,0.244],[0.8805,0.2225],[0.861,0.1935],[0.842,0.1705]],
    },
  };
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nb = s => String(s).replace(/ ([?!:;])/g, '\u00a0$1');

  /* ── feuille de style (tout sous .sig .fx) ── */
  const CSS = `
.sig .lq.fx{background:linear-gradient(180deg,#fffdfb,#fdf3ef)}
.sig .fx .fx-w{display:grid;grid-template-columns:minmax(0,57fr) minmax(0,43fr);align-items:stretch;min-height:clamp(700px,94vh,1000px)}
.sig .fx-st{position:relative;overflow:hidden;border-radius:0 46px 46px 0;background:radial-gradient(120% 95% at 46% 45%,#fdf4ef 0%,#fae9e2 58%,#f4dbd2 100%);touch-action:pan-y;isolation:isolate}
.sig .fx-st>img.fx-ph{position:absolute;left:0;top:0;width:100px;height:100px;max-width:none;mix-blend-mode:multiply;transform-origin:0 0;transition:opacity .8s}
.sig .fx-st canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .6s}
.sig .fx-st.gl canvas{opacity:1}.sig .fx-st.gl>img.fx-ph{opacity:0}
.sig .fx-ov{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.sig .fx-ov .rg{fill:none;stroke:url(#fxG);stroke-width:calc(var(--sw,.0015)*1.3);stroke-dasharray:1;stroke-dashoffset:1;opacity:.95;transition:stroke-dashoffset 1.6s cubic-bezier(.6,.05,.2,1),opacity .6s}
.sig .fx-ov .rg.cnt{stroke-width:calc(var(--sw,.0015)*1.5)}
.sig .fx-ov .ld{stroke:#c9a063;stroke-width:var(--sw,.0015);stroke-dasharray:1;stroke-dashoffset:1;opacity:.85;transition:stroke-dashoffset .9s cubic-bezier(.6,.05,.2,1) .5s,opacity .6s}
.sig .fx.pl .fx-ov .rg,.sig .fx.pl .fx-ov .ld{stroke-dashoffset:0}
.sig .fx-ov g.dm .rg,.sig .fx-ov g.dm .ld{opacity:.28}.sig .fx-ov g.ac .rg.u,.sig .fx-ov g.ac .ld{opacity:0}.sig .fx-ov g.ac .rg:not(.u){opacity:1;stroke-width:calc(var(--sw,.0015)*1.9);animation:fxp 2.4s ease-in-out infinite}@keyframes fxp{50%{opacity:.55}}
.sig .fx-ov g.ac .rg.cnt{opacity:.95;stroke-width:calc(var(--sw,.0015)*2)}
.sig .fx-m{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.74);-webkit-backdrop-filter:blur(10px) saturate(1.3);backdrop-filter:blur(10px) saturate(1.3);box-shadow:inset 0 0 0 1px rgba(201,160,99,.95),0 0 0 4px rgba(255,255,255,.28),0 8px 20px -8px rgba(80,20,40,.5);font:italic 14px/34px var(--d);color:#7a2443;text-align:center;cursor:pointer;opacity:0;transition:opacity .6s,box-shadow .4s,background .4s;will-change:transform}
.sig .fx.pl .fx-m{opacity:1}.sig .fx-m.dm{opacity:.55!important}.sig .fx-m.ac{opacity:0!important;pointer-events:none}
.sig .fx-m:hover,.sig .fx-m:focus-visible{background:#fff;box-shadow:inset 0 0 0 1.5px #c9a063,0 0 0 5px rgba(255,255,255,.45),0 10px 24px -8px rgba(80,20,40,.55);outline:0}
.sig .fx-ln{position:absolute;left:0;top:0;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;pointer-events:none;opacity:0;background-repeat:no-repeat;will-change:transform,opacity}
.sig .fx-st:not(.gl) .fx-ln{box-shadow:0 26px 50px -22px rgba(70,15,35,.55),inset 0 0 0 1px rgba(255,255,255,.6),inset 0 -18px 30px -12px rgba(120,40,50,.18)}
.sig .fx-ln svg{position:absolute;inset:-8px;width:calc(100% + 16px);height:calc(100% + 16px);overflow:visible}
.sig .fx-pl{position:absolute;left:0;top:0;display:flex;align-items:center;gap:10px;white-space:nowrap;padding:9px 18px 10px 11px;border-radius:99px;background:rgba(255,255,255,.76);-webkit-backdrop-filter:blur(14px) saturate(1.35);backdrop-filter:blur(14px) saturate(1.35);box-shadow:inset 0 0 0 1px rgba(255,255,255,.85),0 12px 30px -14px rgba(70,20,40,.4);font:italic 18px/1.15 var(--d);color:#3a0f20;pointer-events:none;opacity:0;will-change:transform}
.sig .fx-pl b{display:inline-grid;place-items:center;width:27px;height:27px;border-radius:50%;font:italic 12px/1 var(--d);color:#fff;background:linear-gradient(140deg,#d7b277,#a8763a);box-shadow:0 0 0 3px rgba(201,160,99,.18)}
.sig .fx-hi{position:absolute;left:30px;bottom:24px;margin:0;font:500 11px/1.3 var(--s,'DM Sans');letter-spacing:.16em;text-transform:uppercase;color:rgba(122,36,67,.62);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .8s}
.sig .fx.pl .fx-hi{opacity:1}
.sig .fx-tx{display:flex;flex-direction:column;justify-content:center;max-width:820px;padding:50px clamp(36px,6.2vw,128px) 46px clamp(40px,4.6vw,92px)}
.sig .fx .h{font-size:clamp(34px,3vw,50px);line-height:1.06}.sig .fx .k{color:#9c6b32}.sig .fx .k::before{background:#c9a063}.sig .fx .h{color:#2c0e1a}
.sig .fx .h em{background:linear-gradient(100deg,#8a2a4b,#c9707f 45%,#8a2a4b);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.sig .fx-tx>.k,.sig .fx-tx>.h,.sig .fx-tabs,.sig .fx-cs,.sig .fx-nt{opacity:0;transform:translateY(18px);transition:opacity 1s,transform 1.2s cubic-bezier(.2,.8,.2,1)}
.sig .fx.in .fx-tx>.k{opacity:1;transform:none;transition-delay:.1s}.sig .fx.in .fx-tx>.h{opacity:1;transform:none;transition-delay:.25s}
.sig .fx.in .fx-cs{opacity:1;transform:none;transition-delay:.45s}.sig .fx.in .fx-tabs{opacity:1;transform:none;transition-delay:.6s}.sig .fx.in .fx-nt{opacity:1;transform:none;transition-delay:.8s}
.sig .fx-cs{display:grid;margin-top:24px}
.sig .fx-c{grid-area:1/1;visibility:hidden;opacity:0;transition:opacity .45s,visibility 0s .5s}
.sig .fx-c.on{visibility:visible;opacity:1;transition:opacity .5s .12s}
.sig .fx-c .r{opacity:0;transform:translateY(16px);filter:blur(6px);transition:opacity .9s cubic-bezier(.2,.8,.2,1) var(--t,0s),transform 1.1s cubic-bezier(.2,.8,.2,1) var(--t,0s),filter .9s var(--t,0s)}
.sig .fx-c.on .r{opacity:1;transform:none;filter:none}
.sig .fx-hd{display:flex;align-items:center;gap:14px;margin:0;font:600 10.5px/1.45 var(--s,'DM Sans');letter-spacing:.2em;text-transform:uppercase;color:#9c6b32}
.sig .fx-hd b{font:italic 400 17px/1 var(--d);letter-spacing:0;color:#a8763a}.sig .fx-hd i{flex:0 0 38px;height:1px;background:linear-gradient(90deg,#c9a063,rgba(201,160,99,.2))}
.sig .fx-nm{display:block;overflow:hidden;margin:12px 0 0;padding:0 0 .1em;font:400 clamp(34px,3.3vw,52px)/1.04 var(--d);color:#2c0e1a;letter-spacing:-.005em}
.sig .fx-nm span{display:inline-block;transform:translateY(110%);transition:transform 1.15s cubic-bezier(.16,.84,.2,1) .18s}
.sig .fx-c.on .fx-nm span{transform:none}
.sig .fx-fg{display:flex;align-items:center;gap:20px;margin:16px 0 0;padding:15px 0;border-top:1px solid rgba(201,160,99,.38);border-bottom:1px solid rgba(201,160,99,.38)}
.sig .fx-fg>b{flex:none;font:400 clamp(52px,4.6vw,76px)/.9 var(--d);white-space:nowrap;background:linear-gradient(105deg,#a8763a 0%,#e9cd93 38%,#b8873f 56%,#d9b87a 80%,#9c6b32 100%);background-size:220% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;transition:background-position 2.6s cubic-bezier(.3,.1,.2,1) .5s}
.sig .fx-c.on .fx-fg>b{background-position:0 0}
.sig .fx-fg span{display:block;font:italic 22px/1.2 var(--d);color:#2c0e1a}.sig .fx-fg small{display:block;margin-top:6px;font:400 14px/1.5 var(--s,'DM Sans');color:#7d5a66;max-width:34ch}
.sig .fx-fe{margin:16px 0 0;font:italic 21px/1.32 var(--d);color:#8a2a4b}
.sig .fx-sh{margin:9px 0 0;max-width:50ch;font:400 15px/1.62 var(--s,'DM Sans');color:#5d3a47}
.sig .fx-ev{display:flex;gap:11px;align-items:baseline;margin:12px 0 0;font:400 12.5px/1.55 var(--s,'DM Sans');color:#8a6673}
.sig .fx-ev::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f1d9a8,#b8873f);transform:translateY(-1px)}
.sig .fx-ev b{font-weight:600;color:#6d4553}
.sig .fx-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:26px}
.sig .fx-tabs button{position:relative;display:block;text-align:left;padding:14px 0 0;margin:0;border:0;border-top:1px solid rgba(122,36,67,.16);background:none;cursor:pointer;font:italic 16px/1.25 var(--d);color:#9a7480;transition:color .4s}
.sig .fx-tabs button small{display:block;margin-bottom:5px;font:600 10px/1 var(--s,'DM Sans');letter-spacing:.18em;font-style:normal;color:#b8956a}
.sig .fx-tabs button i{position:absolute;left:0;top:-1px;height:2px;width:100%;transform-origin:0 0;transform:scaleX(var(--p,0));background:linear-gradient(90deg,#c9a063,#8a2a4b)}
.sig .fx-tabs button.on,.sig .fx-tabs button:hover{color:#2c0e1a}
.sig .fx-nt{margin:20px 0 0;font:400 12px/1.5 var(--s,'DM Sans');color:#8a6673}
@media(min-width:1500px){.sig .fx-sh{font-size:16px}.sig .fx-fe{font-size:23px}.sig .fx-fg span{font-size:23px}.sig .fx-tabs button{font-size:17px}.sig .fx-pl{font-size:20px}}
@media(max-width:980px){
 .sig .fx .fx-w{display:block;min-height:0}
 .sig .fx-st{aspect-ratio:1/1.1;border-radius:0 0 36px 36px}
 .sig .fx-tx{display:flex;max-width:none;padding:34px 20px 54px}
 .sig .fx-tabs{order:3;margin:26px 0 0;gap:8px}.sig .fx-cs{order:4;margin-top:26px}.sig .fx-nt{order:5;margin-top:24px}
 .sig .fx-tabs button{font-size:13.5px;padding-top:11px}.sig .fx-tabs button small{font-size:9.5px;margin-bottom:4px}
 .sig .fx-nm{font-size:38px;margin-top:13px}.sig .fx-fg{gap:16px;margin-top:16px;padding:15px 0}.sig .fx-fg>b{font-size:56px}.sig .fx-fg span{font-size:19px}.sig .fx-fg small{font-size:13px}
 .sig .fx-fe{font-size:20px;margin-top:16px}.sig .fx-sh{font-size:14.5px}.sig .fx-ev{font-size:12px}
 .sig .fx-m{width:28px;height:28px;margin:-14px 0 0 -14px;font-size:12px;line-height:28px}
 .sig .fx-pl{font-size:14.5px;padding:7px 14px 8px 8px;gap:8px}.sig .fx-pl b{width:22px;height:22px;font-size:10.5px}
 .sig .fx-hi{left:50%;transform:translateX(-50%);bottom:12px;font-size:9px}
}
@media(prefers-reduced-motion:reduce){.sig .fx *{transition:none!important}}
`;

  /* ── la carte graphique : la photo filmée, la goutte du flacon, la loupe ── */
  const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D P,Z,Q;uniform vec2 res,par;uniform vec3 cam,cq,LS,B0,B1,ld[3];uniform vec4 L,rp[4];uniform float t,qa,dim,sh,bl,ok;uniform vec2 bc[3];
vec3 bg(vec2 px){vec2 q=(px/res-vec2(.46,.45))*vec2(1.,res.y/res.x)*1.55;return mix(B0,B1,smoothstep(.05,1.15,length(q)));}
vec3 ph(vec2 u,float b){if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(1.);return texture(P,u,b).rgb;}
/* la photo à un endroit : gouttes qui se posent, ondes à la surface, reflet qui passe */
vec3 tex(vec2 u,out float m){
 vec3 z=texture(Z,u).rgb;int k=z.b>.45?1:z.b>.15?2:0;vec2 c=bc[k];vec3 s=ld[k];
 vec2 d=u-c;d.x/=s.x*(1.+s.y);d.y/=s.x*(1.-s.y);vec2 w=c+d;
 float th=texture(Z,w).g,sd=0.;
 for(int i=0;i<4;i++){float a=rp[i].z;if(a<=0.||a>3.5)continue;vec2 e=w-rp[i].xy;float r=length(e)+1e-4,f=a*.2;float g=rp[i].w*exp(-a*1.25)*exp(-pow((r-f)/.05,2.))*sin((r-f)*150.);w+=e/r*g*.0032*(.35+th);sd+=g;}
 z=texture(Z,w).rgb;m=z.r;vec3 c0=ph(w,bl);c0=mix(vec3(1.),c0,s.z);
 float y=dot(c0,vec3(.3,.59,.11)),bd=exp(-pow((dot(w-.5,vec2(.8,.6))-sh)/.07,2.));
 c0+=vec3(1.,.97,.95)*bd*(smoothstep(.78,.97,y)*.34+.03)*m*s.z;c0*=1.+sd*.075*m;return c0;}
void main(){
 vec2 px=vec2(v.x*.5+.5,.5-v.y*.5)*res;vec3 B=bg(px);
 vec2 u=cam.xy+(px-res*.5-par)/cam.z;float m;vec3 c=tex(u,m)*B;
 /* la loupe : la photo regardée à travers un verre bombé */
 float R=L.z,e=0.;
 if(L.w>.002){vec2 d=px-L.xy;float r=length(d)/R;
  if(r<1.){vec2 q=d/R;float f=1.+.2*r*r+.32*pow(r,8.),g=mix(1.,LS.z,L.w);vec2 o2=q*(R/cam.z)/g*f;
   float a=.016*r*r*r;vec3 lc=vec3(ph(LS.xy+o2*(1.+a),-.4).r,ph(LS.xy+o2,-.4).g,ph(LS.xy+o2*(1.-a),-.4).b);
   float y=dot(lc,vec3(.3,.59,.11)),bd=exp(-pow((dot(LS.xy+o2-.5,vec2(.8,.6))-sh)/.07,2.));lc+=vec3(1.,.97,.95)*bd*smoothstep(.78,.97,y)*.3;
   lc*=bg(L.xy);lc*=1.-.15*pow(smoothstep(.42,1.,r),2.);
   lc+=vec3(1.,.95,.92)*.20*smoothstep(.80,.985,r)*(1.-smoothstep(.985,1.,r));
   vec2 s2=(q-vec2(-.36,-.42))*vec2(1.,1.75);lc=mix(lc,vec3(1.),exp(-dot(s2,s2)/.03)*.45);
   vec2 s3=(q-vec2(.30,.46))*vec2(1.,2.2);lc+=vec3(1.,.9,.86)*exp(-dot(s3,s3)/.02)*.12;
   e=(1.-smoothstep(1.-1.6/R,1.,r))*ss(L.w);c=mix(c,lc,e);}
  float ds=length(d-vec2(0.,.1*R))/R;c*=1.-.18*(1.-smoothstep(.97,1.34,ds))*(1.-e)*L.w;}
 c=mix(c,c*vec3(.972,.958,.958),dim*(1.-e));
 if(qa>.001){vec2 w=cq.xy+(px-res*.5-par*.6)/cq.z;vec3 k=(w.x<0.||w.y<0.||w.x>1.||w.y>1.)?vec3(.985,.965,.95):texture(Q,w,bl*.6).rgb;c=mix(c,k,qa);}
 o=vec4(c*ok+B*(1.-ok),1.);}
float ss(float x){return x*x*(3.-2.*x);}`.replace('void main(){', 'float ss(float x);\nvoid main(){');

  function Film(cv) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: !!window.__clk });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); } catch (e) { if (window.__dbg) console.error(e); return null; }
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['P', 'Z', 'Q', 'res', 'par', 'cam', 'cq', 'LS', 'B0', 'B1', 'ld', 'L', 'rp', 't', 'qa', 'dim', 'sh', 'bl', 'ok', 'bc'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.uniform1i(U.P, 0); gl.uniform1i(U.Z, 1); gl.uniform1i(U.Q, 2);
    const tx = [0, 1, 2].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); return t; });
    const load = (i, url, mip) => new Promise((ok, ko) => { const im = new Image(); im.decoding = 'async'; im.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ok(im); }; im.onerror = ko; im.src = url; });
    const draw = s => {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.par, s.par[0], s.par[1]);
      gl.uniform3f(U.cam, s.cam[0], s.cam[1], s.cam[2]); gl.uniform3f(U.cq, s.cq[0], s.cq[1], s.cq[2]);
      gl.uniform4f(U.L, s.L[0], s.L[1], s.L[2], s.L[3]); gl.uniform3f(U.LS, s.LS[0], s.LS[1], s.LS[2]);
      gl.uniform3f(U.B0, .992, .957, .937); gl.uniform3f(U.B1, .957, .859, .824);
      gl.uniform3fv(U.ld, s.ld.flat()); gl.uniform2fv(U.bc, s.bc.flat()); gl.uniform4fv(U.rp, s.rp.flat());
      gl.uniform1f(U.t, s.t); gl.uniform1f(U.qa, s.qa); gl.uniform1f(U.dim, s.dim); gl.uniform1f(U.sh, s.sh); gl.uniform1f(U.bl, s.bl); gl.uniform1f(U.ok, s.ok);
      gl.drawArrays(gl.TRIANGLES, 0, 3); };
    return { gl, load, draw };
  }

  /* ── la section ── */
  function mount(root, sc, opt) {
    opt = opt || {};
    const C = CFG[opt.id]; if (!C || !root || !Array.isArray(sc) || !sc.length) return false;
    /* chaque actif du soin retrouve son repère sur la photo (par son nom, en français comme en anglais) */
    const A = sc.map(s => ({ s, c: C.A.find(a => a.re.test(s.name)) })).filter(x => x.c);
    if (A.length !== sc.length) return false;
    const N = A.length, still = matchMedia('(prefers-reduced-motion:reduce)').matches, clk = () => (window.__clk ?? performance.now()) / 1000;
    if (!document.getElementById('fx-css')) { const st = document.createElement('style'); st.id = 'fx-css'; st.textContent = CSS; document.head.appendChild(st); }
    const h2 = root.querySelector('.h'), title = h2 ? h2.innerHTML : 'Une goutte. <em>Quatre actifs étudiés.</em>';
    const note = (root.querySelector('.nt2') || {}).innerHTML || '';
    const two = n => String(n + 1).padStart(2, '0');
    const pts = C.path, P = pts.length, sp = (() => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 0; i < P; i++) { const p0 = pts[(i - 1 + P) % P], p1 = pts[i], p2 = pts[(i + 1) % P], p3 = pts[(i + 2) % P];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(4)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(4)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(4)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(4)} ${p2[0]} ${p2[1]}`; } return d + 'Z'; })();
    const edge = (c, m) => { const r = c.rings ? c.rings[0] : null; if (!r) return m; const dx = m[0] - r[0], dy = m[1] - r[1], l = Math.hypot(dx, dy) || 1; return [r[0] + dx / l * r[2], r[1] + dy / l * r[2]]; };
    const svg = `<svg class="fx-ov" aria-hidden="true"><defs><linearGradient id="fxG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7c88f"/><stop offset=".45" stop-color="#b8873f"/><stop offset="1" stop-color="#d9b87a"/></linearGradient></defs><g id="fxW">${A.map(({ c }, k) => {
        const e = edge(c, c.mk);
        return `<g data-k="${k}">${c.path ? `<path class="rg cnt" pathLength="1" d="${sp}" style="transition-delay:${(.2 + k * .22).toFixed(2)}s"/>` : c.rings.map((r, j) => `<circle class="rg${Math.hypot(r[0] - c.lens[0], r[1] - c.lens[1]) < .09 ? ' u' : ''}" pathLength="1" cx="${r[0]}" cy="${r[1]}" r="${r[2]}" transform="rotate(${-90 + k * 40} ${r[0]} ${r[1]})" style="transition-delay:${(.2 + k * .22 + j * .12).toFixed(2)}s"/>`).join('')}${c.path ? '' : `<line class="ld" pathLength="1" x1="${e[0]}" y1="${e[1]}" x2="${c.mk[0]}" y2="${c.mk[1]}" style="transition-delay:${(.7 + k * .22).toFixed(2)}s"/>`}</g>`; }).join('')}</g></svg>`;
    const bez = `<svg viewBox="-108 -108 216 216" aria-hidden="true"><defs><linearGradient id="fxB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfb2"/><stop offset=".35" stop-color="#b8873f"/><stop offset=".62" stop-color="#e9cd93"/><stop offset="1" stop-color="#9c6b32"/></linearGradient></defs>
<circle r="100.5" fill="none" stroke="url(#fxB)" stroke-width="2.2"/><circle r="95" fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".8"/><circle r="104.5" fill="none" stroke="rgba(201,160,99,.45)" stroke-width=".6"/>
${[0, 90, 180, 270].map(a => `<path d="M0 -106.5 L2.6 -100.5 L0 -94.5 L-2.6 -100.5Z" fill="url(#fxB)" transform="rotate(${a})"/>`).join('')}</svg>`;
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    root.classList.add('fx');
    root.innerHTML = `<div class="fx-w"><div class="fx-st" id="fxSt"><img class="fx-ph" src="/${C.tex}-m.webp" alt="${esc(C.alt)}" decoding="async"><canvas aria-hidden="true"></canvas>${svg}
${A.map(({ s }, k) => `<button type="button" class="fx-m" data-k="${k}" aria-label="${esc(s.name)}">${two(k)}</button>`).join('')}
<div class="fx-ln">${bez}</div><p class="fx-pl"><b></b><span></span></p><p class="fx-hi">${fine ? 'Survolez la texture, la loupe vous suit' : 'Touchez un numéro pour l\u2019explorer'}</p></div>
<div class="fx-tx"><p class="k">La formule</p><h2 class="h">${title}</h2>
<div class="fx-cs">${A.map(({ s, c }, k) => `<article class="fx-c" data-k="${k}" aria-hidden="true">
<p class="fx-hd r" style="--t:.05s"><b>${two(k)}</b><i></i><span>${esc(s.inci || s.tag)}</span></p>
<h3 class="fx-nm"><span>${esc(s.name)}</span></h3>
<div class="fx-fg r" style="--t:.32s"><b>${esc(c.fig)}</b><div><span>${esc(c.unit)}</span><small>${esc(nb(c.sub))}</small></div></div>
<p class="fx-fe r" style="--t:.5s">${esc(s.feel)}</p>
<p class="fx-sh r" style="--t:.62s">${esc(nb(s.short || s.study || ''))}</p>
${s.ref ? `<p class="fx-ev r" style="--t:.74s"><span>${s.kind ? `<b>${esc(s.kind)}</b> · ` : ''}${esc(s.ref.label)}</span></p>` : ''}
</article>`).join('')}</div>
<div class="fx-tabs" role="tablist" aria-label="Les actifs">${A.map(({ s }, k) => `<button type="button" role="tab" data-k="${k}" aria-selected="false"><i></i><small>${two(k)}</small>${esc(s.bar || s.name)}</button>`).join('')}</div>
${note ? `<p class="fx-nt">${note}</p>` : ''}</div></div>`;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const st = $('#fxSt'), cv = st.querySelector('canvas'), img = st.querySelector('.fx-ph'), W0 = $('#fxW'), G = $$('#fxW>g'), MK = $$('.fx-m'), LN = $('.fx-ln'), PL = $('.fx-pl'), CA = $$('.fx-c'), TB = $$('.fx-tabs button');
    const mobile = () => innerWidth < 981;
    /* ── état ── */
    let W = 1, H = 1, px = 1, q = 1, fit = 1, M = null, t0 = 0, last = 0, vis = 0, cur = -1, ph = 'pro', tp = 0, hold = 0, hov = null, prol = 1;
    const cam = { x: .5, y: .5, s: 1, vx: 0, vy: 0, vs: 0 }, lens = { x: .5, y: .5, w: 0, g: 2, vx: 0, vy: 0, vw: 0, vg: 0 }, cqs = [.42, .42, 1], dim = { x: 0, vx: 0 };
    const ld = [[1, 0, 1], [1, 0, 1], [1, 0, 1]], rp = [[0, 0, -1, 0], [0, 0, -1, 0], [0, 0, -1, 0], [0, 0, -1, 0]]; let ri = 0, qa = 0, bl = 0;
    const wave = (x, y, a, t) => { rp[ri] = [x, y, t, a]; ri = (ri + 1) % 4; }, waves = [];
    const size = () => { const r = st.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; const b = C.box;
      fit = Math.min(W * (mobile() ? .88 : .86) / (b[2] - b[0]), H * (mobile() ? .8 : .84) / (b[3] - b[1]));
      px = Math.min(devicePixelRatio || 1, mobile() ? 2.5 : 2, Math.sqrt(5.5e6 / (W * H))); const w = Math.round(W * px * q), h = Math.round(H * px * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
    const R = () => mobile() ? Math.max(62, Math.min(W, H) * .2) : Math.max(110, Math.min(W, H) * .175);
    const home = () => [(C.box[0] + C.box[2]) / 2, (C.box[1] + C.box[3]) / 2 + (mobile() ? .018 : -.004)];
    const scr = (u, v) => [(u - cam.x) * cam.s + W / 2, (v - cam.y) * cam.s + H / 2];
    const spr = (o, k, gx, dt) => { for (const [a, g] of gx) { const vk = 'v' + a; o[vk] += (k * k * (g - o[a]) - 2 * k * o[vk]) * dt; o[a] += o[vk] * dt; } };
    /* ── l'actif à l'écran : sa fiche, son onglet, son or ── */
    const card = k => { CA.forEach((c, i) => { const on = i === k; c.classList.toggle('on', on); c.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      TB.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-selected', i === k ? 'true' : 'false'); }); };
    const focus = (k, t) => { G.forEach((g, i) => { g.classList.toggle('ac', i === k); g.classList.toggle('dm', k >= 0 && i !== k); }); MK.forEach((m, i) => { m.classList.toggle('ac', i === k); m.classList.toggle('dm', k >= 0 && i !== k); });
      if (k >= 0) { PL.firstChild.textContent = two(k); PL.lastChild.textContent = A[k].s.name; waves.push([t + .75, k]); } };
    /* ── le film : la goutte du flacon (une fois), la texture se pose, l'anatomie se dessine, puis un plan par actif ── */
    const D = { pro: 2.5, land: 2.4, plan: 2.2, a: 7.2, all: 3 };
    const go = (p, t, k) => { ph = p; tp = t;
      if (p === 'a') { cur = k; card(k); focus(k, t); TB.forEach((b, i) => b.style.setProperty('--p', i < k ? 1 : 0)); }
      else { cur = -1; focus(-1, t); if (p !== 'pro' && p !== 'land') card(0); if (p === 'all') TB.forEach(b => b.style.setProperty('--p', 0)); }
      if (p === 'plan' || p === 'a' || p === 'all') root.classList.add('pl'); };
    const next = t => { if (ph === 'pro') go('land', t); else if (ph === 'land') go('plan', t); else if (ph === 'plan' || ph === 'all') go('a', t, 0); else if (cur < N - 1) go('a', t, cur + 1); else go('all', t); };
    const landed = [0, 0, 0];
    const landAt = t => { /* chaque goutte de la photo se pose à son tour (la grande arrive avec la goutte du flacon) */
      const a = t - tp; for (let k = 0; k < 3; k++) { if (ph !== 'land' || (k === 0 && prol)) { ld[k] = [1, 0, 1]; continue; }
        const u = a - [0, .35, .62][k]; if (u < 0) { ld[k] = [.6, 0, 0]; continue; }
        const g = 1 - Math.exp(-6 * u) * (Math.cos(10 * u) * .4 + .6); ld[k] = [.6 + .4 * g, .07 * Math.exp(-4.2 * u) * Math.sin(12 * u), cl(u / .22)];
        if (!landed[k]) { landed[k] = 1; wave(C.blobs[k][0], C.blobs[k][1], 1.1, t); } } };
    const step = (t, dt) => {
      const u = (t - tp) / (ph === 'a' ? D.a : D[ph]);
      if (ph === 'a' && !hov) TB[cur].style.setProperty('--p', hold ? 1 : Math.min(1, u));
      if (u >= 1 && !(hold && ph === 'a') && !hov) next(t);
      if (hold && t > hold) hold = 0;
      const [hx, hy] = home(); let gx = hx, gy = hy, gs = fit, k = 2.1;
      if (ph === 'pro') { const a = t - tp, e = eio(a / 2.2); cqs[0] = .44 + (C.drop[0] - .44) * e; cqs[1] = .46 + (C.drop[1] - .46) * e; cqs[2] = Math.min(W, H) * 1.02 * (1 + e * 5.2); qa = 1 - ss(1.7, 2.45, a); bl = 2.2 * ss(1.4, 2.3, a);
        cam.x = .5; cam.y = .47; cam.s = fit * 4.2; cam.vx = cam.vy = cam.vs = 0; }
      else { qa = 0; bl = Math.max(0, bl - dt * 1.9);
        if (ph === 'land') k = 1.45;
        if (ph === 'a' && cur >= 0) { const c = A[cur].c, z = mobile() ? .06 : .14; gx += (c.lens[0] - hx) * z; gy += (c.lens[1] - hy) * z * .85; gs = fit * (mobile() ? 1.015 : 1.045); }
        spr(cam, k, [['x', gx], ['y', gy], ['s', gs]], dt); }
      landAt(t);
      /* la loupe */
      const la = ph === 'a' && cur >= 0, tg = hov || (la ? A[cur].c.lens : null);
      if (tg) spr(lens, hov ? 4.2 : 2.3, [['x', tg[0]], ['y', tg[1]], ['g', tg[2] || 2.2]], dt);
      spr(lens, 3.2, [['w', tg ? 1 : 0]], dt); lens.w = cl(lens.w);
      spr(dim, 2, [['x', la || hov ? 1 : 0]], dt);
      for (let i = waves.length - 1; i >= 0; i--) if (t >= waves[i][0]) { const c = A[waves[i][1]].c; if (M) wave(c.lens[0], c.lens[1], .7, t); waves.splice(i, 1); } };
    /* ── ce que l'on voit : la photo filmée, l'or et les numéros posés exactement dessus ── */
    const paint = t => {
      const a = t - t0, Rr = R(), par = [Math.sin(a * .41) * 3 + pt[0] * 10, Math.cos(a * .33) * 2.4 + pt[1] * 8];
      const sh = ((a * .085) % 1.7) * 1.7 - 1.25;
      if (M) M.draw({ t: a, par: [par[0] * px * q, par[1] * px * q], cam: [cam.x, cam.y, cam.s * px * q], cq: [cqs[0], cqs[1], cqs[2] * px * q], qa, bl, sh, ok: Math.min(1, a * 3),
        L: [...scr(lens.x, lens.y).map((v, i) => (v + par[i]) * px * q), Rr * px * q * (.55 + .45 * lens.w), lens.w], LS: [lens.x, lens.y, lens.g], dim: dim.x,
        ld, bc: C.blobs, rp: rp.map(r => [r[0], r[1], r[2] < 0 ? -1 : t - r[2], r[3]]) });
      else { const s = cam.s; img.style.transform = `translate(${W / 2 - cam.x * s + par[0]}px,${H / 2 - cam.y * s + par[1]}px)`; img.style.width = img.style.height = s + 'px'; }
      /* l'anatomie */
      W0.setAttribute('transform', `translate(${W / 2 - cam.x * cam.s + par[0]} ${H / 2 - cam.y * cam.s + par[1]}) scale(${cam.s})`); W0.style.setProperty('--sw', (1 / cam.s).toFixed(6));
      A.forEach(({ c }, k) => { const p = scr(c.mk[0], c.mk[1]); MK[k].style.transform = `translate3d(${p[0] + par[0]}px,${p[1] + par[1]}px,0)`; });
      const lp = scr(lens.x, lens.y), r = Rr * (.55 + .45 * lens.w), lx = lp[0] + par[0], ly = lp[1] + par[1];
      LN.style.width = LN.style.height = 2 * r + 'px'; LN.style.margin = `${-r}px 0 0 ${-r}px`; LN.style.transform = `translate3d(${lx}px,${ly}px,0) scale(${.96 + .04 * lens.w})`; LN.style.opacity = ss(0, 1, lens.w);
      if (!M) { const g = 1 + (lens.g - 1) * lens.w, s = cam.s * g; LN.style.backgroundImage = `url(/${C.tex}-m.webp)`; LN.style.backgroundSize = `${s}px ${s}px`; LN.style.backgroundPosition = `${r - lens.x * s}px ${r - lens.y * s}px`; LN.style.backgroundColor = '#fff'; LN.style.backgroundBlendMode = 'multiply'; }
      const up = ly + Rr + 74 > H - 30, pw = PL.offsetWidth || 160, plx = Math.max(12, Math.min(W - pw - 12, lx - pw / 2));
      PL.style.transform = `translate3d(${plx}px,${up ? ly - Rr - (mobile() ? 44 : 50) : ly + Rr + 16}px,0)`; PL.style.opacity = hov ? 0 : ss(.55, 1, lens.w); };
    const pt = [0, 0], pg = [0, 0];
    let slow = 0, n = 0, lt = 0;
    const fr = () => { if (!vis || !t0) return; const t = clk(), dt = Math.min(.05, last ? t - last : .016); last = t; pt[0] += (pg[0] - pt[0]) * .05; pt[1] += (pg[1] - pt[1]) * .05; step(t, dt); paint(t);
      if (window.__clk !== undefined) return; requestAnimationFrame(fr);
      /* définition maximale tant que l'appareil suit ; sinon on descend d'un cran, puis on passe aux photos en CSS */
      const p = performance.now(); if (lt && M && ++n > 10) { slow = slow * .9 + Math.min(90, p - lt) * .1; if (slow > 26 && n > 40) { if (q > .55) { q *= .84; n = 0; slow = 18; size(); } else if (slow > 48) { M = null; st.classList.remove('gl'); cv.remove(); } } } lt = p; };
    window.__frameFX = fr;
    const start = () => { if (t0 || !vis) return; t0 = clk(); last = 0; root.classList.add('in'); size(); cam.s = fit; [cam.x, cam.y] = home();
      if (still) { prol = 0; go('a', t0, 0); hold = 1e9; lens.w = 1; [lens.x, lens.y, lens.g] = A[0].c.lens; }
      else if (!M) { prol = 0; go('plan', t0); }
      else { go('pro', t0); wave(.5, .47, 1.2, t0 + 2.2); }
      requestAnimationFrame(fr); };
    /* clics, survol, numéros */
    const jump = k => { const t = clk(); if (!t0 || ph === 'pro' || ph === 'land') return; if (k !== cur || ph !== 'a') go('a', t, k); hold = still ? 1e9 : t + 14; TB.forEach((b, i) => b.style.setProperty('--p', i <= k ? 1 : 0)); };
    TB.forEach((b, k) => b.onclick = () => jump(k)); MK.forEach((m, k) => { m.onclick = () => jump(k); if (fine) m.onmouseenter = () => { if (cur !== k) jump(k); }; });
    const uvOf = e => { const r = st.getBoundingClientRect(); return [cam.x + (e.clientX - r.left - W / 2) / cam.s, cam.y + (e.clientY - r.top - H / 2) / cam.s]; };
    let lw = 0;
    st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); pg[0] = (e.clientX - r.left) / W - .5; pg[1] = (e.clientY - r.top) / H - .5;
      if (!fine || still || !t0 || ph === 'pro' || ph === 'land' || e.target.closest('.fx-m')) { if (hov && e.target.closest('.fx-m')) hov = null; return; }
      const u = uvOf(e); hov = [u[0], u[1], 2.3]; const t = clk(); if (M && t - lw > .5) { lw = t; wave(u[0], u[1], .32, t); } }, { passive: true });
    st.addEventListener('pointerleave', () => { pg[0] = pg[1] = 0; if (hov) { hov = null; tp = clk() - (ph === 'a' ? D.a * .35 : 0); } });
    /* ── chargement : la photo d'abord en CSS, puis la carte graphique si l'appareil suit ── */
    let asked = 0;
    const load = () => { if (asked) return; asked = 1; size(); if (still) { cv.remove(); return; }
      let f = null; try { f = Film(cv); } catch (e) { f = null; }
      if (!f) { cv.remove(); return; }
      const big = Math.min(W, H) * px * 2.4 > 2100, base = `/${C.tex}${big ? '' : '-m'}.webp`;
      Promise.all([f.load(0, base, 1), f.load(1, `/${C.tex}-z.webp`, 0), f.load(2, `/${C.drip}${big ? '' : '-m'}.webp`, 1)]).then(() => {
        if (t0) return; /* déjà lancé en CSS : on reste en CSS */
        if (!window.__force) { const b = new Uint8Array(4), x = performance.now(); f.draw({ t: 9, par: [0, 0], cam: [.5, .5, fit * px], cq: [.5, .5, 1], qa: 0, bl: 0, sh: 0, ok: 1, L: [W * px / 2, H * px / 2, R() * px, 1], LS: [.5, .5, 2.4], dim: 1, ld, bc: C.blobs, rp: rp.map(r => [r[0], r[1], 1, 1]) }); f.gl.readPixels(0, 0, 1, 1, f.gl.RGBA, f.gl.UNSIGNED_BYTE, b); const ms = performance.now() - x; if (ms > 220) { cv.remove(); return; } if (ms > 32) { q = Math.max(.55, Math.sqrt(26 / ms)); size(); } }
        M = f; st.classList.add('gl'); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); M = null; st.classList.remove('gl'); }); if (vis) start(); }, () => cv.remove()); };
    /* la scène change de taille (polices, fenêtre, téléphone tourné) : la photo garde son cadrage */
    const rs = () => { const f = fit; size(); if (t0 && ph !== 'pro' && f > 0) cam.s *= fit / f; };
    addEventListener('resize', rs); if (window.ResizeObserver) new ResizeObserver(rs).observe(st);
    if (window.__dbg) window.__fxS = () => ({ W, H, fit, px, q, cam: { ...cam }, cv: [cv.width, cv.height], ph, cur });
    new IntersectionObserver((E, o) => { if (E[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '1100px 0px' }).observe(root);
    new IntersectionObserver(E => { const e = E[0], y = e.intersectionRatio > .22 || e.isIntersecting && e.intersectionRect.height > innerHeight * .45;
      if (y && !vis) { vis = 1; last = 0; lt = 0; if (t0) requestAnimationFrame(fr); else if (M || !asked || !cv.isConnected || still) start(); else setTimeout(() => { if (!t0) start(); }, 1600); }
      else if (!e.isIntersecting && vis) vis = 0; }, { threshold: [0, .1, .25, .5] }).observe(root);
    return true;
  }
  window.OnaeFormule = mount; if (window.__dbg) window.__fxFilm = Film;
})();
