/* Onaé — « Les résultats » : cadrans d'orfèvrerie. Un anneau de verre se remplit d'or liquide jusqu'au vrai pourcentage du test d'usage.
   OnaeJauges([{cv: canvas, v: 93, n: élément du chiffre}], {teinte: '#rrggbb'}) -> true, ou false si l'appareil n'a pas WebGL (la page affiche alors un anneau SVG). */
(function () {
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform float t,f,px,sp,go,br;uniform vec2 li;uniform vec3 te;
const float PI=3.14159265,R=.700,W=.088;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h1(i),h1(i+vec2(1,0)),q.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),q.x),q.y);}
vec4 sur(vec4 a,vec3 c,float k){k=clamp(k,0.,1.);return vec4(mix(a.rgb,c*1.,k)*1.,a.a+(1.-a.a)*k);}
/* couleur prémultipliée posée au-dessus */
vec4 ov(vec4 b,vec3 c,float a){a=clamp(a,0.,1.);return vec4(c*a+b.rgb*(1.-a),a+b.a*(1.-a));}
vec4 lu(vec4 b,vec3 c,float a){a=clamp(a,0.,1.);return vec4(b.rgb+(1.-b.rgb)*c*a,b.a+(1.-b.a)*a*.55);}
vec3 orf(float x){/* or poli : ciel, horizon, sol */vec3 a=vec3(.42,.26,.15),b=vec3(.86,.62,.33),c=vec3(1.,.90,.68),d=vec3(1.,.985,.94);x=clamp(x,0.,1.);return x<.35?mix(a,b,x/.35):x<.7?mix(b,c,(x-.35)/.35):mix(c,d,(x-.7)/.3);}
void main(){vec2 p=v*1.16;p.y=-p.y;float r=length(p),an=atan(p.x,-p.y);float th=fract(an/(2.*PI)+1.);vec2 e=p/max(r,1e-4);vec3 L=normalize(vec3(-.55+li.x*.7,-.70+li.y*.7,.62));float aa=px*1.2;vec4 o=vec4(0.);
 /* ombre portée et lumière dorée qui traverse le verre */
 {vec2 q=p-vec2(.030,.075)+li*.03;float d=abs(length(q)-R)/W;float s=exp(-d*d*.55)*.26+exp(-max(0.,length(q)-.80)*max(0.,length(q)-.80)*26.)*step(.80,length(q))*.10;o=ov(o,vec3(.36,.16,.20),s*go);
  float tq=fract(atan(q.x,-q.y)/(2.*PI)+1.),on=smoothstep(f+.01,f-.02,tq);vec2 q2=q-vec2(.020,.050);float dc=abs(length(q2)-R)/W;o=lu(o,vec3(1.,.70,.34),exp(-dc*dc*1.3)*.34*on*go);}
 /* cadran : nacre guillochée */
 float D=.585;if(r<D+aa){float a=smoothstep(D+aa,D-aa,r);float ph=r*118.+5.5*sin(an*24.+r*9.),ph2=r*118.-5.5*sin(an*24.-r*9.);float k=smoothstep(.20,.42,r)*(1.-smoothstep(.50,.515,r));vec2 gr=e*(cos(ph)+cos(ph2))*.5*k+vec2(-e.y,e.x)*(cos(ph)-cos(ph2))*.5*k;vec3 N=normalize(vec3(gr*.22,1.));float sh=dot(N,L);
  float an2=an+t*.045+li.x*1.8,so=pow(.5+.5*cos(an2*2.-1.2),2.);float na=.5+.25*sin(p.x*4.1+1.7*sin(p.y*3.3+t*.06)+li.x*2.)+.25*sin(p.y*5.2+1.3*sin(p.x*4.4)-li.y*2.);vec3 ir=.5+.5*cos(6.283*(na*.9+vec3(.02,.30,.58)));
  vec3 c=mix(vec3(.992,.972,.958),te,.05+.10*smoothstep(.15,.6,r));c=mix(c,c*(.955+.09*ir),.42);c*=.835+.255*sh;c+=vec3(1.,.97,.93)*(pow(max(0.,sh),14.)*.16*so*k+.035*so);c=mix(c,vec3(1.,.994,.986),smoothstep(.43,.16,r)*.86);
  c*=1.-.24*smoothstep(D-.075,D,r)*(.45+.55*dot(e,L.xy));c+=.05*smoothstep(D-.05,D,r)*max(0.,dot(e,-L.xy));o=ov(o,c,a*go);
  float fi=smoothstep(.0022+aa*.6,.0022-aa*.6,abs(r-.520));o=ov(o,orf(.45+.4*dot(e,L.xy)),fi*.75*go);}
 /* deux joncs d'or qui sertissent le tube */
 for(int i=0;i<2;i++){float rr=i==0?.599:.803,w=i==0?.0100:.0125;float d=(r-rr)/w;if(abs(d)<1.+aa/w){float nz=sqrt(max(0.,1.-d*d));vec3 N=vec3(e*d,nz);float x=dot(N,L)*.5+.5;x=x*.85+.26*cos(an*2.+.9+li.x*2.)+.16*cos(an*5.-1.+li.y*2.)-.06;o=ov(o,orf(x),smoothstep(1.+aa/w,1.-aa/w,abs(d))*go);}}
 /* graduations : elles s'allument au passage de l'or */
 {float k=th*100.,m=abs(fract(k+.5)-.5)/100.*2.*PI*r,id=floor(k+.5),big=step(mod(id,10.),.5),r0=.842,r1=mix(.868,.892,big);float a=smoothstep(.0030+aa*.5,.0030-aa*.5,m-(big*.0012))*smoothstep(r0-aa,r0+aa,r)*smoothstep(r1+aa,r1-aa,r);float on=step(id/100.,f+.0001)*step(.0005,f);float hot=exp(-pow((id/100.-f)*22.,2.))*on*sp;o=ov(o,mix(vec3(.80,.70,.66),orf(.45+.35*dot(e,L.xy)),on)+hot*.3,a*mix(.55,1.,on)*go);}
 /* tube de verre et or liquide */
 float d=(r-R)/W;if(abs(d)<1.+aa/W){float ad=abs(d),nz=sqrt(max(0.,1.-min(1.,d*d)));vec3 N=vec3(e*d,nz);float cov=smoothstep(1.+aa/W,1.-aa/W,ad);float gl=dot(N,L);
  vec3 vi=mix(vec3(.985,.965,.95),te,.10);vec3 g=vi*(.80+.22*nz);g*=1.-.34*smoothstep(.62,1.,ad)*(.55+.45*dot(e*sign(d),-L.xy));g+=.10*smoothstep(.35,.8,d*dot(e,-L.xy)*1.6);o=ov(o,g,cov*mix(.52,.96,smoothstep(.45,1.,ad))*go);
  /* l'or : rayon intérieur, ménisque arrondi, remous */
  float wi=.80,di=d/wi;float al=(th-f)*2.*PI*R/(W*wi);float tw=th;float me=0.;if(f<.9995){float bo=al+ (1.-sqrt(max(0.,1.-di*di)))*.85 + .10*sin(di*3.+t*3.)*sp;me=smoothstep(aa/W*1.4,-aa/W*1.4,bo);if(th>.985&&f<.9)me=0.;/* départ arrondi */float a0=-th*2.*PI*R/(W*wi)+(1.-sqrt(max(0.,1.-di*di)))*.9;me*=smoothstep(aa/W*1.4,-aa/W*1.4,a0);}else me=1.;
  float li2=smoothstep(1.+aa/W,1.-aa/W,abs(di))*me*step(.0008,f);
  if(li2>0.){float nzi=sqrt(max(0.,1.-di*di));vec3 Ni=vec3(e*di,nzi);float k=clamp(th/max(f,.001),0.,1.);vec3 dp=mix(vec3(.42,.07,.17),mix(vec3(.60,.27,.24),vec3(.70,.45,.22),smoothstep(.28,.72,k)),smoothstep(0.,.42,k)),md=mix(vec3(.74,.28,.38),mix(vec3(.89,.62,.54),vec3(.95,.78,.52),smoothstep(.28,.72,k)),smoothstep(0.,.42,k)),cl=mix(vec3(1.,.74,.74),vec3(1.,.95,.80),smoothstep(0.,.6,k));
   float X=th*2.*PI*R/W,T=t*(.45+3.2*sp);float w1=sin(X*.62-T*.9+di*2.1),w2=sin(X*1.37-T*1.3-di*2.7+w1*1.4),w3=sin(X*2.6-T*1.9+di*4.6+w2*1.7);float fl=.5+.5*sin(di*5.2+1.8*w1+1.1*w2+.6*w3);fl=smoothstep(.35,1.,fl);
   vec3 c=mix(dp,md,.18+.82*pow(nzi,1.3));c=mix(c,cl,fl*.42*nzi);float lg=dot(Ni,normalize(vec3(-L.xy,.50)));c+=cl*pow(max(0.,lg),3.5)*.50*(.30+.70*(1.-nzi*nzi));/* lumière rassemblée au fond du verre */
   /* paillettes en suspension */vec2 u=vec2(X*4.5-t*(.5+3.*sp),d*4.5);vec2 iu=floor(u),fu=fract(u)-.5;float rn=h1(iu),tk=pow(.5+.5*sin(t*(1.5+rn*3.)+rn*40.),6.);vec2 of=(vec2(h1(iu+7.),h1(iu+19.))-.5)*.55;c+=vec3(1.,.96,.82)*smoothstep(.17,.02,length(fu-of))*step(.62,rn)*(.12+.95*tk)*nzi;
   /* bulles */for(int i=0;i<7;i++){float fi=float(i),b=fract(h1(vec2(fi,3.))+t*(.018+.010*fi*.3)*(1.+3.*sp))*f*.96;vec2 q3=vec2((th-b)*2.*PI*R,(d*W)-(h1(vec2(fi,9.))-.5)*W*.9);float br=.009+.010*h1(vec2(fi,5.)),l=length(q3)/br;if(l<1.){float z=sqrt(1.-l*l);c=mix(c,c*1.12+.10,.7)*(1.-.35*smoothstep(.72,1.,l));vec2 w3=q3.x*vec2(-e.y,e.x)+q3.y*e;c+=vec3(1.,.97,.88)*pow(max(0.,dot(vec3(w3/br,z),L)),14.)*.9;}}
   c*=1.-.30*smoothstep(.70,1.,abs(di));float hd=exp(-max(0.,(f-th))*2.*PI*R/W*.55);c=mix(c,vec3(1.,.97,.86),hd*(.24+.45*sp+.35*br));o=ov(o,c,li2*go);}
  /* reflets du verre, par-dessus */
  float s1=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),70.),s2=pow(max(0.,dot(N,normalize(vec3(-L.x*.9,-L.y*.9,.75)))),26.);float ba=smoothstep(.50,.56,gl*.6+nz*.4)*smoothstep(.30,.55,-d*dot(e,-L.xy)+.02);o=lu(o,vec3(1.),(s1*.95+s2*.22)*cov*go);
  float ln=smoothstep(.07,.0,abs(d+.46))*(.18+.62*pow(max(0.,dot(e,L.xy)*1.05),2.));o=lu(o,vec3(1.,.99,.97),ln*cov*go);o=lu(o,vec3(1.,.98,.94),smoothstep(.05,.0,abs(d-.70))*.28*cov*go);}
 /* perle de lumière en tête, puis éclat final */
 if(f>.0008){float a=f*2.*PI;vec2 c=vec2(sin(a),-cos(a))*R,q=p-c;float l=length(q);float i=.35+.65*sp+br;o=lu(o,vec3(1.,.90,.64),exp(-l*l*58.)*.70*i*go);o=lu(o,vec3(1.,.98,.92),exp(-l*l*900.)*i*go);float k=.55+.45*br;float st=exp(-abs(q.x)*(150.))*exp(-abs(q.y)*(13.-6.*br))+exp(-abs(q.y)*150.)*exp(-abs(q.x)*(13.-6.*br));o=lu(o,vec3(1.,.97,.88),st*(sp*.45+br)*go);}
 {/* onde de lumière quand la valeur est atteinte */float w=1.-br;float rr=R+.34*w;float g=exp(-pow((r-rr)/(.012+.05*w),2.))*br*step(.001,br)*step(br,.999);o=lu(o,vec3(1.,.90,.70),g*.55*go);}
 gl_FragColor=o;}`;
  const ease = x => 1 - Math.pow(1 - x, 3.2);
  window.OnaeJauges = function (L, opt = {}) {
    const g0 = document.createElement('canvas'), g = g0.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) return false;
    const P = g.createProgram(); for (const [y, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(y); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) { window.__jgErr = g.getShaderInfoLog(h); return false; } g.attachShader(P, h); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return false; g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    const U = {}; 't f px sp go br li te'.split(' ').forEach(k => U[k] = g.getUniformLocation(P, k)); const te = [1, 3, 5].map(k => parseInt((opt.teinte || '#f3d9d2').substr(k, 2), 16) / 255);
    let S = 0, q = 1, mort = 0; g0.addEventListener('webglcontextlost', e => { e.preventDefault(); mort = 1; });
    const taille = () => { const w = L[0].cv.getBoundingClientRect().width || 300; S = Math.max(160, Math.min(opt.solo ? 1200 : 900, Math.round(w * Math.min(2.5, devicePixelRatio || 1) * q))); if (g0.width !== S) { g0.width = g0.height = S; L.forEach(j => { j.cv.width = j.cv.height = S; }); } }; taille();
    const DU = 2.6, clk = () => (window.__clk ?? performance.now()) / 1000, still = matchMedia('(prefers-reduced-motion:reduce)').matches || window.__still, T0 = clk();
    L.forEach((j, i) => { j.x = j.cv.getContext('2d'); j.t0 = -1; j.li = [0, 0]; j.lg = [0, 0]; j.dl = i * .42; j.k = -1; const b = j.cv.parentNode; b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); j.lg = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; }, { passive: true }); b.addEventListener('pointerleave', () => { j.lg = [0, 0]; }); });
    const peint = (j, t, fini) => {
      let f = 0, sp = 0, go = 0, br = 0; if (fini) { f = j.v / 100; go = 1; } else if (j.t0 >= 0) { const s = t - j.t0 - j.dl; go = Math.max(0, Math.min(1, s / .7)); const u = Math.max(0, Math.min(1, (s - .35) / DU)); f = j.v / 100 * ease(u); if (u >= 1) f += .006 * Math.sin((s - .35 - DU) * 5) * Math.exp(-(s - .35 - DU) * 2.2); sp = u > 0 && u < 1 ? Math.pow(1 - u, 1.4) : 0; const b = s - .35 - DU * .86; br = b > 0 && b < 1.5 ? 1 - b / 1.5 : 0; br *= br; }
      const n = Math.round(Math.min(1, f / (j.v / 100)) * j.v); if (j.n && n !== j.k) { j.k = n; j.n.textContent = n; }
      for (let i = 0; i < 2; i++) j.li[i] += (j.lg[i] - j.li[i]) * .08; const a = fini ? 0 : t * .5;
      g.viewport(0, 0, S, S); g.uniform1f(U.t, fini ? 3 : t - T0); g.uniform1f(U.f, Math.min(1, f)); g.uniform1f(U.px, 2.32 / S); g.uniform1f(U.sp, sp); g.uniform1f(U.go, go); g.uniform1f(U.br, br); g.uniform2f(U.li, j.li[0] * .55 + .16 * Math.sin(a), j.li[1] * .55 + .12 * Math.cos(a * .8)); g.uniform3f(U.te, ...te); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); j.x.clearRect(0, 0, S, S); j.x.drawImage(g0, 0, 0); };
    if (still) { L.forEach(j => { peint(j, 0, 1); j.cv.parentNode.classList.add('on'); }); return true; }
    let vis = 0, dern = 0, lent = 0, nb = 0, der2 = 0;
    const boucle = () => { if (mort) return; if (!vis) return; const p = performance.now(); if (window.__clk === undefined && p - dern < 15 && dern) return requestAnimationFrame(boucle); const t = clk(); if (window.__clk === undefined && dern) { lent = lent * .9 + Math.min(120, p - dern) * .1; if (++nb > 30 && lent > 34 && q > .55) { q *= .8; nb = 0; lent = 16; taille(); } } dern = p; L.forEach(j => { if (j.t0 >= 0 && j.v2) { const repos = t - j.t0 - j.dl > DU + 2.4; if (!(repos && der2 & 1 && L.length > 1 && innerWidth < 981)) peint(j, t); } }); der2++; if (window.__clk === undefined) requestAnimationFrame(boucle); };
    window.__frameJG = () => { vis = 1; boucle(); };
    const io = new IntersectionObserver(E => { E.forEach(e => { const j = L.find(j => j.cv.parentNode === e.target); j.v2 = e.isIntersecting; if (e.isIntersecting && e.intersectionRatio > .35 && j.t0 < 0) { j.t0 = clk(); if (innerWidth < 981) j.dl = L.length > 1 && j === L[1] ? .5 : .1; j.cv.parentNode.classList.add('on'); } }); const v = L.some(j => j.v2 && j.t0 >= 0) ? 1 : 0; if (v && !vis) { vis = 1; dern = 0; requestAnimationFrame(boucle); } else if (!v) vis = 0; }, { threshold: [0, .2, .4, .6] }); L.forEach(j => io.observe(j.cv.parentNode)); addEventListener('resize', () => { taille(); });
    return true;
  };
})();
