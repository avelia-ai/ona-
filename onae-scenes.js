/* Section « Face au burn-out cutané » des fiches produits : une matière abîmée, l'or, puis la matière réparée.
   Chaque soin a sa scène (avant, après, couleurs) dans signature.json. OnaeScene(canvas, scene) -> fonction de dessin, ou null sans WebGL. */
(function(){
const BASE=`precision highp float;varying vec2 v;uniform vec2 rs;uniform float t,R,z,fin,gx;uniform vec2 src;uniform vec3 pt;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float sm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float rg(float x){return 1.-abs(2.*x-1.);}
vec3 lit(vec3 n,vec3 a,vec3 s,float pw,float k){vec3 L=normalize(vec3(-.40,-.66,.70));float df=max(0.,dot(n,L)),sp=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),pw);return a*(.30+1.05*df)+s*sp*k;}
`;
const VO=`vec3 vo(vec2 x){vec2 n=floor(x),f=fract(x),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.18+.64*h2(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+.18+.64*h2(n+g)-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(max(e,0.),h2(n+mg));}
vec2 vr(vec2 x){vec2 n=floor(x),f=fract(x),mr=vec2(0.);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.18+.64*h2(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;}}return mr;}
`;
const HX=`vec4 hx(vec2 p){vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,.8660254))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-vec2(.5,.8660254)-c.zw*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy):vec4(h.zw,c.zw+.5);}
float hd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
`;
const SO=`float fold(vec2 s){vec2 a=vec2(sm(s*.9+vec2(t*.050,1.7)),sm(s*.9+vec2(5.2,-t*.042)));float b=dot(s,vec2(.62,1.))*2.1+a.x*4.6+a.y*2.2;return .5+.34*sin(b)+.16*sin(b*1.9+a.y*5.+1.3);}
vec3 fn(vec2 s,float k){float e=.012,f=fold(s);return normalize(vec3(-(fold(s+vec2(e,0))-f)/e*k,-(fold(s+vec2(0,e))-f)/e*k,1.));}
`;
/* ── matières abîmées : B(q, w, sh, g, cr, gw) -> couleur ; cr = là où l'or coule, gw = son halo ── */
const AV={
/* étoffe froissée */
froisse:[VO,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 u=q*1.25+(w-.5)*.9+vec2(4.,9.),u2=u*2.3+7.,u3=u*5.1+2.;vec3 a=vo(u),b=vo(u2);vec2 ma=vr(u),mb=vr(u2),mc=vr(u3);
float l=.44+dot(ma,normalize(a.yz-.5))*.42*(.6+a.y*.8)+dot(mb,normalize(b.yz-.5))*.26+dot(mc,vec2(.6,.8))*.10+(a.z-.5)*.16;l*=.42+.80*sh;float e1=1.-smoothstep(.0,.022,a.x),e2=1.-smoothstep(.0,.026,b.x/1.4);l+=(e1*.20+e2*.09)*sh;cr=max(e1*.95,e2*.5);gw=exp(-a.x*20.);return mix(V0,V1,clamp(l,0.,1.));}`],
/* sable ridé par le vent */
dune:['',`float dn(vec2 q){float w=sm(q*.9+3.)*2.6+sm(q*2.1)*1.0+no(q*6.)*.10;float y=dot(q,vec2(.30,1.))*7.+w*2.2;float f=fract(y);return (f<.72?f/.72:(1.-f)/.28)*(.65+.5*sm(q*1.7+8.));}
vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){float e=.010,h=dn(q),hx_=(dn(q+vec2(e,0))-h)/e,hy=(dn(q+vec2(0,e))-h)/e;vec3 n=normalize(vec3(-hx_*.12,-hy*.12,1.));
float l=.16+.62*max(0.,dot(n,normalize(vec3(-.35,-.75,.45))))*(.35+.85*sh)+.09*(h1(floor(q*330.))-.5);cr=smoothstep(.80,1.,h)*.85;gw=smoothstep(.3,1.,h)*.6;return mix(V0,V1,clamp(l,0.,1.));}`],
/* brume grise */
fumee:['',`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 a=vec2(fb(q*1.1+vec2(t*.05,0.)),fb(q*1.1+vec2(4.,-t*.04)));float f=fb(q*1.5+a*2.4+vec2(-t*.06,2.));float r=pow(rg(fb(q*1.2+a*3.1+9.)),7.);
float l=.10+.95*f*f*(.5+.8*sh)+r*.16;cr=r*.62;gw=r*.5;return mix(V0,V1,clamp(l,0.,1.));}`],
/* métal terni */
patine:['',`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){float n=fb(q*1.9+w*1.6),n2=fb(q*5.+3.);float br=no(vec2(q.x*4.+q.y*1.2,q.y*150.))*.6+no(vec2(q.x*9.,q.y*330.))*.4;
float ox=smoothstep(.36,.62,n+.22*(n2-.5));float l=.30+.42*sh+.20*(br-.5)-.42*ox+.18*(n2-.5);float pit=smoothstep(.70,.78,no(q*46.));l-=pit*.10;
vec3 c=mix(V0,V1,clamp(l,0.,1.));c=mix(c,c*vec3(.72,.80,.78),ox*.6);float e=1.-smoothstep(.0,.035,abs(n+.22*(n2-.5)-.49));cr=e*.8+smoothstep(.72,.8,br)*.25;gw=e*.8;return c;}`],
/* taches d'encre */
encre:['',`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){float n=fb(q*1.55+w*1.5+5.)+.10*fb(q*7.);float b=smoothstep(.555,.60,n),hal=smoothstep(.40,.60,n);float n3=fb(q*3.6+20.);float b2=smoothstep(.66,.69,n3);
float ring=1.-smoothstep(.0,.030,abs(n-.575));float l=.40+.46*sh+.10*(fb(q*8.)-.5);l*=1.-.30*hal-.42*b-.45*b2*(1.-b);l-=ring*.15;cr=max(ring,(1.-smoothstep(.0,.02,abs(n3-.675)))*.8);gw=ring*.8+hal*.2;return mix(V0,V1,clamp(l,0.,1.));}`],
/* pierre brute */
pierre:[VO,`float ph(vec2 q){float a=fb(q*3.2),b=fb(q*11.+4.);return a*.80+b*.30+fb(q*31.)*.07;}
vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){float e=.006,h=ph(q);vec3 n=normalize(vec3(-(ph(q+vec2(e,0))-h)/e*.13,-(ph(q+vec2(0,e))-h)/e*.13,1.));float l=.10+.72*max(0.,dot(n,normalize(vec3(-.5,-.7,.45))))*(.35+.85*sh)+.25*(h-.5);
vec3 a=vo(q*1.15+(w-.5)*1.5+2.);float o=.006+.012*no(q*5.);float c1=1.-smoothstep(o*.3,o,a.x);cr=c1;gw=exp(-a.x*20.);return mix(V0,V1,clamp(l,0.,1.))*(1.-.75*c1);}`],
/* barrière disjointe : alvéoles décalées */
alveoles:[HX,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 u=q*4.6+(w-.5)*.9;vec4 c=hx(u);float r=h1(c.zw*7.3+3.),r2=h1(c.zw*3.1+9.);vec2 o=(vec2(r,r2)-.5)*.17;float d=hd(c.xy-o);float ed=.455-.075*r2;
float in_=1.-smoothstep(ed-.012,ed,d);float miss=step(.90,r);float l=.20+.50*sh+.30*(r-.5)+dot(c.xy-o,vec2(-.5,-.7))*(.25+.5*r2)+.12*(fb(q*7.)-.5);float bev=smoothstep(ed-.06,ed-.01,d)*in_;l+=bev*dot(normalize(c.xy-o+1e-4),vec2(-.45,-.7))*.30;
l*=in_*(1.-miss*.82);cr=(1.-in_)*(1.-smoothstep(.47,.52,d)*.3);gw=smoothstep(.30,.5,d)*.55;return mix(V0*.45,V1,clamp(l,0.,1.));}`],
/* braise : la peau qui s'échauffe */
braise:[VO,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 u=q*2.0+(w-.5)*1.0;vec3 a=vo(u);float ht=smoothstep(.30,.72,fb(q*1.3+vec2(t*.05,3.)))*(.75+.25*sin(t*1.3+q.x*3.));float o=.010+.030*ht*no(q*6.);
float l=.12+.34*sh+.16*(a.y-.5)+.30*(fb(q*7.)-.5);vec3 c=mix(V0,V1,clamp(l,0.,1.));float k=1.-smoothstep(o*.2,o+.012,a.x),gl=exp(-a.x*(13.-7.*ht))*ht;c=mix(c,vec3(1.,.42,.22),k*ht*.95)+vec3(.62,.10,.07)*gl*.75;c*=1.-.6*k*(1.-ht);cr=k;gw=exp(-a.x*18.);return c;}`],
/* feuille fanée, nervures à sec */
feuille:[VO,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 u=q+(w-.5)*.16;float c_=.94,s_=.34;u=vec2(u.x*c_+u.y*s_-1.25,-u.x*s_+u.y*c_);float sd=sign(u.x),x=abs(u.x);float y=u.y*2.5-x*1.5-x*x*.5*(1.);float f=abs(fract(y+(sd>0.?.5:0.))-.5);
float mr=1.-smoothstep(.010,.024,x),sv=(1.-smoothstep(.012,.040,f/2.5*1.8))*smoothstep(2.6,.2,x);vec3 a=vo(q*7.5+w);float tv=(1.-smoothstep(.0,.05,a.x))*.45;
float l=.17+.46*sh+.10*(a.y-.5)+.34*(fb(q*3.)-.5)+(f-.25)*.75-tv*.42;float sp=smoothstep(.60,.72,fb(q*2.4+11.));l-=sp*.22;l+=max(mr,sv*.9)*.34;cr=max(max(mr,sv*.9),tv);gw=max(mr,sv);return mix(V0,V1,clamp(l,0.,1.));}`],
/* vitre embuée, givre */
givre:[VO,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){float f=fb(q*1.4+w);vec2 u=q*2.2+(w-.5)*1.6;vec2 m=vr(u);float an=atan(m.y,m.x),r=length(m);float nd=pow(rg(fract(an*3.8197+r*1.5)),9.)*smoothstep(.75,.05,r);float nd2=pow(rg(no(vec2(an*20.,r*7.))),5.)*smoothstep(.8,.1,r);
float l=.20+.42*sh+.28*(f-.5)+nd*.30+nd2*.20+.07*(h1(floor(q*260.))-.5);cr=clamp(nd*1.1+nd2*.35,0.,1.);gw=nd*.7;return mix(V0,V1,clamp(l,0.,1.));}`],
/* mer agitée */
houle:['',`float wh(vec2 q){float s=0.,a=.5;vec2 d=vec2(.8,.6);for(int i=0;i<4;i++){float f=no(q*2.2+d*t*.55);s+=a*(1.-abs(2.*f-1.));q=mat2(1.5,1.1,-1.1,1.5)*q;a*=.48;}return s;}
vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 u=vec2(q.x*.8,q.y*1.7);float e=.012,h=wh(u);vec3 n=normalize(vec3(-(wh(u+vec2(e,0))-h)/e*.20,-(wh(u+vec2(0,e))-h)/e*.20,1.));vec3 L=normalize(vec3(-.4,-.7,.5));
float l=.10+.42*max(0.,dot(n,L))*(.4+.8*sh)+.40*pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),10.)*sh+.35*(h-.6);cr=smoothstep(.70,.86,h)*.9;gw=smoothstep(.5,.85,h)*.6;return mix(V0,V1,clamp(l,0.,1.));}`],
/* nuit : l'éclipse derrière le soin */
nuit:['',`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 o=src/z-vec2(0.,.42);float d=length(q-o);float cl=fb(q*1.3+w*1.4+vec2(t*.03,0.));float l=.10+.62*cl*cl*(.4+.8*sh);float co=exp(-abs(d-.66)*9.)*(.55+.6*fb(normalize(q-o+1e-4)*1.7+vec2(5.,t*.10+3.)));
vec3 c=mix(V0,V1,clamp(l,0.,1.));float dk=1.-smoothstep(.62,.67,d);c=mix(c,V0*.35,dk)+V1*co*.55;float st=step(.9965,h1(floor(q*95.)))*step(.67,d);c+=st*.45;float f=pow(rg(fb(q*1.2+w*2.4)),8.);cr=max(exp(-pow((d-.66)/.012,2.)),f*.55*step(.66,d));gw=exp(-abs(d-.66)*12.);return c;}`],
/* terre assoiffée */
terre:[VO,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec2 u=q*1.55+(w-.5)*.95+3.;vec3 a=vo(u),b=vo(u*2.9+5.);float o=.020+.030*no(q*3.);float c1=1.-smoothstep(o*.55,o,a.x),c2=(1.-smoothstep(.004,.016,b.x/2.9))*.7*step(.35,no(q*2.));
float curl=smoothstep(.16,.02,a.x-o);float l=.20+.46*sh+.20*(a.y-.5)+curl*.24*sh+.30*(fb(q*9.)-.5)+.08*(h1(floor(q*220.))-.5);cr=max(c1,c2*.7);gw=exp(-max(0.,a.x-o)*18.);return mix(V0,V1,clamp(l,0.,1.))*(1.-.80*c1-.45*c2);}`],
/* cuir sec */
cuir:[VO,`vec3 B(vec2 q,vec2 w,float sh,float g,out float cr,out float gw){vec3 a=vo(q*vec2(6.2,8.4)+(w-.5)*3.);float fo=fb(q*vec2(1.1,2.2)+w*1.5);float cr1=pow(rg(fo),16.);float dome=smoothstep(.0,.22,a.x);float l=.16+.42*sh*dome+.20*(a.y-.5)*dome+.28*(fb(q*2.5)-.5)+.05;l*=1.-.45*cr1;
float c1=1.-smoothstep(.0,.035,a.x);cr=max(cr1*.95,c1*.32);gw=cr1*.7;return mix(V0,V1,clamp(l,0.,1.))*(1.-.35*c1);}`]};
/* ── matières réparées : A(q, d) -> couleur ; d = distance au soin (en unités q) ── */
const AP={
/* soie */
soie:[SO,`vec3 A(vec2 q,float d,float g){vec3 n=fn(q*1.35,.17);vec3 a=mix(U0,U1,g*g*.9+.1*g);return lit(n,a,U2,14.,.055+.17*g);}`],
/* crème fouettée, sillons épais */
creme:['',`float ch(vec2 q){vec2 c=q-src/z;float d=length(c),a=atan(c.y,c.x);float w=sm(q*.8+vec2(t*.03,0.))*1.5;float x=a*2.+log(d+.22)*4.2+w-t*.045;float r=.5+.5*cos(x*2.);return pow(r,.75)*(.55+.5*sm(q*.7+4.))+.16*(.5+.5*cos(x*6.+w*3.));}
vec3 A(vec2 q,float d,float g){float e=.012,h=ch(q);vec3 n=normalize(vec3(-(ch(q+vec2(e,0))-h)/e*.17,-(ch(q+vec2(0,e))-h)/e*.17,1.));vec3 a=mix(U0,U1,.12+.88*g*g);vec3 c=lit(n,a,U2,20.,.06+.22*g);return c*(.72+.42*h);}`],
/* eau claire, reflets du fond */
eau:['',`float ca(vec2 q){vec2 a=vec2(no(q*2.1+t*.22),no(q*2.1+vec2(7.,-t*.19)));float x=rg(no(q*2.6+a*1.7+t*.12)),y=rg(no(q*3.3-a*1.5-t*.10+5.));return pow(x*y,3.2);}
vec3 A(vec2 q,float d,float g){float rp=sin(d*26.-t*2.1)*exp(-d*1.5)*.5;vec2 u=q+normalize(q-src/z+1e-4)*rp*.03;float c=ca(u),c2=ca(u*1.9+3.);vec3 a=mix(U0,U1,.10+.90*g);a*=.62+.30*sm(q*1.3+t*.04)+.12*rp;return a+U2*(c*.60+c2*.20)*(.14+.75*g)+U2*max(0.,rp)*.12*g;}`],
/* nacre */
nacre:[SO,`vec3 A(vec2 q,float d,float g){vec2 s=q*1.05+vec2(3.,1.);vec3 n=fn(s,.13);float f=fold(s);float gr=f*1.15+q.x*.10-q.y*.16+.10*fb(q*2.2);vec3 a=mix(U0,U1,.10+.90*g*g);vec3 c=lit(n,a,U2,11.,.08+.24*g);vec3 ir=.5+.5*cos(6.2831*(gr*1.1+n.x*.6+vec3(0.,.30,.58)));float ln=.5+.5*sin(gr*96.);float l2=.5+.5*sin(gr*31.+1.);
c*=mix(vec3(1.),.80+.42*ir,.42);c*=.95+.07*ln+.06*l2;return c+U2*pow(l2,7.)*(.012+.075*g)+U2*(ir-.45)*.045*g;}`],
/* or brossé en soleil */
soleil:['',`vec3 A(vec2 q,float d,float g){vec2 c=q-src/z;float a=atan(c.y,c.x);float br=no(vec2(d*150.+cos(a)*2.,sin(a)*2.6+9.))*.5+no(vec2(d*58.+cos(a)*1.4,sin(a)*1.9+4.))*.5;float s=pow(abs(cos(a-1.05+.05*sin(t*.35))),10.)+.65*pow(abs(cos(a+.72-.05*sin(t*.3))),16.)+.4*pow(abs(cos(a-2.55)),24.);
vec3 m=mix(U0,U1,.10+.80*g*g+.10*g);m*=.70+.45*(br-.5)+.26;m*=.42+.58*g;m+=U1*s*(.08+.66*g)*(.7+.6*br)+U2*s*s*(.01+.22*g);return m+U2*exp(-pow((d-.80-.02*sin(t))/.010,2.))*.10;}`],
/* bulles de microbiote, en équilibre */
bulles:[SO,`vec3 bu(vec2 q,float s,float sd,float g){vec2 u=q*s+vec2(sin(t*.10+sd)*.25,-t*.055)+sd;vec2 i=floor(u),f=fract(u)-.5;float r=h1(i+sd);if(r<.42)return vec3(0.);vec2 o=(h2(i+3.+sd)-.5)*.36;o+=.05*vec2(sin(t*.6+r*20.),cos(t*.5+r*31.));float R0=.13+.20*h1(i+9.);vec2 p=(f-o)/R0;float l=length(p);if(l>1.)return vec3(0.);
float rim=pow(l,5.)*(1.-smoothstep(.965,1.,l));float hi=exp(-dot(p-vec2(-.40,-.46),p-vec2(-.40,-.46))*18.),lo=exp(-dot(p-vec2(.36,.48),p-vec2(.36,.48))*6.)*.35;vec3 ir=.5+.5*cos(6.2831*(l*.9+p.x*.25+r+vec3(0.,.33,.62)));return U2*(rim*.55+hi*.95+lo*.5)+ir*rim*.20+U1*.10;}
vec3 A(vec2 q,float d,float g){vec3 n=fn(q*.75+2.,.09);vec3 a=mix(U0,U1,.10+.90*g*g);vec3 c=lit(n,a,U2,12.,.04+.10*g);return c+(bu(q,2.0,1.,g)+bu(q,3.4,5.,g)*.6+bu(q,6.2,9.,g)*.35)*(.20+.80*g);}`],
/* marbre poli, veines d'or */
marbre:['',`vec3 A(vec2 q,float d,float g){vec2 w=vec2(fb(q*1.1+2.),fb(q*1.1+8.));float n=fb(q*1.3+w*2.6);float v1=pow(rg(n),26.),v2=pow(rg(fb(q*2.4+w*2.2+4.)),20.)*.5;float cl=fb(q*.9+w*1.4+5.);vec3 a=mix(U0,U1,.10+.90*g*g);vec3 c=a*(.70+.75*cl);
float sw=exp(-pow((dot(v,vec2(1.,.45))-mod(t*.10,1.9)+.2)*5.,2.));c+=mix(vec3(.80,.52,.27),vec3(1.,.90,.68),no(q*9.))*(v1*.62+v2*.20)*(.18+.62*g);return c+U2*(sw*.07+.10*g*smoothstep(.45,.9,cl));}`],
/* barrière resserrée : alvéoles nacrées */
ruche:[HX,`vec3 A(vec2 q,float d,float g){vec4 c=hx(q*4.6);float r=h1(c.zw*7.3+3.),e=hd(c.xy);float pu=.5+.5*sin(d*7.-t*1.2+r*.8);float in_=1.-smoothstep(.462,.478,e);vec2 n=c.xy*(.8+1.2*smoothstep(.2,.48,e));vec3 N=normalize(vec3(n*1.1,1.));vec3 a=mix(U0,U1,(.10+.90*g*g)*(.70+.30*r+.22*pu*g));
vec3 m=lit(N,a,U2,16.,.10+.32*g);vec3 or=mix(vec3(.62,.38,.18),vec3(1.,.86,.60),pu);return mix(or*(.16+.72*g),m,in_)+U2*exp(-pow((e-.40)/.03,2.))*.035*g;}`],
/* aube */
aube:['',`vec3 A(vec2 q,float d,float g){float y=v.y;float a1=sm(vec2(q.x*.8+t*.05,q.y*1.9)),a2=sm(vec2(q.x*1.3-t*.04+4.,q.y*3.1+2.)),a3=fb(vec2(q.x*.9+t*.03,q.y*3.4));vec3 c=mix(U0,U1,.12+.88*g*g);c*=.66+.55*a1;
float veil=smoothstep(.45,.95,a2)*.5+smoothstep(.42,.75,a3)*.5;c+=mix(U1,U2,.45)*veil*(.10+.46*g);float hz=exp(-pow((q.y-src.y/z-.30-.10*(a1-.5))/.34,2.));c+=mix(U2,vec3(1.,.62,.46),.45)*hz*(.05+.52*g)*(.55+.75*a2);float st=smoothstep(.55,.95,sm(vec2(q.x*1.7+t*.03,q.y*7.+2.)));return c+U2*st*hz*(.04+.26*g);}`],
/* pleine lune de nacre derrière le soin */
lune:[SO,`vec3 A(vec2 q,float d,float g){vec2 o=src/z-vec2(0.,.42);float e=length(q-o);vec3 n=fn(q*.9+4.,.11);vec3 a=mix(U0,U1,.10+.75*g*g);vec3 c=lit(n,a,U2,12.,.04+.12*g);float mo=1.-smoothstep(.652,.662,e);float cr_=fb((q-o)*3.+3.);vec2 mp=(q-o)/.66;float mz=sqrt(max(0.,1.-dot(mp,mp)));vec3 mn=vec3(mp,mz);float ml=max(0.,dot(mn,normalize(vec3(-.45,-.55,.70))));vec3 lu=mix(U1*.55,U2*1.08,smoothstep(.0,.95,ml*(.80+.32*cr_)))+vec3(1.,.80,.62)*pow(1.-mz,3.)*.35;
c=mix(c,lu,mo*.95)+mix(U1,U2,.6)*exp(-max(0.,e-.66)*3.0)*.34*(1.-mo);float ha=exp(-pow((e-.92-.01*sin(t*.8))/.008,2.))*.22+exp(-pow((e-1.22+.01*sin(t*.7))/.006,2.))*.13;return c+vec3(1.,.86,.64)*ha;}`],
/* pétale couvert de rosée */
rosee:[SO,`vec4 dr(vec2 q,float s,float sd){vec2 u=q*s+sd;vec2 i=floor(u),f=fract(u)-.5;float r=h1(i+sd);if(r<.36)return vec4(0.);vec2 o=(h2(i+3.+sd)-.5)*.40;float R0=(.10+.22*h1(i+9.))*(.97+.03*sin(t*.8+r*30.));vec2 p=(f-o)/R0;float l=length(p);if(l>1.35)return vec4(0.);float in_=1.-smoothstep(.95,1.,l);
float hi=exp(-dot(p-vec2(-.42,-.48),p-vec2(-.42,-.48))*26.),bo=smoothstep(-.4,1.,dot(p,vec2(.55,.75)))*in_,sh=exp(-pow((length(p-vec2(.10,.16))-1.02)/.13,2.))*(1.-in_);return vec4(hi*in_,bo,sh,in_*pow(l,6.));}
vec3 A(vec2 q,float d,float g){vec3 n=fn(q*.80+1.,.12);vec3 a=mix(U0,U1,.10+.90*g*g);vec3 c=lit(n,a,U2,14.,.05+.15*g);float k=.28+.72*g;vec4 x=dr(q,2.3,2.),y=dr(q,4.4,6.),w=dr(q,8.6,11.);vec4 s=x+y*(1.-step(.01,x.y+x.w))*.9+w*(1.-step(.01,x.y+x.w+y.y+y.w))*.7;
c*=1.-.45*clamp(s.z,0.,1.);return c+(U2*s.x*1.05+mix(U1,U2,.5)*s.y*.42+U2*s.w*.22)*k;}`],
/* lac calme */
lac:['',`vec3 A(vec2 q,float d,float g){vec2 c=q-src/z;c.y*=2.1;float e=length(c);float rp=sin(e*17.-t*1.25)*exp(-e*.55)*.5+sin(e*31.-t*1.9)*exp(-e*1.1)*.22;float mi=sm(vec2(q.x*.7+rp*.10,q.y*4.6+t*.05)),m2=no(vec2(q.x*1.6+rp*.2,q.y*13.-t*.10));vec3 a=mix(U0,U1,.10+.90*g*g);
vec3 m=a*(.62+.55*mi+.16*(m2-.5));m+=U2*(pow(max(0.,rp*2.),4.)*.55+smoothstep(.72,.95,m2)*.10)*(.14+.80*g);return m+mix(U1,U2,.5)*exp(-abs(c.x)*3.2)*smoothstep(-.1,1.4,c.y)*(.5+.5*m2)*.24;}`]};
/* ── cheveux : la même mèche, ébouriffée puis disciplinée. W = 0 lisse, 1 ondulé, 2 bouclé, 3 épi (cuir chevelu) ── */
const CH=`float nx(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,P),b=mod(i.x+1.,P);return mix(mix(h1(vec2(a,i.y)),h1(vec2(b,i.y)),f.x),mix(h1(vec2(a,i.y+1.)),h1(vec2(b,i.y+1.)),f.x),f.y);}
vec3 HA(vec2 q,float heal,float d,float g,float gb,float sh){float dm=1.-heal;vec2 o=src/z;float s,l,NL,PR=4096.;
#if W==3
vec2 r=q-o;float D=length(r)+.001,a=atan(r.y,r.x);l=D;NL=28.;s=(a/6.2831853+.5)+.24*log(D+.30);PR=NL;float un=1./(1.+D*0.);
#else
float c_=cos(TI),s_=sin(TI);s=q.x*c_+q.y*s_+4.;l=-q.x*s_+q.y*c_+4.;s+=.10*sin(l*1.1+s*.8)+.05*sin(l*2.3+1.+s*1.7);NL=W==2?3.1:(W==1?4.2:5.2);
#endif
float fz=FZ*dm;float sc=W==3?NL*.16:1.;s+=fz*((nx(vec2(s*NL*.7,l*3.4),PR)-.5)*.46+(nx(vec2(s*NL*2.,l*11.),PR*2.)-.5)*.13+(nx(vec2(s*NL*5.,l*30.),PR*5.)-.5)*.045)/NL;
float AM=W==2?.17:(W==1?.085:(W==3?.0055:.026)),KL=W==2?6.4:(W==1?3.3:(W==3?3.0:1.5));float bz=-9.,b2=-9.,bx=0.,bi=0.,bw=0.,bs=0.;
for(int j=-2;j<=2;j++){float i=floor(s*NL)+float(j),im=mod(i,PR),r_=h1(vec2(im,3.7)),r2=h1(vec2(im,8.1));float vv=W==2?1.:.35;float am=AM*(.72+.56*r_)*(W==2?1.-.80*dm*CD:1.-.4*dm*CD);float w=l*KL*(1.+.16*(r2-.5)*vv)+r_*6.2831*(W==2?1.:.16)+dm*FZ*2.2*(nx(vec2(im*1.7+.5,l*1.3),4096.)-.5);
float wd=(W==2?.78:.86)/NL*(1.-.22*dm);float x=(s-(i+.5)/NL-am*sin(w))/wd;if(abs(x)<1.){float zs=(W==2?.62*cos(w):.10*cos(w))+r2*.55-x*x*.35,zz=W==2?r2*2.4+.05*cos(w)-x*x*.12:zs;float z2=zz-1.6*smoothstep(.55,1.,abs(x));if(zz>bz){b2=max(b2,bz-1.6*smoothstep(.55,1.,abs(bx)));bz=zz;bs=zs;bx=x;bi=im;bw=w;}else b2=max(b2,z2);}}
if(bz<-8.)return U0*.25;
float dn=W==3?1.:1.;float st=nx(vec2(bx*13.+bi*31.,l*1.5),4096.)*.55+nx(vec2(bx*34.+bi*57.,l*2.6),4096.)*.45;float ro=sqrt(max(0.,1.-bx*bx));float ao=smoothstep(-.55,.75,bs);if(W==2){float oc=smoothstep(0.,.34,bz-b2);ao*=.30+.70*oc;ro*=.45+.55*oc;}
#if W==2
float hb=exp(-pow((sin(bw-.6)+.72+.35*(st-.5))/.34,2.));
#elif W==3
float hb=exp(-pow((fract(l*.62-.18+.05*sin(bi*2.4))-.40+.20*(st-.5))/.13,2.));
#else
float ph=l*(W==1?.95:.55)+.10*sin(s*2.1)+.05*(h1(vec2(bi,2.))-.5);float hb=exp(-pow((fract(ph-t*.012)-.5+.16*(st-.5))/(W==1?.12:.10),2.));if(W==1)hb=max(hb*.7,exp(-pow((sin(bw-.5)+.80+.3*(st-.5))/.30,2.))*.75);
#endif
float gg=.16+.84*g;vec3 hl=mix(U0,U1,(.18+.82*ro)*(.35+.65*ao)*(.50+.75*st));vec3 c=hl*(.34+1.02*gg);c+=U2*hb*pow(st,1.6)*ro*(.10+1.30*gg*gg)*(.55+.45*ao);
if(dm>.001){float s2=nx(vec2(bx*21.+bi*31.,l*4.),4096.)*.5+nx(vec2(bx*47.+bi*57.,l*7.),4096.)*.5;float dl=(.12+.98*s2*s2*1.5)*(.35+.65*ro)*(.45+.55*ao)*(.35+.80*sh);dl*=.72+.56*nx(vec2(bi*3.3+bx*2.,l*.8),4096.);vec3 b=mix(V0,V1,clamp(dl*1.12,0.,1.));
float br=step(1.-.34*CA,nx(vec2(floor(bx*9.)+bi*13.,l*2.4),4096.))*step(.35,nx(vec2(bx*20.,l*9.),4096.));b=mix(b,V0*.45,br*.75);
float fl=0.;for(int k=0;k<4;k++){float kk=float(k);vec2 u=vec2(s,l)*(W==3?vec2(9.,2.):vec2(2.6,1.1))*(1.+kk*.55)+kk*7.;float e=u.x+(no(u*vec2(.55,1.5))-.5)*2.1+(no(u*vec2(1.4,3.6))-.5)*.42;float c2=abs(fract(e)-.5);fl=max(fl,(1.-smoothstep(.004,.016,c2))*smoothstep(.40,.55,no(u*vec2(.9,.7)+9.))*(1.-.18*kk));}b=mix(b,V1*1.18,fl*.72*min(1.,FZ));
#ifdef PE
float pc=smoothstep(.40,.62,fb(q*1.7+5.));float pn=no(q*31.)*.62+no(q*70.+3.)*.38;float pl=smoothstep(.685-.05*pc,.715-.05*pc,pn),ps=smoothstep(.62-.05*pc,.70-.05*pc,no(q*31.-.12)*.62+no(q*70.+2.8)*.38);b=mix(b*(1.-.45*ps),vec3(.74,.67,.62)*(.34+.62*sh)*(.75+.5*no(q*90.)),pl*.82);
#endif
c=mix(b,c,heal);}
vec3 or=mix(vec3(.80,.52,.27),vec3(1.,.90,.68),st);c=mix(c,or*(.35+.75*ro*st),gb*.85*smoothstep(.35,.70,st));return c+vec3(.20,.10,.07)*gb*.5;}
`;
const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255].map(x=>(x/255).toFixed(4)).join(',')};
/* s = {av, ap, u:[sombre, couleur, lumière], v:[abîmé sombre, abîmé clair], ch:{w, ti, fz, cd, ca, pe}} */
function source(s){
  const col=`const vec3 U0=vec3(${rgb(s.u[0])}),U1=vec3(${rgb(s.u[1])}),U2=vec3(${rgb(s.u[2])}),V0=vec3(${rgb(s.v[0])}),V1=vec3(${rgb(s.v[1])});\n`;
  const f=(x,d)=>Number(x==null?d:x).toFixed(3);
  let f0='',mix_='';
  if(s.ch){const h=s.ch;f0=`#define W ${h.w}\n${h.pe?'#define PE\n':''}#define TI ${f(h.ti,.32)}\n#define FZ ${f(h.fz,1)}\n#define CD ${f(h.cd,1)}\n#define CA ${f(h.ca,.6)}\n`+CH;
    mix_=`float gb=exp(-pow((fr+k*.12)/(k*.20),2.))*(1.-fin);vec3 c=HA(q,heal,d/k,gg,gb,sh);c+=U2*exp(-pow(d/(k*.60),2.))*(.10+.02*sin(t*1.1))*heal;c=c*1.10/(1.+.38*c);`;
  }else{const a=AV[s.av],b=AP[s.ap],inc=[...new Set([a[0],b[0]])].join('');
    f0=inc+a[1]+'\n'+b[1]+'\n';
    mix_=`vec3 c=vec3(0.);if(heal<.999){float cr,gw;vec3 m=B(q,w,sh,0.,cr,gw);float g=exp(-pow((fr+k*.16)/(k*.26),2.));vec3 or=mix(vec3(.80,.52,.27),vec3(1.,.90,.68),smoothstep(.35,1.,no(q*12.+t*.7)));m=mix(m,or,clamp(cr*1.2,0.,1.)*smoothstep(.05,.75,g));m+=vec3(.62,.36,.16)*gw*g*.42+vec3(.20,.085,.075)*g*.7;c=m;}
if(heal>.001){vec3 m=A(q,d/k,gg);vec3 L2=normalize(vec3((pt.xy-v)*vec2(rs.x/rs.y,1.),.60));m+=U2*pow(max(0.,L2.z),22.)*pt.z*.10;m+=mix(U1,U2,.45)*exp(-pow(d/(k*.62),2.))*(.24+.04*sin(t*1.1));m=m*1.12/(1.+.42*m);c=mix(c,m,heal);}`;
  }
  return BASE+col+f0+`void main(){vec2 p=v*rs;float k=z;vec2 q=p/k;float d=distance(p,src);vec2 w=vec2(fb(q*1.7+3.),fb(q*1.7+9.));float fr=R-d+(w.x-.5)*k*.55+(no(q*7.)-.5)*k*.04;float heal=smoothstep(-k*.01,k*.34,fr);
float sh=smoothstep(1.25,.05,distance(v,vec2(.34,.22))),gg=smoothstep(1.15,.0,d/(max(rs.x*.66,k*1.15)*(1.+gx*1.1)));
${mix_}
float lp=exp(-pow((fr-k*.012)/(k*.011),2.)),l2=exp(-pow((fr-k*.035)/(k*.045),2.));c+=(lp*vec3(1.,.86,.74)*.30+l2*vec3(.70,.40,.27)*.24)*(1.-fin)*(.55+.45*no(q*3.+t*.2));
c+=(h1(p+fract(t))-.5)*.010;gl_FragColor=vec4(c,1.);}`;
}
window.OnaeScene=function(cv,s,opt){
  const g=cv.getContext('webgl',Object.assign({alpha:false,antialias:false,powerPreference:'high-performance'},opt||{}));if(!g)return null;const P=g.createProgram();
  try{for(const[t,c]of[[g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,source(s)]]){const h=g.createShader(t);g.shaderSource(h,c);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw g.getShaderInfoLog(h);g.attachShader(P,h)}
    g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw g.getProgramInfoLog(P)}catch(e){window.__sceneErr=String(e);return null}
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  const U={};['rs','t','R','z','fin','gx','src','pt'].forEach(k=>U[k]=g.getUniformLocation(P,k));
  return o=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.rs,o.w,o.h);g.uniform1f(U.t,o.t);g.uniform1f(U.R,o.R);g.uniform1f(U.z,o.z);g.uniform1f(U.fin,o.fin);g.uniform1f(U.gx,o.g||0);g.uniform2f(U.src,...o.src);g.uniform3f(U.pt,...o.pt);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
};
})();
