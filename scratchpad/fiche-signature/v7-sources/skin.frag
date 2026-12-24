precision highp float;varying vec2 v;uniform vec2 rs;uniform float t,R,z,fin;uniform vec2 src;uniform vec3 pt;
/* v : 0..1 ; rs : taille en px css ; R : rayon du front (px) ; src : point de contact (px) */
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
/* distance au bord des plaques */
vec2 vo(vec2 x){vec2 n=floor(x),f=fract(x),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.18+.64*h2(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+.18+.64*h2(n+g)-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec2(e,h1(n+mg));}
float sm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
/* plis de soie : grandes ondes lentes, repliees sur elles-memes */
float fold(vec2 s){vec2 a=vec2(sm(s*.9+vec2(t*.050,1.7)),sm(s*.9+vec2(5.2,-t*.042)));float b=dot(s,vec2(.62,1.))*2.1+a.x*4.6+a.y*2.2;return .5+.34*sin(b)+.16*sin(b*1.9+a.y*5.+1.3);}
void main(){vec2 p=v*rs;float k=z;vec2 q=p/k;
 float d=distance(p,src);vec2 w=vec2(fb(q*1.7+3.),fb(q*1.7+9.));
 float fr=R-d+(w.x-.5)*k*.55+(no(q*7.)-.5)*k*.04;
 float heal=smoothstep(-k*.01,k*.34,fr);
 vec3 c=vec3(0.);
 if(heal<.999){vec2 u=q*2.35+(w-.5)*.75+vec2(17.3,23.9);vec2 a=vo(u),b=vo(u*2.3+4.);float px=2.5/k;
  float o1=(.0055+.0075*no(q*4.))*(1.-heal*.9)+px*.5,o2=.0045*(1.-heal)+px*.4;
  float c1=(1.-smoothstep(o1*.3,o1,a.x)),c2=(1.-smoothstep(o2*.4,o2*1.8,b.x/2.3))*.5*smoothstep(.46,.68,no(q*1.9+20.));
  float cr=max(c1,c2);
  float ed=smoothstep(.13,.0,a.x-o1);                       /* bord emaille des plaques */
  float re=fb(q*5.);float sh=smoothstep(1.25,.05,distance(v,vec2(.34,.22)));
  float li=.22+.44*sh+.10*(re-.5)+.13*(a.y-.5)+.16*ed*sh;
  vec3 m=mix(vec3(.135,.088,.102),vec3(.56,.435,.445),li);
  m*=1.-.72*cr;
  float g=exp(-pow((fr+k*.16)/(k*.26),2.))+.0;
  vec3 or=mix(vec3(.80,.52,.27),vec3(1.,.90,.68),smoothstep(.35,1.,no(q*12.+t*.7)));
  m=mix(m,or,clamp(cr*1.25,0.,1.)*smoothstep(.05,.75,g));
  float gl=exp(-max(0.,a.x-o1)*22.);m+=vec3(.62,.36,.16)*gl*g*.42+vec3(.20,.085,.075)*g*.7;
  c=m;}
 if(heal>.001){vec2 s=q*1.12;float e=.012,f1=fold(s),fx=(fold(s+vec2(e,0))-f1)/e,fy=(fold(s+vec2(0,e))-f1)/e;
  vec3 n=normalize(vec3(-fx*.15,-fy*.15,1.));
  vec3 L=normalize(vec3(-.40,-.66,.70));float df=max(0.,dot(n,L)),sp=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),14.);
  vec3 L2=normalize(vec3((pt.xy-v)*vec2(rs.x/rs.y,1.),.60));float sp2=pow(max(0.,dot(normalize(L2+vec3(0,0,1)),n)),26.)*pt.z;
  float g=smoothstep(1.15,.0,d/max(rs.x*.66,k*1.15));
  vec3 a=mix(vec3(.150,.028,.066),vec3(.56,.165,.245),g*g*.9+.1*g);
  vec3 m=a*(.30+1.05*df)+vec3(1.,.72,.64)*sp*(.055+.17*g)+vec3(1.,.80,.66)*sp2*.12;
  m+=vec3(.86,.44,.40)*exp(-pow(d/(k*.66),2.))*(.26+.05*sin(t*1.1));
  m=m*1.12/(1.+.42*m);c=mix(c,m,heal);}
 /* levre du serum : bourrelet translucide, un seul reflet */
 float lp=exp(-pow((fr-k*.012)/(k*.011),2.)),l2=exp(-pow((fr-k*.035)/(k*.045),2.));
 c+=(lp*vec3(1.,.86,.74)*.30+l2*vec3(.70,.34,.27)*.24)*(1.-fin)*(.55+.45*no(q*3.+t*.2));
 c+=(h1(p+fract(t))-.5)*.010;
 gl_FragColor=vec4(c,1.);}
