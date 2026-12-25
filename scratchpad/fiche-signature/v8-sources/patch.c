// Patchs hydrogel : champ de hauteur (gel mince, translucide ou doré) vu à 50°, lancer de rayons sur processeur.
// gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC patch.c -o patch.so
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V a={x,y,z};return a;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V nor(V a){return mul(a,1/sqrtf(dot(a,a)+1e-12f));}
static inline V mv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}static inline V mx(V a,V b,float k){return add(mul(a,1-k),mul(b,k));}
static float SX,SY;
#pragma omp threadprivate(SX,SY)
typedef struct{int G;float ext;const float*h,*m,*dr,*fk,*blur,*edge;int n;float sweep;V li,de;int gold;float milk;float dz,dx,dy,drr;int bg;V fc;float el,dist;}P;
static inline float smp(const float*g,int G,float ext,float x,float y){float u=(x+ext)/(2*ext)*(G-1),w=(y+ext)/(2*ext)*(G-1);if(u<0||w<0||u>=G-1||w>=G-1)return 0;int i=(int)u,j=(int)w;u-=i;w-=j;const float*q=g+j*G+i;return (q[0]*(1-u)+q[1]*u)*(1-w)+(q[G]*(1-u)+q[G+1]*u)*w;}
static inline float bx(float x,float y,float cx,float cy,float a,float b,float s){return ss(a+s,a-s,fabsf(x-cx))*ss(b+s,b-s,fabsf(y-cy));}
// environnement : panneau en biais qui balaie, deux boîtes à lumière, fond sombre
static V env(V r,float sw){float z=r.z<.03f?.03f:r.z,x=r.x/z,y=r.y/z;float s=x*.90f+y*.43f-.33f-sw;float k=ss(.105f,.02f,fabsf(s))*4.6f+ss(.045f,.012f,fabsf(s-.21f))*2.4f+ss(.60f,0,fabsf(s))*.75f;
 k+=bx(x,y,-2.6f,.9f,.55f,1.5f,.25f)*3.2f;k+=bx(x,y,1.9f,-.3f,.28f,1.1f,.12f)*2.2f;k+=bx(x,y,-.2f,3.4f,2.2f,.45f,.3f)*2.4f;k+=.045f+.10f*ss(0,1,r.z);
 return r.z<0?v(.05f,.015f,.025f):v(k,k*.985f,k*.96f);}
static V floorc(const P*p,float x,float y){float gx=(SX-.5f)/.46f,gy=(SY-.56f)/.40f,gg=expf(-(gx*gx+gy*gy)*1.1f);V c=v((31+91*gg)/255,(6+28*gg)/255,(13+53*gg)/255);float b=smp(p->blur,p->G,p->ext,x,y),s=smp(p->blur,p->G,p->ext,x-.07f,y+.10f);
 c=mul(c,1-.62f*b);return add(c,mul(p->li,.17f*s*(1-b*.55f)*(p->gold?.45f:1)));}
static V shade(const P*p,V q,V d,V n,float dm){ // dm : 1 goutte d'essence, 0 patch
 float c=-dot(d,n);if(c<.02f)c=.02f;float F=.036f+.964f*powf(1-c,5);V r=nor(add(d,mul(n,2*c)));V R=env(r,p->sweep);
 const float eta=1/1.36f;float k=1-eta*eta*(1-c*c);V t=nor(add(mul(d,eta),mul(n,eta*c-sqrtf(k))));float tz=t.z>-.2f?-.2f:t.z;float l=q.z/-tz;float ed=smp(p->edge,p->G,p->ext,q.x,q.y);
 float dif=.52f+.48f*cl(dot(n,nor(v(-.45f,.55f,.8f))),0,1);V o;
 if(dm>.5f){V fl=floorc(p,q.x+t.x*l,q.y+t.y*l);float g=ss(.0f,.95f,dot(n,nor(v(.45f,-.6f,.35f))));o=add(mv(fl,mx(v(1,1,1),p->li,.5f)),mul(p->li,.06f+.42f*g*g));}
 else if(p->gold){ // feuille d'or gaufrée sous un voile de gel
  V g0=mx(p->de,p->li,.42f);float s=.5f*(R.x+env(nor(add(r,v(.10f,.05f,0))),p->sweep).x);float w=dif;o=mul(g0,.26f+.58f*w*w);o=add(o,mul(mv(p->li,v(1,.90f,.66f)),.30f*s));o=mul(o,1-.25f*ed);}
 else{float x=q.x+t.x*l*.5f,y=q.y+t.y*l*.5f;V fl=floorc(p,q.x+t.x*l,q.y+t.y*l);V sg=v(-logf(p->li.x*.98f+.004f),-logf(p->li.y*.98f+.004f),-logf(p->li.z*.98f+.004f));
  float dn=l*14;V tr=v(expf(-sg.x*dn-p->milk*l*9),expf(-sg.y*dn-p->milk*l*9),expf(-sg.z*dn-p->milk*l*9));V body=mx(p->de,p->li,.35f+.5f*dif);float sc=1-expf(-p->milk*l*13);
  float gl=ed*ss(-.55f,.7f,dot(nor(v(n.x,n.y,.02f)),nor(v(.55f,-.83f,0))));
  o=add(mv(fl,tr),mul(body,sc*(.66f+.62f*dif)));o=add(o,mul(p->li,gl*.50f+ed*.10f));
  float f=smp(p->fk,p->G,p->ext,x,y);V fkc=p->milk<.55f?v(.16f,.13f,.15f):v(.23f,.05f,.015f);o=mx(o,fkc,cl(f,0,1)*.88f);
  float f2=smp(p->fk,p->G,p->ext,x+.012f,y-.016f);o=mul(o,1-.16f*cl(f2,0,1));}
 return add(o,mul(R,F*(p->gold?1.5f:1.9f)));}
static int hit(const P*p,V o,V d,float*T){float top=.62f;float t0=(top-o.z)/d.z,t1=(0-o.z)/d.z;int N=70;float dt=(t1-t0)/N,pz=1,t=t0;for(int i=0;i<=N;i++,t+=dt){V q=add(o,mul(d,t));float g=q.z-smp(p->h,p->G,p->ext,q.x,q.y);if(g<0){float a=t-dt,b=t;for(int k=0;k<8;k++){float m=.5f*(a+b);V w=add(o,mul(d,m));if(w.z<smp(p->h,p->G,p->ext,w.x,w.y))b=m;else a=m;}*T=b;V w=add(o,mul(d,b));return smp(p->h,p->G,p->ext,w.x,w.y)>.0035f;}pz=g;}return 0;}
void render(int n,int G,float ext,const float*h,const float*m,const float*dr,const float*fk,const float*blur,const float*edge,const float*q,unsigned char*out,int aa){
 P p;p.G=G;p.ext=ext;p.h=h;p.m=m;p.dr=dr;p.fk=fk;p.blur=blur;p.edge=edge;p.sweep=q[0];p.li=v(q[1],q[2],q[3]);p.de=v(q[4],q[5],q[6]);p.gold=q[7]>.5f;p.milk=q[8];p.dx=q[9];p.dy=q[10];p.dz=q[11];p.drr=q[12];p.bg=q[13]>.5f;p.fc=v(q[14],q[15],q[16]);
 float el=q[17]*M_PI/180,D=q[18],fo=q[19];V tg=v(0,q[20],.03f);V o0=add(tg,v(0,-D*cosf(el),D*sinf(el)));V f=nor(add(tg,mul(o0,-1))),rt=v(1,0,0),up=v(0,sinf(el),cosf(el));float e=ext*2/(G-1)*1.2f;
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<n;j++)for(int i=0;i<n;i++){SX=(i+.5f)/n;SY=(j+.5f)/n;V s=v(0,0,0);float al=0;for(int a=0;a<aa;a++)for(int b=0;b<aa;b++){float x=((i+(a+.5f)/aa)/n*2-1)/fo,y=(1-(j+(b+.5f)/aa)/n*2)/fo;V d=nor(add(f,add(mul(rt,x),mul(up,y))));V c;float T,A=0;
   // goutte qui tombe
   int done=0;if(p.drr>0){V oc=add(o0,v(-p.dx,-p.dy,-p.dz));float B=dot(oc,d),C=dot(oc,oc)-p.drr*p.drr,E=B*B-C;if(E>0){float t=-B-sqrtf(E);V w=add(o0,mul(d,t));V nn=mul(add(w,v(-p.dx,-p.dy,-p.dz)),1/p.drr);float cc=-dot(d,nn),F=.04f+.96f*powf(1-cl(cc,0,1),5);V R=env(nor(add(d,mul(nn,2*cc))),p.sweep);float g=ss(-.1f,.95f,dot(nn,nor(v(.45f,-.75f,-.3f))));V in=add(mul(mx(p.de,p.li,.5f),.26f+.20f*cc),mul(p.li,.95f*g*g));c=add(in,mul(R,F*1.3f));A=1;done=1;}}
   if(!done){if(hit(&p,o0,d,&T)){V w=add(o0,mul(d,T));float hx=smp(h,G,ext,w.x+e,w.y)-smp(h,G,ext,w.x-e,w.y),hy=smp(h,G,ext,w.x,w.y+e)-smp(h,G,ext,w.x,w.y-e);V nn=nor(v(-hx,-hy,2*e));c=shade(&p,w,d,nn,smp(dr,G,ext,w.x,w.y));A=1;}
    else{float t=-o0.z/d.z;V w=add(o0,mul(d,t));c=floorc(&p,w.x,w.y);V r=v(d.x,d.y,-d.z);float F=.02f+.5f*powf(1-r.z,5);(void)F;(void)r;if(p.drr>0){float r2=(w.x-p.dx)*(w.x-p.dx)+(w.y-p.dy)*(w.y-p.dy);c=mul(c,1-.4f*expf(-r2/(.02f+p.dz*.06f)));}}}
   if(p.bg||A>0){c.x=cl(c.x,0,1.6f);c.y=cl(c.y,0,1.6f);c.z=cl(c.z,0,1.6f);s=add(s,mul(c,p.bg?1:A));}al+=A;}
  float N=aa*aa;if(!p.bg){if(al>0)s=mul(s,N/al);}s=mul(s,1/N);al/=N;unsigned char*q2=out+(j*n+i)*4;float g[3]={s.x,s.y,s.z};for(int k=0;k<3;k++){float u=g[k];u=u>.72f?.72f+.28f*(1-expf(-(u-.72f)/.28f)):u;q2[k]=(unsigned char)(cl(u,0,1)*255+.5f);}q2[3]=(unsigned char)(al*255+.5f);}
}
