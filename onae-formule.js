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
      bub: [[.672, .186, .016], [.621, .303, .019], [.713, .328, .009], [.729, .333, .006], [.772, .445, .028], [.797, .501, .011], [.579, .583, .013], [.281, .674, .02]],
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
.sig .fx-st img.fx-ph{position:absolute;left:0;top:0;width:100px;height:100px;max-width:none;mix-blend-mode:multiply;transform-origin:0 0;transition:opacity .8s}
.sig .fx-st canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .6s}
.sig .fx-st.gl canvas{opacity:1}.sig .fx-st.gl img.fx-ph{opacity:0}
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
.sig .fx-sc{position:absolute;inset:0;transform-origin:50% 48%;will-change:transform;background:radial-gradient(120% 95% at 46% 45%,#fdf4ef 0%,#fae9e2 58%,#f4dbd2 100%)}
.sig .fx-ln{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;opacity:0;will-change:transform,opacity}
.sig .fx-gl{position:absolute;inset:var(--bw,18px);border-radius:50%;background-repeat:no-repeat}
.sig .fx-st:not(.gl) .fx-ln{box-shadow:0 32px 60px -26px rgba(70,15,35,.6)}
.sig .fx-st:not(.gl) .fx-gl{box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),inset 0 -20px 32px -14px rgba(120,40,50,.22),inset 0 18px 26px -16px rgba(255,255,255,.75)}
.sig .fx-bz{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 205deg,#6f4a1e,#b8873f 5%,#fff4d6 11%,#e2c286 16%,#8a5d27 28%,#a8763a 40%,#f3dfb2 49%,#c9a063 55%,#7d5424 66%,#b8873f 78%,#fbe9c2 88%,#8a5d27 95%,#6f4a1e);
 -webkit-mask:radial-gradient(circle closest-side,transparent calc(100% - var(--bw,18px) - .7px),#000 calc(100% - var(--bw,18px)),#000 calc(100% - .7px),transparent 100%);mask:radial-gradient(circle closest-side,transparent calc(100% - var(--bw,18px) - .7px),#000 calc(100% - var(--bw,18px)),#000 calc(100% - .7px),transparent 100%)}
.sig .fx-eng{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.sig .fx-eng text{font-family:'DM Sans',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.22em}
.sig .fx-eng .tx{transition:opacity .5s}.sig .fx-eng .sp{fill:#8a5d27}.sig .fx-eng text+text .sp{fill:rgba(120,78,28,.9)}.sig .fx-eng .tx.x{opacity:0}
.sig .fx-rot{animation:fxrot 90s linear infinite}@keyframes fxrot{to{transform:rotate(360deg)}}
.sig .fx-pu{position:absolute;left:0;top:0;pointer-events:none}
.sig .fx-pu i{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 1.5px rgba(226,194,134,.95),0 0 30px 3px rgba(233,205,147,.5);opacity:0}
.sig .fx-pu.go i{animation:fxpu 1.7s cubic-bezier(.2,.7,.2,1)}@keyframes fxpu{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(1.6)}}
.sig .fx-ov .rr{fill:none;stroke:#fff1cc;stroke-width:calc(var(--sw,.0015)*2.4);stroke-linecap:round;stroke-dasharray:.05 .95;opacity:0;animation:fxrun 7.5s linear infinite;transition:opacity .9s}
@keyframes fxrun{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.sig .fx.pl .fx-ov .rr{opacity:.9}.sig .fx-ov g.dm .rr{opacity:.3}.sig .fx-ov g.ac .rr.u{opacity:0}
.sig .fx-ov g.ac .rr.cnt{opacity:1;stroke-dasharray:.09 .91;animation-duration:4.8s;stroke-width:calc(var(--sw,.0015)*3)}
.sig .fx-pl{position:absolute;left:0;top:0;display:flex;align-items:center;gap:10px;white-space:nowrap;padding:9px 18px 10px 11px;border-radius:99px;background:rgba(255,255,255,.76);-webkit-backdrop-filter:blur(14px) saturate(1.35);backdrop-filter:blur(14px) saturate(1.35);box-shadow:inset 0 0 0 1px rgba(255,255,255,.85),0 12px 30px -14px rgba(70,20,40,.4);font:italic 18px/1.15 var(--d);color:#3a0f20;pointer-events:none;opacity:0;will-change:transform}
@media(min-width:981px){.sig .fx-pl{display:none}}
.sig .fx-pl b{display:inline-grid;place-items:center;width:27px;height:27px;border-radius:50%;font:italic 12px/1 var(--d);color:#fff;background:linear-gradient(140deg,#d7b277,#a8763a);box-shadow:0 0 0 3px rgba(201,160,99,.18)}
.sig .fx-hi{position:absolute;left:30px;bottom:24px;margin:0;font:500 11px/1.3 var(--s,'DM Sans');letter-spacing:.16em;text-transform:uppercase;color:rgba(122,36,67,.62);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .8s}
.sig .fx.pl .fx-hi{opacity:1}
.sig .fx-tx{display:flex;flex-direction:column;justify-content:center;max-width:820px;padding:50px clamp(36px,6.2vw,128px) 46px clamp(40px,4.6vw,92px)}
.sig .fx .h{font-size:clamp(34px,3vw,50px);line-height:1.06}.sig .fx .k{color:#9c6b32}.sig .fx .k::before{background:#c9a063}.sig .fx .h{color:#2c0e1a}
.sig .fx .h em{background:linear-gradient(100deg,#8a2a4b,#c9707f 45%,#8a2a4b);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
.sig .fx-tx>.k,.sig .fx-tx>.h,.sig .fx-tabs,.sig .fx-cs,.sig .fx-nt{opacity:0;transform:translateY(18px);transition:opacity 1s,transform 1.2s cubic-bezier(.2,.8,.2,1)}
.sig .fx.in .fx-tx>.k{opacity:1;transform:none;transition-delay:.1s}.sig .fx.in .fx-tx>.h{opacity:1;transform:none;transition-delay:.25s}
.sig .fx.in .fx-cs{opacity:1;transform:none;transition-delay:.45s}.sig .fx.in .fx-tabs{opacity:1;transform:none;transition-delay:.6s}.sig .fx.in .fx-nt{opacity:1;transform:none;transition-delay:.8s}
.sig .fx-cs{display:grid;margin-top:24px;isolation:isolate}
.sig .fx-c{position:relative}
.sig .fx-wm{position:absolute;right:-.03em;top:-.06em;z-index:-1;font:italic 400 clamp(130px,11.5vw,210px)/1 var(--d);color:transparent;-webkit-text-stroke:1px rgba(201,160,99,.4);opacity:0;transform:translateY(46px) scale(.95);transition:opacity 1.4s .1s,transform 1.9s cubic-bezier(.16,.84,.2,1) .1s;pointer-events:none;user-select:none}
.sig .fx-c.on .fx-wm{opacity:1;transform:none}
.sig .fx-c{grid-area:1/1;visibility:hidden;opacity:0;transition:opacity .45s,visibility 0s .5s}
.sig .fx-c.on{visibility:visible;opacity:1;transition:opacity .5s .12s}
.sig .fx-c .r{opacity:0;transform:translateY(16px);filter:blur(6px);transition:opacity .9s cubic-bezier(.2,.8,.2,1) var(--t,0s),transform 1.1s cubic-bezier(.2,.8,.2,1) var(--t,0s),filter .9s var(--t,0s)}
.sig .fx-c.on .r{opacity:1;transform:none;filter:none}
.sig .fx-hd{display:flex;align-items:center;gap:14px;margin:0;font:600 10.5px/1.45 var(--s,'DM Sans');letter-spacing:.2em;text-transform:uppercase;color:#9c6b32}
.sig .fx-hd b{font:italic 400 17px/1 var(--d);letter-spacing:0;color:#a8763a}.sig .fx-hd i{flex:0 0 38px;height:1px;background:linear-gradient(90deg,#c9a063,rgba(201,160,99,.2))}
.sig .fx-nm{display:block;overflow:hidden;margin:12px 0 0;padding:0 0 .1em;font:400 clamp(34px,3.3vw,52px)/1.04 var(--d);color:#2c0e1a;letter-spacing:-.005em}
.sig .fx-nm span{display:inline-block;transform:translateY(110%);background:linear-gradient(100deg,#2c0e1a 0 40%,#a8763a 46%,#d9b87a 50%,#a8763a 54%,#2c0e1a 60% 100%);background-size:280% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;transition:transform 1.15s cubic-bezier(.16,.84,.2,1) .18s,background-position 2.6s cubic-bezier(.4,.1,.2,1) .85s}
.sig .fx-c.on .fx-nm span{transform:none;background-position:0 0}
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
 .sig .fx-nm{font-size:38px;margin-top:13px}.sig .fx-wm{font-size:118px;top:-.04em}.sig .fx-fg{gap:16px;margin-top:16px;padding:15px 0}.sig .fx-fg>b{font-size:56px}.sig .fx-fg span{font-size:19px}.sig .fx-fg small{font-size:13px}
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
uniform sampler2D P,Z,Q;uniform vec2 res,par,zc;uniform vec3 cam,cq,LS,B0,B1,ld[3];uniform vec4 L,rp[4],bb[8];
uniform float t,qa,qb,dim,sh,bl,ok,dof,lift,bw,zt,zp;uniform vec2 bc[3];
float ss(float x){return x*x*(3.-2.*x);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 bg(vec2 px){vec2 q=(px/res-vec2(.46,.42))*vec2(1.,res.y/res.x)*1.5;return mix(B0,B1,smoothstep(.05,1.2,length(q)));}
vec3 ph(vec2 u,float b){if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(1.);return texture(P,u,b).rgb;}
/* la photo à un endroit : gouttes qui se posent, bulles qui respirent, ondes, halo des reflets, lumière qui passe */
vec3 tex(vec2 u,float xb,out float m){
 vec3 z=texture(Z,u).rgb;int k=z.b>.45?1:z.b>.15?2:0;vec2 c=bc[k];vec3 s=ld[k];
 vec2 d=u-c;d.x/=s.x*(1.+s.y);d.y/=s.x*(1.-s.y);vec2 w=c+d;
 for(int i=0;i<8;i++){vec2 e=w-bb[i].xy;float r=bb[i].z,f=exp(-dot(e,e)/(r*r*2.4));w-=e*f*.075*sin(t*1.55+bb[i].w);}
 float th=texture(Z,w).g,sd=0.;
 for(int i=0;i<4;i++){float a=rp[i].z;if(a<=0.||a>3.5)continue;vec2 e=w-rp[i].xy;float r=length(e)+1e-4,f=a*.2;float g=rp[i].w*exp(-a*1.25)*exp(-pow((r-f)/.05,2.))*sin((r-f)*150.);w+=e/r*g*.0032*(.35+th);sd+=g;}
 z=texture(Z,w).rgb;m=z.r;vec3 c0=ph(w,bl+xb);
 vec3 g=textureLod(P,clamp(w,0.,1.),4.2).rgb;c0+=vec3(1.,.95,.92)*smoothstep(.8,.97,lu(g))*.15*m;
 c0=mix(vec3(1.),c0,s.z);
 float y=lu(c0),bd=exp(-pow((dot(w-.5,vec2(.8,.6))-sh)/.07,2.));
 c0+=vec3(1.,.97,.95)*bd*(smoothstep(.78,.97,y)*.34+.03)*m*s.z;c0*=1.+sd*.075*m;return c0;}
void main(){
 vec2 px=vec2(v.x*.5+.5,.5-v.y*.5)*res;vec3 B=bg(px);
 float R=L.z,e=0.,dd=L.w>.002?length(px-L.xy)/max(R,1.):9.;
 /* profondeur de champ de macro : net sous la loupe, doux au loin */
 float xb=dof*smoothstep(1.35,3.8,dd)*1.45;
 vec2 u=cam.xy+(px-res*.5-par)/cam.z;float m;vec3 c=tex(u,xb,m)*B;
 if(zp>.004){vec3 a=vec3(0.);for(int i=0;i<10;i++){vec2 p2=res*.5+(px-res*.5)*(1.-zp*.22*float(i)/9.);a+=ph(cam.xy+(p2-res*.5-par)/cam.z,bl+.8)*bg(p2);}c=mix(c,a/10.,zp);}
 /* la loupe : la photo regardée à travers un verre bombé, sa monture, son ombre, la lumière qu'elle concentre */
 if(L.w>.002){vec2 d=px-L.xy;float r=dd,Ro=R+bw;
  vec2 so=vec2(.05,.1+.16*lift)*Ro;float ds=length(d-so)/Ro,shd=(1.-smoothstep(.9,1.28+.34*lift,ds))*(.21-.08*lift);
  vec2 kq=(d-vec2(.12,.22+.18*lift)*Ro)/Ro;kq.y*=1.45;float kc=exp(-dot(kq,kq)/.045);
  if(r<1.){vec2 q=d/R;
   float f=1.+.2*r*r+.36*pow(r,7.),g=mix(1.,LS.z,L.w);vec2 o2=q*(R/cam.z)/g*f;
   float ca=.022*pow(r,3.);vec3 lc=vec3(ph(LS.xy+o2*(1.+ca),-.4).r,ph(LS.xy+o2,-.4).g,ph(LS.xy+o2*(1.-ca),-.4).b);
   float y=lu(lc),bd=exp(-pow((dot(LS.xy+o2-.5,vec2(.8,.6))-sh)/.07,2.));lc+=vec3(1.,.97,.95)*bd*smoothstep(.78,.97,y)*.3;
   lc*=bg(L.xy);lc*=1.-.18*pow(smoothstep(.42,1.,r),2.);
   lc+=vec3(1.,.95,.92)*.24*smoothstep(.83,.985,r)*(1.-smoothstep(.985,1.,r));
   float an=atan(q.y,q.x),sw=-2.3+.32*sin(t*.37),da=an-sw;da=mod(da+3.14159,6.28318)-3.14159;
   lc=mix(lc,vec3(1.),exp(-da*da/.17)*smoothstep(.7,.92,r)*(1.-smoothstep(.95,.995,r))*.6);
   vec2 s2=(q-vec2(-.33,-.40))*vec2(1.,1.7);lc=mix(lc,vec3(1.),exp(-dot(s2,s2)/.028)*.4);
   vec2 s3=(q-vec2(.32,.5))*vec2(1.,2.2);lc+=vec3(1.,.9,.85)*exp(-dot(s3,s3)/.02)*.15;
   e=(1.-smoothstep(1.-1.6/R,1.,r))*ss(L.w);c=mix(c,lc,e);}
  float out_=(1.-e)*step(Ro,length(d)+.5);c*=1.-shd*out_*L.w;c+=vec3(1.,.92,.78)*kc*.13*out_*L.w;}
 c=mix(c,c*vec3(.972,.958,.958),dim*(1.-e));
 if(qa>.001){vec3 k=vec3(0.);int n=zt>.01?10:1;for(int i=0;i<10;i++){if(i>=n)break;float fz=1.-zt*.26*float(i)/9.;vec2 p2=zc+(px-zc)*fz;vec2 w=cq.xy+(p2-res*.5-par*.6)/cq.z;k+=(w.x<0.||w.y<0.||w.x>1.||w.y>1.)?vec3(.985,.965,.95):texture(Q,w,qb+zt*1.1).rgb;}c=mix(c,k/float(n),qa);}
 c+=(hs(px+fract(t*7.3)*131.)-.5)*.022;
 o=vec4(c*ok+B*(1.-ok),1.);}`;

  function Film(cv) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: !!window.__clk });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); } catch (e) { if (window.__dbg) console.error(e); return null; }
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['P', 'Z', 'Q', 'res', 'par', 'zc', 'cam', 'cq', 'LS', 'B0', 'B1', 'ld', 'L', 'rp', 'bb', 't', 'qa', 'qb', 'dim', 'sh', 'bl', 'ok', 'dof', 'lift', 'bw', 'zt', 'zp', 'bc'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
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
      gl.uniform4fv(U.bb, s.bb.flat()); gl.uniform2f(U.zc, s.zc[0], s.zc[1]);
      for (const k of ['t', 'qa', 'qb', 'dim', 'sh', 'bl', 'ok', 'dof', 'lift', 'bw', 'zt', 'zp']) gl.uniform1f(U[k], s[k] || 0);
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
        const e = edge(c, c.mk), un = r => Math.hypot(r[0] - c.lens[0], r[1] - c.lens[1]) < .09 ? ' u' : '';
        return `<g data-k="${k}">${c.path ? `<path class="rg cnt" pathLength="1" d="${sp}" style="transition-delay:${(.2 + k * .22).toFixed(2)}s"/><path class="rr cnt" pathLength="1" d="${sp}" style="animation-delay:-${k * 1.7}s"/>`
          : c.rings.map((r, j) => `<circle class="rg${un(r)}" pathLength="1" cx="${r[0]}" cy="${r[1]}" r="${r[2]}" transform="rotate(${-90 + k * 40} ${r[0]} ${r[1]})" style="transition-delay:${(.2 + k * .22 + j * .12).toFixed(2)}s"/><circle class="rr${un(r)}" pathLength="1" cx="${r[0]}" cy="${r[1]}" r="${r[2]}" transform="rotate(${k * 70 + j * 120} ${r[0]} ${r[1]})" style="animation-delay:-${(k * 1.9 + j * 2.6).toFixed(1)}s"/>`).join('')}${c.path ? '' : `<line class="ld" pathLength="1" x1="${e[0]}" y1="${e[1]}" x2="${c.mk[0]}" y2="${c.mk[1]}" style="transition-delay:${(.7 + k * .22).toFixed(2)}s"/>`}</g>`; }).join('')}</g></svg>`;
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    root.classList.add('fx');
    root.innerHTML = `<div class="fx-w"><div class="fx-st" id="fxSt"><div class="fx-sc"><img class="fx-ph" src="/${C.tex}-m.webp" alt="${esc(C.alt)}" decoding="async"><canvas aria-hidden="true"></canvas>${svg}
${A.map(({ s }, k) => `<button type="button" class="fx-m" data-k="${k}" aria-label="${esc(s.name)}">${two(k)}</button>`).join('')}
<div class="fx-pu"><i></i></div><div class="fx-ln"><div class="fx-gl"></div><i class="fx-bz"></i><svg class="fx-eng" aria-hidden="true"></svg></div><p class="fx-pl"><b></b><span></span></p></div>
<p class="fx-hi">${fine ? 'Survolez la texture, la loupe vous suit' : 'Touchez un numéro pour l\u2019explorer'}</p></div>
<div class="fx-tx"><p class="k">La formule</p><h2 class="h">${title}</h2>
<div class="fx-cs">${A.map(({ s, c }, k) => `<article class="fx-c" data-k="${k}" aria-hidden="true"><b class="fx-wm" aria-hidden="true">${two(k)}</b>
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
    const st = $('#fxSt'), SCN = $('.fx-sc'), cv = st.querySelector('canvas'), img = st.querySelector('.fx-ph'), W0 = $('#fxW'), G = $$('#fxW>g'), MK = $$('.fx-m'), LN = $('.fx-ln'), GLS = $('.fx-gl'), ENG = $('.fx-eng'), PU = $('.fx-pu'), PL = $('.fx-pl'), CA = $$('.fx-c'), TB = $$('.fx-tabs button');
    const mobile = () => innerWidth < 981;
    /* ── état ── */
    let W = 1, H = 1, px = 1, q = 1, fit = 1, M = null, t0 = 0, last = 0, vis = 0, cur = -1, ph = 'pro', tp = 0, hold = 0, hov = null, prol = 1;
    const cam = { x: .5, y: .5, s: 1, vx: 0, vy: 0, vs: 0 }, lens = { x: .5, y: .5, w: 0, g: 2, vx: 0, vy: 0, vw: 0, vg: 0 }, cqs = [.42, .42, 1], dim = { x: 0, vx: 0 }, dof = { x: 0, vx: 0 }, tilt = { x: 0, y: 0 };
    const ld = [[1, 0, 1], [1, 0, 1], [1, 0, 1]], rp = [[0, 0, -1, 0], [0, 0, -1, 0], [0, 0, -1, 0], [0, 0, -1, 0]]; let ri = 0, qa = 0, qb = 0, bl = 0, zt = 0, zp = 0, lift = 0, cnt = null;
    const BUB = C.bub.map((b, i) => [b[0], b[1], b[2], i * 1.37]);
    const wave = (x, y, a, t) => { rp[ri] = [x, y, t, a]; ri = (ri + 1) % 4; }, waves = [];
    /* la scène est légèrement agrandie pour pouvoir s'incliner sans montrer ses bords */
    const SC = () => mobile() ? 1.04 : 1.06, BW = () => mobile() ? 13 : 19;
    const size = () => { const r = st.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; const b = C.box;
      fit = Math.min(W * (mobile() ? .88 : .86) / (b[2] - b[0]), H * (mobile() ? .8 : .84) / (b[3] - b[1])) / SC();
      px = Math.min(devicePixelRatio || 1, mobile() ? 2.5 : 2, Math.sqrt(5.5e6 / (W * H))); const w = Math.round(W * px * q), h = Math.round(H * px * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
    const R = () => mobile() ? Math.max(56, Math.min(W, H) * .178) : Math.max(104, Math.min(W, H) * .158);
    const home = () => [(C.box[0] + C.box[2]) / 2, (C.box[1] + C.box[3]) / 2 + (mobile() ? .018 : -.004)];
    const scr = (u, v) => [(u - cam.x) * cam.s + W / 2, (v - cam.y) * cam.s + H / 2];
    const spr = (o, k, gx, dt) => { for (const [a, g] of gx) { const vk = 'v' + a; o[vk] += (k * k * (g - o[a]) - 2 * k * o[vk]) * dt; o[a] += o[vk] * dt; } };
    /* la monture : or brossé, gravée du nom de l'actif, qui tourne lentement */
    let engK = -2, engR = 0;
    const engrave = k => { const r0 = R(), bw = BW(), rr = r0 + bw / 2, Rt = r0 + bw, Cf = 2 * Math.PI * rr, fs = bw * .46;
      if (k === engK && Math.abs(engR - r0) < .5) return; engK = k; engR = r0;
      LN.style.setProperty('--bw', bw + 'px');
      const ticks = Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2, l = i % 8 ? 2.2 : 4.4, c = Math.cos(a), s2 = Math.sin(a); return `M${(c * (r0 + .8)).toFixed(2)} ${(s2 * (r0 + .8)).toFixed(2)}L${(c * (r0 + .8 + l)).toFixed(2)} ${(s2 * (r0 + .8 + l)).toFixed(2)}`; }).join('');
      let tx = '';
      if (k >= 0) { const sN = A[k].s.name, sT = A[k].s.tag || '', unit = (sN.length + sT.length + 6) * fs * .86, n = Math.max(1, Math.floor(Cf / unit));
        const sep = '<tspan class="sp">\u2002\u2022\u2002</tspan>', one = `<tspan>${esc(sN)}</tspan>${sep}<tspan>${esc(sT)}</tspan>${sep}`;
        tx = `<g class="fx-rot"><text font-size="${fs.toFixed(2)}" textLength="${(Cf * .985).toFixed(1)}" lengthAdjust="spacing" fill="rgba(255,246,222,.55)" transform="translate(0 .7)"><textPath href="#fxTP">${one.repeat(n)}</textPath></text><text font-size="${fs.toFixed(2)}" textLength="${(Cf * .985).toFixed(1)}" lengthAdjust="spacing" fill="rgba(74,42,12,.82)"><textPath href="#fxTP">${one.repeat(n)}</textPath></text></g>`; }
      ENG.setAttribute('viewBox', `${-Rt} ${-Rt} ${2 * Rt} ${2 * Rt}`);
      ENG.innerHTML = `<defs><path id="fxTP" d="M0 ${-rr + fs * .35}A${rr - fs * .35} ${rr - fs * .35} 0 1 1 0 ${rr - fs * .35}A${rr - fs * .35} ${rr - fs * .35} 0 1 1 0 ${-rr + fs * .35}"/></defs>
<path d="${ticks}" stroke="rgba(70,40,12,.42)" stroke-width=".7" fill="none"/><circle r="${r0 + .4}" fill="none" stroke="rgba(60,34,10,.55)" stroke-width=".9"/><circle r="${Rt - .6}" fill="none" stroke="rgba(255,246,222,.7)" stroke-width=".9"/><circle r="${Rt + .3}" fill="none" stroke="rgba(90,55,18,.4)" stroke-width=".6"/><g class="tx">${tx}</g>`; };
    /* ── l'actif à l'écran : sa fiche, son onglet, son or ── */
    const card = k => { CA.forEach((c, i) => { const on = i === k; c.classList.toggle('on', on); c.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      TB.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-selected', i === k ? 'true' : 'false'); }); };
    const focus = (k, t) => { G.forEach((g, i) => { g.classList.toggle('ac', i === k); g.classList.toggle('dm', k >= 0 && i !== k); }); MK.forEach((m, i) => { m.classList.toggle('ac', i === k); m.classList.toggle('dm', k >= 0 && i !== k); });
      if (k >= 0) { PL.firstChild.textContent = two(k); PL.lastChild.textContent = A[k].s.name; waves.push([t + .8, k]);
        const tg = ENG.querySelector('.tx'); if (tg && engK >= 0 && engK !== k) { tg.classList.add('x'); setTimeout(() => engrave(k), 420); } else engrave(k);
        /* le chiffre clé se compte, s'il est un nombre */
        const f = CA[k].querySelector('.fx-fg>b'), n = /^\d+$/.test(A[k].c.fig) ? +A[k].c.fig : 0; cnt = n && !still ? { el: f, n, t: t + .45 } : null; if (cnt) f.textContent = '0'; } };
    /* ── le film : la goutte du flacon (une fois), plongée dans la goutte, la texture se pose, l'anatomie se dessine, puis un plan par actif ── */
    const D = { pro: 2.9, land: 2.5, plan: 2.2, a: 7.2, all: 3 };
    const go = (p, t, k) => { ph = p; tp = t;
      if (p === 'a') { cur = k; card(k); focus(k, t); TB.forEach((b, i) => b.style.setProperty('--p', i < k ? 1 : 0)); }
      else { cur = -1; focus(-1, t); if (p !== 'pro' && p !== 'land') card(0); if (p === 'all') TB.forEach(b => b.style.setProperty('--p', 0)); }
      if (p === 'plan' || p === 'a' || p === 'all') root.classList.add('pl'); };
    const next = t => { if (ph === 'pro') go('land', t); else if (ph === 'land') go('plan', t); else if (ph === 'plan' || ph === 'all') go('a', t, 0); else if (cur < N - 1) go('a', t, cur + 1); else go('all', t); };
    const landed = [0, 0, 0];
    const landAt = t => { /* chaque goutte de la photo se pose à son tour (la grande arrive avec la goutte du flacon) */
      const a = t - tp; for (let k = 0; k < 3; k++) { if (ph !== 'land' || (k === 0 && prol)) { ld[k] = [1, 0, 1]; continue; }
        const u = a - [0, 1.0, 1.3][k]; if (u < 0) { ld[k] = [.6, 0, 0]; continue; }
        const g = 1 - Math.exp(-6 * u) * (Math.cos(10 * u) * .4 + .6); ld[k] = [.6 + .4 * g, .07 * Math.exp(-4.2 * u) * Math.sin(12 * u), cl(u / .22)];
        if (!landed[k]) { landed[k] = 1; wave(C.blobs[k][0], C.blobs[k][1], 1.1, t); } } };
    const pulse = () => { PU.classList.remove('go'); void PU.offsetWidth; PU.classList.add('go'); };
    const step = (t, dt) => {
      const u = (t - tp) / (ph === 'a' ? D.a : D[ph]);
      if (ph === 'a' && !hov) TB[cur].style.setProperty('--p', hold ? 1 : Math.min(1, u));
      if (u >= 1 && !(hold && ph === 'a') && !hov) next(t);
      if (hold && t > hold) hold = 0;
      const [hx, hy] = home(); let gx = hx, gy = hy, gs = fit, k = 2.1;
      if (ph === 'pro') { /* la caméra s'approche de la goutte, la mise au point se fait, puis on plonge dedans */
        const a = t - tp, e = eio(a / 2.05), dive = a > 1.85 ? Math.exp((a - 1.85) * 2.7) - 1 : 0;
        cqs[0] = .44 + (C.drop[0] - .44) * e; cqs[1] = .46 + (C.drop[1] - .46) * e; cqs[2] = Math.min(W, H) * 1.02 * (1 + e * 4.4) * (1 + dive);
        qb = 2.4 * (1 - ss(0, 1, a)); zt = ss(1.85, 2.55, a); qa = 1 - ss(2.35, 2.85, a); zp = ss(2.25, 2.6, a); bl = 1.4 * ss(2.2, 2.7, a);
        cam.x = .635; cam.y = .3; cam.s = fit * 3.7; cam.vx = cam.vy = cam.vs = 0; }
      else { qa = 0; zt = 0; bl = Math.max(0, bl - dt * 1.7); zp = Math.max(0, zp - dt * 1.5);
        if (ph === 'land') k = 1.45;
        if (ph === 'a' && cur >= 0) { const c = A[cur].c, z = mobile() ? .06 : .14; gx += (c.lens[0] - hx) * z; gy += (c.lens[1] - hy) * z * .85; gs = fit * (mobile() ? 1.015 : 1.05); }
        spr(cam, k, [['x', gx], ['y', gy], ['s', gs]], dt); }
      landAt(t);
      /* la loupe : elle se soulève quand elle voyage, se repose en arrivant */
      const la = ph === 'a' && cur >= 0; let tg = hov || (la ? A[cur].c.lens : null);
      if (tg && !hov) { const T = (R() + BW()) * 1.05 + (mobile() ? 18 : 12), z = SC(), zx = (W / 2 / z - T) / cam.s, zy = (H / 2 / z - T) / cam.s; tg = [Math.max(cam.x - zx, Math.min(cam.x + zx, tg[0])), Math.max(cam.y - zy, Math.min(cam.y + zy, tg[1])), tg[2]]; }
      if (tg) spr(lens, hov ? 4.2 : 2.3, [['x', tg[0]], ['y', tg[1]], ['g', tg[2] || 2.2]], dt);
      spr(lens, 3.2, [['w', tg ? 1 : 0]], dt); lens.w = cl(lens.w);
      lift += (cl(Math.hypot(lens.vx, lens.vy) * cam.s / 620) - lift) * Math.min(1, dt * 7);
      spr(dim, 2, [['x', la || hov ? 1 : 0]], dt); spr(dof, 1.8, [['x', (la || hov) && !still ? (mobile() ? .7 : 1) : 0]], dt);
      for (let i = waves.length - 1; i >= 0; i--) if (t >= waves[i][0]) { const c = A[waves[i][1]].c; if (M) wave(c.lens[0], c.lens[1], .75, t); if (!hov) pulse(); waves.splice(i, 1); }
      /* la scène s'incline doucement, vers la loupe, ou vers la souris */
      const a2 = t - t0, tx = hov ? pt[0] * 1.8 : (lens.w > .1 ? (lens.x - .5) * 1.3 * lens.w : 0) + Math.sin(a2 * .19) * .14, ty = hov ? pt[1] * 1.8 : (lens.w > .1 ? (lens.y - .5) * 1.3 * lens.w : 0) + Math.cos(a2 * .15) * .12;
      tilt.x += (tx - tilt.x) * Math.min(1, dt * 2.2); tilt.y += (ty - tilt.y) * Math.min(1, dt * 2.2); };
    /* ── ce que l'on voit : la photo filmée, l'or et les numéros posés exactement dessus ── */
    const paint = t => {
      const a = t - t0, Rr = R(), bw = BW(), par = [Math.sin(a * .41) * 2.4, Math.cos(a * .33) * 2];
      const sh = ((a * .085) % 1.7) * 1.7 - 1.25, k = (.55 + .45 * lens.w) * (1 + .05 * lift), K = px * q;
      const am = still ? 0 : mobile() ? 2.2 : 4.2;
      SCN.style.transform = `perspective(1800px) rotateY(${(tilt.x * am).toFixed(3)}deg) rotateX(${(-tilt.y * am * .8).toFixed(3)}deg) scale(${SC()})`;
      const lp = scr(lens.x, lens.y), lx = lp[0] + par[0], ly = lp[1] + par[1];
      if (M) M.draw({ t: a, par: [par[0] * K, par[1] * K], cam: [cam.x, cam.y, cam.s * K], cq: [cqs[0], cqs[1], cqs[2] * K], qa, qb, zt, zp, zc: [cv.width / 2, cv.height / 2], bl, sh, ok: Math.min(1, a * 3),
        L: [lx * K, ly * K, Rr * k * K, lens.w], bw: bw * k * K, lift, LS: [lens.x, lens.y, lens.g], dim: dim.x, dof: dof.x, bb: BUB,
        ld, bc: C.blobs, rp: rp.map(r => [r[0], r[1], r[2] < 0 ? -1 : t - r[2], r[3]]) });
      else { const s = cam.s; img.style.transform = `translate(${W / 2 - cam.x * s + par[0]}px,${H / 2 - cam.y * s + par[1]}px)`; img.style.width = img.style.height = s + 'px'; }
      /* l'anatomie */
      W0.setAttribute('transform', `translate(${W / 2 - cam.x * cam.s + par[0]} ${H / 2 - cam.y * cam.s + par[1]}) scale(${cam.s})`); W0.style.setProperty('--sw', (1 / cam.s).toFixed(6));
      A.forEach(({ c }, i) => { const p = scr(c.mk[0], c.mk[1]); MK[i].style.transform = `translate3d(${p[0] + par[0]}px,${p[1] + par[1]}px,0)`; });
      /* la loupe et sa monture */
      const T = Rr + bw; LN.style.width = LN.style.height = 2 * T + 'px'; LN.style.margin = `${-T}px 0 0 ${-T}px`; LN.style.transform = `translate3d(${lx}px,${ly}px,0) scale(${k.toFixed(4)})`; LN.style.opacity = ss(0, 1, lens.w);
      PU.style.width = PU.style.height = 2 * T + 'px'; PU.style.margin = `${-T}px 0 0 ${-T}px`; PU.style.transform = `translate3d(${lx}px,${ly}px,0)`;
      if (!M) { const g = 1 + (lens.g - 1) * lens.w, s = cam.s * g; GLS.style.backgroundImage = `url(/${C.tex}-m.webp)`; GLS.style.backgroundSize = `${s}px ${s}px`; GLS.style.backgroundPosition = `${Rr - lens.x * s}px ${Rr - lens.y * s}px`; GLS.style.backgroundColor = '#fff'; GLS.style.backgroundBlendMode = 'multiply'; }
      const up = ly + T + 74 > H - 30, pw = PL.offsetWidth || 160, plx = Math.max(12, Math.min(W - pw - 12, lx - pw / 2));
      PL.style.transform = `translate3d(${plx}px,${up ? ly - T - 44 : ly + T + 14}px,0)`; PL.style.opacity = hov ? 0 : ss(.55, 1, lens.w);
      if (cnt) { const p = cl((t - cnt.t) / 1.05); if (p > 0) cnt.el.textContent = String(Math.round(eio(p) * cnt.n)); if (p >= 1) cnt = null; } };
    const pt = [0, 0], pg = [0, 0];
    let slow = 0, n = 0, lt = 0;
    const fr = () => { if (!vis || !t0) return; const t = clk(), dt = Math.min(.05, last ? t - last : .016); last = t; pt[0] += (pg[0] - pt[0]) * .06; pt[1] += (pg[1] - pt[1]) * .06; step(t, dt); paint(t);
      if (window.__clk !== undefined) return; requestAnimationFrame(fr);
      /* définition maximale tant que l'appareil suit ; sinon on descend d'un cran, puis on passe aux photos en CSS */
      const p = performance.now(); if (lt && M && ++n > 10) { slow = slow * .9 + Math.min(90, p - lt) * .1; if (slow > 26 && n > 40) { if (q > .55) { q *= .84; n = 0; slow = 18; size(); } else if (slow > 48) { M = null; st.classList.remove('gl'); cv.remove(); } } } lt = p; };
    window.__frameFX = fr;
    const start = () => { if (t0 || !vis) return; t0 = clk(); last = 0; root.classList.add('in'); size(); cam.s = fit; [cam.x, cam.y] = home(); engrave(-1);
      if (still) { prol = 0; go('a', t0, 0); hold = 1e9; lens.w = 1; [lens.x, lens.y, lens.g] = A[0].c.lens; }
      else if (!M) { prol = 0; go('plan', t0); }
      else { go('pro', t0); wave(.64, .31, 1.2, t0 + 2.45); }
      requestAnimationFrame(fr); };
    /* clics, survol, numéros */
    const jump = k => { const t = clk(); if (!t0 || ph === 'pro' || ph === 'land') return; if (k !== cur || ph !== 'a') go('a', t, k); hold = still ? 1e9 : t + 14; TB.forEach((b, i) => b.style.setProperty('--p', i <= k ? 1 : 0)); };
    TB.forEach((b, k) => b.onclick = () => jump(k)); MK.forEach((m, k) => { m.onclick = () => jump(k); if (fine) m.onmouseenter = () => { if (cur !== k) jump(k); }; });
    const uvOf = e => { const r = st.getBoundingClientRect(), z = SC(); return [cam.x + (e.clientX - r.left - W / 2) / z / cam.s, cam.y + (e.clientY - r.top - H / 2) / z / cam.s]; };
    let lw = 0;
    st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); pg[0] = (e.clientX - r.left) / W - .5; pg[1] = (e.clientY - r.top) / H - .5;
      if (!fine || still || !t0 || ph === 'pro' || ph === 'land' || e.target.closest('.fx-m')) { if (hov && e.target.closest('.fx-m')) hov = null; return; }
      const u = uvOf(e); hov = [u[0], u[1], 2.3]; const t = clk(); if (M && t - lw > .5) { lw = t; wave(u[0], u[1], .32, t); } }, { passive: true });
    st.addEventListener('pointerleave', () => { pg[0] = pg[1] = 0; if (hov) { hov = null; tp = clk() - (ph === 'a' ? D.a * .35 : 0); } });
    /* ── chargement : la photo d'abord en CSS, puis la carte graphique si l'appareil suit ── */
    let asked = 0;
    const test = f => ({ t: 9, par: [0, 0], cam: [.5, .5, fit * px], cq: [.5, .5, 1], qa: 0, qb: 0, zt: 0, zp: 0, zc: [0, 0], bl: 0, sh: 0, ok: 1, L: [W * px / 2, H * px / 2, R() * px, 1], bw: BW() * px, lift: 0, LS: [.5, .5, 2.4], dim: 1, dof: 1, bb: BUB, ld, bc: C.blobs, rp: rp.map(r => [r[0], r[1], 1, 1]) });
    const load = () => { if (asked) return; asked = 1; size(); if (still) { cv.remove(); return; }
      let f = null; try { f = Film(cv); } catch (e) { f = null; }
      if (!f) { cv.remove(); return; }
      const big = Math.min(W, H) * px * 2.4 > 2100, base = `/${C.tex}${big ? '' : '-m'}.webp`;
      Promise.all([f.load(0, base, 1), f.load(1, `/${C.tex}-z.webp`, 0), f.load(2, `/${C.drip}${big ? '' : '-m'}.webp`, 1)]).then(() => {
        if (t0) return; /* déjà lancé en CSS : on reste en CSS */
        if (!window.__force) { const b = new Uint8Array(4), x = performance.now(); f.draw(test()); f.gl.readPixels(0, 0, 1, 1, f.gl.RGBA, f.gl.UNSIGNED_BYTE, b); const ms = performance.now() - x; if (ms > 220) { cv.remove(); return; } if (ms > 32) { q = Math.max(.55, Math.sqrt(26 / ms)); size(); } }
        M = f; st.classList.add('gl'); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); M = null; st.classList.remove('gl'); }); if (vis) start(); }, () => cv.remove()); };
    /* la scène change de taille (polices, fenêtre, téléphone tourné) : la photo garde son cadrage */
    const rs = () => { const f = fit; size(); if (t0 && ph !== 'pro' && f > 0) cam.s *= fit / f; if (t0) engrave(engK); };
    addEventListener('resize', rs); if (window.ResizeObserver) new ResizeObserver(rs).observe(st);
    if (window.__dbg) window.__fxS = () => ({ W, H, fit, px, q, cam: { ...cam }, cv: [cv.width, cv.height], ph, cur, lift, tilt: { ...tilt } });
    new IntersectionObserver((E, o) => { if (E[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '1100px 0px' }).observe(root);
    new IntersectionObserver(E => { const e = E[0], y = e.intersectionRatio > .22 || e.isIntersecting && e.intersectionRect.height > innerHeight * .45;
      if (y && !vis) { vis = 1; last = 0; lt = 0; if (t0) requestAnimationFrame(fr); else if (M || !asked || !cv.isConnected || still) start(); else setTimeout(() => { if (!t0) start(); }, 1600); }
      else if (!e.isIntersecting && vis) vis = 0; }, { threshold: [0, .1, .25, .5] }).observe(root);
    return true;
  }
  window.OnaeFormule = mount; if (window.__dbg) window.__fxFilm = Film;
})();
