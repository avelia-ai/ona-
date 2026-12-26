/* Onaé — « La formule » : les photos de la maison, filmées en direct par la carte graphique, à la définition de l'écran. Rien n'est redessiné.
   Photo de texture : la goutte photographiée tombe, se pose, tremble, puis la caméra l'explore de très près.
   Photo de scène : la profondeur de l'image permet à la caméra de bouger vraiment ; flammes, feuillages et brume reprennent vie.
   OnaeFilm(canvas) -> {load(n, photo), draw(état), gl} ou null. Une unité de cadrage = la largeur de la photo. */
(function () {
  const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const SLOT = `
uniform sampler2D P#,A#;uniform vec4 c#,f#,va#[4],vb#[4];uniform vec3 La#,Lb#,h#[3];uniform vec2 co#[3];uniform float as#,tx#,ti#;
/* photo + flou de mise au point (rayon b, en largeur de photo) */
vec3 S#(vec2 u,float b){if(b<.0008)return texture(P#,u,-.6).rgb;float l=log2(max(1.,b*f#.w*.60));vec3 c=textureLod(P#,u,l).rgb*.6;float w=.6;for(int i=1;i<12;i++){float k=float(i),r=b*sqrt(k/11.),a=k*2.39996;c+=textureLod(P#,u+r*vec2(cos(a),sin(a)*as#),l).rgb;w+=1.;}return c/w;}
/* idem pour une scène : un objet net ne bave pas sur le fond flou */
vec3 Z#(vec2 u,float b,float d){if(b<.0008)return texture(P#,u,-.6).rgb;float l=max(0.,log2(max(1.,b*f#.w*.60))-.3);vec3 c=textureLod(P#,u,l).rgb*.5;float w=.5;for(int i=1;i<16;i++){float k=float(i),r=b*sqrt(k/15.),a=k*2.39996;vec2 q=u+r*vec2(cos(a),sin(a)*as#);float e=smoothstep(.13,.03,texture(A#,q).r-d)+.004;c+=textureLod(P#,q,l).rgb*e;w+=e;}return c/w;}
vec3 shot#(vec2 s){
 float ca=cos(c#.w),sa=sin(c#.w),wp=1.-s.y*ti#;vec2 g=mat2(ca,sa,-sa,ca)*(s/(c#.z*wp));vec2 u=c#.xy+g*vec2(1.,as#);
 if(tx#<.5){/* ── scène ── */
  vec2 q=par*vec2(1.,as#);float d=texture(A#,u).r;for(int i=0;i<4;i++)d=texture(A#,u+q*(d-f#.x)).r;u+=q*(d-f#.x);
  for(int i=0;i<4;i++)if(vb#[i].x==2.){vec2 e=(u-va#[i].xy)/va#[i].zw;float w=exp(-dot(e,e)*1.3);u+=w*vec2(sin(t*1.05+u.y*8.+u.x*5.)+.4*sin(t*2.3+u.y*19.),.7*cos(t*.83+u.x*7.))*.0019;}
   else if(vb#[i].x==1.){vec2 e=(u-va#[i].xy)*vec2(1.,1./as#)/va#[i].z;float w=exp(-dot(e,e)*3.);u.x+=w*sin(t*7.+u.y*70.)*.0011*(.6+.4*sin(t*3.1));}
  vec3 c=Z#(u,f#.z+f#.y*max(0.,abs(d-f#.x)-.09),d+f#.z*30.);
  for(int i=0;i<4;i++)if(vb#[i].x==3.){/* la brume avance : les pixels de la brume photographiée glissent en boucle */
    vec2 e=(u-va#[i].xy)/va#[i].zw;float w=exp(-dot(e,e)*1.5);if(w>.01){vec2 dir=vb#[i].yz*va#[i].z*.75;float a=fract(t*.42),b=fract(t*.42+.5);vec2 n=vec2(sin(u.y*60.+t*2.),cos(u.x*50.-t*1.7))*.002;
     vec3 x=textureLod(P#,u-dir*(a-.5)+n,1.5).rgb,y=textureLod(P#,u-dir*(b-.5)-n,1.5).rgb;vec3 m=mix(x,y,abs(2.*a-1.));c=mix(c,max(c*.94,m),w);c+=w*w*vec3(.055,.06,.068)*(.6+.4*sin(t*2.6+u.x*22.));}}
   else if(vb#[i].x==1.){vec2 e=(u-va#[i].xy)*vec2(1.,1./as#)/va#[i].z;float r=dot(e,e),fl=.5+.28*sin(t*5.3)+.22*sin(t*9.7+1.3)+.18*sin(t*2.1);c+=c*vec3(1.,.72,.42)*(exp(-r*2.2)*.20+exp(-r*.32)*.085)*fl;}
  float sb=sun(s*1.05+vec2(0.,.2)-(d-.5)*.10);c*=mix(vec3(.915,.90,.895),vec3(1.012,1.008,1.),sb);return c;}
 /* ── texture : la photo sur son fond blanc, éclairée par une lumière douce ── */
 vec3 L=mix(La#,Lb#,smoothstep(.05,1.05,length(s-vec2(-.20,-.26))));float sb=sun(s);L*=mix(vec3(.952,.936,.932),vec3(1.),sb);
 float dz=abs(s.y*ti#)*1.5+max(0.,length(s*vec2(.8,1.))-.30)*.55*step(.01,ti#);float bl=f#.z+f#.y*dz*dz*.075/c#.z*2.;vec3 p=vec3(1.);
 if(h#[0].x>0.||h#[1].x>0.||h#[2].x>0.||h#[0].y!=1.||h#[1].y!=1.||h#[2].y!=1.){
  for(int k=0;k<3;k++){float H=h#[k].x;if(H>=1.||co#[k].x<0.)continue;vec2 ci=co#[k];float z=(1.+2.6*H*H+.35*H)*h#[k].y,al=smoothstep(1.,.72,H);
   vec2 y=ci+(u-ci)/z;y+=vec2(sin(y.y*9.+t*8.)+.5*sin(y.y*16.-t*6.),cos(y.x*8.5+t*7.)+.5*cos(y.x*14.+t*6.))*.0042*h#[k].z;
   y+=vec2(sin(y.y*6.+t*.55),cos(y.x*6.5+t*.47))*.0011*texture(A#,clamp(y,0.,1.)).g;
   vec2 o=ci+(u-ci-vec2(.10,.15)*H)/(z*.97);float ins=step(abs(o.x-.5),.5)*step(abs(o.y-.5),.5);if(H>.002&&abs(texture(A#,clamp(o,0.,1.)).b*3.1875-float(k))<.5)p*=1.-textureLod(A#,o,2.5+2.6*H).r*ins*.17*al*smoothstep(0.,.10,H)*(1.05-.75*Lb#*Lb#);
   if(abs(y.x-.5)<.5&&abs(y.y-.5)<.5&&abs(texture(A#,y).b*3.1875-float(k))<.5)p*=mix(vec3(1.),S#(y,bl+.045*H*H),al);}
  return p*L;}
 vec4 a=texture(A#,u);float m=smoothstep(.3,.9,a.r);u+=vec2(sin(u.y*6.+t*.55),cos(u.x*6.5+t*.47))*.0011*a.g;vec2 n=vec2(0.);float cr=0.;
 for(int i=0;i<4;i++){float g1=rp[i].z;if(g1<0.||g1>3.)continue;vec2 e=u-rp[i].xy;float l=length(e)+1e-4,fr=g1*.42;float k=rp[i].w*exp(-g1*1.7)*exp(-l*2.2)*smoothstep(fr+.06,fr-.07,l)*smoothstep(0.,.07,l);n+=e/l*cos(l*46.-g1*15.)*k;}
 u+=n*m*.011;p=S#(u,bl);if(abs(u.x-.5)>.5||abs(u.y-.5)>.5)p=vec3(1.);
 p*=1.+dot(n,vec2(-.6,-.8))*m*.16;return min(p,1.)*L;}
`;
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 rs,par;uniform float t,mx;uniform vec4 rp[4],la,lw;uniform vec3 ld;uniform vec2 ce;
float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* soleil de fin de journée : de larges bandes de lumière, très douces, qui glissent */
float sun(vec2 s){float a=.62;vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*s;float x=r.x*4.4+.5*sin(r.y*1.6)+t*.16;float b=smoothstep(-.75,.55,sin(x))*.72+.28*smoothstep(-.5,.8,sin(x*2.3+1.7+.7*sin(r.y*2.1)));return b;}
${SLOT.replace(/#/g, '0')}${SLOT.replace(/#/g, '1')}
/* reseau de lumiere au fond de l'eau */
float cau(vec2 p){float v=1.;vec2 q=p*6.5;for(int i=0;i<3;i++){float k=float(i);q=mat2(.80,.60,-.60,.80)*q+.75*sin(q.yx*1.35+vec2(t*.9+k,-t*.7+k*2.));v=min(v,abs(sin(q.x)+sin(q.y))*.5);}return pow(1.-v,9.);}
void main(){vec2 s=v*vec2(1.,-1.)*rs*.5/min(rs.x,rs.y),s0=s;if(lw.z!=0.){vec2 e=s-lw.xy;s-=e*lw.z*exp(-dot(e,e)/(lw.w*lw.w));}vec3 c;if(mx<=.001)c=shot0(s);else if(mx>=.999)c=shot1(s);else c=mix(shot0(s),shot1(s),mx);
 if(la.x>0.)c*=mix(vec3(1.),ld,la.x*(.26+.74*smoothstep(.12,.82,length(s0-ce))));
 if(la.y>0.)c*=1.+la.y*(cau(s0)*1.9-.32);
 if(la.z>0.){vec2 sc=s0-ce;float l=length(sc),a=atan(sc.y,sc.x),r=.5+.5*sin(a*9.+t*.5+2.*sin(a*3.-t*.3));r*=.55+.45*sin(a*23.-t*.8);c=1.-(1.-c)*(1.-clamp(la.z*vec3(1.,.80,.50)*(r*.42*smoothstep(.03,.16,l)*exp(-l*1.5)+.30*exp(-l*4.)),0.,1.));}
 c*=1.+la.w;
 c+=(hz(gl_FragCoord.xy+fract(t)*61.)-.5)*.010;o=vec4(c,1.);}`;
  const hx = s => [1, 3, 5].map(k => parseInt(s.substr(k, 2), 16) / 255);
  window.OnaeFilm = function (cv, opt) {
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!(opt && opt.keep) }); if (!g) return null;
    const P = g.createProgram(), U = {}, ph = [];
    try { for (const [ty, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(ty); g.shaderSource(h, src); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw g.getShaderInfoLog(h); g.attachShader(P, h); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw g.getProgramInfoLog(P); } catch (e) { window.__mtErr = String(e); return null; }
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    'rs par t mx rp la lw ld ce'.split(' ').concat(...[0, 1].map(i => 'P A c f va vb La Lb h co as tx ti'.split(' ').map(k => k + i))).forEach(k => U[k] = g.getUniformLocation(P, k));
    g.uniform1i(U.P0, 0); g.uniform1i(U.A0, 1); g.uniform1i(U.P1, 2); g.uniform1i(U.A1, 3);
    const an = g.getExtension('EXT_texture_filter_anisotropic');
    const tex = (im, fine) => { const T = g.createTexture(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, T); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, g.UNSIGNED_BYTE, im); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); an && fine && g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return T; };
    const get = u => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = u; });
    const slot = (n, s) => {
      const q = ph[s.i], k = q.q, va = new Float32Array(16), vb = new Float32Array(16), co = new Float32Array(6).fill(-1), h = new Float32Array(9); g.activeTexture(g.TEXTURE0 + n * 2); g.bindTexture(g.TEXTURE_2D, q.P); g.activeTexture(g.TEXTURE1 + n * 2); g.bindTexture(g.TEXTURE_2D, q.A);
      (k.v || []).slice(0, 4).forEach((e, i) => { va.set(e[0] === 'f' ? [e[1], e[2], e[3], 0] : e.slice(1, 5), i * 4); vb.set(e[0] === 'f' ? [1, 0, 0, 0] : e[0] === 'l' ? [2, 0, 0, 0] : [3, e[5], e[6], 0], i * 4); });
      (k.co || []).forEach((e, i) => co.set(e, i * 2)); for (let i = 0; i < 3; i++) h.set(s.h && s.h[i] || [0, 1, 0], i * 3);
      g.uniform4f(U['c' + n], ...s.cam); g.uniform4f(U['f' + n], s.fd, s.fo, s.bl, q.w); g.uniform4fv(U['va' + n], va); g.uniform4fv(U['vb' + n], vb); g.uniform2fv(U['co' + n], co); g.uniform3fv(U['h' + n], h); g.uniform1f(U['as' + n], k.r); g.uniform1f(U['tx' + n], k.k === 't' ? 1 : 0); g.uniform1f(U['ti' + n], s.til || 0); g.uniform3f(U['La' + n], ...hx(k.a || '#ffffff')); g.uniform3f(U['Lb' + n], ...hx(k.c || '#ffffff'));
    };
    let CA = null, erC = 0; const calque = () => { if (!CA && !erC) try { CA = window.OnaeActifs && OnaeActifs.calque(g); } catch (e) { erC = 1; window.__mtErr = String(e); } return CA; };
    const quadF = g.createVertexArray(), qb = g.getParameter(g.ARRAY_BUFFER_BINDING); g.bindVertexArray(quadF); g.bindBuffer(g.ARRAY_BUFFER, qb); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    const rp = new Float32Array(16);
    return { gl: g, has: i => !!ph[i],
      load: (i, q, src, aux) => Promise.all([get(src), get(aux)]).then(([a, b]) => { ph[i] = { q, P: tex(a, 1), A: tex(b), w: a.naturalWidth }; }),
      pret: () => !!calque(),
      /* s.ge = [{k, u, a, c}] : geste(s) d'actif joués devant la photo */
      draw(s) {
        if (g.isContextLost() || !ph[s.a.i]) return; const R = s.ge && s.ge.length && calque(), m0 = Math.min(cv.width, cv.height), B = R ? OnaeActifs.scene(s.ge, cv.width / m0, cv.height / m0, s.ox, s.oy) : null, L = B ? B.L : { dim: 0, dc: [1, 1, 1], caus: 0, ray: 0, up: 0 }, tx = ph[s.a.i].q.k === 't', su = tx || !!ph[s.a.i].q.pl;
        if (B) R.cible(cv.width, cv.height); else g.bindFramebuffer(g.FRAMEBUFFER, null);
        g.disable(g.BLEND); g.useProgram(P); g.bindVertexArray(quadF); g.viewport(0, 0, cv.width, cv.height); g.uniform2f(U.rs, cv.width, cv.height); g.uniform2f(U.par, ...s.par); g.uniform1f(U.t, s.t);
        g.uniform4f(U.la, L.dim, L.caus * (tx ? 1 : .55), L.ray, L.up); g.uniform3f(U.ld, ...L.dc); g.uniform2f(U.ce, ...(L.ce || [0, 0])); g.uniform4f(U.lw, ...(tx && L.sw || [0, 0, 0, 1]));
        rp.fill(-1); (s.rip || []).forEach((r, i) => rp.set(r, i * 4)); g.uniform4fv(U.rp, rp); slot(0, s.a); const m = s.b && ph[s.b.i] ? s.mx : 0; g.uniform1f(U.mx, m); slot(1, m ? s.b : s.a); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        if (B) R.rendu(B, su, 0, s.t);
      } };
  };
})();
