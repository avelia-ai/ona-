/* Onaé — « La formule » (v4, 26/12/2026) : chaque actif posé sur la vraie photo de texture du soin.
   La photo de Guillaume reste la seule matière : rien n'est redessiné.
   Une seule scène (.fx-cam) porte la photo, les fils d'or, les numéros et la loupe : l'or ne peut pas se décaler de la texture.
   · la photo est une vraie image (4096 px, 2880 px sur téléphone), affichée à sa définition, jamais par la carte graphique ;
   · les fils d'or sont tracés une fois en canvas, puis ne bougent plus ;
   · seule la loupe passe par WebGL (petite surface : réfraction du verre) ; sans WebGL, même loupe avec la même photo ;
   · tout ce qui bouge bouge par transform / opacity.
   Repères, chiffres clés et lumière de chaque soin : formule.json (écrit par scratchpad/fiche-signature/formule-4k/reperes.py), posé dans la page par seo.js (window.__FX).
   OnaeFormule(section, actifs, {fx, en}) -> true si le soin a sa photo de texture (sinon la page garde son film photo) ;
   OnaeFormule.fiches(section, actifs, {fx}) -> le même panneau de droite (nom, chiffre clé, onglets) à côté du film photo.
   « Réduire les animations » respecté. */
(function () {
  'use strict';
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), two = n => String(n + 1).padStart(2, '0');
  const nb = s => String(s).replace(/ ([?!:;])/g, '\u00a0$1');

  const CSS = `
.sig .lq.fx{background:linear-gradient(180deg,#fffdfb,var(--fl,#fdf3ef))}
.sig .fx .fx-w{display:grid;grid-template-columns:minmax(0,57fr) minmax(0,43fr);align-items:stretch;min-height:clamp(700px,94vh,1000px)}
.sig .fx-pl b{display:inline-grid;place-items:center;width:27px;height:27px;border-radius:50%;font:italic 12px/1 var(--d);color:#fff;background:linear-gradient(140deg,#d7b277,#a8763a);box-shadow:0 0 0 3px rgba(201,160,99,.18)}
.sig .fx-tx{display:flex;flex-direction:column;justify-content:center;max-width:820px;padding:50px clamp(36px,6.2vw,128px) 46px clamp(40px,4.6vw,92px)}
.sig .fx .h{font-size:clamp(34px,3vw,50px);line-height:1.06}.sig .fx .k{color:#9c6b32}.sig .fx .k::before{background:#c9a063}.sig .fx .h{color:#2c0e1a}
.sig .fx .h em{background:linear-gradient(100deg,#8a2a4b,#c9707f 45%,#8a2a4b);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:none!important}
.sig .fx-tx>.k,.sig .fx-tx>.h,.sig .fx-tabs,.sig .fx-cs,.sig .fx-nt{opacity:0;transform:translateY(18px);transition:opacity 1s,transform 1.2s cubic-bezier(.2,.8,.2,1)}
.sig .fx.in .fx-tx>.k{opacity:1;transform:none;transition-delay:.1s}.sig .fx.in .fx-tx>.h{opacity:1;transform:none;transition-delay:.25s}
.sig .fx.in .fx-cs{opacity:1;transform:none;transition-delay:.45s}.sig .fx.in .fx-tabs{opacity:1;transform:none;transition-delay:.6s}.sig .fx.in .fx-nt{opacity:1;transform:none;transition-delay:.8s}
.sig .fx-cs{display:grid;margin-top:24px;isolation:isolate}
.sig .fx-c{position:relative}
.sig .fx-wm{position:absolute;right:-.03em;top:-.06em;z-index:-1;font:italic 400 clamp(130px,11.5vw,210px)/1 var(--d);color:transparent;-webkit-text-stroke:1px rgba(201,160,99,.4);opacity:0;transform:translateY(46px) scale(.95);transition:opacity 1.4s .1s,transform 1.9s cubic-bezier(.16,.84,.2,1) .1s;pointer-events:none;user-select:none}
.sig .fx-c.on .fx-wm{opacity:1;transform:none}
.sig .fx-c{grid-area:1/1;visibility:hidden;opacity:0;transition:opacity .45s,visibility 0s .5s}
.sig .fx-c.on{visibility:visible;opacity:1;transition:opacity .5s .12s}
.sig .fx-c .r{opacity:0;transform:translateY(16px);transition:opacity .9s cubic-bezier(.2,.8,.2,1) var(--t,0s),transform 1.1s cubic-bezier(.2,.8,.2,1) var(--t,0s)}
.sig .fx-c.on .r{opacity:1;transform:none}
.sig .fx-hd{display:flex;align-items:center;gap:14px;margin:0;font:600 10.5px/1.45 var(--s,'DM Sans');letter-spacing:.2em;text-transform:uppercase;color:#9c6b32}
.sig .fx-hd b{font:italic 400 17px/1 var(--d);letter-spacing:0;color:#a8763a}.sig .fx-hd i{flex:0 0 38px;height:1px;background:linear-gradient(90deg,#c9a063,rgba(201,160,99,.2))}
.sig .fx-nm{display:block;overflow:hidden;margin:12px 0 -.14em;padding:0;font:400 clamp(34px,3.3vw,52px)/1.04 var(--d);color:#2c0e1a;letter-spacing:-.005em}
.sig .fx-nm span{display:inline-block;padding:0 .04em .24em 0;transform:translateY(110%);background:linear-gradient(100deg,#2c0e1a 0 40%,#a8763a 46%,#d9b87a 50%,#a8763a 54%,#2c0e1a 60% 100%);background-size:280% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;transition:transform 1.15s cubic-bezier(.16,.84,.2,1) .18s,background-position 2.6s cubic-bezier(.4,.1,.2,1) .85s}
.sig .fx-c.on .fx-nm span{transform:none;background-position:0 0}
.sig .fx-fg{display:flex;align-items:center;gap:20px;margin:16px 0 0;padding:15px 0;border-top:1px solid rgba(201,160,99,.38);border-bottom:1px solid rgba(201,160,99,.38)}
.sig .fx-fg>b{flex:none;font:400 clamp(52px,4.6vw,76px)/.9 var(--d);white-space:nowrap;background:linear-gradient(105deg,#a8763a 0%,#e9cd93 38%,#b8873f 56%,#d9b87a 80%,#9c6b32 100%);background-size:220% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;transition:background-position 2.6s cubic-bezier(.3,.1,.2,1) .5s}
.sig .fx-c.on .fx-fg>b{background-position:0 0}.sig .fx-fg>b.et{font-size:clamp(40px,3.4vw,56px)}
.sig .lq.fx-film .w{grid-template-columns:minmax(0,57fr) minmax(0,43fr)}
.sig .fx-fg span{display:block;font:italic 22px/1.2 var(--d);color:#2c0e1a}.sig .fx-fg small{display:block;margin-top:6px;font:400 14px/1.5 var(--s,'DM Sans');color:#7d5a66;max-width:34ch}
.sig .fx-fe{margin:16px 0 0;font:italic 21px/1.32 var(--d);color:#8a2a4b}
.sig .fx-sh{margin:9px 0 0;max-width:50ch;font:400 15px/1.62 var(--s,'DM Sans');color:#5d3a47}
.sig .fx-ev{display:flex;gap:11px;align-items:baseline;margin:12px 0 0;font:400 12.5px/1.55 var(--s,'DM Sans');color:#8a6673}
.sig .fx-ev::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f1d9a8,#b8873f);transform:translateY(-1px)}
.sig .fx-ev b{font-weight:600;color:#6d4553}
.sig .fx-tabs{display:grid;grid-template-columns:repeat(var(--fn,4),minmax(0,1fr));gap:16px;margin-top:26px}
.sig .fx-tabs button{position:relative;display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;text-align:left;padding:14px 0 0;margin:0;border:0;border-top:1px solid rgba(122,36,67,.16);background:none;cursor:pointer;font:italic 16px/1.25 var(--d);color:#9a7480;transition:color .4s}
.sig .fx-tabs button small{display:block;margin-bottom:5px;font:600 10px/1 var(--s,'DM Sans');letter-spacing:.18em;font-style:normal;color:#b8956a}
.sig .fx-tabs button i{position:absolute;left:0;top:-1px;height:2px;width:100%;transform-origin:0 0;transform:scaleX(var(--v,0));will-change:transform;background:linear-gradient(90deg,#c9a063,#8a2a4b)}
.sig .fx-tabs button.on,.sig .fx-tabs button:hover{color:#2c0e1a}
.sig .fx-nt{margin:20px 0 0;font:400 12px/1.5 var(--s,'DM Sans');color:#8a6673}
@media(min-width:1500px){.sig .fx-sh{font-size:16px}.sig .fx-fe{font-size:23px}.sig .fx-fg span{font-size:23px}.sig .fx-tabs button{font-size:17px}}
@media(max-width:980px){
 .sig .fx .fx-w{display:block;min-height:0}
 .sig .fx-st{aspect-ratio:1/1.1;border-radius:0 0 36px 36px}
 .sig .fx-tx{display:flex;max-width:none;padding:34px 20px 54px}
 .sig .fx-tabs{order:3;margin:26px 0 0;gap:8px}.sig .fx-cs{order:4;margin-top:26px}.sig .fx-nt{order:5;margin-top:24px}
 .sig .fx-tabs button{font-size:13.5px;padding-top:11px}.sig .fx-tabs button small{font-size:9.5px;margin-bottom:4px}
 .sig .fx-nm{font-size:38px;margin-top:13px}.sig .fx-wm{font-size:118px;top:-.04em}.sig .fx-fg{gap:16px;margin-top:16px;padding:15px 0}.sig .fx-fg>b{font-size:56px}.sig .fx-fg span{font-size:19px}.sig .fx-fg small{font-size:13px}
 .sig .fx-fe{font-size:20px;margin-top:16px}.sig .fx-sh{font-size:14.5px}.sig .fx-ev{font-size:12px}
}
/* la scène : une photo, des fils d'or et une loupe, dans le même cadre (.fx-cam) : rien ne peut se décaler */
.sig .fx-st{position:relative;overflow:hidden;border-radius:0 46px 46px 0;background:radial-gradient(110% 90% at 48% 44%,var(--f0,#fffaf7) 0%,var(--f1,#fdf0ea) 46%,var(--f2,#f7dfd6) 100%);touch-action:pan-y;isolation:isolate;contain:layout paint}
.sig .fx-cam{position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;transition:opacity .7s}
.sig .fx.im .fx-cam{opacity:1}
.sig .fx-cam.mv,.sig .fx-cam.mv>.fx-ph,.sig .fx-cam.mv>.fx-mac{will-change:transform}
.sig .fx-cam picture{display:contents}
.sig .fx-ph{position:absolute;left:0;top:0;display:block;width:100%;height:100%;max-width:none}
.sig .fx-mac{position:absolute;left:0;top:0;display:block;max-width:none;transform-origin:0 0}
.sig .fx-or{position:absolute;pointer-events:none;transition:opacity .7s}
.sig .fx-or.dm{opacity:.5}.sig .fx-or.cnt.dm{opacity:.8}.sig .fx-or.of{opacity:0}
.sig .fx-gt{position:absolute;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:radial-gradient(circle closest-side,#fff 0 9%,rgba(255,246,214,.95) 17%,rgba(255,222,150,.42) 38%,rgba(255,214,140,.12) 66%,transparent 100%);opacity:0;pointer-events:none;will-change:transform;transition:opacity .7s}
.sig .fx-gt.on{opacity:1}
.sig .fx-ld{position:absolute;height:1px;background:linear-gradient(90deg,#b8873f,#d9b87a);transform-origin:0 50%;pointer-events:none;transition:opacity .5s 1.3s}
.sig .fx-ld.dm{opacity:.5}.sig .fx-ld.of{opacity:0!important}
.sig .fx-m{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;padding:0;border:0;border-radius:50%;background:#fffaf5;box-shadow:inset 0 0 0 1.25px #c9a063,0 0 0 4px rgba(255,255,255,.34),0 8px 18px -8px rgba(80,20,40,.5);font:italic 14px/34px var(--d);color:#7a2443;text-align:center;cursor:pointer;opacity:0;transform:scale(.6);transition:opacity .6s,transform .8s cubic-bezier(.2,.9,.2,1),box-shadow .4s}
.sig .fx.pl .fx-m{opacity:1;transform:none}.sig .fx.pl .fx-m.dm{opacity:.86}.sig .fx.pl .fx-m.ac{opacity:0;transform:scale(.6);pointer-events:none}
.sig .fx-m::after{content:"";position:absolute;inset:-6px;border-radius:50%}
.sig .fx-m:hover,.sig .fx-m:focus-visible{box-shadow:inset 0 0 0 1.75px #b8873f,0 0 0 5px rgba(255,255,255,.5),0 10px 24px -8px rgba(80,20,40,.55);outline:0}
.sig .fx-sd{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;opacity:0;will-change:transform,opacity;background:radial-gradient(circle closest-side,rgba(var(--fo,96,22,40),.42) 0 56%,rgba(var(--fo,96,22,40),.26) 72%,rgba(var(--fo,96,22,40),.09) 88%,transparent 100%)}
.sig .fx-ln{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;opacity:0;will-change:transform,opacity}
.sig .fx-gl{position:absolute;inset:var(--bw,18px);border-radius:50%;overflow:hidden;background:var(--f1,#fdf0ea)}
.sig .fx-gl canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.sig .fx-gl img{position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;will-change:transform}
.sig .fx-ln.im .fx-gl::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),inset 0 -20px 32px -14px rgba(var(--fo,96,22,40),.24),inset 0 18px 26px -16px rgba(255,255,255,.8)}
.sig .fx-bz{position:absolute;inset:0;width:100%;height:100%;display:block}
.sig .fx-eng{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .42s;animation:fxrot 90s linear infinite}@keyframes fxrot{to{transform:rotate(360deg)}}
.sig .fx-eng.on{opacity:1}
.sig .fx-pu{position:absolute;left:0;top:0;pointer-events:none}
.sig .fx-pu i{position:absolute;inset:-28%;border-radius:50%;border:2px solid rgba(226,194,134,.95);opacity:0;will-change:transform,opacity}
.sig .fx-pu.go i{animation:fxpu 1.7s cubic-bezier(.2,.7,.2,1)}@keyframes fxpu{0%{opacity:.9;transform:scale(.64)}100%{opacity:0;transform:scale(1)}}
.sig .fx-pl{position:absolute;left:0;top:0;display:flex;align-items:center;gap:8px;white-space:nowrap;padding:7px 14px 8px 8px;border-radius:99px;background:rgba(255,253,251,.96);box-shadow:0 0 0 1px rgba(201,160,99,.4),0 12px 26px -14px rgba(70,20,40,.45);font:italic 14.5px/1.15 var(--d);color:#3a0f20;pointer-events:none;opacity:0;will-change:transform,opacity}
@media(min-width:981px){.sig .fx-pl{display:none}}
.sig .fx-pl b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font:italic 10.5px/1 var(--d);color:#fff;background:linear-gradient(140deg,#d7b277,#a8763a)}
.sig .fx-hi{position:absolute;left:30px;bottom:24px;margin:0;font:500 11px/1.3 var(--s,'DM Sans');letter-spacing:.16em;text-transform:uppercase;color:rgba(122,36,67,.66);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .8s}
.sig .fx.pl .fx-hi{opacity:1}
@media(min-width:981px) and (max-width:1240px){.sig .fx-tabs{gap:10px}.sig .fx-tabs button{font-size:13.5px}}
@media(max-width:980px){
 .sig .fx-st{aspect-ratio:1/1.1;border-radius:0 0 36px 36px}
 .sig .fx-m{width:28px;height:28px;margin:-14px 0 0 -14px;font-size:12px;line-height:28px}
 .sig .fx-hi{left:50%;transform:translateX(-50%);bottom:12px;font-size:9px}
}
@media(prefers-reduced-motion:reduce){.sig .fx *{transition:none!important;animation:none!important}}
`;

  /* ── le verre de la loupe : la photo regardée à travers une lentille bombée (petite surface, une seule photo) ── */
  const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D P;uniform vec2 c;uniform float k,t,R;uniform vec3 B,E;
vec3 ph(vec2 u){vec4 a=texture(P,u,-.6);return (u.x<0.||u.y<0.||u.x>1.||u.y>1.)?B:a.rgb+B*(1.-a.a);}
void main(){float r=length(v);if(r>1.02){o=vec4(0.);return;}
 float f=1.+.2*r*r+.36*pow(r,7.),ca=.02*r*r*r;vec2 q=v*k*f;
 vec3 l=vec3(ph(c+q*(1.+ca)).r,ph(c+q).g,ph(c+q*(1.-ca)).b);
 vec2 e=vec2(.0004,0.);l+=clamp((ph(c+q)*4.-ph(c+q+e)-ph(c+q-e)-ph(c+q+e.yx)-ph(c+q-e.yx))*.4,-.08,.08)*(1.-smoothstep(.6,.85,r));
 l*=mix(vec3(1.),E,pow(smoothstep(.62,1.,r),2.));
 l+=vec3(1.,.95,.92)*.24*smoothstep(.84,.985,r)*(1.-smoothstep(.985,1.,r));
 float an=atan(v.y,v.x)+2.3-.3*sin(t*.37);an=mod(an+3.14159,6.28318)-3.14159;
 l=mix(l,vec3(1.),exp(-an*an/.2)*smoothstep(.80,.88,r)*(1.-smoothstep(.915,.96,r))*.72);
 vec2 s=(v-vec2(-.34,-.42))*vec2(1.,1.7);l=mix(l,vec3(1.),exp(-dot(s,s)/.03)*.16);
 s=(v-vec2(.32,.52))*vec2(1.,2.2);l+=vec3(1.,.9,.85)*exp(-dot(s,s)/.02)*.08;
 float a=1.-smoothstep(1.-1.5/R,1.,r);o=vec4(min(l,1.)*a,a);}`;
  function Glass(cv, B, E) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!window.__clk, powerPreference: 'high-performance' });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (window.__dbg) console.error(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['c', 'k', 't', 'R', 'B', 'E'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.uniform3fv(U.B, B); gl.uniform3fv(U.E, E);
    return {
      max: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      set(im) { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return gl.getError() === 0; },
      draw(x, y, k, t) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.c, x, y); gl.uniform1f(U.k, k); gl.uniform1f(U.t, t); gl.uniform1f(U.R, cv.width / 2); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    };
  }

  /* ── un fil d'or : dessiné une seule fois, en entier, hors écran ; puis dévoilé le long de son tracé. Aucun raccord possible. ── */
  const OR = [[122, 80, 32], [168, 118, 58], [201, 160, 99], [232, 203, 148], [255, 244, 214]];
  const teinte = x => { const a = Math.min(3, Math.max(0, x) | 0), f = Math.min(1, x - a); return `rgb(${OR[a].map((c, j) => Math.round(c + (OR[a + 1][j] - c) * f)).join()})`; };
  const TEINTES = Array.from({ length: 33 }, (_, i) => teinte(.55 + i / 32 * 2.05));
  function Fil(cv, om) {
    let P = [], n = 0, D = 1, ox = 0, oy = 0, lw = 2, done = 0, off = null; const g = cv.getContext('2d');
    const ligne = (c, a, b, d) => { c.beginPath(); for (let i = a; i <= b; i++) { const p = P[i % n]; c.lineTo(p[0] - ox + d, p[1] - oy + d); } };
    const repere = c => { c.setTransform(D, 0, 0, D, 0, 0); c.lineJoin = 'round'; c.lineCap = 'butt'; };
    return {
      size(pts, w, dpr) { /* pts en pixels de la scène, répartis tous les 2 px : courbe parfaitement lisse */
        const c = [0], m = pts.length; for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % m]; c.push(c[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
        const L = c[m]; n = Math.max(40, Math.round(L / 2)); P = []; let k = 0;
        for (let i = 0; i < n; i++) { const d = L * i / n; while (k < m - 1 && c[k + 1] < d) k++; const f = (d - c[k]) / ((c[k + 1] - c[k]) || 1), a = pts[k], b = pts[(k + 1) % m]; P.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0]); }
        /* la teinte suit l'orientation du fil, comme un jonc éclairé d'en haut à gauche */
        for (let i = 0; i < n; i++) { const a = P[(i - 4 + n) % n], b = P[(i + 4) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, x = (dx * .8 - dy * .6) / l; P[i][2] = Math.round((.12 + .88 * x * x) * 32); }
        lw = w; D = dpr; const pad = 6, X = P.map(p => p[0]), Y = P.map(p => p[1]); ox = Math.floor(Math.min(...X)) - pad; oy = Math.floor(Math.min(...Y)) - pad; const w2 = Math.ceil(Math.max(...X)) + pad - ox, h2 = Math.ceil(Math.max(...Y)) + pad - oy;
        cv.width = Math.round(w2 * D); cv.height = Math.round(h2 * D); cv.style.cssText = `left:${ox}px;top:${oy}px;width:${w2}px;height:${h2}px`;
        off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; const o = off.getContext('2d'); repere(o); repere(g);
        ligne(o, 0, n, lw * .55); o.closePath(); o.lineWidth = lw * 1.3; o.strokeStyle = om; o.stroke();
        o.lineWidth = lw; ligne(o, 0, n, 0); o.closePath(); o.strokeStyle = '#b98f50'; o.stroke();
        for (let i = 0; i < n;) { const t = P[i][2]; let j = i + 1; while (j < n && P[j][2] === t) j++; ligne(o, i, j + 1, 0); o.strokeStyle = TEINTES[t]; o.stroke(); i = j; }
        const d = done; done = 0; if (d) this.to(d); },
      to(f) { if (f <= done) return; done = f; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.restore(); const b = Math.min(n, Math.floor(f * n));
        if (f >= 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(off, 0, 0); g.restore(); off = null; return; } if (b < 2) return;
        ligne(g, 0, b, 0); g.lineWidth = lw * 5; g.strokeStyle = '#000'; g.stroke(); g.save(); g.globalCompositeOperation = 'source-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(off, 0, 0); g.restore(); },
      at(f) { f = (f % 1 + 1) % 1 * n; const i = f | 0, a = P[i % n], b = P[(i + 1) % n], u = f - i; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; },
      get done() { return done; },
    };
  }

  /* ── le panneau de droite, commun à tous les soins : nom, chiffre clé, sensation, étude, onglets ── */
  const style = () => { if (document.getElementById('fx-css')) return; const st = document.createElement('style'); st.id = 'fx-css'; st.textContent = CSS; document.head.appendChild(st); };
  const titres = root => { const h = root.querySelector('.h'), n = root.querySelector('.nt2'); return { title: h ? h.innerHTML : 'Une goutte. <em>Des actifs étudiés.</em>', note: n ? n.innerHTML : '' }; };
  const ORD = { '1er': '1st', '1re': '1st', '2e': '2nd', '3e': '3rd', '4e': '4th' }, chif = x => document.documentElement.lang === 'en' && ORD[x] || x;
  const panneau = (A, title, note) => `<div class="fx-tx"><p class="k">La formule</p><h2 class="h">${title}</h2>
<div class="fx-cs">${A.map(({ s, f }, k) => `<article class="fx-c" data-k="${k}" aria-hidden="true"><b class="fx-wm" aria-hidden="true">${two(k)}</b>
<p class="fx-hd r" style="--t:.05s"><b>${two(k)}</b><i></i><span>${esc(s.inci || s.tag)}</span></p>
<h3 class="fx-nm"><span>${esc(s.name)}</span></h3>
<div class="fx-fg r" style="--t:.32s"><b${f[0] === '✦' ? ' class="et"' : ''}>${esc(chif(f[0]))}</b><div><span>${esc(f[1])}</span><small>${esc(nb(f[2]))}</small></div></div>
<p class="fx-fe r" style="--t:.5s">${esc(s.feel)}</p>
<p class="fx-sh r" style="--t:.62s">${esc(nb(s.short || s.study || ''))}</p>
${s.ref ? `<p class="fx-ev r" style="--t:.74s"><span>${s.kind ? `<b>${esc(s.kind)}</b> · ` : ''}${esc(s.ref.label)}</span></p>` : ''}
</article>`).join('')}</div>
<div class="fx-tabs" role="tablist" aria-label="Les actifs">${A.map(({ s, f }, k) => `<button type="button" role="tab" data-k="${k}" aria-selected="false"><i></i><small>${two(k)}</small>${esc(s.bar || f[3] || s.name)}</button>`).join('')}</div>
${note ? `<p class="fx-nt">${note}</p>` : ''}</div>`;
  /* le chiffre clé se compte quand la fiche s'ouvre */
  function fiches(root, sc, opt) {
    const f = ((opt || {}).fx || {}).f || [], old = root && root.querySelector('.lt'); if (!old || !Array.isArray(sc) || !sc.length || f.length !== sc.length) return null;
    style(); const { title, note } = titres(root); root.classList.add('fx', 'fx-film'); root.style.setProperty('--fn', sc.length);
    const d = document.createElement('div'); d.innerHTML = panneau(sc.map((s, k) => ({ s, f: f[k] })), title, note); old.replaceWith(d.firstElementChild);
    const CA = [...root.querySelectorAll('.fx-c')], tabs = [...root.querySelectorAll('.fx-tabs button')], still = matchMedia('(prefers-reduced-motion:reduce)').matches; let cur = -1, raf = 0;
    const on = k => { if (k < 0) k = cur < 0 ? 0 : cur; if (k === cur) return; cur = k; CA.forEach((c, i) => { c.classList.toggle('on', i === k); c.setAttribute('aria-hidden', i === k ? 'false' : 'true'); });
      cancelAnimationFrame(raf); CA.forEach((c, i) => { c.querySelector('.fx-fg>b').textContent = chif(f[i][0]); }); if (still || !/^\d+$/.test(f[k][0])) return;
      const el = CA[k].querySelector('.fx-fg>b'), n = +f[k][0], t0 = (window.__clk ?? performance.now()) + 450; el.textContent = '0'; const go = () => { const p = cl(((window.__clk ?? performance.now()) - t0) / 1050); el.textContent = String(Math.round(eio(p) * n)); if (p < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go);
      setTimeout(() => { if (cur === k) { cancelAnimationFrame(raf); el.textContent = f[k][0]; } }, 2600); };
    new IntersectionObserver((E, o) => { if (E[0].isIntersecting) { o.disconnect(); root.classList.add('in'); on(-1); } }, { threshold: .18 }).observe(root);
    return { tabs, on };
  }

  /* ── la section ── */
  function mount(root, sc, opt) {
    opt = opt || {};
    const X = opt.fx || {}, C = X.c, f = X.f || []; if (!C || !root || !Array.isArray(sc) || !sc.length || C.A.length !== sc.length || f.length !== sc.length) return false;
    /* chaque actif du soin et son repère sur la photo (même ordre que sur la fiche) */
    const A = sc.map((s, k) => ({ s, c: C.A[k], f: f[k] })), th = C.th || ['#fffaf7', '#fdf0ea', '#f7dfd6', '#60162a'];
    const N = A.length, still = matchMedia('(prefers-reduced-motion:reduce)').matches, clk = () => (window.__clk ?? performance.now()) / 1000;
    style(); const { title, note } = titres(root);
    [['--f0', th[0]], ['--f1', th[1]], ['--f2', th[2]], ['--fo', rgb(th[3]).join()], ['--fl', `color-mix(in srgb,${th[1]} 55%,#fff)`], ['--fn', N]].forEach(([a, b]) => root.style.setProperty(a, b));
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const src = x => ['', '-m'].map((s, i) => `/${C.tex}-${i ? 1440 : 2048}.${x} ${i ? 1440 : 2048}w`).reverse().join(',');
    /* les fils d'or : le contour de la flaque, un anneau par bulle ou par goutte */
    const FIL = []; if (!A.some(({ c }) => c.path)) FIL.push({ k: -1, cnt: 1, lap: 9, dl: .1 });
    A.forEach(({ c }, k) => c.path ? FIL.push({ k, cnt: 1, lap: 9, dl: .1 }) : c.rings.forEach((r, j) => FIL.push({ k, r, j, u: Math.hypot(r[0] - c.lens[0], r[1] - c.lens[1]) < .09, lap: 5.5, dl: .55 + k * .16 + j * .12 })));
    root.classList.add('fx');
    root.innerHTML = `<div class="fx-w"><div class="fx-st" id="fxSt"><div class="fx-cam mv"><picture><source type="image/avif" srcset="${src('avif')}" sizes="100vw"><img class="fx-ph" src="/${C.tex}-1440.webp" srcset="${src('webp')}" sizes="100vw" alt="${esc(C.alt)}" decoding="async"></picture>
${FIL.map(f => `<canvas class="fx-or${f.cnt ? ' cnt' : ''}" aria-hidden="true"></canvas>`).join('')}${A.map(({ c }) => c.rings ? '<i class="fx-ld"></i>' : '').join('')}${FIL.map(() => '<i class="fx-gt"></i>').join('')}
${A.map(({ s, c }, k) => `<button type="button" class="fx-m" data-k="${k}" style="left:${c.mk[0] * 100}%;top:${c.mk[1] * 100}%;transition-delay:${(.5 + k * .14).toFixed(2)}s" aria-label="${esc(s.name)}">${two(k)}</button>`).join('')}
<div class="fx-pu"><i></i></div><i class="fx-sd"></i><div class="fx-ln"><div class="fx-gl"></div><canvas class="fx-bz"></canvas><canvas class="fx-eng"></canvas></div><p class="fx-pl"><b></b><span></span></p></div>
<p class="fx-hi">${fine ? 'Survolez la texture, la loupe vous suit' : 'Touchez un numéro pour l\u2019explorer'}</p></div>
${panneau(A, title, note)}</div>`;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
    const st = $('#fxSt'), CAM = $('.fx-cam'), img = $('.fx-ph'), OC = $$('.fx-or'), GT = $$('.fx-gt'), LD = $$('.fx-ld'), MK = $$('.fx-m'), LN = $('.fx-ln'), SD = $('.fx-sd'), GLS = $('.fx-gl'), BZ = $('.fx-bz'), ENG = $('.fx-eng'), PU = $('.fx-pu'), PL = $('.fx-pl'), CA = $$('.fx-c'), TB = $$('.fx-tabs button'), TBi = TB.map(b => b.querySelector('i'));
    FIL.forEach((f, i) => { f.cv = OC[i]; f.gt = GT[i]; f.w = Fil(OC[i], `rgba(${rgb(th[3]).join()},.15)`); }); const LDk = A.map((a, k) => k).filter(k => A[k].c.rings);
    const mobile = () => innerWidth < 981;
    /* ── état ── */
    let W = 1, H = 1, S = 1, X0 = 0, Y0 = 0, R = 100, BW = 19, dpr = 1, z0 = 2, t0 = 0, last = 0, vis = 0, cur = -1, ph = 'open', tp = 0, hold = 0, hov = null, lift = 0, cnt = null, or0 = 0, glass = null, big = null, gcv = null, gim = null, anim = null, busy = 0, ready = 0, vu = 0, att = 0, want = -1;
    const lens = { x: .5, y: .5, w: 0, g: 2, vx: 0, vy: 0, vw: 0, vg: 0 }, waves = [];
    /* ressort exact (même trajectoire quelle que soit la cadence d'affichage) */
    const spr = (o, a, g, k, dt) => { const d = o[a] - g, b = o['v' + a] + k * d, e = Math.exp(-k * dt); o[a] = g + (d + b * dt) * e; o['v' + a] = (b - k * (d + b * dt)) * e; };
    /* le contour de la photo, lissé en courbe */
    const CNT = (() => { const p = C.path, m = p.length, o = []; for (let i = 0; i < m; i++) { const a = p[(i - 1 + m) % m], b = p[i], c = p[(i + 1) % m], d = p[(i + 2) % m]; for (let j = 0; j < 8; j++) { const u = j / 8, u2 = u * u, u3 = u2 * u; o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } } return o; })();
    /* ── mise en place : tout est calé en pixels entiers sur la photo ── */
    const size = () => { const r = st.getBoundingClientRect(), m = mobile(); W = r.width || 1; H = r.height || 1; dpr = Math.min(3, Math.max(1, devicePixelRatio || 1)); const b = C.box;
      S = Math.round(Math.min(W * (m ? .95 : .93) / (b[2] - b[0]), H * (m ? .88 : .9) / (b[3] - b[1])));
      X0 = Math.round(W / 2 - (b[0] + b[2]) / 2 * S); Y0 = Math.round(H / 2 - (b[1] + b[3]) / 2 * S - (m ? 5 : 4));
      CAM.style.width = CAM.style.height = S + 'px'; CAM.style.left = X0 + 'px'; CAM.style.top = Y0 + 'px';
      img.sizes = S + 'px'; if (img.previousElementSibling) img.previousElementSibling.sizes = S + 'px';
      R = Math.round(m ? Math.max(56, Math.min(W, H) * .18) : Math.max(100, Math.min(W, H) * .16)); BW = m ? 13 : 19;
      z0 = Math.max(1.7, Math.min(2.6, Math.max(W, H * .9) / (S * C.macro[2])));
      FIL.forEach(f => { const q = f.cnt ? CNT.map(p => [p[0] * S, p[1] * S]) : Array.from({ length: 180 }, (_, i) => { const a = i / 180 * 6.28318 - 1.9 + f.k * .7; return [(f.r[0] + Math.cos(a) * f.r[2]) * S, (f.r[1] + Math.sin(a) * f.r[2]) * S]; }); f.w.size(q, f.cnt ? (m ? 1.7 : 2.3) : (m ? 1.4 : 1.9), dpr); });
      LDk.forEach((k, i) => { const c = A[k].c, r0 = c.rings[0], dx = c.mk[0] - r0[0], dy = c.mk[1] - r0[1], l = Math.hypot(dx, dy), a = r0[2] * S + 1, len = Math.max(0, l * S - a - (m ? 14 : 17)); LD[i].style.cssText = `left:${(r0[0] + dx / l * r0[2]) * S}px;top:${(r0[1] + dy / l * r0[2]) * S - .5}px;width:${len}px;transform:rotate(${Math.atan2(dy, dx)}rad);opacity:${or0 ? '' : 0}`; });
      const T = R + BW; for (const e of [LN, PU]) { e.style.width = e.style.height = 2 * T + 'px'; e.style.margin = `${-T}px 0 0 ${-T}px`; } SD.style.width = SD.style.height = 2.5 * T + 'px'; SD.style.margin = `${-1.25 * T}px 0 0 ${-1.25 * T}px`; LN.style.setProperty('--bw', BW + 'px');
      if (gcv) { const q = Math.round(2 * R * Math.min(3, dpr * 1.05)); if (gcv.width !== q) gcv.width = gcv.height = q; } monture(); engK = -2; };
    /* la monture : or brossé et graduations, dessinés une fois */
    const monture = () => { const T = R + BW, D = Math.min(3, Math.max(2, dpr * 1.1)), g = BZ.getContext('2d'); BZ.width = BZ.height = Math.round(2 * T * D); g.setTransform(D, 0, 0, D, T * D, T * D);
      const rr = R + BW / 2, K = 240, stp = [[0, 0], [.05, 2], [.11, 4], [.16, 3], [.28, .5], [.4, 1.2], [.49, 3.6], [.55, 2], [.66, .3], [.78, 1.4], [.88, 3.8], [.95, .6], [1, 0]];
      const tone = u => { let i = 0; while (i < stp.length - 2 && stp[i + 1][0] < u) i++; const f = (u - stp[i][0]) / (stp[i + 1][0] - stp[i][0]); return teinte(stp[i][1] + (stp[i + 1][1] - stp[i][1]) * f * f * (3 - 2 * f)); };
      g.lineWidth = BW; for (let i = 0; i < K; i++) { const a = i / K * 6.28318 + 2; g.beginPath(); g.arc(0, 0, rr, a, a + 6.28318 / K + .006); g.strokeStyle = tone(i / K); g.stroke(); }
      const ring = (r, w, c) => { g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
      g.lineWidth = .7; g.strokeStyle = 'rgba(70,40,12,.42)'; for (let i = 0; i < 96; i++) { const a = i / 96 * 6.28318, l = i % 8 ? 2.2 : 4.4, x = Math.cos(a), y = Math.sin(a); g.beginPath(); g.moveTo(x * (R + .8), y * (R + .8)); g.lineTo(x * (R + .8 + l), y * (R + .8 + l)); g.stroke(); }
      ring(R + .4, .9, 'rgba(60,34,10,.55)'); ring(R + BW - 1, 1, 'rgba(255,246,222,.75)'); ring(R + BW - .35, .6, 'rgba(90,55,18,.5)'); };
    /* le nom et le rôle de l'actif, gravés lettre à lettre dans l'or ; la bague tourne lentement */
    let engK = -2; const engrave = k => { if (k === engK || k < 0) return; engK = k; const T = R + BW, D = Math.min(3, Math.max(2, dpr * 1.25)), g = ENG.getContext('2d'), fs = BW * .46, rr = R + BW / 2 - fs * .36, Cf = 6.283185 * rr; ENG.width = ENG.height = Math.round(2 * T * D); g.setTransform(D, 0, 0, D, T * D, T * D);
      g.font = `700 ${fs}px "DM Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      const one = `${A[k].s.name}  •  ${A[k].s.tag || ''}  •  `.toUpperCase(), wd = s => [...s].reduce((a, c) => a + g.measureText(c).width + fs * .2, 0), n = Math.max(1, Math.round(Cf / wd(one))), tx = [...one.repeat(n)], ex = (Cf - tx.reduce((a, c) => a + g.measureText(c).width, 0)) / tx.length;
      let a = -Math.PI / 2; for (const ch of tx) { const w = (g.measureText(ch).width + ex) / rr; g.save(); g.rotate(a + w / 2 + Math.PI / 2); g.fillStyle = 'rgba(255,246,222,.6)'; g.fillText(ch, 0, -rr + .7); g.fillStyle = ch === '•' ? '#8a5d27' : 'rgba(74,42,12,.85)'; g.fillText(ch, 0, -rr); g.restore(); a += w; } };
    /* ── l'actif à l'écran : sa fiche, son onglet, son or ── */
    const prog = (i, v) => { if (TBi[i]._v !== v) { TBi[i]._v = v; TBi[i].style.transform = `scaleX(${v})`; } };
    const compte = (k, t) => { if (cnt) cnt.el.textContent = String(cnt.n); const el = CA[k].querySelector('.fx-fg>b'), n = /^\d+$/.test(A[k].f[0]) ? +A[k].f[0] : 0; cnt = n && !still ? { el, n, t: t + .5, v: -1 } : null; if (cnt) el.textContent = '0'; };
    const card = (k, t) => { if (!CA[k].classList.contains('on')) compte(k, t); CA.forEach((c, i) => { const on = i === k; c.classList.toggle('on', on); c.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      TB.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-selected', i === k ? 'true' : 'false'); }); };
    let plw = 0, engT = 0; const mes = () => { plw = mobile() ? PL.offsetWidth || 150 : 0; };
    const focus = (k, t) => {
      FIL.forEach(f => { const ac = f.k === k; f.cv.classList.toggle('dm', k >= 0 && !ac); f.cv.classList.toggle('of', ac && !!f.u); f.on = k < 0 ? !!f.cnt || !!f.r && f.r[2] > .08 : ac && !f.u; });
      LDk.forEach((q, i) => { LD[i].classList.toggle('of', q === k); LD[i].classList.toggle('dm', k >= 0 && q !== k); if (k >= 0) LD[i].style.transitionDelay = '0s'; });
      MK.forEach((m, i) => { m.classList.toggle('ac', i === k); m.classList.toggle('dm', k >= 0 && i !== k); if (or0) m.style.transitionDelay = '0s'; });
      if (k >= 0) { PL.firstChild.textContent = two(k); PL.lastChild.textContent = A[k].s.name; mes(); if (!still) waves.push(t + .85);
        clearTimeout(engT); if (engK !== k) { const f = () => { engrave(k); ENG.classList.add('on'); }; if (ENG.classList.contains('on') && !still) { ENG.classList.remove('on'); engT = setTimeout(f, 430); } else f(); } } };
    /* ── le film : macro sur les bulles, recul jusqu'à la texture entière, l'or se dessine, puis un plan par actif ── */
    const D = { open: 4.2, draw: 2.3, a: 7.2, all: 3.2 };
    const gold = t => { if (or0) return; or0 = t; root.classList.add('pl'); LD.forEach(e => { e.style.opacity = ''; }); FIL.forEach(f => { f.on = !!f.cnt || !!f.r && f.r[2] > .08; }); };
    const go = (p, t, k) => { ph = p; tp = t;
      if (p === 'a') { cur = k; card(k, t); focus(k, t); TB.forEach((b, i) => prog(i, i < k ? 1 : 0)); }
      else { cur = -1; focus(-1, t); if (p !== 'open') card(0, t); if (p === 'all') TB.forEach((b, i) => prog(i, 0)); if (p !== 'open') gold(t); } };
    /* un actif demandé pendant l'ouverture s'affiche aussitôt ; la loupe le rejoint dès que la caméra est posée */
    const next = t => { const w = want; if (ph === 'open') { calme(); if (w < 0) { go('draw', t); return; } } if (ph !== 'a') { want = -1; go('a', t, Math.max(0, w)); if (w >= 0) hold = t + 14; } else if (cur < N - 1) go('a', t, cur + 1); else go('all', t); };
    /* le recul de la caméra : une seule transformation, confiée au compositeur du navigateur (fluide même si la page charge) */
    const zoom = u => { const q = cl((u - .16) / .84), s = q * q * q * (q * (q * 6 - 15) + 10); return Math.pow(z0, 1 - (.07 * (2 * u - u * u) + .93 * s)); };
    const cale = z => { const a = (z - 1) / (z0 - 1); return `translate(${((W / 2 - X0 - z0 * S * C.macro[0]) * a).toFixed(3)}px,${((H / 2 - Y0 - z0 * S * C.macro[1]) * a).toFixed(3)}px) scale(${z.toFixed(5)})`; };
    const ouvre = () => { const K = 84, ks = [], ko = []; for (let i = 0; i <= K; i++) { const u = i / K, z = zoom(u); ks.push({ offset: u, transform: cale(z) }); ko.push({ offset: u, opacity: ss(1.16, 1.42, z) }); }
      const o = { duration: D.open * 1000, fill: 'both', easing: 'linear' }; big.className = 'fx-mac'; big.alt = ''; big.style.width = big.style.height = z0 * S + 'px'; big.style.transform = `scale(${1 / z0})`; CAM.insertBefore(big, OC[0]); anim = [CAM.animate(ks, o), big.animate(ko, o)]; };
    const calme = () => { if (anim) { anim.forEach(a => a.cancel()); anim = null; } if (big && big.parentNode === CAM) big.remove(); CAM.classList.remove('mv'); };
    const pulse = () => { PU.classList.remove('go'); void PU.offsetWidth; PU.classList.add('go'); };
    const step = (t, dt) => {
      const u = (t - tp) / D[ph];
      if (ph === 'open' && u > .84) gold(t);
      if (ph === 'a' && !hov) prog(cur, hold ? 1 : Math.round(Math.min(1, u) * 1000) / 1000);
      if (u >= 1 && !(hold && ph === 'a') && !hov) next(t);
      if (hold && t > hold) { hold = 0; tp = Math.max(tp, t - D.a); }
      /* l'or se dessine, une fois */
      if (or0) for (const f of FIL) if (f.w.done < 1) f.w.to(still ? 1 : eio((t - or0 - f.dl) / (f.cnt ? 2 : 1.3)));
      /* la loupe : elle se soulève quand elle voyage, se repose en arrivant ; toujours entière dans le cadre */
      const la = ph === 'a' && cur >= 0; let tg = hov || (la ? A[cur].c.lens : null);
      if (tg) { const T = R + BW + 6, b = mobile() && !hov ? 24 : 0; tg = [Math.max((T - X0) / S, Math.min((W - T - X0) / S, tg[0])), Math.max((T - Y0) / S, Math.min((H - T - b - Y0) / S, tg[1])), tg[2]];
        if (lens.w < .02) { lens.x = tg[0]; lens.y = tg[1] + (hov ? 0 : .03); lens.g = 1.5; lens.vx = lens.vy = lens.vg = 0; } const k = hov ? 9 : 3.1; spr(lens, 'x', tg[0], k, dt); spr(lens, 'y', tg[1], k, dt); spr(lens, 'g', tg[2] || 2.2, 3.1, dt); }
      spr(lens, 'w', tg ? 1 : 0, tg ? 4.2 : 6, dt); lens.w = cl(lens.w);
      lift += (cl(Math.hypot(lens.vx, lens.vy) * S / 700) - lift) * (1 - Math.exp(-dt * 6));
      if (waves.length && t >= waves[0]) { waves.length = 0; if (!hov) pulse(); } };
    /* ── affichage : uniquement des transform et des opacity ── */
    const paint = t => {
      const a = t - t0, k = (.62 + .38 * ss(0, 1, lens.w)) * (1 + .045 * lift), lx = lens.x * S, ly = lens.y * S, T = R + BW, op = ss(0, .8, lens.w);
      LN.style.transform = `translate3d(${lx.toFixed(2)}px,${ly.toFixed(2)}px,0) scale(${k.toFixed(4)})`; LN.style.opacity = op.toFixed(3);
      SD.style.transform = `translate3d(${(lx + T * .05).toFixed(2)}px,${(ly + T * (.13 + .16 * lift)).toFixed(2)}px,0) scale(${(k * (.92 + .1 * lift)).toFixed(4)})`; SD.style.opacity = (op * (.8 - .3 * lift)).toFixed(3);
      if (op > 0) { PU.style.transform = `translate3d(${lx.toFixed(2)}px,${ly.toFixed(2)}px,0)`;
        if (glass) glass.draw(lens.x, lens.y, R / S / lens.g, a); else if (gim) { const s = lens.g; gim.style.transform = `translate3d(${(R - lens.x * S * s).toFixed(2)}px,${(R - lens.y * S * s).toFixed(2)}px,0) scale(${s.toFixed(4)})`; } }
      if (plw) { const up = Y0 + ly + T + 46 > H - 38, px = Math.max(12 - X0, Math.min(W - plw - 12 - X0, lx - plw / 2)); PL.style.transform = `translate3d(${px.toFixed(1)}px,${(up ? ly - T - 44 : ly + T + 12).toFixed(1)}px,0)`; PL.style.opacity = hov ? 0 : ss(.55, 1, lens.w).toFixed(3); }
      /* une étincelle parcourt l'or */
      for (const f of FIL) { const on = !still && f.w.done >= 1 && f.on; if (on !== f._on) { f._on = on; f.gt.classList.toggle('on', on); } if (on || f._w > t) { if (on) f._w = t + .8; const p = f.w.at(a / f.lap + f.k * .3 + (f.j || 0) * .45); f.gt.style.transform = `translate3d(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px,0)`; } }
      if (cnt) { const p = cl((t - cnt.t) / 1.05), v = Math.round(eio(p) * cnt.n); if (p > 0 && v !== cnt.v) { cnt.v = v; cnt.el.textContent = String(v); } if (p >= 1) cnt = null; } };
    const fr = () => { busy = 0; if (!vis || !t0) return; const t = clk(), dt = Math.min(.05, last ? t - last : .016); last = t; step(t, dt); paint(t); if (window.__clk === undefined) { busy = 1; requestAnimationFrame(fr); } };
    const run = () => { if (!busy) { busy = 1; last = 0; requestAnimationFrame(fr); } };
    window.__frameFX = fr;
    /* la photo est prête : on n'attend sa version 4K qu'un instant ; si la connexion est lente, la texture s'affiche sans l'ouverture en macro */
    const start = () => { if (t0 || !vis) return; if (!vu) vu = performance.now(); root.classList.add('in'); if (!ready) return; if (!still && !(big && big._ok)) { const r = 1300 - (performance.now() - vu); if (r > 0) { clearTimeout(att); att = setTimeout(start, r + 20); return; } }
      t0 = clk(); size(); root.classList.add('im');
      if (still) { calme(); gold(t0); lens.w = 1;[lens.x, lens.y, lens.g] = A[0].c.lens; go('a', t0, 0); hold = 1e9; }
      else if (big && big._ok && CAM.animate) { go('open', t0); card(0, t0); ouvre(); } else { calme(); go('draw', t0); }
      mes(); run(); };
    /* clics, survol, numéros */
    const jump = k => { const t = clk(); if (!t0) { want = k; return; } if (ph === 'open') { want = k; card(k, t); return; } hov = null; if (k !== cur || ph !== 'a') go('a', t, k); mes(); hold = still ? 1e9 : t + 14; TB.forEach((b, i) => prog(i, i <= k ? 1 : 0)); };
    TB.forEach((b, k) => b.onclick = () => jump(k)); MK.forEach((m, k) => { m.onclick = () => jump(k); });
    if (fine && !still) { let rc = null; const rect = () => rc = st.getBoundingClientRect(); st.addEventListener('pointerenter', rect); addEventListener('scroll', () => { rc = null; }, { passive: true });
      st.addEventListener('pointermove', e => { if (!t0 || ph === 'open') return; const m = e.target.closest && e.target.closest('.fx-m'); if (m) { hov = null; const k = +m.dataset.k; if (cur !== k || ph !== 'a') jump(k); return; } const r = rc || rect(); hov = [(e.clientX - r.left - X0) / S, (e.clientY - r.top - Y0) / S, 2.3]; }, { passive: true });
      st.addEventListener('pointerleave', () => { if (hov) { hov = null; tp = clk() - (ph === 'a' ? D.a * .35 : 0); } }); }
    /* ── chargement : la photo, puis sa version 4K (ouverture et loupe), décodées avant d'apparaître ── */
    let asked = 0; const dec = i => i.decode ? i.decode().catch(() => { }) : Promise.resolve();
    const load = () => { if (asked) return; asked = 1; size();
      const f = document.fonts && document.fonts.load ? document.fonts.load('700 12px "DM Sans"').catch(() => { }) : 0;
      const p1 = (img.complete && img.naturalWidth ? Promise.resolve() : new Promise(o => { img.onload = img.onerror = o; })).then(() => dec(img));
      p1.then(() => { ready = 1; const x = /\.avif/.test(img.currentSrc) ? 'avif' : 'webp', need = S * dpr * Math.max(z0, 2.4), sv = (navigator.connection || {}).saveData, b = new Image(); start(); b.decoding = 'async';
        b.onload = () => dec(b).then(() => { b._ok = 1; big = b; verre(b); start(); }); b.onerror = () => verre(img); b.src = `/${C.tex}-${need > 2950 && innerWidth > 700 && !sv ? 4096 : 2880}.${x}`; });
      setTimeout(() => { ready = 1; start(); }, 7000); if (f) f.then(() => { const k = engK; engK = -2; engrave(k); }); };
    const verre = im => { let cv = document.createElement('canvas'), g = null; try { g = Glass(cv, rgb(th[1]).map(v => v / 255), rgb(th[2]).map((v, j) => Math.min(1, .6 * (.35 * v / 255 + .65 * (.25 + .75 * rgb(th[3])[j] / 255) + .28) + .37))); if (g && (im.naturalWidth > g.max || !g.set(im))) g = null; } catch (e) { g = null; }
      const plat = () => { glass = null; if (gcv) gcv.remove(); gcv = null; gim = new Image(); gim.src = im.currentSrc || im.src; gim.alt = ''; gim.style.width = gim.style.height = S + 'px'; GLS.appendChild(gim); LN.classList.add('im'); };
      if (!g) { plat(); return; } gcv = cv; cv.width = cv.height = Math.round(2 * R * Math.min(3, dpr * 1.05)); GLS.appendChild(cv); glass = g; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); plat(); }); };
    /* fenêtre redimensionnée, téléphone tourné : tout se recale sur la photo, d'un coup */
    let pa = 0, rw = 0, rh = 0, rt = 0; const rs = () => { const r = st.getBoundingClientRect(); if (Math.abs(r.width - rw) < 1 && Math.abs(r.height - rh) < 1) return; rw = r.width; rh = r.height; if (!asked) return; if (t0 && ph === 'open' && anim) { calme(); go('draw', clk()); } const k = engK; size(); if (gim) gim.style.width = gim.style.height = S + 'px'; if (k >= 0) engrave(k); mes(); };
    const rq = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(rs); }; addEventListener('resize', rq); if (window.ResizeObserver) new ResizeObserver(rq).observe(st);
    if (window.__dbg) window.__fxS = () => ({ W, H, S, X0, Y0, R, dpr, z0, ph, cur, lens: { ...lens }, glass: !!glass, big: big && big.naturalWidth, src: img.currentSrc, fil: FIL.map(f => f.w.done) });
    new IntersectionObserver((E, o) => { if (E[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '1400px 0px' }).observe(root);
    new IntersectionObserver(E => { const e = E[E.length - 1], y = e.isIntersecting && (t0 || e.intersectionRatio > .58 || e.intersectionRect.height > innerHeight * .58);
      if (y && !vis) { vis = 1; if (t0) { const q = clk() - pa; if (pa) { tp += q; if (or0) or0 += FIL.every(f => f.w.done >= 1) ? 0 : q; if (hold && hold < 1e9) hold += q; } if (anim) anim.forEach(x => x.play()); run(); } else start(); }
      else if (!e.isIntersecting && vis) { vis = 0; pa = clk(); if (anim) anim.forEach(x => x.pause()); } }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(root);
    return true;
  }
  mount.fiches = fiches; window.OnaeFormule = mount;
})();
