/* Sjezdová trať z Komáří vížky k dolní stanici lanovky: tvar, povrch a okolí.
   s = metry po trati, o = metry vpravo od osy. */
import {T,Parts,clamp,lerp,sst} from './krajina.js?v=21';
import {postavOkoli} from './okoli.js?v=21';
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
 {t:'table',s:217,l:26,h:1.25},
 {t:'rock',s:285,l:26},
 {t:'root',s:346,l:27},
 {t:'roll',s:428,l:18,h:.30,n:3},
 {t:'step',s:594,l:15,h:.42,n:3},
 {t:'table',s:662,l:30,h:1.5},
 {t:'roll',s:738,l:42,h:.38,n:6},
 {t:'root',s:812,l:26},
 {t:'table',s:884,l:28,h:1.4},
 {t:'drop',s:1055,l:13,h:.95},
 {t:'gap',s:1188,l:30,h:1.3},
 {t:'most',s:1258,l:27,h:.55},
 {t:'root',s:1296,l:28},
 {t:'rock',s:1372,l:28},
 {t:'roll',s:1444,l:35,h:.36,n:5},
 {t:'step',s:1560,l:26,h:.55,n:5},
 {t:'root',s:1640,l:32},
 {t:'table',s:1700,l:34,h:1.75},
 {t:'rock',s:1783,l:22},{t:'drop',s:1809,l:14,h:1.15},
 {t:'root',s:1898,l:36},
 {t:'gap',s:2023,l:30,h:.85},
 {t:'table',s:2125,l:29,h:1.35},{t:'drop',s:2157,l:13,h:.95},
 {t:'root',s:2262,l:38},
 {t:'roll',s:2320,l:16,h:.34,n:2},{t:'table',s:2338,l:27,h:1.3},
 {t:'rock',s:2391,l:26},
 {t:'step',s:2448,l:14,h:.42,n:3},
 {t:'rock',s:2546,l:20},
 {t:'table',s:2601,l:36,h:1.8}];
/* wooden banks on the outer side of the sharpest bends */
export const STENY=[[938,966],[1226,1252],[2176,2199],[2362,2384]];
/* wet places */
export const MOKRO=[[856,874],[1256,1288],[2236,2256],[2500,2524]];
export const PARTS=[[0,'Start na Vížce'],[470,'Horní Krupka'],[860,'Pod lanovkou'],[1340,'Louka nad lesem'],[1548,'Kamenné lavice'],[1960,'Nad lesní cestou'],[2300,'Spodní les'],[2590,'Cílový skok']];
export const SPLITS=[540,1080,1620,2160];
export const KIND={rock:1,step:1,root:4,deck:2,drop:2,most:2};
export const fAt=s=>{for(const f of FE)if(s>=f.s&&s<f.s+f.l)return f;return null};
/* extra height of a feature, and how wide it is */
export const lipLen=f=>Math.min(7.5,4+f.h*1.7);
export const fY=(f,u)=>{const h=f.h,l=f.l;switch(f.t){
 case'deck':return u<8?h:h*(1-sst(8,l,u));
 case'roll':return h*.5*(1-Math.cos(u/l*f.n*6.28318));
 case'table':{const a=lipLen(f),d=a*1.55,p=l-d;return u<a?h*Math.pow(u/a,1.65):u<p?h:h*(1-sst(p,l,u))}
 case'gap':{const a=lipLen(f),d=a*1.6,p=l-d;return u<a?h*Math.pow(u/a,1.65):u<a+.9?lerp(h,h*.18,sst(a,a+.9,u)):u<p-1.6?h*.18:u<p?lerp(h*.18,h*1.0,sst(p-1.6,p,u)):h*(1-sst(p,l,u))}
 case'drop':return h*Math.min(1,u/(l*.55));
 case'step':{const q=u/l*f.n,k=q%1;return h*Math.min(1,k/.86)*(q<f.n?1:0)}
 case'most':return h*sst(0,3.2,u)*(1-sst(l-3.2,l,u));
 case'rock':case'root':return 0}return 0};
/* fast lookup of the nearest metre */
const GX0=2930,GZ0=2560,GW=580,GH=1060,GC=2,GI=new Int16Array(GW*GH).fill(-1),RAD=17;{const d=new Float32Array(GW*GH).fill(1e9),r=Math.ceil(RAD/GC);for(let i=0;i<N;i+=2){const a=(X[i]-GX0)/GC|0,b=(Z[i]-GZ0)/GC|0;for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){const u=a+p,v=b+q;if(u<0||v<0||u>=GW||v>=GH)continue;const e=Math.hypot(GX0+(u+.5)*GC-X[i],GZ0+(v+.5)*GC-Z[i]);if(e<RAD&&e<d[v*GW+u]){d[v*GW+u]=e;GI[v*GW+u]=i}}}}
const nr={s:0,o:0};export const near=(x,z)=>{const u=(x-GX0)/GC|0,v=(z-GZ0)/GC|0;if(x<GX0||z<GZ0||u>=GW||v>=GH)return null;let i=GI[v*GW+u];if(i<0)return null;for(let k=0;k<4;k++){const t=(x-X[i])*TX[i]+(z-Z[i])*TZ[i];const j=clamp(Math.round(i+t),0,N-1);if(j===i)break;i=j}const t=(x-X[i])*TX[i]+(z-Z[i])*TZ[i];nr.s=clamp(i+t,0,LEN);nr.o=(x-X[i])*-TZ[i]+(z-Z[i])*TX[i];return nr};
export const L=(a,s)=>{s=clamp(s,0,LEN);const i=Math.min(N-2,s|0);return lerp(a[i],a[i+1],s-i)};
export const pos=(s,o=0)=>{const x=L(X,s),z=L(Z,s),tx=L(TX,s),tz=L(TZ,s);return[x-tz*o,z+tx*o]};export const head=s=>L(HD,s),curve=s=>L(K,s);
export const hash=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
/* keep trees off the trail */
export const clear=(x,z,h)=>{const n=near(x,z);if(!n)return false;const a=Math.abs(n.o),f=fAt(n.s);const w=(f&&KIND[f.t]!==1?4.4:3.5)+(n.s<26||n.s>FIN-14?7:0);return a<w||a<w+3&&hash(x,z)<.5||a<w+1.8&&h>9};

/* ================= the trail itself ================= */
/* smooth noise for the shape of the ground */
const nh=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let p=x-i,q=y-j;p=p*p*(3-2*p);q=q*q*(3-2*q);return(nh(i,j)*(1-p)+nh(i+1,j)*p)*(1-q)+(nh(i,j+1)*(1-p)+nh(i+1,j+1)*p)*q};
/* where most wheels go: outwards in the bends, wandering on the straights */
const LIN=smooth(Array.from({length:N},(_,s)=>clamp(-K[s]*17,-1.05,1.05)+(Math.sin(s*.061+1.3)*.42+Math.sin(s*.173)*.20)*(1-Math.min(1,Math.abs(K[s])*22))),4);
/* bumps left by brakes in front of the bends */
const BRZ=smooth(Array.from({length:N},(_,s)=>{let m=0;for(let i=5;i<20;i++)m=Math.max(m,Math.abs(K[Math.min(N-1,s+i)]));return Math.abs(K[s])<.032&&m>.036&&!fAt(s)?clamp((m-.036)*2.2+.022,0,.050):0}),3);
/* length along the surface: longer than s where the ground goes up or down */
const DEL=[];{let c=0;for(const f of FE){if(KIND[f.t]===2)continue;const n=Math.ceil(f.l/.005),a=[0];let h=fY(f,0);for(let i=1;i<=n;i++){const g=i===n?0:fY(f,f.l*i/n);c+=Math.hypot(f.l/n,g-h)-f.l/n;h=g;a.push(c)}a[0]=a[1];DEL.push([f.s,f.l,n,a])}}
export const delka=s=>{let e=0;for(const[a,l,n,t]of DEL){if(s<a)break;if(s>=a+l){e=t[n];continue}const q=(s-a)/l*n,i=q|0;return s+lerp(t[i],t[i+1],q-i)}return s+e};
export const linie=s=>L(LIN,s);
/* wet places: 0..1 */
export const mokro=(s,o)=>{for(const[a,b]of MOKRO)if(s>a-3&&s<b+3){const e=Math.min(1,(s-a+3)/5,(b+3-s)/5);return e*sst(.44,.66,vn(s*.42,o*.55+7)*.75+.25*vn(s*1.7,o*1.9)+.10*(1-Math.min(1,Math.abs(o-linie(s))/1.2)))}return 0};
/* things a wheel climbs over: roots and stones sorted by metre */
const HR=Array.from({length:N+2},()=>[]);
export const KORENY=[],KAMENY=[];
{const r=rng(7711);for(const f of FE){if(f.t==='root'){let s=f.s+1;while(s<f.s+f.l-1){/* one root crosses the whole path, thinner ones branch off */const an=(r()-.5)*1.1,o0=r()<.5?-3.0-r():3.0+r(),dir=-Math.sign(o0),R=.040+r()*r()*.060,pt=[];let o=o0,q=s,a=an;const n=11+r()*5|0;for(let i=0;i<=n;i++){pt.push([q,o,R*(1-.62*i/n),(.35+.65*Math.sin(Math.min(1,i/n*1.5+.12)*2.6))*Math.min(1,.052/R)]);a+=(r()-.5)*.95;a*=.82;o+=dir*.48*Math.cos(a);q+=.48*Math.sin(a)}KORENY.push(pt);
   for(let k=0;k<3;k++)if(r()<.8){const i=2+r()*(n-5)|0,b=[];let[q1,o1,R1]=pt[i],a1=(r()<.5?-1:1)*(.7+r()*.6);for(let j=0;j<=6;j++){b.push([q1,o1,R1*.72*(1-.75*j/6),.8*(1-j/7)*Math.min(1,.052/R1)]);o1+=dir*.30*Math.cos(a1);q1+=.30*Math.sin(a1);a1+=(r()-.5)*.5}KORENY.push(b)}s+=.55+r()*1.35}}
  else if(f.t==='rock')for(let i=0;i<f.l*5.2;i++){const s=f.s+1+r()*(f.l-2),o=(r()-.5)*4.8,R=.13+r()*r()*.42;KAMENY.push({s,o,R,h:(.030+r()*Math.min(.085,R*.32))*(Math.abs(o)>1.5?1.6:1),k:r()*99|0,a:r()*6.28})}}}
for(const b of KORENY)for(let i=0;i<b.length-1;i++){const A=b[i],B=b[i+1];if(Math.max(Math.abs(A[1]),Math.abs(B[1]))>2.6&&Math.min(Math.abs(A[1]),Math.abs(B[1]))>2.6)continue;const m=Math.min(A[0],B[0])-.3,M=Math.max(A[0],B[0])+.3;for(let k=Math.max(0,m|0);k<=Math.min(N,M|0);k++)HR[k].push([A[0],A[1],B[0],B[1],(A[2]*A[3]+B[2]*B[3])*.5*1.5,Math.max(.10,A[2]*2.1)])}
for(const k of KAMENY)for(let i=Math.max(0,k.s-k.R*1.2|0);i<=Math.min(N,k.s+k.R*1.2|0);i++)HR[i].push([k.s,k.o,k.R*1.15,k.h]);
export const hrb=(s,o)=>{const l=HR[clamp(s|0,0,N)];if(!l.length)return 0;let h=0;for(const q of l){if(q.length===4){const x=(s-q[0])/q[2],y=(o-q[1])/q[2],d=x*x+y*y;if(d<1)h=Math.max(h,q[3]*(1-d)*(1+d*.6))}else{const dx=q[2]-q[0],dy=q[3]-q[1],t=clamp(((s-q[0])*dx+(o-q[1])*dy)/(dx*dx+dy*dy+1e-9),0,1),d=Math.hypot(s-q[0]-dx*t,o-q[1]-dy*t)/q[5];if(d<1)h=Math.max(h,q[4]*(1-d*d)*(1-d*d*.35))}}return h};

export async function buildTrail(w){const{H,scene:SC,Q,U}=w,sh=!!Q.shadow,G=new T.Group;SC.add(G);
/* the ground exactly as its mesh is drawn */
const mh=(x,z)=>{const a=clamp(x/1675|0,0,3),b=clamp(z/1730|0,0,4),u=clamp((x-a*1675)/1675*168,0,167.999),v=clamp((z-b*1730)/1730*173,0,172.999),i=u|0,j=v|0,p=u-i,q=v-j,h=(I,J)=>H(a*1675+I/168*1675,b*1730+J/173*1730),A=h(i+1,j),B=h(i,j+1);if(p+q<=1){const O=h(i,j);return O+p*(A-O)+q*(B-O)}const E=h(i+1,j+1);return E+(1-p)*(B-E)+(1-q)*(A-E)};
const E=2.4,bankY=(b,o)=>{const q=b>0?-o:o;return -b*o+(q>1?Math.abs(b)*1.05*Math.pow(Math.min(q,E)-1,1.5):0)};
let YC;{const base=new Float32Array(N);for(let i=0;i<N;i++){let m=-1e9;for(const o of[-E,-1.3,0,1.3,E]){const x=X[i]-TZ[i]*o,z=Z[i]+TX[i]*o;m=Math.max(m,mh(x,z)-bankY(BK[i],o))}base[i]=m+.13}YC=smooth(base,9);for(let k=0;k<3;k++){const d=base.map((v,i)=>Math.max(0,v-YC[i])),m=d.map((v,i)=>{let q=0;for(let j=-5;j<=5;j++)q=Math.max(q,d[clamp(i+j,0,N-1)]);return q}),g=smooth(m,7);YC=YC.map((v,i)=>v+g[i])}}
/* ruts, brake bumps, loose edges, puddles */
const drobne=(s,o,a)=>{if(a>4.6)return 0;const f=fAt(s);if(f&&KIND[f.t]===2&&a<1.6)return 0;const k=f?KIND[f.t]===1?.25:f.t==='root'?.5:.45:1,l=o-L(LIN,s),q=Math.abs(l),e=1-sst(3.4,4.6,a);let y=-.050*Math.exp(-(l*l)/.13)+.026*Math.exp(-((q-.72)*(q-.72))/.055);y+=(vn(s*2.9,o*2.9)-.5)*(.020+.040*sst(.6,2.0,q))+(vn(s*7.1+3,o*7.1)-.5)*(.006+.016*sst(.7,1.8,q));y*=k;const b=L(BRZ,s);if(b>.002)y+=b*Math.sin(s*5.35+Math.sin(o*1.7)*.9)*Math.exp(-q*q/.9);const m=mokro(s,o);if(m>0)y=y*(1-m*.85)-.045*m;return y*e};
const trailY=(s,o,x,z)=>{const a=Math.abs(o),e=Math.min(a,E)*Math.sign(o),b=L(BK,s);let y=L(YC,s)+bankY(b,e);const f=fAt(s);if(f){const wood=KIND[f.t]===2,m=wood?1-sst(1.45,1.5,a):1-sst(1.55,2.3,a);if(m>0)y+=m*fY(f,s-f.s)}
 if(a>E){if(x===undefined)[x,z]=pos(s,o);const[ex,ez]=pos(s,e),m=mh(x,z);y=m+(y-mh(ex,ez))*(1-sst(E,6.2,a))-.5*sst(4.4,8.2,a)}return y};
const vizY=(s,o,x,z)=>{const f=Math.abs(o)<1.55&&fAt(s);return trailY(s,o,x,z)+drobne(s,o,Math.abs(o))-(f&&KIND[f.t]===2?(1-sst(1.45,1.5,Math.abs(o)))*fY(f,s-f.s):0)};
/* what the wheels feel */
const ground=(x,z)=>{const n=near(x,z),m=mh(x,z);if(!n||Math.abs(n.o)>=8.4)return m;const s=n.s,o=n.o;return Math.max(m,trailY(s,o,x,z))};
/* the same with every rut, root and stone, for the suspension */
const povrch=(x,z)=>{const n=near(x,z),m=mh(x,z);if(!n||Math.abs(n.o)>=8.4)return m+(vn(x*2.3,z*2.3)-.5)*.10;const s=n.s,o=n.o,a=Math.abs(o);return Math.max(m,trailY(s,o,x,z)+drobne(s,o,a))+(a<3?hrb(s,o):0)};
const holy=(x,z)=>{const n=near(x,z),m=mh(x,z);return n&&Math.abs(n.o)<8.4?Math.max(m,vizY(n.s,n.o,x,z)):m};
w.groundH=holy;w.setNoGrass((x,z)=>{const n=near(x,z);if(!n)return false;const q=Math.abs(n.o-L(LIN,n.s)),a=Math.abs(n.o),h=hash(x,z);return q<.90+h*.55&&a<3||a<1.15+h*.35||n.s<18&&a<6||n.s>FIN-10&&a<5||a<3.6&&STENY.some(([p,r])=>n.s>p-1&&n.s<r+1)});
const stena=(s,o)=>{const k=L(K,s);if(o*-Math.sign(k)<.55)return false;for(const[a,b]of STENY)if(s>a&&s<b)return true;return false};
const kind=(s,o)=>{if(Math.abs(o)>2.9)return 3;const f=fAt(s);if(f&&Math.abs(o)<1.6&&KIND[f.t])return KIND[f.t];return stena(s,o)?2:0};
const open=[];for(let i=0;i<=LEN;i+=6){let c=0;for(const o of[-9,-5.5,5.5,9]){const[x,z]=pos(i,o);c+=w.canopy(x,z)>3?1:0}open.push(1-c/4)}for(let k=0;k<2;k++)for(let i=1;i<open.length-1;i++)open[i]=(open[i-1]+open[i]*2+open[i+1])/4;const openAt=s=>{const i=clamp(s/6,0,open.length-1.01),j=i|0;return lerp(open[j],open[j+1],i-j)};

/* ---------- surface: scanned soil in six layers ---------- */
const z_=Q.hi?1024:512,mz=Q.hi?'':'-m',[TA,TB]=await Promise.all(['a','b'].map(k=>w.sesit(`${w.base}dh/trat-${k}${mz}.webp`,z_,4,8)));
const surf=w.std({color:'#fff',envMapIntensity:.6,side:T.DoubleSide},{key:'trat',u:{tA:{value:TA},tB:{value:TB},uNoi:{value:w.noiseTex},uCas:U.uTime},vp:'attribute vec4 aT,aV;varying vec4 vT,vV;varying vec3 vPw,vNo;',vb:'vT=aT;vV=aV;vPw=position;vNo=normal;',fp:'varying vec4 vT,vV;varying vec3 vPw,vNo;uniform highp sampler2DArray tA,tB;uniform sampler2D uNoi;uniform float uSnow,uAut,uCas;vec3 gNn;float gRo,gAo,gLe;',fr:'roughnessFactor=gRo;',
 ao:'reflectedLight.indirectDiffuse*=gAo*mix(vec3(1.),vec3(1.10,1.08,.92),gLe);reflectedLight.indirectSpecular*=gAo;',
 fm:`{vec2 q=vec2(vV.w,vV.z);float gd=length(vRel),a=abs(vT.y),ln=abs(vV.x),op=vT.w,rc=vT.z,wt=vV.y;vec2 qw=vPw.xz;vec4 n1=texture2D(uNoi,qw/19.),n2=texture2D(uNoi,qw/4.1),n3=texture2D(uNoi,qw/1.3);float nz=(n1.r-.5)*1.3+(n2.g-.5)*.9+(n3.b-.5)*.35;
  float e0=mix(a,ln,.30)+nz*1.45+.18;if(e0>${Q.post?'7.4':'6.6'})discard;
  mat2 R1=mat2(.8,.6,-.6,.8);vec2 u0=q/2.3,u1=R1*q/2.0,u2=q/2.7,u3=R1*q/1.55,u4=q/1.7,u5=R1*q/2.2;
  vec4 a0=texture(tA,vec3(u0,0.)),b0=texture(tB,vec3(u0,0.)),a1=texture(tA,vec3(u1,1.)),b1=texture(tB,vec3(u1,1.));
  /* hard packed line and stony soil beside it */
  float wear=smoothstep(1.05,.18,ln+nz*.38);float k=clamp((.50-wear*.75+(n1.g-.5)*1.5+(b1.z-b0.z)*.9)*3.2+.5,0.,1.);vec3 c=mix(a0.rgb*a0.rgb,a1.rgb*a1.rgb*1.05,k);vec3 b=mix(b0.xyz,b1.xyz,k);
  c*=mix(1.,.86+.30*smoothstep(.2,.8,n2.r),.8);c=mix(c,c*vec3(1.16,1.12,1.04)+.010,wear*.55);
  /* loose clods thrown to the sides */
  {vec4 a3=texture(tA,vec3(u3,3.)),b3=texture(tB,vec3(u3,3.));float g=smoothstep(.55,1.35,ln+nz*.55)*(1.-smoothstep(1.9,2.9,e0))*.95;g=clamp((g-.5+(b3.z-.5)*.7)*3.+.5,0.,1.)*step(.02,g);c=mix(c,a3.rgb*a3.rgb*1.15,g);b=mix(b,b3.xyz,g);}
  /* bare rock and gravel */
  if(rc>.01){vec4 a2=texture(tA,vec3(u2,2.)),b2=texture(tB,vec3(u2,2.));float g=rc*smoothstep(2.6,1.7,e0);g=clamp((g-.45+(b2.z-b.z)*.55)*3.4+.5,0.,1.)*step(.02,g);c=mix(c,a2.rgb*a2.rgb,g);b=mix(b,b2.xyz,g);}
  /* edges: leaves and needles in the wood, trodden grass in the open */
  float ed=smoothstep(1.55,2.75,e0+ (b.z-.5)*-.5);
  {vec4 a4=texture(tA,vec3(u4,4.)),b4=texture(tB,vec3(u4,4.)),a5=texture(tA,vec3(u5,5.)),b5=texture(tB,vec3(u5,5.));vec3 lv=a4.rgb*a4.rgb,sl=a5.rgb*a5.rgb*1.35;float lu=dot(lv,vec3(.333));lv=mix(mix(vec3(lu),lv,.45)*vec3(.80,.74,.50),lv*vec3(1.25,1.02,.70),uAut);float lf=clamp((n2.a*.75+n1.b*.55-.66+uAut*.34+(b4.z-b5.z)*.35)*3.+.5,0.,1.);vec3 wo=mix(sl,lv,lf);vec3 wb=mix(b5.xyz,b4.xyz,lf);
   vec3 gr=mix(mix(vec3(.080,.108,.030),vec3(.140,.135,.050),n1.b),vec3(.185,.140,.055),uAut*.55)*(.55+1.0*b5.z);vec3 e=mix(wo,mix(gr,sl,smoothstep(.62,.40,n2.a+n3.r*.25)*.55),op*.92);float g=clamp((ed-.5+(wb.z-.5)*.35)*3.2+.5,0.,1.)*step(.01,ed);c=mix(c,e,g);b=mix(b,wb,g);gLe=g*(1.-op);
   /* single leaves blown over the path */float sp=smoothstep(.70,.80,b4.z*.55+n3.a*.45+.07*uAut-.05*wear)*(1.-op*.75)*(.35+.65*uAut)*(1.-g);c=mix(c,lv*1.12,sp);b=mix(b,b4.xyz,sp*.8);}
  gRo=.93-.10*k*b.z;gAo=mix(1.,.50+.50*b.z,exp(-gd/45.));
  /* wet mud and puddles */
  float pu=0.;if(wt>.01){c*=mix(1.,.42,smoothstep(.0,.40,wt));gRo=mix(gRo,.60,smoothstep(.35,.62,wt));pu=smoothstep(.62,.80,wt-b.z*.16)*(1.-uSnow);c=mix(c,c*.55+vec3(.010,.009,.007),pu);gRo=mix(gRo,.05,pu);}
  float sn=uSnow*smoothstep(-.20,.40,nz*.8+.38+a*.30-wear*.62-(b.z-.5)*.5);c=mix(c,vec3(.80,.85,.92)*(.84+.20*b.z),sn*.95);gRo=mix(gRo,.88,sn);gLe*=1.-sn;
  vec2 nn=(b.xy*2.-1.)*mix(1.55,.55,sn)*exp(-gd/60.)*(1.-pu);if(pu>0.)nn+=(texture2D(uNoi,q*.9+vec2(uCas*.02,0.)).rg-.5)*.05*pu;{vec3 N=normalize(vNo),dx=dFdx(vPw),dy=dFdy(vPw);vec2 ux=dFdx(q),uy=dFdy(q);float d=sign(ux.x*uy.y-ux.y*uy.x);vec3 tt=(dx*uy.y-dy*ux.y)*d,bb=(dy*ux.x-dx*uy.x)*d;tt=normalize(tt-N*dot(N,tt)+1e-9);bb=normalize(bb-N*dot(N,bb)+1e-9);gNn=normalize(N+tt*nn.x+bb*nn.y);}if(pu>0.)gNn=normalize(mix(gNn,vec3(nn.x,1.,nn.y),pu*.8));diffuseColor.rgb=c;}`,
 nm:'normal=normalize((viewMatrix*vec4(gNn,0.)).xyz);if(!gl_FrontFacing)normal=-normal;'});
/* pieces 12 m long: a coarse one for the distance, a fine one close to the rider */
const DL=12,NK=Math.ceil(LEN/DL),ex=[];for(const f of FE){if(f.t==='drop'||f.t==='deck')ex.push(f.s,f.s+.02);if(f.t==='drop')ex.push(f.s+f.l-.015,f.s+f.l+.001);if(f.t==='step')for(let k=1;k<=f.n;k++)ex.push(f.s+f.l*(k-.14)/f.n,f.s+f.l*k/f.n-.01,f.s+f.l*k/f.n+.005);if(f.t==='table'||f.t==='gap')ex.push(f.s+lipLen(f))}ex.sort((a,b)=>a-b);
const radky=(i,st)=>{const a=i*DL,b=Math.min(LEN,a+DL),l=[],n=Math.max(1,Math.round((b-a)/st));for(let k=0;k<=n;k++)l.push(lerp(a,b,k/n));for(const e of ex)if(e>a&&e<b)l.push(e);return l.sort((p,q)=>p-q)};
const OF0=Q.hi?[-8.6,-6.4,-4.8,-3.6,-2.9,-2.4,-1.9,-1.52,-1.44,-1.0,-.5,0,.5,1.0,1.44,1.52,1.9,2.4,2.9,3.6,4.8,6.4,8.6]:[-8.6,-5.6,-3.6,-2.6,-2.0,-1.52,-1.44,-.7,0,.7,1.44,1.52,2.0,2.6,3.6,5.6,8.6];
/* height without small bumps, for the length across the path */
const hruba=(s,o,x,z)=>{const a=Math.abs(o),e=Math.min(a,E)*Math.sign(o),b=L(BK,s),y=L(YC,s)+bankY(b,e);if(a<=E)return y;const[ex,ez]=pos(s,e),m=mh(x,z);return m+(y-mh(ex,ez))*(1-sst(E,6.2,a))-.5*sst(4.4,8.2,a)};
const OF1=[];{const d=Q.hi?.115:.19;for(let o=0;o<2.6;o+=d)OF1.push(o);OF1.push(1.44,1.52);for(let o=2.6,q=d*1.3;o<8.6;o+=q,q*=1.22)OF1.push(o);OF1.push(8.6);for(const o of[...OF1])if(o>0)OF1.push(-o);OF1.sort((a,b)=>a-b)}
/* fills rows a..b of a piece; returns true when it is finished */
const mkG=(rows,OF)=>{const n=rows.length,m=OF.length;return{rows,OF,n,m,P:new Float32Array(n*m*3),N:new Float32Array(n*m*3),A:new Float32Array(n*m*4),V:new Float32Array(n*m*4),i:0}};
const fill=(g,k)=>{const{rows,OF,n,m,P,A,V}=g;for(const e=Math.min(n,g.i+k);g.i<e;g.i++){const s=rows[g.i],op=openAt(s),f=fAt(s),rk=f&&KIND[f.t]===1?Math.min(1,(s-f.s)/2+.2,(f.s+f.l-s)/2+.2):0,ln=L(LIN,s),dl=delka(s),hv=[];for(let j=0;j<m;j++){const o=OF[j],q=g.i*m+j,[x,z]=pos(s,o);P[q*3]=x;P[q*3+1]=vizY(s,o,x,z);P[q*3+2]=z;hv.push(hruba(s,o,x,z));A.set([s,o,rk,op],q*4);V.set([o-ln,Math.abs(o)<4?mokro(s,o):0,0,dl],q*4)}const c=OF.findIndex(o=>o>=0),q0=g.i*m;let l=OF[c];V[(q0+c)*4+2]=l;for(let j=c+1;j<m;j++){l+=Math.hypot(OF[j]-OF[j-1],hv[j]-hv[j-1]);V[(q0+j)*4+2]=l}l=OF[c];for(let j=c-1;j>=0;j--){l-=Math.hypot(OF[j]-OF[j+1],hv[j]-hv[j+1]);V[(q0+j)*4+2]=l}}return g.i>=n};
const norm=g=>{const{n,m,P,N:Nn}=g;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=(Math.max(0,i-1)*m+j)*3,b=(Math.min(n-1,i+1)*m+j)*3,c=(i*m+Math.max(0,j-1))*3,d=(i*m+Math.min(m-1,j+1))*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[c],vy=P[d+1]-P[c+1],vz=P[d+2]-P[c+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1,g_=y<0?-1:1,q=(i*m+j)*3;Nn[q]=x/l*g_;Nn[q+1]=y/l*g_;Nn[q+2]=z/l*g_}};
const ixs=new Map;const idx=(n,m)=>{const k=n+'_'+m;let I=ixs.get(k);if(!I){const a=[];for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const q=i*m+j;a.push(q,q+1,q+m,q+1,q+m+1,q+m)}
  /* skirts down at both ends hide the joint of a fine and a coarse piece */I=new T.BufferAttribute(new Uint16Array(a),1);ixs.set(k,I)}return I};
const geo=g=>{const o=new T.BufferGeometry;o.setAttribute('position',new T.BufferAttribute(g.P,3));o.setAttribute('normal',new T.BufferAttribute(g.N,3));o.setAttribute('aT',new T.BufferAttribute(g.A,4));o.setAttribute('aV',new T.BufferAttribute(g.V,4));o.setIndex(idx(g.n,g.m));o.computeBoundingSphere();return o};
const kusy=[];for(let i=0;i<NK;i++){const g=mkG(radky(i,Q.hi?.75:1.1),OF0);fill(g,1e9);norm(g);const o=new T.Mesh(geo(g),surf);o.receiveShadow=o.castShadow=sh;o.matrixAutoUpdate=false;G.add(o);kusy.push({o,s:(i+.5)*DL,f:null,p:null})}
const JEM=Q.hi?6:Q.post?4:2,ROW=Q.hi?.13:.22;let cil=[];
const jemne=(s,all)=>{const i0=clamp(s/DL|0,0,NK-1);cil=[];for(let k=-1;k<JEM;k++)if(i0+k>=0&&i0+k<NK)cil.push(i0+k);cil.sort((a,b)=>Math.abs(a-i0-.4)-Math.abs(b-i0-.4));for(let i=0;i<NK;i++){const k=kusy[i];if(k.f&&(i<i0-2||i>i0+JEM+1)){G.remove(k.f);k.f.geometry.dispose();k.f=null;k.o.visible=true}}
 let bud=all?1e9:Q.hi?22:12;for(const i of cil){const k=kusy[i];if(k.f)continue;if(!k.p)k.p=mkG(radky(i,ROW),OF1);const n0=k.p.i;const hot=fill(k.p,bud);bud-=k.p.i-n0;if(hot){norm(k.p);const o=new T.Mesh(geo(k.p),surf);o.receiveShadow=o.castShadow=sh;o.matrixAutoUpdate=false;G.add(o);k.f=o;k.p=null;k.o.visible=false}if(bud<=0)break}};
const api={ground,povrch,holy,trailY,vizY,mh,kind,fAt,stena,openAt,group:G,yc:s=>L(YC,s),bank:s=>L(BK,s),TA,TB,rng};
const ok=await postavOkoli(w,api);api.fans=ok.fans;api.ok=ok;
let js=-1e9;api.jemne=(s,all)=>jemne(s,all);
api.update=(dt,s,v)=>{const p=w.camera.position;const n=near(p.x,p.z),q=s>-100?s:n?n.s:-1e9;if(q>-1e8)jemne(q,Math.abs(q-js)>40);js=q;for(const c of kusy){const[x,z]=pos(c.s),d=Math.hypot(x-p.x,z-p.z);if(!c.f)c.o.visible=d<900}ok.update(dt,s,p)};
return api}
