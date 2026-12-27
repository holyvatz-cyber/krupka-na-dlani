/* Sjezdová trať z Komáří vížky k dolní stanici lanovky: tvar, povrch a okolí.
   s = metry po trati, o = metry vpravo od osy. */
import {T,Parts,clamp,lerp,sst} from './krajina.js?v=12';
import {buildFans} from './fanousci.js?v=12';
const D6=[29920,25920,48,36,49,34,51,32,53,29,54,25,56,21,58,17,59,12,59,10,59,8,60,9,58,13,58,17,56,22,54,26,51,31,49,34,47,38,45,40,43,42,41,43,42,43,45,40,49,34,54,26,58,17,59,9,60,4,60,4,59,8,58,17,53,27,45,39,35,49,21,56,10,59,4,60,2,60,2,60,6,60,10,59,15,58,21,56,29,53,37,47,43,41,48,36,50,34,50,33,48,35,47,38,45,39,45,41,42,43,38,46,32,51,23,55,14,58,5,60,-5,59,-14,59,-21,56,-24,55,-24,55,-21,56,-14,58,-7,60,3,60,10,59,18,57,24,55,27,54,29,52,29,53,27,53,22,56,13,58,3,60,-8,60,-18,57,-21,56,-22,56,-16,58,-8,59,5,60,18,57,30,52,41,44,48,35,53,28,55,24,56,22,55,25,52,28,50,34,45,39,41,44,35,49,30,52,26,54,25,54,27,54,31,52,35,48,39,46,38,46,37,48,33,50,28,53,23,56,18,57,16,58,15,58,14,58,14,58,13,59,12,59,12,59,9,59,5,60,0,60,-4,59,-7,60,-7,60,-6,59,-3,60,0,60,1,60,4,60,8,60,11,59,14,58,14,58,11,59,5,60,-2,60,-9,59,-15,59,-20,56,-22,56,-22,56,-20,56,-16,58,-11,59,-2,60,12,59,22,56,24,55,24,55,24,55,24,54,24,55,24,55,24,55,22,56,14,58,-1,60,-8,60,4,59,23,55,35,49,41,44,42,43,41,44,40,45,34,49,29,52,24,56,21,56,20,56,19,57,16,58,9,59,0,60,-10,59,-18,58,-23,55,-27,54,-27,53,-27,54,-23,55,-18,57,-11,59,-2,60,7,60,15,58,21,56,24,55,25,55,23,55,20,57,15,58,9,59,5,60,-2,60,-8,59,-15,58,-22,56,-22,56,-23,55,-22,56,-22,56,-23,56,-22,55,-21,56,-16,58,2,60,22,55,31,52,31,51,30,53,30,52,30,52,28,52,26,55,19,56,11,59,0,60,-11,59,-19,57,-25,55,-27,53,-27,54,-23,55,-16,58,-6,60,6,59,14,59,17,57,16,58,12,59,9,59,7,60,10,59,15,58,21,56,29,53,35,49,38,46,40,44,41,45,40,44,40,44,41,45,41,43,42,43,42,43,43,42,44,41,44,40,46,39,47,37,49,35,50,33,51,33,48,35,46,38,43,43,37,46,33,50,30,53,26,54,25,54,24,55,27,54,31,51,36,48,43,42,48,35,54,27,57,17,60,8,60,0,60,-5,59,-6,60,-4,60,-1,60,5,59,11,57,19,53,27,50,33,47,38,42,42,40,45,39,46,38,47,38,46,41,44,43,41,47,37,52,31,55,23,59,13,60,4,59,-5,59,-11,59,-14,58,-13,59,-10,60,-7,60,-4,60,-2,60,1,60,3,60,6,59,10,57,17,56,21,56,24,55,22,58,17,59,10,60,3,60,-3,60,-5,59,-1,60,7,57,19,51,31,42,42,32,51,19,57,6,60,-9,59,-22,55,-33,50,-40,45,-43,42,-43,42,-40,45,-35,49,-29,52,-21,56,-15,58,-7,60,-1,60,2,60,5,60,7,59,8,60,7,59,5,60,-1,60,-5,60,-11,59,-12,59,-11,59,-7,59,-1,60,4,60,12,59,22,55,34,50,36,47,35,50,32,50,32,51,32,51,32,51,32,51,32,50,31,52,26,53,9,59,-16,58,-26,54,-26,54,-22,56,-19,57,-16,58,-10,59,0,60,11,58,22,56,32,51,39,46,42,43,43,41,41,44,36,48,29,52,21,57,12,58,-1,60,-16,58,-23,55,-25,55,-25,54,-24,55,-25,55,-25,54,-25,55,-25,55,-22,55,-11,59,10,59,24,55,29,53,27,53,27,54,26,54,25,54,21,56,14,59,6,59,-3,60,-12,59,-17,58,-19,56,-19,57,-15,59,-10,59,-4,60,4,59,13,59,23,56,32,50,40,44,49,36,53,27,57,18,60,9,59,3,60,0,60,-1,60,0,60,4,60,7,59,8,58,15,53,27,48,37,46,39,45,40,45,39,45,40,45,39,45,40,45,39,46,40,47,37,52,29,58,15,60,2,60,-2,60,-2,60,-1,60,2,60,5,59,9,59,11];
const N0=D6.length/2,rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PX=[],PZ=[];{let x=0,z=0;for(let i=0;i<N0;i++){x+=D6[i*2];z+=D6[i*2+1];PX.push(x/10);PZ.push(z/10)}}
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
/* one sample per metre */
const X=[],Z=[];{const x=[],z=[];for(let i=0;i<N0-1;i++)for(let k=0;k<12;k++){const t=k/12,g=(A,j)=>A[clamp(j,0,N0-1)];x.push(cr(g(PX,i-1),PX[i],PX[i+1],g(PX,i+2),t));z.push(cr(g(PZ,i-1),PZ[i],PZ[i+1],g(PZ,i+2),t))}x.push(PX[N0-1]);z.push(PZ[N0-1]);let s=0,nx=0;for(let i=0;i<x.length-1;i++){const l=Math.hypot(x[i+1]-x[i],z[i+1]-z[i]);while(nx<=s+l){const t=(nx-s)/l;X.push(lerp(x[i],x[i+1],t));Z.push(lerp(z[i],z[i+1],t));nx++}s+=l}}
export const N=X.length,LEN=N-1,FIN=LEN-30,S0=4;
const smooth=(a,w)=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++){let s=0,k=0;for(let j=-w;j<=w;j++){const g=Math.exp(-j*j*4.5/(w*w)),q=clamp(i+j,0,a.length-1);s+=a[q]*g;k+=g}o[i]=s/k}return o};
const TX=new Float32Array(N),TZ=new Float32Array(N);for(let i=0;i<N;i++){const a=Math.max(0,i-1),b=Math.min(N-1,i+1),dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l}
const HD=new Float32Array(N);for(let i=0;i<N;i++){let h=Math.atan2(TX[i],-TZ[i]);if(i){while(h-HD[i-1]>Math.PI)h-=2*Math.PI;while(h-HD[i-1]<-Math.PI)h+=2*Math.PI}HD[i]=h}
/* curvature: positive turns right */
export const K=smooth(HD.map((h,i)=>(HD[Math.min(N-1,i+1)]-HD[Math.max(0,i-1)])/2),5);
const BK=smooth(K.map(k=>clamp(k*11.5,-.50,.50)),6);

/* what waits on the way: kind, start, length, height */
export const FE=[
 {t:'deck',s:-3,l:17,h:.95},
 {t:'roll',s:99,l:27,h:.36,n:4},
 {t:'table',s:219,l:23,h:.95},
 {t:'rock',s:285,l:26},
 {t:'roll',s:428,l:18,h:.30,n:3},
 {t:'step',s:594,l:15,h:.42,n:3},
 {t:'table',s:664,l:27,h:1.15},
 {t:'roll',s:738,l:42,h:.38,n:6},
 {t:'table',s:884,l:28,h:1.2},
 {t:'drop',s:1055,l:13,h:.95},
 {t:'gap',s:1188,l:30,h:1.3},
 {t:'rock',s:1372,l:28},
 {t:'roll',s:1444,l:35,h:.36,n:5},
 {t:'step',s:1560,l:26,h:.55,n:5},
 {t:'table',s:1701,l:32,h:1.5},
 {t:'rock',s:1783,l:22},{t:'drop',s:1809,l:14,h:1.15},
 {t:'gap',s:2023,l:30,h:.85},
 {t:'table',s:2126,l:27,h:1.15},{t:'drop',s:2157,l:13,h:.95},
 {t:'roll',s:2320,l:16,h:.34,n:2},{t:'table',s:2339,l:25,h:1.1},
 {t:'rock',s:2391,l:26},
 {t:'step',s:2448,l:14,h:.42,n:3},
 {t:'rock',s:2546,l:20},
 {t:'table',s:2602,l:34,h:1.55}];
export const PARTS=[[0,'Start na Vížce'],[470,'Horní Krupka'],[860,'Pod lanovkou'],[1340,'Louka nad lesem'],[1548,'Kamenné lavice'],[1960,'Nad lesní cestou'],[2300,'Spodní les'],[2590,'Cílový skok']];
export const SPLITS=[540,1080,1620,2160];
const KIND={rock:1,step:1,deck:2,drop:2};
const fAt=s=>{for(const f of FE)if(s>=f.s&&s<f.s+f.l)return f;return null};
/* extra height of a feature, and how wide it is */
const lipLen=f=>Math.min(7.5,4+f.h*1.7);
const fY=(f,u)=>{const h=f.h,l=f.l;switch(f.t){
 case'deck':return u<8?h:h*(1-sst(8,l,u));
 case'roll':return h*.5*(1-Math.cos(u/l*f.n*6.28318));
 case'table':{const a=lipLen(f),d=a*1.55,p=l-d;return u<a?h*Math.pow(u/a,1.65):u<p?h:h*(1-sst(p,l,u))}
 case'gap':{const a=lipLen(f),d=a*1.6,p=l-d;return u<a?h*Math.pow(u/a,1.65):u<a+.9?lerp(h,h*.18,sst(a,a+.9,u)):u<p-1.6?h*.18:u<p?lerp(h*.18,h*1.0,sst(p-1.6,p,u)):h*(1-sst(p,l,u))}
 case'drop':return h*Math.min(1,u/(l*.55));
 case'step':{const q=u/l*f.n,k=q%1;return h*Math.min(1,k/.86)*(q<f.n?1:0)}
 case'rock':return 0}return 0};
/* bumps between boulders, gentle enough to ride */
const rk=(s,o)=>(Math.sin(s*2.3+o*1.7)*Math.sin(s*1.1-o*2.9)+Math.sin(s*3.7+1+o*.9)*.45)*.045;

/* fast lookup of the nearest metre */
const GX0=2930,GZ0=2560,GW=580,GH=1060,GC=2,GI=new Int16Array(GW*GH).fill(-1),RAD=17;{const d=new Float32Array(GW*GH).fill(1e9),r=Math.ceil(RAD/GC);for(let i=0;i<N;i+=2){const a=(X[i]-GX0)/GC|0,b=(Z[i]-GZ0)/GC|0;for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){const u=a+p,v=b+q;if(u<0||v<0||u>=GW||v>=GH)continue;const e=Math.hypot(GX0+(u+.5)*GC-X[i],GZ0+(v+.5)*GC-Z[i]);if(e<RAD&&e<d[v*GW+u]){d[v*GW+u]=e;GI[v*GW+u]=i}}}}
const nr={s:0,o:0};export const near=(x,z)=>{const u=(x-GX0)/GC|0,v=(z-GZ0)/GC|0;if(x<GX0||z<GZ0||u>=GW||v>=GH)return null;let i=GI[v*GW+u];if(i<0)return null;for(let k=0;k<4;k++){const t=(x-X[i])*TX[i]+(z-Z[i])*TZ[i];const j=clamp(Math.round(i+t),0,N-1);if(j===i)break;i=j}const t=(x-X[i])*TX[i]+(z-Z[i])*TZ[i];nr.s=clamp(i+t,0,LEN);nr.o=(x-X[i])*-TZ[i]+(z-Z[i])*TX[i];return nr};
const L=(a,s)=>{s=clamp(s,0,LEN);const i=Math.min(N-2,s|0);return lerp(a[i],a[i+1],s-i)};
export const pos=(s,o=0)=>{const x=L(X,s),z=L(Z,s),tx=L(TX,s),tz=L(TZ,s);return[x-tz*o,z+tx*o]};export const head=s=>L(HD,s),curve=s=>L(K,s);
const hash=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
/* keep trees off the trail */
export const clear=(x,z,h)=>{const n=near(x,z);if(!n)return false;const a=Math.abs(n.o),f=fAt(n.s);const w=(f&&KIND[f.t]!==1?4.4:3.5)+(n.s<26||n.s>FIN-14?7:0);return a<w||a<w+3&&hash(x,z)<.5||a<w+1.8&&h>9};

export function buildTrail(w){const{H,scene:SC,Q,U}=w,sh=!!Q.shadow,G=new T.Group;SC.add(G);
/* the ground exactly as its mesh is drawn */
const mh=(x,z)=>{const a=clamp(x/1675|0,0,3),b=clamp(z/1730|0,0,4),u=clamp((x-a*1675)/1675*168,0,167.999),v=clamp((z-b*1730)/1730*173,0,172.999),i=u|0,j=v|0,p=u-i,q=v-j,h=(I,J)=>H(a*1675+I/168*1675,b*1730+J/173*1730),A=h(i+1,j),B=h(i,j+1);if(p+q<=1){const O=h(i,j);return O+p*(A-O)+q*(B-O)}const E=h(i+1,j+1);return E+(1-p)*(B-E)+(1-q)*(A-E)};
const E=2.4,bankY=(b,o)=>{const q=b>0?-o:o;return -b*o+(q>1?Math.abs(b)*1.05*Math.pow(Math.min(q,E)-1,1.5):0)};
let YC;{const base=new Float32Array(N);for(let i=0;i<N;i++){let m=-1e9;for(const o of[-E,-1.3,0,1.3,E]){const x=X[i]-TZ[i]*o,z=Z[i]+TX[i]*o;m=Math.max(m,mh(x,z)-bankY(BK[i],o))}base[i]=m+.09}YC=smooth(base,9);for(let k=0;k<3;k++){const d=base.map((v,i)=>Math.max(0,v-YC[i])),m=d.map((v,i)=>{let q=0;for(let j=-5;j<=5;j++)q=Math.max(q,d[clamp(i+j,0,N-1)]);return q}),g=smooth(m,7);YC=YC.map((v,i)=>v+g[i])}}
const trailY=(s,o,x,z)=>{const a=Math.abs(o),e=Math.min(a,E)*Math.sign(o),b=L(BK,s);let y=L(YC,s)+bankY(b,e);const f=fAt(s);if(f){const wood=KIND[f.t]===2,m=wood?1-sst(1.45,1.5,a):1-sst(1.55,2.3,a);if(m>0)y+=m*(f.t==='rock'?rk(s,o)*Math.min(1,(s-f.s)/3,(f.s+f.l-s)/3):fY(f,s-f.s))}
 if(a>E){if(x===undefined)[x,z]=pos(s,o);const[ex,ez]=pos(s,e),m=mh(x,z);y=m+(y-mh(ex,ez))*(1-sst(E,6.2,a))-.5*sst(4.4,8.2,a)}return y};
const ground=(x,z)=>{const n=near(x,z),m=mh(x,z);return n&&Math.abs(n.o)<8.4?Math.max(m,trailY(n.s,n.o,x,z)):m};
w.groundH=ground;w.setNoGrass((x,z)=>{const n=near(x,z);return!!n&&(Math.abs(n.o)<2.1||n.s<18&&Math.abs(n.o)<6||n.s>FIN-10&&Math.abs(n.o)<5)});
const kind=(s,o)=>{if(Math.abs(o)>2.9)return 3;const f=fAt(s);return f&&Math.abs(o)<1.6?KIND[f.t]||0:0};

/* ---------- surface ---------- */
const HF=T.DataUtils.toHalfFloat;const dirt=(()=>{const n=512,h=new Float32Array(n*n),pm=new Float32Array(n*n),r=rng(41);const oct=(c,wt)=>{const m=n/c,v=Float32Array.from({length:m*m},r);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/c,t=y/c,i=u|0,j=t|0;let p=u-i,q=t-j;p=p*p*(3-2*p);q=q*q*(3-2*q);h[y*n+x]+=wt*lerp(lerp(v[j%m*m+i%m],v[j%m*m+(i+1)%m],p),lerp(v[(j+1)%m*m+i%m],v[(j+1)%m*m+(i+1)%m],p),q)}};oct(64,7);oct(32,4);oct(16,2.4);oct(8,1.5);oct(4,.9);
 for(let k=0;k<1700;k++){const cx=r()*n,cy=r()*n,R0=1.6+Math.pow(r(),5)*11,hh=R0*(.30+r()*.25),as=.65+r()*.35,an=r()*3.14,c=Math.cos(an),s=Math.sin(an),col=.35+r()*.65;for(let j=-Math.ceil(R0);j<=R0;j++)for(let i=-Math.ceil(R0);i<=R0;i++){const u=(i*c+j*s)/R0,v=(-i*s+j*c)/(R0*as),d=u*u+v*v;if(d<1){const q=((cy+j|0)&511)*n+((cx+i|0)&511),t=hh*Math.pow(1-d,.45);if(t>pm[q]*20){h[q]+=t-pm[q]*20*0;pm[q]=Math.max(pm[q],col*Math.min(1,(1-d)*4))}}}}
 const a=new Uint16Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;a[k*4]=HF(clamp((h[y*n+((x+1)&511)]-h[y*n+((x-1)&511)])*.5,-3,3));a[k*4+1]=HF(clamp((h[((y+1)&511)*n+x]-h[((y-1)&511)*n+x])*.5,-3,3));a[k*4+2]=HF(h[k]/18);a[k*4+3]=HF(pm[k])}
 const t=new T.DataTexture(a,n,n,T.RGBAFormat,T.HalfFloatType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Q.hi?10:4;t.needsUpdate=true;return t})();
const nrm=(m,rep)=>{const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',rep)};return m};
const surf=nrm(w.std({color:'#fff',envMapIntensity:.55,side:T.DoubleSide},{key:'trat',u:{uDi:{value:dirt},uNoi:{value:w.noiseTex}},vp:'attribute vec4 aT;varying vec4 vT;varying vec3 vPw,vNo;',vb:'vT=aT;vPw=position;vNo=normal;',fp:'varying vec4 vT;varying vec3 vPw,vNo;uniform sampler2D uDi,uNoi;uniform float uSnow,uAut;vec2 gG;float gRo;',fr:'roughnessFactor=gRo;',
 fm:`{vec2 q=vPw.xz;float gd=length(vRel),a=abs(vT.y);vec4 d1=texture2D(uDi,q/3.1),d2=texture2D(uDi,q/.97+.3);vec4 n1=texture2D(uNoi,q/17.),n2=texture2D(uNoi,q/3.7);float nz=(n1.r-.5)*1.6+(n2.g-.5)*.9;
  if(a+nz*1.5>7.2)discard;
  float wear=smoothstep(1.7,.25,a+nz*.45);vec3 di=mix(vec3(.098,.060,.034),vec3(.196,.130,.077),clamp(n1.g*.75+d1.b*.45-.1,0.,1.));di=mix(di,di*vec3(1.22,1.16,1.06)+.010,wear*.8);
  float pm=smoothstep(.42,.66,n2.a*.7+n1.r*.4)*mix(1.,.35,wear);float pb=max(smoothstep(.15,.5,d1.a)*pm,smoothstep(.45,.8,d2.a)*.5*mix(1.,.5,wear));vec3 st=mix(vec3(.125,.108,.088),vec3(.235,.21,.18),d1.a*.5+n2.r*.5);di=mix(di,st,pb*.8);
  vec3 lit=mix(vec3(.085,.055,.028),vec3(.155,.098,.045),d2.b*.8+n2.b*.4);lit=mix(lit,mix(vec3(.34,.15,.03),vec3(.40,.26,.05),n2.r),uAut*smoothstep(.52,.62,n2.a*.6+d2.b*.45)*.85);
  vec3 gr=mix(vec3(.095,.130,.034),vec3(.165,.160,.060),n1.b)*(.6+.8*d2.b);vec3 ed=mix(lit,gr,vT.w*.92);float e=smoothstep(1.35,2.5,a+nz);vec3 c=mix(di,ed,e);
  float rc=vT.z*smoothstep(2.3,1.7,a+nz*.5);vec4 s1=texture2D(uDi,q/7.3+.11);vec3 ro=mix(vec3(.13,.118,.102),vec3(.30,.275,.24),s1.b*.75+n2.r*.35)*(.75+.5*s1.a);ro=mix(ro,di*.8,smoothstep(.45,.30,s1.b+.25*s1.a)*.8);c=mix(c,ro,rc);
  c*=.72+.5*mix(d1.b,d2.b,.4)*1.15;
  float sn=uSnow*smoothstep(-.25,.35,nz+.35+a*.35-wear*.55);c=mix(c,vec3(.78,.83,.90)*(.86+.18*d1.b),sn*.93);
  gG=(d1.rg*mix(.30,.95,max(pm,rc))+d2.rg*.42*exp(-gd/14.))*mix(.75,1.,rc)*(1.-sn*.75)*exp(-gd/70.);gG+=s1.rg*rc*.9;gRo=mix(.94,.78,rc)-.1*pb;diffuseColor.rgb=c;}`}),`{vec3 W=normalize(vNo);W=normalize(W-vec3(gG.x,0.,gG.y)*.62);normal=normalize((viewMatrix*vec4(W,0.)).xyz);if(!gl_FrontFacing)normal=-normal;}`);
const OF=Q.hi?[-8.6,-6.8,-5.4,-4.2,-3.3,-2.7,-2.3,-1.9,-1.52,-1.44,-.95,-.45,0,.45,.95,1.44,1.52,1.9,2.3,2.7,3.3,4.2,5.4,6.8,8.6]:[-8.6,-5.6,-3.6,-2.6,-2.1,-1.52,-1.44,-.7,0,.7,1.44,1.52,2.1,2.6,3.6,5.6,8.6];
const rows=[];{const st=Q.hi?.7:1.1,ex=[];for(const f of FE){if(f.t==='drop'||f.t==='deck')ex.push(f.s,f.s+.02);if(f.t==='drop')ex.push(f.s+f.l-.015,f.s+f.l+.001);if(f.t==='step')for(let k=1;k<=f.n;k++)ex.push(f.s+f.l*(k-.14)/f.n,f.s+f.l*k/f.n-.01,f.s+f.l*k/f.n+.005);if(f.t==='table'||f.t==='gap')ex.push(f.s+lipLen(f))}for(let s=0;s<LEN;s+=st)rows.push(s);rows.push(LEN);for(const e of ex)if(e>0&&e<LEN)rows.push(e);rows.sort((a,b)=>a-b)}
const open=[];for(let i=0;i<=LEN;i+=6){let c=0;for(const o of[-9,-5.5,5.5,9]){const[x,z]=pos(i,o);c+=w.canopy(x,z)>3?1:0}open.push(1-c/4)}for(let k=0;k<2;k++)for(let i=1;i<open.length-1;i++)open[i]=(open[i-1]+open[i]*2+open[i+1])/4;const openAt=s=>{const i=clamp(s/6,0,open.length-1.01),j=i|0;return lerp(open[j],open[j+1],i-j)};
const chunks=[];{const m=OF.length,n=rows.length,P=new Float32Array(n*m*3),A=new Float32Array(n*m*4),Nn=new Float32Array(n*m*3);rows.forEach((s,i)=>{const op=openAt(s),f=fAt(s),rk_=f&&KIND[f.t]===1?Math.min(1,(s-f.s)/2+.2,(f.s+f.l-s)/2+.2):0;OF.forEach((o,j)=>{const k=i*m+j,[x,z]=pos(s,o);P[k*3]=x;P[k*3+1]=trailY(s,o,x,z);P[k*3+2]=z;A.set([s,o,rk_,op],k*4)})});
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=(Math.max(0,i-1)*m+j)*3,b=(Math.min(n-1,i+1)*m+j)*3,c=(i*m+Math.max(0,j-1))*3,d=(i*m+Math.min(m-1,j+1))*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[c],vy=P[d+1]-P[c+1],vz=P[d+2]-P[c+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1,g=y<0?-1:1;Nn.set([x/l*g,y/l*g,z/l*g],(i*m+j)*3)}
 const per=Q.hi?110:80;for(let a=0;a<n-1;a+=per){const b=Math.min(n-1,a+per),I=[];for(let i=0;i<b-a;i++)for(let j=0;j<m-1;j++){const k=i*m+j;I.push(k,k+1,k+m,k+1,k+m+1,k+m)}const g=new T.BufferGeometry,q=(b-a+1)*m;g.setAttribute('position',new T.BufferAttribute(P.slice(a*m*3,(a*m+q)*3),3));g.setAttribute('normal',new T.BufferAttribute(Nn.slice(a*m*3,(a*m+q)*3),3));g.setAttribute('aT',new T.BufferAttribute(A.slice(a*m*4,(a*m+q)*4),4));g.setIndex(I);g.computeBoundingSphere();const o=new T.Mesh(g,surf);o.receiveShadow=sh;o.castShadow=sh;G.add(o);chunks.push({o,s:(rows[a]+rows[b])/2,d:900})}}

/* ---------- wood, stone, tape, plants; one group per 90 m ---------- */
const wood=w.std({vertexColors:true,side:T.DoubleSide,roughness:.86,envMapIntensity:.5},{key:'drevo',u:{uNoi:{value:w.noiseTex}},vp:'varying vec3 vPw;varying vec3 vNo;',vb:'vPw=position;vNo=normal;',fp:'varying vec3 vPw,vNo;uniform sampler2D uNoi;uniform float uSnow;',fm:'{float n=texture2D(uNoi,vPw.xz*vec2(.9,.9)+vPw.y*.7).r,m=texture2D(uNoi,vec2(vPw.x+vPw.z,vPw.y)*vec2(3.1,.6)).g;diffuseColor.rgb*=.62+.42*n+.30*m;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.90),uSnow*smoothstep(.55,.9,vNo.y)*smoothstep(.3,.6,n)*.8);}'});
const boul=nrm(w.std({color:'#fff',envMapIntensity:.45},{key:'balvan',u:{uDi:{value:dirt},uNoi:{value:w.noiseTex}},vp:'varying vec3 vPw,vNo;',vb:'vPw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vNo=normalize(mat3(instanceMatrix)*normal);',fp:'varying vec3 vPw,vNo;uniform sampler2D uDi,uNoi;uniform float uSnow;vec2 gG;',fm:'{vec2 q=vPw.xz+vec2(vPw.y,-vPw.y)*.8;vec4 d=texture2D(uDi,q/2.7),n=texture2D(uNoi,q/5.);vec3 c=mix(vec3(.125,.115,.10),vec3(.31,.285,.25),d.b*.6+n.r*.5)*(.72+.45*n.g);c=mix(c,vec3(.075,.10,.030),smoothstep(.45,.75,n.b*.6+vNo.y*.45-.05)*.75);c=mix(c,vec3(.80,.85,.92),uSnow*smoothstep(.35,.75,vNo.y)*.92);diffuseColor.rgb*=c;gG=d.rg;}'}),'{vec3 W=normalize(vNo-vec3(gG.x,0.,gG.y)*.5);normal=normalize((viewMatrix*vec4(W,0.)).xyz);}');
const CH=90,grp=[];const cell=s=>{const i=clamp(s/CH|0,0,Math.ceil(LEN/CH));return grp[i]||(grp[i]={P:new Parts,rocks:[],fern:[],s:(i+.5)*CH})};
const r=rng(7),at=(s,o)=>{const[x,z]=pos(s,o);return[x,ground(x,z),z]};const pl='#9b7249',pd='#6d4d31',pw='#b98a58';
/* planks and posts of the wooden features */
for(const f of FE){if(KIND[f.t]!==2)continue;const P=cell(Math.max(0,f.s)).P;const n=Math.round(f.l/.21);for(let i=0;i<n;i++){const u=(i+.5)/n*f.l,s=f.s+u;if(s<0||f.t==='deck'&&u>9)continue;const y0=L(YC,s)+fY(f,u)+.015,y1=L(YC,s+.15)+fY(f,Math.min(f.l-.01,u+.15))+.015,[x,z]=pos(s,0),b=L(BK,s);P.add(new T.BoxGeometry(3.0,.055,f.l/n*.90),[pl,pw,'#a87f52','#8c6640'][r()*4|0],x,y0,z,0,0,0);const k=P.p.length-108,q=new T.Matrix4().compose(new T.Vector3(x,y0,z),new T.Quaternion().setFromEuler(new T.Euler(Math.atan2(y1-y0,.15),-head(s),-b*0-Math.atan(b),'YXZ')),new T.Vector3(1,1,1)),bg=new T.BoxGeometry(3.0+r()*.10,.055,f.l/n*.90).toNonIndexed().applyMatrix4(q);for(let v=0;v<108;v++){P.p[k+v]=bg.attributes.position.array[v];P.n[k+v]=bg.attributes.normal.array[v]}}
 for(let u=.6;u<Math.min(f.l,f.t==='deck'?9:99);u+=2.1)for(const o of[-1.38,1.38]){const s=f.s+u;if(s<0)continue;const[x,z]=pos(s,o),y=L(YC,s)-L(BK,s)*o+fY(f,u);P.rod([x,mh(x,z)-.4,z],[x,y-.03,z],.085,pd,7)}
 for(const o of[-1.36,1.36])for(let u=0;u<Math.min(f.l,f.t==='deck'?9:99)-2;u+=2){const a=f.s+u,b=a+2.02;if(a<0)continue;const[x,z]=pos(a,o),[x2,z2]=pos(b,o);P.rod([x,L(YC,a)-L(BK,a)*o+fY(f,u)-.12,z],[x2,L(YC,b)-L(BK,b)*o+fY(f,Math.min(f.l-.01,u+2.02))-.12,z2],.08,pd,6)}}
/* boulders */
for(const f of FE)if(f.t==='rock')for(let i=0;i<f.l*(Q.hi?6.5:4);i++){const s=f.s+r()*f.l,o=(r()-.5)*2*(r()<.35?3.8:2.1),a=Math.abs(o),big=a>1.75;const q=big?.28+r()*r()*.75:.14+r()*.20,[x,y,z]=at(s,o);cell(s).rocks.push([x,y+(big?q*.12:-q*.42),z,q,r()*6,r()*6])}
 else if(f.t==='step')for(let k=1;k<=f.n;k++){const s=f.s+f.l*k/f.n-.45;for(const o of[-1.25,-.42,.45,1.28]){const[x,z]=pos(s,o+(r()-.5)*.15);cell(s).rocks.push([x,trailY(s,o,x,z)-.36,z,.52+r()*.10,r()*.5-.25-head(s),0,1])}for(const o of[-2.5,2.4]){const[x,y,z]=at(s,o+r()*.4);cell(s).rocks.push([x,y,z,.35+r()*.4,r()*6,r()*6])}}
 else if(f.t==='gap'||f.t==='table'){const u=lipLen(f);for(const o of[-2.6,2.6])for(let k=0;k<3;k++){const s=f.s+u*(.5+k*.3),[x,y,z]=at(s,o*(1+r()*.2));cell(s).rocks.push([x,y-.05,z,.2+r()*.25,r()*6,r()*6])}}
for(let i=0;i<LEN*(Q.hi?.8:.45);i++){const s=r()*LEN,o=(r()<.5?-1:1)*(2.6+r()*r()*9),[x,y,z]=at(s,o);cell(s).rocks.push([x,y-.03,z,.10+Math.pow(r(),4)*1.1,r()*6,r()*6])}
/* logs, stumps, ferns */
for(let i=0;i<LEN/26;i++){const s=30+r()*(LEN-90),sd=r()<.5?-1:1;if(openAt(s)>.55)continue;const o=sd*(3.6+r()*3.5),[x,y,z]=at(s,o),P=cell(s).P;if(r()<.55){const h=.35+r()*.35,q=.18+r()*.16;P.add(new T.CylinderGeometry(q,q*1.35,h+.3,11),'#4d3b2b',x,y+h/2-.1,z).add(new T.CylinderGeometry(q*.96,q*.96,.02,11),'#c79a63',x,y+h+.055,z)}else{const a=head(s)+(r()-.5)*.5,l=2+r()*3,q=.13+r()*.11,dx=Math.sin(a)*l,dz=-Math.cos(a)*l;P.rod([x,y+q*.7,z],[x+dx,ground(x+dx,z+dz)+q*.7,z+dz],q,'#57432f',10)}}
for(let i=0;i<LEN*(Q.hi?3.2:1.1);i++){const s=r()*LEN,op=openAt(s);if(r()<op*.93)continue;const o=(r()<.5?-1:1)*(2.35+Math.pow(r(),1.6)*7),f=fAt(s);if(f&&Math.abs(o)<2.9)continue;const[x,y,z]=at(s,o);cell(s).fern.push([x,y-.03,z,.34+r()*.52,r()*6.28])}
/* tape: outer edge of turns and both sides of features */
{const post=[];const run=(a,b,sd,o0=3.15)=>{let p=null;const n=Math.max(1,Math.round((b-a)/4.2));for(let i=0;i<=n;i++){const s=lerp(a,b,i/n);if(s<8||s>FIN-1)continue;const[x,y,z]=at(s,sd*(o0+r()*.12)),P=cell(s).P,top=y+1.12;P.rod([x,y-.3,z],[x+(r()-.5)*.08,top+.12,z+(r()-.5)*.08],.034,'#c9b08a',5);if(p&&p.i===i-1){const m=9;for(let k=0;k<m;k++){const A=k/m,B=(k+1)/m,q=t=>[lerp(p.x,x,t),lerp(p.y,top,t)-Math.sin(t*3.1416)*.16,lerp(p.z,z,t)],a0=q(A),b0=q(B),g=new T.BufferGeometry,hh=.045;g.setAttribute('position',new T.Float32BufferAttribute([a0[0],a0[1]-hh,a0[2],b0[0],b0[1]-hh,b0[2],b0[0],b0[1]+hh,b0[2],a0[0],a0[1]-hh,a0[2],b0[0],b0[1]+hh,b0[2],a0[0],a0[1]+hh,a0[2]],3));g.computeVertexNormals();P.raw(g,k%2?'#f3f1ec':'#d0322a')}}p={x,y:top,z,i}}};
 let i=20;while(i<FIN-30){const k=K[i];if(Math.abs(k)>.022){let j=i;const sg=Math.sign(k);while(j<FIN-30&&K[j]*sg>.014)j++;if(j-i>9)run(i-4,j+2,-sg);i=j+3}else i++}
 for(const f of FE)if(f.t!=='roll'&&f.t!=='deck'&&f.s<FIN-40){const m=f.s+f.l/2;for(const sd of[-1,1])if(-Math.sign(L(K,m))!==sd||Math.abs(L(K,m))<.014)run(f.s-3,f.s+f.l+2,sd,3.3)}
 for(const sd of[-1,1])run(FIN-46,FIN-3,sd,3.4)}
/* boards */
const board=(lines,W=420,Hh=170,bg='#1f5a43',fg='#fff')=>w.cvt(W,Hh,(g,a,b)=>{g.fillStyle=bg;g.fillRect(0,0,a,b);g.strokeStyle='#e8b23e';g.lineWidth=8;g.strokeRect(9,9,a-18,b-18);g.textAlign='center';g.textBaseline='middle';lines.forEach(([t,f,y,c])=>{g.font=f;g.fillStyle=c||fg;g.fillText(t,a/2,y)})});
const sign=(s,o,t,sw=1.7,shh=.69,hh=1.55)=>{const[x,y,z]=at(s,o),a=-head(s),P=cell(s).P,c=Math.cos(a),q=Math.sin(a);for(const e of[-1,1]){const X=x+c*e*sw*.46,Z=z-q*e*sw*.46;P.rod([X,ground(X,Z)-.3,Z],[X,y+hh+shh/2+.05,Z],.045,pd,6)}for(const f of[0,Math.PI]){const m=new T.Mesh(new T.PlaneGeometry(sw,shh),w.lam({map:t}));m.position.set(x+Math.sin(a+f)*.05,y+hh,z+Math.cos(a+f)*.05);m.rotation.y=a+f;m.castShadow=sh;G.add(m);chunks.push({o:m,s,d:220})}};
PARTS.forEach(([s,n],i)=>{if(i)sign(s,(L(K,s)>0?1:-1)*3.9,board([[n,'800 44px Bitter,Georgia,serif',66],[`${(LEN-30-s).toLocaleString('cs-CZ')} m do cíle`,'600 30px Inter,sans-serif',122,'#e8b23e']]))});
const warn=w.cvt(256,256,(g,a)=>{g.clearRect(0,0,a,a);g.fillStyle='#e8b23e';g.beginPath();g.moveTo(128,14);g.lineTo(246,228);g.lineTo(10,228);g.closePath();g.fill();g.strokeStyle='#1d1500';g.lineWidth=12;g.stroke();g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(66,196);g.lineTo(112,196);g.quadraticCurveTo(142,190,160,150);g.stroke();g.beginPath();g.arc(178,112,15,0,7);g.fillStyle='#1d1500';g.fill()});
for(const f of FE)if((f.t==='gap'||f.t==='drop'||f.h>1.4)&&f.s>30){const s=f.s-17,[x,y,z]=at(s,3.3),m=new T.Mesh(new T.PlaneGeometry(.62,.62),w.lam({map:warn,transparent:true,alphaTest:.4,side:T.DoubleSide}));m.position.set(x,y+1.35,z);m.rotation.y=-head(s);G.add(m);cell(s).P.rod([x,y-.3,z],[x,y+1.5,z],.03,pd,5);chunks.push({o:m,s,d:200})}
/* start hut */
{const s=3.2,a=-head(s),y=L(YC,s)+.95,[x,z]=pos(s,0),P=new Parts;for(const X of[-2.3,2.3])for(const Zz of[-2.2,2.2])P.box(.16,3.6,.16,pd,X,1.3,Zz);P.box(5.4,.12,5.6,'#6b4a33',0,3.25,0,.10).box(4.8,.2,.12,pw,0,2.95,-2.2).box(4.8,.2,.12,pw,0,2.95,2.2);for(const X of[-2.3,2.3])P.box(.06,.95,4.4,pl,X,.55,0).box(.10,.10,4.6,pd,X,1.06,0);P.box(3.4,.12,4.6,pd,0,-.08,0);const o=new T.Mesh(P.geo(),wood);o.position.set(x,y,z);o.rotation.y=a;o.castShadow=o.receiveShadow=sh;G.add(o);const b=new T.Mesh(new T.PlaneGeometry(4.6,.72),w.lam({map:board([['START','800 92px Bitter,Georgia,serif',66]],760,120,'#e8b23e','#1d1500')}));b.position.set(x+Math.sin(head(s))*2.32,y+3.35,z-Math.cos(head(s))*2.32);b.rotation.y=a+Math.PI;G.add(b);const c=b.clone();c.position.set(x-Math.sin(head(s))*2.32,y+3.35,z+Math.cos(head(s))*2.32);c.rotation.y=a;G.add(c);chunks.push({o,s,d:900},{o:b,s,d:500},{o:c,s,d:500})}
/* finish arch */
{const s=FIN,a=-head(s),[x,z]=pos(s,0),y=L(YC,s),pts=[];for(let i=0;i<=16;i++){const t=i/16*Math.PI;pts.push([Math.cos(t)*-3.7,Math.pow(Math.sin(t),.55)*4.3-.2,0])}const P=new Parts;P.tube(pts,.46,'#d99a1c',44,12);const o=new T.Mesh(P.geo(),w.std({vertexColors:true,roughness:.55},{key:'oblouk'}));o.position.set(x,y,z);o.rotation.y=a;o.castShadow=sh;G.add(o);const t=board([['CÍL','800 100px Bitter,Georgia,serif',68]],620,130,'#173f30');for(const f of[0,Math.PI]){const b=new T.Mesh(new T.PlaneGeometry(3.3,.69),w.lam({map:t}));b.position.set(x+Math.sin(a+f)*.5,y+4.05,z+Math.cos(a+f)*.5);b.rotation.y=a+f;G.add(b);chunks.push({o:b,s,d:500})}const q=new T.Mesh(new T.PlaneGeometry(4.4,1.1).rotateX(-Math.PI/2),w.lam({map:w.cvt(256,64,(g,W,Hh)=>{for(let j=0;j<4;j++)for(let i=0;i<16;i++){g.fillStyle=(i+j)%2?'#111':'#f4f1ea';g.fillRect(i*16,j*16,16,16)}}),polygonOffset:true,polygonOffsetFactor:-4}));q.position.set(x,L(YC,s)+.03,z);q.rotation.order='YXZ';q.rotation.set(Math.atan2(L(YC,s-.5)-L(YC,s+.5),-1)*0+Math.atan(L(YC,s+.5)-L(YC,s-.5)),a,0);G.add(q);chunks.push({o,s,d:900},{o:q,s,d:300})}
/* build the groups */
const rg=(()=>{const g=new T.IcosahedronGeometry(1,2),q=rng(5),P=g.attributes.position,m=new Map;const c=[...Array(9)].map(()=>{const v=new T.Vector3(q()-.5,(q()-.5)*.8,q()-.5).normalize();return[v,.62+q()*.25]});const v=new T.Vector3;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);let k=1;for(const[n,d]of c){const e=v.dot(n);if(e>d)k=Math.min(k,d/e)}P.setXYZ(i,v.x*k,v.y*k*.82,v.z*k)}g.computeVertexNormals();return g})();
const fg=(()=>{const p=[],n=[],uv=[],ix=[];for(let k=0;k<9;k++){const a=k*.698+(k%2)*.2,c=Math.cos(a),s=Math.sin(a),e=.55+(k%3)*.16;let q=[[0,.02],[.45,.48*e+.12],[1.0,.34*e+.03]];for(let j=0;j<3;j++){const b=p.length/3,wd=.23;for(const t of[-1,1]){p.push(c*q[j][0]-s*t*wd,q[j][1],s*q[j][0]+c*t*wd);n.push(c*.35,.9,s*.35);uv.push(.015+q[j][0]*.47,.75+t*.235)}if(j<2)ix.push(b,b+1,b+2,b+1,b+3,b+2)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g})();
const fernM=w.lam({map:w.leafTex,alphaTest:.4,side:T.DoubleSide,alphaToCoverage:!!Q.post},{key:'kapradi',vp:'uniform float uTime;varying float vH;',vb:'vH=position.y;{vec4 q=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(uTime*1.6+q.x+q.z)*.05*position.y;}',fp:'varying float vH;uniform float uAut,uSnow;',fm:'{vec4 t=texture2D(map,vMapUv);vec3 c=mix(vec3(.085,.165,.030),mix(vec3(.21,.115,.030),vec3(.165,.145,.035),t.r),uAut*.75);c=mix(c,vec3(.27,.20,.11),uSnow*.8);c=mix(c,vec3(.78,.83,.90),uSnow*smoothstep(.25,.5,vH)*.7);diffuseColor.rgb=c*(.35+1.35*t.r)*(.35+.9*smoothstep(0.,.4,vH));}'});{const ob=fernM.onBeforeCompile;fernM.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}}
const M4=new T.Matrix4,qt=new T.Quaternion,eu=new T.Euler,v1=new T.Vector3,v2=new T.Vector3;for(const c of grp){if(!c)continue;const add=(o,d)=>{G.add(o);chunks.push({o,s:c.s,d})};
 if(c.P.p.length){const o=new T.Mesh(c.P.geo(),wood);o.castShadow=o.receiveShadow=sh;add(o,Q.hi?420:260)}
 if(c.rocks.length){const o=new T.InstancedMesh(rg,boul,c.rocks.length);c.rocks.forEach((q,i)=>{qt.setFromEuler(eu.set(q[6]?0:q[5],q[4],0,'YXZ'));M4.compose(v1.set(q[0],q[1],q[2]),qt,q[6]?v2.set(q[3]*1.05,q[3]*.62,q[3]*1.15):v2.set(q[3],q[3]*.85,q[3]));o.setMatrixAt(i,M4)});o.castShadow=o.receiveShadow=sh;o.computeBoundingSphere();add(o,Q.hi?260:160)}
 if(c.fern.length){const o=new T.InstancedMesh(fg,fernM,c.fern.length);c.fern.forEach((q,i)=>{qt.setFromEuler(eu.set(0,q[4],0));M4.compose(v1.set(q[0],q[1],q[2]),qt,v2.set(q[3],q[3],q[3]));o.setMatrixAt(i,M4)});o.receiveShadow=sh;o.computeBoundingSphere();add(o,Q.hi?120:60)}}
const fans=buildFans(w,{pos,head,ground,FIN,K,G,FE});
const cp=new T.Vector3;const update=(dt,s)=>{const p=w.camera.position;for(const c of chunks){const[x,z]=pos(c.s);c.o.visible=Math.hypot(x-p.x,z-p.z)<c.d+60}fans.update(dt,s)};
return{ground,trailY,mh,kind,fAt,update,fans,group:G,yc:s=>L(YC,s),bank:s=>L(BK,s)}}
