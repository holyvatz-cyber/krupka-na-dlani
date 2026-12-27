/* Krajina Krupky: společný grafický základ pro lanovku a paragliding.
   Osy: x = metry na východ, z = metry na jih, y = nadmořská výška. */
import * as T from '../vendor/three.module.min.js';
import {buildBasilica} from './bazilika.js?v=12';
export {T};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const BB=[13.815,50.652,13.91,50.73],KX=70522.99261240938,KY=110950;
export const LL=(la,lo)=>[(lo-BB[0])*KX,(BB[3]-la)*KY];
export const W=6700,D=8650;

/* ---------- quality ---------- */
export const QN={vysoka:'Vysoká',stredni:'Střední',nizka:'Úsporná'};
const QS={
 vysoka:{dpr:2,hi:1,shadow:2048,sr:95,post:1,nearR:130,near:480,grass:9500,tree:1,view:1,oct:5,imp:128,bld:4200},
 stredni:{dpr:1.5,hi:0,shadow:1024,sr:60,post:1,nearR:70,near:170,grass:2600,tree:.6,view:.75,oct:4,imp:128,bld:3000},
 nizka:{dpr:1,hi:0,shadow:0,sr:0,post:0,nearR:34,near:40,grass:0,tree:.34,view:.5,oct:3,imp:96,bld:2000}};

/* ---------- light and weather ---------- */
export const THEMES={
 leto:{n:'Léto',sun:[.25,.74,.62],sc:'#fff0d6',si:3.7,sky:'#2f6fb4',mid:'#86b4d8',haze:'#c3d6e2',amb:'#a9c6e6',ai:2.35,gnd:'#5f6547',hd:1/18500,cov:.535,exp:1.0},
 podzim:{n:'Podzim',sun:[.5,.40,.76],sc:'#ffdcae',si:3.7,sky:'#3f74ad',mid:'#9dbcd2',haze:'#d8d6cc',amb:'#b0c3da',ai:2.1,gnd:'#6b5a40',hd:1/11500,cov:.46,exp:1.02,aut:1},
 zapad:{n:'Západ slunce',sun:[-.80,.165,.575],sc:'#ff9a4e',si:4.1,sky:'#2b4a86',mid:'#b79aa6',haze:'#f0b487',amb:'#8d9cc6',ai:1.75,gnd:'#5a4a46',hd:1/12500,cov:.44,exp:1.04,win:1},
 inverze:{n:'Inverze',sun:[.74,.27,.61],sc:'#ffe2bd',si:3.6,sky:'#3e78b8',mid:'#a9c6dc',haze:'#dfe4e6',amb:'#b4cbe4',ai:2.1,gnd:'#6a6a5a',hd:1/17000,cov:.62,exp:1.0,fog:[.02,372,26],aut:.55},
 zima:{n:'Zima',sun:[.36,.40,.84],sc:'#fff1de',si:3.0,sky:'#4a83bd',mid:'#a8c6dc',haze:'#dbe4ea',amb:'#b9cfe8',ai:1.75,gnd:'#a3adb8',hd:1/12000,cov:.47,exp:.92,snow:1}};

const gz=async(u,tick)=>{const r=await fetch(u);if(!r.ok)throw Error(u);let b=new Uint8Array(await r.arrayBuffer());tick();
 if(b[0]===31&&b[1]===139){if(typeof DecompressionStream==='undefined')throw Error('old browser');b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}return b};
const grid=(b,nx,nz,base,sc)=>{const n=nx*nz,o=new Float32Array(n);let p=0;for(let j=0;j<nz;j++){let v=j?p:0;for(let i=0;i<nx;i++){const k=j*nx+i,q=b[k]|b[k+n]<<8,d=(q>>>1)^-(q&1);v=(v+d)&65535;if(!i)p=v;o[k]=v/sc+base}}return o};

/* ---------- geometry helper: many coloured parts merged into one mesh ---------- */
export class Parts{constructor(){this.p=[];this.n=[];this.c=[];this.kd=[];this.k0=0;this.m=new T.Matrix4;this.q=new T.Quaternion;this.e=new T.Euler;this.k=new T.Color}
 kind(k){this.k0=k;return this}
 add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){const h=g.index?g.toNonIndexed():g.clone();this.m.compose(new T.Vector3(x,y,z),this.q.setFromEuler(this.e.set(rx,ry,rz)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));h.applyMatrix4(this.m);return this.raw(h,col)}
 raw(h,col){if(h.index)h=h.toNonIndexed();const P=h.attributes.position.array,N=h.attributes.normal.array;for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(N[i])}this.k.set(col);for(let i=0;i<P.length;i+=3){this.c.push(this.k.r,this.k.g,this.k.b);this.kd.push(this.k0)}return this}
 box(w,h,d,col,...a){return this.add(new T.BoxGeometry(w,h,d),col,...a)}
 rod(a,b,r,col,seg=6){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length();const g=new T.CylinderGeometry(r,r,l,seg,1,seg<5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return this.raw(g.toNonIndexed(),col)}
 tube(pts,r,col,seg=20,rs=7){return this.raw(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.35),seg,r,rs).toNonIndexed(),col)}
 geo(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(this.kd.some(k=>k))g.setAttribute('kd',new T.Float32BufferAttribute(this.kd,1));return g}}

export async function createWorld(canvas,opt={}){
const coarse=matchMedia('(pointer:coarse)').matches,small=Math.min(screen.width,screen.height)<700;
let qn=opt.quality||store.get('kr-graf',null)||(coarse||small?'stredni':'vysoka');if(!QS[qn])qn='stredni';const Q=QS[qn];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let got=0;const total=4+20+2,tick=()=>opt.progress&&opt.progress(Math.min(1,++got/total));
const bmp=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);const b=await r.blob();try{return await createImageBitmap(b,{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){return createImageBitmap(b)}};

const R=new T.WebGLRenderer({canvas,antialias:!Q.post,powerPreference:'high-performance',stencil:false});
R.shadowMap.enabled=!!Q.shadow;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
const aniso=Math.min(Q.hi?12:4,R.capabilities.getMaxAnisotropy());
const tx=(img,srgb=true)=>{const t=new T.Texture(img);t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
const base=new URL('.',import.meta.url).href;
const [bT,bF,bS,bB,M,far,strip,...tiles]=await Promise.all([gz(base+'teren.gz',tick),gz(base+'okoli.gz',tick),gz(base+'stromy.gz',tick),gz(base+'domy.gz',tick),fetch(base+'../map.json').then(r=>r.json()),
 bmp(base+'t/okoli.webp').then(b=>(tick(),b)),bmp(base+'t/pruh.webp').then(b=>(tick(),b)),
 ...[...Array(20)].map((_,i)=>bmp(`${base}t/s${i/5|0}${i%5}.webp`).then(b=>(tick(),b)))]);

/* ---------- terrain ---------- */
const NX=671,NZ=866,ST=10,HF=grid(bT,NX,NZ,150,50),FNX=316,FNZ=381,FS=100,FX0=-19000,FZ0=-9000,HC=grid(bF,FNX,FNZ,30,50);
const bil=(a,nx,nz,u,v)=>{u=clamp(u,0,nx-1.001);v=clamp(v,0,nz-1.001);const i=u|0,j=v|0,p=u-i,q=v-j,k=j*nx+i;return(a[k]*(1-p)+a[k+1]*p)*(1-q)+(a[k+nx]*(1-p)+a[k+nx+1]*p)*q};
const inside=(x,z)=>x>=0&&z>=0&&x<=W&&z<=D;
const H=(x,z)=>inside(x,z)?bil(HF,NX,NZ,x/ST,z/ST):bil(HC,FNX,FNZ,(x-FX0)/FS,(z-FZ0)/FS);
const grad=(x,z,e=10)=>[(H(x+e,z)-H(x-e,z))/(2*e),(H(x,z+e)-H(x,z-e))/(2*e)];

const S=new T.Scene,cam=new T.PerspectiveCamera(60,1,.12,46000);cam.rotation.order='YXZ';S.add(cam);
const U={uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color},uAmb:{value:new T.Color},uGnd:{value:new T.Color},uHaze:{value:new T.Color},uHazeD:{value:1e-4},uFog:{value:new T.Vector3(0,300,30)},uTime:{value:0},uSnow:{value:0},uAut:{value:0},uWin:{value:0},uNC:{value:new T.Vector4(0,0,0,1)},uSM:{value:null},uSX:{value:new T.Matrix4},uSH:{value:0}};
const ATM=`uniform vec3 uSun,uSunC,uHaze,uFog;uniform float uHazeD;varying vec3 vRel;
vec3 atm(vec3 c){float d=length(vRel);vec3 v=vRel/max(d,.001);float h0=cameraPosition.y,h1=h0+vRel.y;
 float dn=uHazeD*exp(-max((h0+h1)*.5-250.,0.)/1500.);float f=1.-exp(-pow(d*dn,1.25)*1.15);
 float s=max(dot(v,uSun),0.);vec3 hz=mix(uHaze,uSunC*.62+uHaze*.3,pow(s,7.)*.55);c=mix(c,hz,f);
 if(uFog.x>0.){float a=min((uFog.y-h0)/uFog.z,2.),b=min((uFog.y-h1)/uFog.z,2.);float dy=a-b;float I=abs(dy)<.001?exp(a):(exp(a)-exp(b))/dy;float g=1.-exp(-uFog.x*d*I);c=mix(c,mix(uHaze*1.02,uSunC*.55+uHaze*.45,pow(s,5.)*.5),g);}
 return c;}`;
const SHV=`uniform sampler2D uSM;uniform mat4 uSX;uniform float uSH;float lit(vec3 p){if(uSH<.5)return 1.;vec4 q=uSX*vec4(p,1.);if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 1.;float s=0.;const vec4 u=vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*2.6/${(Q.shadow||1).toFixed(1)};s+=step(q.z-.0022,dot(texture2D(uSM,q.xy+o),u));}float e=smoothstep(.5,.40,max(abs(q.x-.5),abs(q.y-.5)));return mix(1.,s*.25,e);}`;
const patch=(m,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRel;\n'+(o.vp||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vb||'')).replace('#include <project_vertex>','#include <project_vertex>\nvRel=mvPosition.xyz*mat3(viewMatrix);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+ATM+(o.fp||'')).replace('#include <color_fragment>','#include <color_fragment>\n'+(o.fm||'')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.fr||'')).replace('#include <opaque_fragment>',(o.fo||'')+'\n#include <opaque_fragment>\ngl_FragColor.rgb=atm(gl_FragColor.rgb);')};
 m.customProgramCacheKey=()=>'k'+(o.key||'');m.fog=false;return m};
const std=(o,p)=>patch(new T.MeshStandardMaterial(o),p),lam=(o,p)=>patch(new T.MeshLambertMaterial(o),p);

/* small procedural textures */
const noiseTex=(()=>{const n=256,a=new Uint8Array(n*n*4),r=rng(4),g=[];for(let c=0;c<4;c++){const f=new Float32Array(n*n);for(const [cell,w] of [[32,.5],[16,.27],[8,.14],[4,.09]]){const m=n/cell,v=Float32Array.from({length:m*m},r);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/cell,t=y/cell,i=u|0,j=t|0;let p=u-i,q=t-j;p=p*p*(3-2*p);q=q*q*(3-2*q);const A=v[j%m*m+i%m],B=v[j%m*m+(i+1)%m],C=v[(j+1)%m*m+i%m],E=v[(j+1)%m*m+(i+1)%m];f[y*n+x]+=w*lerp(lerp(A,B,p),lerp(C,E,p),q)}}g.push(f)}
 for(let i=0;i<n*n;i++)for(let c=0;c<4;c++)a[i*4+c]=clamp((g[c][i]-.5)*1.7+.5,0,1)*255;const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const detTex=(()=>{const n=512,a=new Uint8Array(n*n*4),f=new Float32Array(n*n).fill(.5),b=new Float32Array(n*n).fill(.5),r=rng(9);
 for(let k=0;k<26000;k++){let x=r()*n,y=r()*n;const an=r()*6.28,l=3+r()*9,v=.5+(r()-.5)*.75;for(let i=0;i<l;i++){const q=((y|0)&511)*n+((x|0)&511);f[q]=lerp(f[q],v,.75);x+=Math.cos(an);y+=Math.sin(an)}}
 for(let k=0;k<2600;k++){const x=r()*n,y=r()*n,s=2+r()*5,v=.5+(r()-.5)*.7;for(let j=-s;j<=s;j++)for(let i=-s;i<=s;i++)if(i*i+j*j<s*s){const q=((y+j|0)&511)*n+((x+i|0)&511);b[q]=lerp(b[q],v,.6)}}
 for(let i=0;i<n*n;i++){a[i*4]=f[i]*255;a[i*4+1]=b[i]*255;a[i*4+3]=255}const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;return t})();

/* lift line, shared by the ground shader */
const A=M.layers.aerial[0],LEN=Math.hypot(A[2]-A[0],A[3]-A[1]),line={x0:A[0],z0:A[1],ux:(A[2]-A[0])/LEN,uz:(A[3]-A[1])/LEN,len:LEN};line.rx=-line.uz;line.rz=line.ux;
const stripT=tx(strip);stripT.anisotropy=aniso;
const GU={uDet:{value:detTex},uNoi:{value:noiseTex},uStrip:{value:stripT},uL:{value:new T.Vector4(line.x0,line.z0,line.ux,line.uz)}};
const groundFrag=(near)=>`
 vec3 gc=diffuseColor.rgb;float gd=length(vRel);
 ${near?`vec2 lq=vW-uL.xy;float ls=dot(lq,uL.zw),lo=dot(lq,vec2(-uL.w,uL.z));
 if(ls>-28.&&ls<${(LEN+28).toFixed(1)}&&abs(lo)<24.){float cx=(ls+30.)/.2,rw=floor(cx/3016.);vec2 su=vec2(cx-rw*3016.,rw*250.+clamp((lo+25.)/.2,2.,248.))/vec2(3016.,1000.);vec2 g1=dFdx(vW)/vec2(603.,200.),g2=dFdy(vW)/vec2(603.,200.);vec3 sc=textureGrad(uStrip,su,g1,g2).rgb;float bz=smoothstep(.72,.95,sc.b/max(sc.g,.01))*smoothstep(.45,.16,sc.g)*exp(-gd/260.);sc=mix(sc,vec3(.11,.125,.05),bz*.9);gc=mix(gc,sc,smoothstep(24.,17.,abs(lo)));}
 vec3 dt=vec3(texture2D(uDet,vW/2.3).r,texture2D(uDet,vW/9.7).g,texture2D(uNoi,vW/61.).r);
 float dw=exp(-gd/55.),dm=exp(-gd/420.);float l0=dot(gc,vec3(.3,.59,.11));vec3 fl=mix(vec3(.105,.085,.045),vec3(.095,.125,.035),smoothstep(.3,.7,dt.z));float dkn=smoothstep(.085,.012,l0);gc=mix(gc,fl,dkn*.88*exp(-gd/230.));float gg=smoothstep(.0,.03,gc.g-max(gc.r*.97,gc.b*1.15));gc=mix(gc,mix(vec3(.115,.155,.040),vec3(.17,.16,.065),smoothstep(.35,.75,dt.z))*(.55+l0*4.5),gg*.55*exp(-gd/120.));gc*=mix(1.,.42+dt.x*1.16,dw)*mix(1.,.62+dt.y*.76,dm*.8)*(.88+.24*dt.z)*1.12;gc*=mix(1.,.74+.52*texture2D(uDet,vW/41.).g,exp(-gd/800.)*.75);float mdw=smoothstep(150.,95.,distance(vW,vec2(4604.8,5348.)));gc=mix(gc,mix(vec3(.105,.150,.040),vec3(.155,.165,.058),dt.z)*(.62+.42*dt.x+.3*dt.y)*1.25,mdw*.88);`:`gc*=.9+.2*texture2D(uNoi,vW/900.).r;`}
 {float bl=dot(gc,vec3(.3,.59,.11));float sa=(max(gc.r,max(gc.g,gc.b))-min(gc.r,min(gc.g,gc.b)))/max(bl,.02);gc=mix(vec3(bl)*vec3(.98,1.,1.03),gc,mix(.25,1.12,smoothstep(.16,.42,sa)));gc*=1.10/(1.+2.0*bl);}float gl=dot(gc,vec3(.3,.59,.11));float grn=smoothstep(.0,.05,gc.g-max(gc.r,gc.b)*.98);float dk=smoothstep(.13,.03,gl);
 float an=texture2D(uNoi,vW/230.).g;gc=mix(gc,mix(vec3(.30,.145,.035),vec3(.36,.25,.06),an)*(gl*7.+.12),uAut*dk*.62*smoothstep(.25,.6,an+.15));gc=mix(gc,gc*vec3(1.22,1.02,.72),uAut*.45*(1.-dk));
 float sn=smoothstep(.06,.5,uSnow*1.12-.25*texture2D(uNoi,vW/140.).b-(1.-vN.y)*.55);vec3 wc=vec3(.80,.85,.92)*(.50+.55*smoothstep(.015,.16,gl));wc=mix(wc,gc*1.1,smoothstep(.02,.10,gl-gc.g*1.02+abs(gc.r-gc.b))*.0);gc=mix(gc,wc,sn*.94);
 diffuseColor.rgb=gc;`;
const gp={vp:'varying vec2 vW;varying vec3 vN;',vb:'vW=transformed.xz;vN=normal;',fp:'varying vec2 vW;varying vec3 vN;uniform sampler2D uDet,uNoi,uStrip;uniform vec4 uL;uniform float uSnow,uAut;'};
const tileMat=[];
const ground=new T.Group;S.add(ground);
{const nx=168,nz=173,V=(nx+1)*(nz+1),mkIdx=f=>{const a=[],w=nx+1;const xs=[],zs=[];for(let i=0;i<=nx;i+=f)xs.push(i);if(xs.at(-1)!==nx)xs.push(nx);for(let j=0;j<=nz;j+=f)zs.push(j);if(zs.at(-1)!==nz)zs.push(nz);
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const p=zs[j]*w+xs[i],q=zs[j]*w+xs[i+1],r=zs[j+1]*w+xs[i],s=zs[j+1]*w+xs[i+1];a.push(p,r,q,q,r,s)}
  /* skirts hide cracks between levels */
  const sk=V;let o=0;const edge=(list,fn,flip)=>{for(let i=0;i<list.length-1;i++){const p=fn(list[i]),q=fn(list[i+1]),P=o+list[i]+sk,Qq=o+list[i+1]+sk;flip?a.push(p,q,P,q,Qq,P):a.push(p,P,q,q,P,Qq)}};
  edge(xs,i=>i,true);o+=nx+1;edge(xs,i=>nz*w+i,false);o+=nx+1;edge(zs,j=>j*w,false);o+=nz+1;edge(zs,j=>j*w+nx,true);return new T.BufferAttribute(new Uint32Array(a),1)};
 const IX=[mkIdx(1),mkIdx(2),mkIdx(5)],tot=V+2*(nx+1)+2*(nz+1);
 for(let ti=0;ti<4;ti++)for(let tj=0;tj<5;tj++){const P=new Float32Array(tot*3),N=new Float32Array(tot*3),Uv=new Float32Array(tot*2),x0=ti*1675,z0=tj*1730;let lo=1e9,hi=0;
  const put=(k,i,j,dy)=>{const x=x0+i/nx*1675,z=z0+j/nz*1730,y=H(x,z);P[k*3]=x;P[k*3+1]=y-dy;P[k*3+2]=z;const gx=(H(Math.min(W,x+9),z)-H(Math.max(0,x-9),z))/18,gz_=(H(x,Math.min(D,z+9))-H(x,Math.max(0,z-9)))/18,l=Math.hypot(gx,1,gz_);N[k*3]=-gx/l;N[k*3+1]=1/l;N[k*3+2]=-gz_/l;Uv[k*2]=clamp(i/nx,.0005,.9995);Uv[k*2+1]=clamp(z/1730.8-tj,.0005,.9995);lo=Math.min(lo,y);hi=Math.max(hi,y)};
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)put(j*(nx+1)+i,i,j,0);let k=V;for(let i=0;i<=nx;i++)put(k++,i,0,14);for(let i=0;i<=nx;i++)put(k++,i,nz,14);for(let j=0;j<=nz;j++)put(k++,0,j,14);for(let j=0;j<=nz;j++)put(k++,nx,j,14);
  const lods=IX.map(ix=>{const g=new T.BufferGeometry;g.setIndex(ix);return g});const pa=new T.BufferAttribute(P,3),na=new T.BufferAttribute(N,3),ua=new T.BufferAttribute(Uv,2),bs=new T.Sphere(new T.Vector3(x0+837,(lo+hi)/2,z0+865),Math.hypot(838,866,(hi-lo)/2+14));
  for(const g of lods){g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('uv',ua);g.boundingSphere=bs}
  const m=lam({map:tx(tiles[ti*5+tj])},{...gp,u:GU,fm:groundFrag(true),key:'gnd'});tileMat.push({m,ti,tj});
  const o=new T.Mesh(lods[1],m);o.receiveShadow=!!Q.shadow;o.userData={lods,x0,z0};ground.add(o)}}
const loadHi=async()=>{const l=tileMat.map(t=>({t,d:Math.min(...[0,.25,.5,.75,1].map(k=>Math.hypot(t.ti*1675+837-(line.x0+line.ux*LEN*k),t.tj*1730+865-(line.z0+line.uz*LEN*k))))})).sort((a,b)=>a.d-b.d);
 for(const {t,d} of l){if(d>2300)break;try{const b=await bmp(`${base}t/h${t.ti}${t.tj}.webp`),n=tx(b);R.initTexture(n);const o=t.m.map;t.m.map=n;o.dispose()}catch(e){return}await new Promise(r=>setTimeout(r,250))}};
{const P=new Float32Array(FNX*FNZ*3),Uv=new Float32Array(FNX*FNZ*2),I=[];for(let j=0;j<FNZ;j++)for(let i=0;i<FNX;i++){const k=j*FNX+i,x=FX0+i*FS,z=FZ0+j*FS,ins=x>0&&x<W&&z>0&&z<D;P[k*3]=x;P[k*3+1]=HC[k]-(ins?30:0);P[k*3+2]=z;Uv[k*2]=i/(FNX-1);Uv[k*2+1]=j/(FNZ-1)*38000/38001;
  if(i<FNX-1&&j<FNZ-1&&!(x>=100&&z>=100&&x+FS<=W-100&&z+FS<=D-100))I.push(k,k+FNX,k+1,k+1,k+FNX,k+FNX+1)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,lam({map:tx(far)},{...gp,u:GU,fm:groundFrag(false),key:'far'}));o.frustumCulled=false;S.add(o)}

/* ---------- sky ---------- */
const skyU={...U,uTop:{value:new T.Color},uMid:{value:new T.Color},uCov:{value:.5},uNoi:{value:noiseTex}};
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:skyU,vertexShader:'varying vec3 vd;void main(){vd=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vd;uniform vec3 uTop,uMid,uHaze,uSun,uSunC,uFog;uniform float uTime,uCov;uniform sampler2D uNoi;
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<${Q.oct};i++){s+=a*texture2D(uNoi,p).r;p=mat2(1.6,1.2,-1.2,1.6)*p*1.03+.17;a*=.5;}return s;}
 void main(){vec3 v=normalize(vd);float h=max(v.y,0.);vec3 c=mix(uHaze,uMid,1.-exp(-h*7.));c=mix(c,uTop,1.-exp(-h*1.9));float s=max(dot(v,uSun),0.);
 c+=uSunC*(.10*pow(s,6.)+.24*pow(s,60.)+.6*pow(s,700.));c=mix(c,uSunC*.62+uHaze*.3,pow(s,7.)*.5*exp(-h*6.));
 if(v.y>.012){vec2 p=v.xz/(v.y+.10)*.155+uTime*.00035;float d=fb(p);float w=fb(p*.37+.4);d=d+(w-.48)*.55;float a=smoothstep(uCov,uCov+.17,d);float l=fb(p+normalize(uSun.xz+1e-4)*.022*(1.2-uSun.y));float sh=clamp(.55+(d-l)*5.5,0.,1.)*mix(1.,.62,smoothstep(uCov+.1,uCov+.42,d));
  vec3 cc=mix(uMid*.62+uHaze*.28,uSunC*.46+uHaze*.50,sh)+uSunC*pow(s,12.)*.35*(1.-a*.5);a*=smoothstep(.012,.16,v.y);
  float ci=smoothstep(.50,.86,texture2D(uNoi,vec2(p.x*.5+p.y*.2,p.y*1.9)).g*texture2D(uNoi,p*.23).b*1.9);c=mix(c,uSunC*.4+uHaze*.55,ci*.35*smoothstep(.03,.3,v.y));c=mix(c,cc,a*.94);}
 c+=uSunC*smoothstep(.99985,.99996,s)*18.;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.IcosahedronGeometry(100,4),skyM);sky.frustumCulled=false;sky.renderOrder=-1000;S.add(sky);
const sun=new T.DirectionalLight('#fff',3),hemi=new T.HemisphereLight('#fff','#555',1);S.add(sun,sun.target,hemi);
if(Q.shadow){sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);const c=sun.shadow.camera;c.left=c.bottom=-Q.sr;c.right=c.top=Q.sr;c.near=10;c.far=900;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.2}
const pm=new T.PMREMGenerator(R);let env=null;

/* ---------- trees ---------- */
/* atlas channels: r = brightness, g = bark, b = inner shade, a = cover */
const TA=1024,leafTex=(()=>{const n=TA,px=new Uint8Array(n*n*4),r=rng(21);for(let i=0;i<n*n;i++){px[i*4]=120;px[i*4+2]=200}
 const dab=(ox,oy,x,y,an,L,Wd,v,b,lim)=>{const c=Math.cos(an),s=Math.sin(an),m=Math.ceil(L);for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){const u=(i*c+j*s)/L,w=(-i*s+j*c)/Wd;const q=u*u+w*w*(1+.6*u);if(q<1){const X=x+i|0,Y=y+j|0;if(X<4||Y<4||X>lim-5||Y>lim-5)continue;const k=((oy+Y)*n+ox+X)*4;px[k]=clamp(v*(1-.22*Math.abs(w)*(w>0?1:.2))*255,0,255);px[k+1]=0;px[k+2]=b*255;px[k+3]=255}}};
 for(const [ox,oy,cnt] of [[0,0,1500],[512,0,1350]])for(let k=0;k<cnt;k++){const a=r()*6.283,q=Math.pow(r(),.62),b=.72+.28*Math.sin(a*5+ox)*Math.sin(a*3+1.3),x=256+Math.cos(a)*q*b*236,y=256+Math.sin(a)*q*b*236,dp=k/cnt;dab(ox,oy,x,y,a+(r()-.5)*2.6,ox?6.5+r()*4:8+r()*5,ox?3.6+r()*2:4.6+r()*2.8,.27+dp*.24+r()*.17,.42+dp*.58,512)}
 /* spruce branch, tip at the right */
 for(let k=0;k<2600;k++){const t=Math.pow(r(),.8),x=14+t*484,wd=(1-t)*150+26,sd=r()<.5?-1:1,o=Math.pow(r(),.75)*wd,y=256+sd*o;const an=sd*(1.0-.25*t)+(r()-.5)*.35;dab(0,512,x,y,an,11+r()*7,2.4+r()*1.3,.24+.34*(o/wd)*r()+.18*r()+.1*t,.45+.55*o/wd,512)}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){const k=((512+y)*n+512+x)*4,v=.42+.12*Math.abs(Math.sin(x*.12+Math.sin(y*.05)*2.4))*(.4+.6*r());px[k]=v*255;px[k+1]=255;px[k+2]=210;px[k+3]=255}
 const t=new T.DataTexture(px,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;return t})();
const treeGeo=(kind,seed)=>{const r=rng(seed),P=[],N=[],Uv=[],I=[];const v=(p,n,u,w)=>{P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);Uv.push(u,w);return P.length/3-1},V=(x,y,z)=>new T.Vector3(x,y,z);
 const limb=(a,b,r0,r1,sg=5)=>{const d=b.clone().sub(a).normalize(),s=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),x=s.clone().cross(d).normalize(),y=d.clone().cross(x);const B=P.length/3;for(let k=0;k<2;k++)for(let i=0;i<=sg;i++){const an=i/sg*6.283,n=x.clone().multiplyScalar(Math.cos(an)).addScaledVector(y,Math.sin(an));v((k?b:a).clone().addScaledVector(n,k?r1:r0),n,.53+i/sg*.44,.53+k*.44)}for(let i=0;i<sg;i++)I.push(B+i,B+i+1,B+sg+1+i,B+i+1,B+sg+2+i,B+sg+1+i)};
 const card=(c,rt,up,n,at,nrm)=>{const B=P.length/3,q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const [i,j] of q){const p=c.clone().addScaledVector(rt,i).addScaledVector(up,j);const m=nrm?nrm(p):n;v(p,m,at[0]+(i*.5+.5)*.5*.985+.004,at[1]+(j*.5+.5)*.5*.985+.004)}I.push(B,B+1,B+2,B,B+2,B+3)};
 if(kind<2){const tall=kind===1,cy=tall?.56:.55,ry=tall?.43:.44,rx=tall?.21:.285;limb(V(0,-.03,0),V((r()-.5)*.03,.34,(r()-.5)*.03),tall?.016:.021,.013);
  const lobes=[];const nl=tall?12:14;for(let i=0;i<nl;i++){const t=(i+.5)/nl,y=1-2*t,a=i*2.399+r(),q=Math.sqrt(1-y*y);lobes.push(V(Math.cos(a)*q*rx*.62,cy+y*ry*.66,Math.sin(a)*q*rx*.62))}
  for(let i=0;i<5;i++){const l=lobes[2+i*2];limb(V(0,.20+r()*.12,0),l,.010,.004,4)}const cc=V(0,cy-.04,0);
  for(const l of lobes){const R0=(tall?.115:.145)*(.85+r()*.35),m=tall?15:16;for(let k=0;k<m;k++){const y=1-2*(k+.5)/m,a=k*2.399+r()*2,q=Math.sqrt(1-y*y),d=V(Math.cos(a)*q,y*.85+.08,Math.sin(a)*q),c=l.clone().addScaledVector(d,R0*.70);if(c.y<.10)continue;
    const n=d.clone().multiplyScalar(.75).add(V(r()-.5,r()-.5,r()-.5)).normalize(),h=Math.abs(n.y)>.9?V(1,0,0):V(0,1,0),X=h.cross(n).normalize(),Y=n.clone().cross(X),ro=r()*6.28,s=R0*(.50+r()*.26);const x2=X.clone().multiplyScalar(Math.cos(ro)*s).addScaledVector(Y,Math.sin(ro)*s),y2=Y.clone().multiplyScalar(Math.cos(ro)*s).addScaledVector(X,-Math.sin(ro)*s);
    card(c,x2,y2,n,[tall?.5:0,0],p=>p.clone().sub(cc).normalize().multiplyScalar(.62).addScaledVector(p.clone().sub(l).normalize(),.5).normalize())}}}
 else{limb(V(0,-.03,0),V(0,.97,0),.014,.002);const thin=kind===3,nw=thin?25:21;for(let w=0;w<nw;w++){const t=w/(nw-1),y=.085+t*.87,len=(thin?.155:.205)*Math.pow(1-t,.82)+.018,nb=t>.8?5:7;for(let b=0;b<nb;b++){const a=(b+(w%2)*.5)/nb*6.283+(r()-.5)*.35,dr=-.42+t*.75+(r()-.5)*.16,L=len*(.85+r()*.28),d=V(Math.cos(a)*Math.cos(dr),Math.sin(dr),Math.sin(a)*Math.cos(dr)),s=V(-Math.sin(a),0,Math.cos(a)),til=(r()-.5)*.9,u=d.clone().cross(s);const sd=s.multiplyScalar(Math.cos(til)).addScaledVector(u,Math.sin(til)).multiplyScalar(L*.46+.012);
    card(V(0,y,0).addScaledVector(d,L*.5),d.clone().multiplyScalar(L*.5),sd,null,[0,.5],p=>V(p.x,Math.hypot(p.x,p.z)*.55+.012,p.z).normalize())}}
  for(let i=0;i<3;i++){const a=i*1.047;card(V(0,.955,0),V(0,.06,0),V(Math.cos(a)*.022,0,Math.sin(a)*.022),null,[0,.5],p=>V(p.x,.03,p.z).normalize())}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);return g};
const TG=[treeGeo(0,3),treeGeo(1,8),treeGeo(2,5),treeGeo(3,12)];
/* impostors: every tree seen from 8 sides and 4 heights */
const IR=.62,fr=Q.imp,impW=fr*8,impH=fr*16;
const mkRT=()=>{const t=new T.WebGLRenderTarget(impW,impH,{samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,colorSpace:T.NoColorSpace});t.texture.anisotropy=2;return t};
const rtA=mkRT(),rtN=mkRT();
{const cs=new T.Scene,oc=new T.OrthographicCamera(-IR,IR,IR,-IR,.1,10);const cm=f=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:leafTex}},alphaToCoverage:true,vertexShader:'varying vec2 vu;varying vec3 vn;void main(){vu=uv;vn=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vu;varying vec3 vn;uniform sampler2D m;void main(){vec4 t=texture2D(m,vu,-.5);if(t.a<.3)discard;gl_FragColor=vec4(${f},clamp((t.a-.3)*2.5,0.,1.));}`});
 const ma=cm('t.rgb'),mn=cm('normalize(vn)*.5+.5'),ob=new T.Mesh(TG[0],ma);ob.frustumCulled=false;cs.add(ob);/* fill the empty part with the leaf colour, otherwise the outlines turn black */const bk=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{k:{value:new T.Vector3}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform vec3 k;void main(){gl_FragColor=vec4(k,0.);}'}));bk.frustumCulled=false;bk.renderOrder=-1;cs.add(bk);const cc=new T.Color,ca=R.getClearAlpha();R.getClearColor(cc);R.autoClear=false;
 for(const [rt,m,c] of [[rtA,ma,[.32,0,.6]],[rtN,mn,[.5,.8,.5]]]){R.setRenderTarget(rt);R.setClearColor(new T.Color().setRGB(...c,T.LinearSRGBColorSpace),0);rt.scissorTest=false;R.clear();ob.material=m;bk.material.uniforms.k.value.set(...c);for(let k=0;k<4;k++){ob.geometry=TG[k];for(let e=0;e<4;e++)for(let a=0;a<8;a++){const el=e*28*Math.PI/180,az=a*Math.PI/4;oc.position.set(Math.sin(az)*Math.cos(el)*4,.5+Math.sin(el)*4,Math.cos(az)*Math.cos(el)*4);oc.up.set(0,1,0);oc.lookAt(0,.5,0);rt.viewport.set(a*fr,(k*4+e)*fr,fr,fr);R.setRenderTarget(rt);R.render(cs,oc)}}}
 R.setRenderTarget(null);R.setClearColor(cc,ca);R.autoClear=true}
const TREEFN=`uniform vec3 uAmb,uGnd;uniform float uSnow,uAut;
 vec3 season(vec3 t,float con,float id){float lum=dot(t,vec3(.3,.59,.11));float q=fract(id*7.31);vec3 au=q<.35?vec3(.62,.27,.035):q<.65?vec3(.66,.44,.06):q<.85?vec3(.40,.15,.035):vec3(.30,.30,.07);t=mix(t,au*(.35+lum*2.6),uAut*(1.-con)*(.72+.28*fract(id*3.7)));t=mix(t,vec3(.17,.145,.13),uSnow*(1.-con));return t;}
 vec3 treeLit(vec3 tx,vec3 tint,vec3 n,vec3 v,float hh,float sv){vec3 al=mix(tint*tx.r*2.45,vec3(.235,.205,.17)*tx.r*1.9,tx.g);al=mix(al,vec3(.80,.85,.92),uSnow*smoothstep(-.1,.75,n.y)*.80);
 float nv=dot(n,v);n=normalize(n-v*min(nv,0.)*1.7+v*.12);float w=max(0.,(dot(n,uSun)+.30)/1.30);float ao=.12+.88*tx.b*(.62+.38*hh);float bk=pow(max(dot(-v,uSun),0.),4.)*.75*(1.-tx.g)*tx.b;return al*(mix(uGnd,uAmb,n.y*.5+.5)*ao+uSunC*(w*ao+bk*.55)*sv);}`;
const nT=bS[0]|bS[1]<<8|bS[2]<<16|bS[3]<<24,tb=k=>4+k*nT;
const tP=new Float32Array(nT*4),tC=new Uint8Array(nT*4),lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
/* canopy grid: what a glider can hit */
const CG=5,cnx=Math.ceil(W/CG),cnz=Math.ceil(D/CG),canopy=new Float32Array(cnx*cnz);
const chunks=[];{const r=rng(77);let cell=-1,cur=null;for(let i=0;i<nT;i++){let h=bS[tb(4)+i]/7;const x=(bS[tb(0)+i]|bS[tb(1)+i]<<8)/8,z=(bS[tb(2)+i]|bS[tb(3)+i]<<8)/7,b=bS[tb(5)+i],c=bS[tb(6)+i],con=b>>6&1;const y=H(x,z);if(Math.hypot(x-4356,z-3719)<16||Math.hypot(x-4349,z-3704)<13||Math.hypot(x-4340,z-3712)<10||opt.clear&&opt.clear(x,z,h))h=0;
  const ce=(z/420|0)*16+(x/420|0);if(ce!==cell){cell=ce;cur={a:i,n:0,lo:1e9,hi:0,cx:((ce&15)+.5)*420,cz:((ce>>4)+.5)*420};chunks.push(cur)}cur.n++;cur.lo=Math.min(cur.lo,y);cur.hi=Math.max(cur.hi,y+h);
  tP[i*4]=x;tP[i*4+1]=y-.15;tP[i*4+2]=z;tP[i*4+3]=h;
  let g=lin((b&63)/63),rr=lin((c>>4)/15),bb=lin((c&15)/15);const l=rr*.3+g*.59+bb*.11,tg=con?.075:.135,k=clamp(tg/Math.max(l,.012),.5,4.5)*(.55+.45*clamp(l/.07,0,1.5)),j=.86+r()*.28;rr=lerp(rr*k,con?.055:.105,.45)*j;g=lerp(g*k,con?.088:.155,.45)*(.95+r()*.1);bb=lerp(bb*k,con?.05:.045,.5)*j;
  tC[i*4]=clamp(Math.sqrt(rr)*255,0,255);tC[i*4+1]=clamp(Math.sqrt(g)*255,0,255);tC[i*4+2]=clamp(Math.sqrt(bb)*255,0,255);tC[i*4+3]=(con?128:0)|(r()<.42?64:0)|(r()*64|0);
  const gx=x/CG|0,gz2=z/CG|0,rd=h>9?1:0;for(let q=-rd;q<=rd;q++)for(let p=-rd;p<=rd;p++){const X=gx+p,Z=gz2+q;if(X>=0&&Z>=0&&X<cnx&&Z<cnz){const v=h*(p||q?.6:.92);if(v>canopy[Z*cnx+X])canopy[Z*cnx+X]=v}}}}
const DEC='vec3 tint=iC.rgb*iC.rgb;float fl=floor(iC.a*255.+.5),con=step(128.,fl);fl-=con*128.;float alt=step(64.,fl);fl-=alt*64.;float rot=fl/64.*6.2832;float vr=con*2.+alt;float id=fract(iP.x*.1373+iP.z*.0917);';
const impU={...U,mA:{value:rtA.texture},mN:{value:rtN.texture}};
const impM=new T.ShaderMaterial({uniforms:impU,alphaToCoverage:!!Q.post,vertexShader:`attribute vec4 iP;attribute vec4 iC;uniform vec4 uNC;uniform float uTime;varying vec2 vU;varying vec3 vT;varying vec3 vRel;varying float vRot,vH,vF,vCon,vId;
 void main(){${DEC}vRot=rot;vCon=con;vId=id;vT=tint;vec3 c=iP.xyz+vec3(0.,.5*iP.w,0.);vec3 tc=cameraPosition-c;float d=length(tc);vec3 v=tc/d;
 vF=d>uNC.w*1.6?1.:smoothstep(uNC.w-9.,uNC.w-1.,distance(uNC.xyz,iP.xyz));
 float el=asin(clamp(v.y,-1.,1.));float ei=clamp(floor(el/.4887+.5),0.,3.);float az=atan(v.x,v.z)-rot;float ai=mod(floor(az/.7854+.5),8.);
 vec3 rt=normalize(cross(vec3(0.,1.,0.),v)),up=cross(v,rt);float g=1.+.22*smoothstep(500.,2600.,d);float wf=mix(1.12+.25*fract(id*5.1),1.,con)*g;
 vec3 p=c+(rt*position.x*wf+up*position.y*g)*iP.w*${IR};vU=(vec2(ai,vr*4.+ei)+(position.xy*.5+.5)*.985+.0075)/vec2(8.,16.);vH=clamp(position.y*.62+.5,0.,1.);vRel=p-cameraPosition;gl_Position=vF<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D mA,mN;varying vec2 vU;varying vec3 vT;varying float vRot,vH,vF,vCon,vId;${ATM}${TREEFN}
 void main(){vec4 t=texture2D(mA,vU);float th=mix(.40,.56,uSnow*(1.-vCon));float a=clamp((t.a-th)/max(fwidth(t.a),.08)+.5,0.,1.);if(vF<.999){float n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(n>vF)discard;}if(a<${Q.post?'.12':'.5'})discard;
 vec3 n=normalize(texture2D(mN,vU).xyz*2.-1.);float cr=cos(vRot),sr=sin(vRot);n=vec3(n.x*cr+n.z*sr,n.y,-n.x*sr+n.z*cr);vec3 c=treeLit(t.rgb,season(vT,vCon,vId),n,-normalize(vRel),vH,1.);gl_FragColor=vec4(atm(c),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
{const q=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),bp=new T.BufferAttribute(q,3),ix=new T.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);for(const c of chunks){const g=new T.InstancedBufferGeometry;g.setAttribute('position',bp);g.setIndex(ix);g.setAttribute('iP',new T.InstancedBufferAttribute(tP.subarray(c.a*4,(c.a+c.n)*4),4));g.setAttribute('iC',new T.InstancedBufferAttribute(tC.subarray(c.a*4,(c.a+c.n)*4),4,true));g.instanceCount=c.n;g.boundingSphere=new T.Sphere(new T.Vector3(c.cx,(c.lo+c.hi)/2,c.cz),Math.hypot(210,210,(c.hi-c.lo)/2)+12);c.o=new T.Mesh(g,impM);S.add(c.o)}}
/* close trees as full models */
const nearM=new T.ShaderMaterial({uniforms:{...U,m:{value:leafTex}},side:T.DoubleSide,alphaToCoverage:!!Q.post,vertexShader:`attribute vec4 iP;attribute vec4 iC;uniform float uTime;varying vec2 vU;varying vec3 vT,vN,vRel;varying float vH,vCon,vId,vS;${SHV}
 void main(){${DEC}vCon=con;vId=id;vT=tint;vU=uv;float cr=cos(rot),sr=sin(rot);vec3 q=position;float wf=mix(1.12+.25*fract(id*5.1),1.,con);q.xz*=wf;vec3 n=normal;q=vec3(q.x*cr+q.z*sr,q.y,-q.x*sr+q.z*cr);vN=vec3(n.x*cr+n.z*sr,n.y,-n.x*sr+n.z*cr);vH=clamp(q.y,0.,1.);
 vec3 p=iP.xyz+q*iP.w;float sw=vH*vH*(sin(uTime*1.1+iP.x*.21+iP.z*.17)*.10+sin(uTime*2.9+p.x*.8+p.y)*.035);p.x+=sw;p.z+=sw*.6;vS=.30+.70*lit(p+vN*.35);vRel=p-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D m;varying vec2 vU;varying vec3 vT,vN;varying float vH,vCon,vId,vS;${ATM}${TREEFN}
 void main(){vec4 t=texture2D(m,vU);float th=mix(.36,.80,uSnow*(1.-vCon)*(1.-t.g));float a=clamp((t.a-th)/max(fwidth(t.a),.05)+.5,0.,1.);if(a<${Q.post?'.1':'.5'})discard;vec3 c=treeLit(t.rgb,season(vT,vCon,vId),normalize(vN),-normalize(vRel),vH,vS);gl_FragColor=vec4(atm(c),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const nearD=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafTex,alphaTest:.4,side:T.DoubleSide});nearD.onBeforeCompile=s=>{s.vertexShader='attribute vec4 iP;attribute vec4 iC;\n'+s.vertexShader.replace('#include <begin_vertex>',`${DEC}float cr=cos(rot),sr=sin(rot);vec3 q=position;q.xz*=mix(1.12+.25*fract(id*5.1),1.,con);vec3 transformed=iP.xyz+vec3(q.x*cr+q.z*sr,q.y,-q.x*sr+q.z*cr)*iP.w;`)};
const nearSet=TG.map(b=>{const g=new T.InstancedBufferGeometry;g.index=b.index;for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(Q.near*4),4).setUsage(T.DynamicDrawUsage));g.setAttribute('iC',new T.InstancedBufferAttribute(new Uint8Array(Q.near*4),4,true).setUsage(T.DynamicDrawUsage));g.instanceCount=0;const o=new T.Mesh(g,nearM);o.frustumCulled=false;o.castShadow=!!Q.shadow;o.customDepthMaterial=nearD;S.add(o);return o});
const nc=new T.Vector3(1e9,0,0);const pickNear=p=>{if(p.distanceTo(nc)<Math.max(3,Q.nearR*.06))return;nc.copy(p);let l=[];for(const c of chunks){if(Math.abs(c.cx-p.x)>210+Q.nearR||Math.abs(c.cz-p.z)>210+Q.nearR)continue;for(let i=c.a;i<c.a+c.n;i++){const d=Math.hypot(tP[i*4]-p.x,tP[i*4+1]-p.y,tP[i*4+2]-p.z);if(d<Q.nearR)l.push([d,i])}}
 let r=Q.nearR;if(l.length>Q.near){l.sort((a,b)=>a[0]-b[0]);r=l[Q.near][0];l.length=Q.near}U.uNC.value.set(p.x,p.y,p.z,r);const k=[0,0,0,0];for(const [,i] of l){const v=(tC[i*4+3]>>7)*2+(tC[i*4+3]>>6&1),g=nearSet[v].geometry,o=k[v]++*4;for(let c=0;c<4;c++){g.attributes.iP.array[o+c]=tP[i*4+c];g.attributes.iC.array[o+c]=tC[i*4+c]}}
 nearSet.forEach((o,v)=>{o.geometry.instanceCount=k[v];o.visible=k[v]>0;o.geometry.attributes.iP.needsUpdate=o.geometry.attributes.iC.needsUpdate=true})};

/* ---------- buildings ---------- */
const cvt=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;return t};
let gr=rng(31);const facade=(g,w,h,glow)=>{const n=4,m=2,cw=w/n,ch=h/m;g.fillStyle=glow?'#000':'#fff';g.fillRect(0,0,w,h);if(!glow)for(let i=0;i<5200;i++){g.fillStyle=gr()<.5?'rgba(0,0,0,.028)':'rgba(255,255,255,.05)';g.fillRect(gr()*w,gr()*h,3+gr()*10,2+gr()*12)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=i*cw,y=j*ch,ww=cw*.36,wh=ch*.50,wx=x+cw*.32,wy=y+ch*.20,lit=(i*3+j*5)%4<2;if(glow){if(lit){const q=g.createLinearGradient(0,wy,0,wy+wh);q.addColorStop(0,'#ffcf8a');q.addColorStop(1,'#c98a45');g.fillStyle=q;g.fillRect(wx,wy,ww,wh);g.fillStyle='#000';g.fillRect(wx+ww*.47,wy,ww*.06,wh)}continue}
  g.fillStyle='rgba(0,0,0,.16)';g.fillRect(wx-5,wy-3,ww+12,wh+13);g.fillStyle='#fbf8f0';g.fillRect(wx-7,wy-7,ww+14,wh+14);const q=g.createLinearGradient(wx,wy,wx+ww,wy+wh);q.addColorStop(0,'#4d5f6c');q.addColorStop(.5,'#26313a');q.addColorStop(1,'#39464f');g.fillStyle=q;g.fillRect(wx,wy,ww,wh);if((i+j)%3===0){g.fillStyle='rgba(235,232,220,.75)';g.fillRect(wx,wy,ww*.27,wh);g.fillRect(wx+ww*.73,wy,ww*.27,wh)}g.fillStyle='#f4f0e6';g.fillRect(wx+ww*.46,wy,ww*.08,wh);g.fillRect(wx,wy+wh*.30,ww,wh*.05);g.fillStyle='#d8d2c4';g.fillRect(wx-10,wy+wh+6,ww+20,6)}};
const wallT=cvt(1024,512,(g,w,h)=>facade(g,w,h,0)),glowT=(gr=rng(31),cvt(512,256,(g,w,h)=>facade(g,w,h,1)));
const roofT=cvt(256,256,(g,w,h)=>{g.fillStyle='#e9e9e9';g.fillRect(0,0,w,h);const r=rng(6);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=(i+(j%2)*.5)*32,y=j*32,v=205+r()*50|0;for(const o of[0,-256]){g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x+o+1,y,30,32);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+o,y+27,32,5);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x+o,y,3,32)}}});
const wallM=lam({map:wallT,vertexColors:true,side:T.DoubleSide},{key:'wall',vp:'attribute float win;varying float vWin,vId;',vb:'vWin=win;vId=fract(position.x*.013+position.z*.017);',u:{uGl:{value:glowT}},fp:'varying float vWin,vId;uniform float uWin,uSnow;uniform sampler2D uGl;',fm:'',fo:'if(uWin>0.&&vWin>.5)outgoingLight+=texture2D(uGl,vMapUv).rgb*uWin*1.5*step(.35,vId);'});
{const ob=wallM.onBeforeCompile;wallM.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tw=texture2D(map,vMapUv);diffuseColor.rgb*=mix(vec3(.96),tw.rgb,step(.5,vWin));')}}
const snowRoof='float rs=smoothstep(.2,.75,uSnow)*(.86+.14*texture2D(uNoi,vRel.xz*0.+vMapUv*.13).r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.87,.93),rs*.92);';
const roofM=lam({map:roofT,vertexColors:true,side:T.DoubleSide},{key:'roof',u:{uNoi:{value:noiseTex}},fp:'uniform float uSnow;uniform sampler2D uNoi;',fm:snowRoof});
const bldChunks=[];
const BAZ=LL(50.68169,13.87201),VIZ=LL(50.70669,13.85664);
const skipB=(x,z)=>Math.hypot((x-4013.7)/52,(z-5355.9)/42)<1||Math.hypot(x-4007.5,z-5432.5)<8||Math.hypot(x-line.x0-line.ux*7,z-line.z0-line.uz*7)<17||Math.hypot(x-2963,z-2567)<16||Math.hypot(x-2932,z-2578)<13||Math.hypot(x-2883,z-5009)<9;
{const n=bB[0]|bB[1]<<8|bB[2]<<16|bB[3]<<24,g=i=>bB[4+i]|bB[4+n+i]<<8,cells=new Map,r=rng(55);
 const wallC=['#efe6d3','#e8dcc0','#ddd8cc','#e9cfa2','#d9c7ac','#e6e2d8','#e2c9b4','#cfd3c8','#f0e2b8','#dcb79a'].map(c=>new T.Color(c)),cl=new T.Color,cd=new T.Color;
 for(let p=0;p<n;){const k=g(p),by=g(p+1)/20+150,ea=g(p+2)/20,ri=g(p+3)/20,ty=g(p+4),rc=g(p+5);const pt=[];for(let i=0;i<k;i++)pt.push([g(p+6+i)/8,g(p+6+k+i)/7]);p+=6+2*k;let cx=0,cz=0;for(const q of pt){cx+=q[0]/k;cz+=q[1]/k}if(skipB(cx,cz))continue;
  const ck=(cz/700|0)*20+(cx/700|0);let C=cells.get(ck);if(!C)cells.set(ck,C={w:{p:[],n:[],u:[],c:[],f:[]},r:{p:[],n:[],u:[],c:[]},x:((ck%20)+.5)*700,z:((ck/20|0)+.5)*700});
  /* roof colour from the aerial picture */
  cl.setRGB((rc>>11)/31,(rc>>5&63)/63,(rc&31)/31,T.SRGBColorSpace);{const l=cl.r*.3+cl.g*.59+cl.b*.11;const warm=cl.r>cl.b*1.25;if(cl.g>cl.r*1.04&&ty)cl.set(r()<.6?'#a4553a':'#6b625c');else if(warm&&ty){cl.r*=1.35;cl.g*=.95;cl.b*=.82}const m=clamp(.20/Math.max(l,.05),.75,1.7);cl.multiplyScalar(m)}
  const wc=ty===0&&ea>12?cd.set(['#d9d3c4','#e6d3a8','#c9d2cf','#e3c2a4'][r()*4|0]):cd.copy(wallC[r()*wallC.length|0]);const wr=wc.r,wg=wc.g,wb=wc.b,small_=pt.length&&ea<3.1;
  const quad=(o,a,b,c,d,uv,col,win)=>{const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(const [q,i] of d?[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]]:[[a,0],[b,1],[c,2]]){o.p.push(...q);o.n.push(nx,ny,nz);o.u.push(...uv[i]);o.c.push(col[0],col[1],col[2]);o.f&&o.f.push(win)}};
  const y0=by-2.5,ye=by+ea,yr=by+ri,WC=[wr,wg,wb],RC=[cl.r,cl.g,cl.b];
  const wall=(a,b,ya,ybb,noWin)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.2)return;const nw=Math.round(L/3.1),fl=Math.max(1,Math.round(ea/2.9)),w=!noWin&&!small_&&nw>0?1:0,s=r()*4|0;const u0=s/4,u1=(s+Math.max(1,nw))/4,v1=1-0,vb=1-(fl+2.5/2.9)/2;quad(C.w,[a[0],ya,a[1]],[a[0],ybb,a[1]],[b[0],ybb,b[1]],[b[0],ya,b[1]],[[u0,vb],[u0,v1],[u1,v1],[u1,vb]],WC,w)};
  /* smallest enclosing rectangle */
  let best=null;for(let i=0;i<k;i++){const a=pt[i],b=pt[(i+1)%k],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)continue;const X=(b[0]-a[0])/l,Z=(b[1]-a[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of pt){const u=q[0]*X+q[1]*Z,v=-q[0]*Z+q[1]*X;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const s=(u1-u0)*(v1-v0);if(!best||s<best.s)best={s,X,Z,u0,u1,v0,v1}}
  if(!best)continue;let {X,Z,u0,u1,v0,v1}=best;if(u1-u0<v1-v0){[X,Z,u0,u1,v0,v1]=[-Z,X,v0,v1,-u1,-u0]}
  const at=(u,v)=>[u*X-v*Z,u*Z+v*X],vm=(v0+v1)/2;
  {const R0=Math.hypot(u1-u0,v1-v0)/2;for(let q=-R0;q<=R0;q+=CG)for(let w=-R0;w<=R0;w+=CG){const u=(u0+u1)/2+q,v=vm+w;if(u<u0||u>u1||v<v0||v>v1)continue;const [x,z]=at(u,v),gx=x/CG|0,gz3=z/CG|0;if(gx>=0&&gz3>=0&&gx<cnx&&gz3<cnz){const i=gz3*cnx+gx;canopy[i]=Math.max(canopy[i],by+ri-H(x,z))}}}
  if(ty===1){const c=[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)];for(let i=0;i<4;i++)wall(c[(i+1)%4],c[i],y0,ye);const o=.45,hw=(v1-v0)/2,sl=(yr-ye)/hw,ey=ye-o*sl,a0=at(u0-o*.7,vm),a1=at(u1+o*.7,vm);const L=(u1-u0+o*1.4)/2.4,Sl=Math.hypot(hw+o,yr-ey)/2.4;
   for(const s of[-1,1]){const e0=at(u0-o*.7,vm+s*(hw+o)),e1=at(u1+o*.7,vm+s*(hw+o));s<0?quad(C.r,[e0[0],ey,e0[1]],[a0[0],yr+.12,a0[1]],[a1[0],yr+.12,a1[1]],[e1[0],ey,e1[1]],[[0,Sl],[0,0],[L,0],[L,Sl]],RC):quad(C.r,[e1[0],ey,e1[1]],[a1[0],yr+.12,a1[1]],[a0[0],yr+.12,a0[1]],[e0[0],ey,e0[1]],[[0,Sl],[0,0],[L,0],[L,Sl]],RC)}
   for(const [u,s] of[[u0,1],[u1,-1]]){const p1=at(u,v0),p2=at(u,v1),t=at(u,vm);s>0?quad(C.w,[p1[0],ye,p1[1]],[t[0],yr,t[1]],[p2[0],ye,p2[1]],null,[[0,0],[0,0],[0,0]],WC,0):quad(C.w,[p2[0],ye,p2[1]],[t[0],yr,t[1]],[p1[0],ye,p1[1]],null,[[0,0],[0,0],[0,0]],WC,0)}
   if(u1-u0>7&&ea>3){const cu=lerp(u0,u1,.25+r()*.5),cv=vm+(r()-.5)*hw*.5,yc=yr+.9,w=.32,q=[at(cu-w,cv-w),at(cu+w,cv-w),at(cu+w,cv+w),at(cu-w,cv+w)];const cc=[.32,.16,.11];for(let i=0;i<4;i++){const a=q[(i+1)%4],b=q[i];quad(C.w,[a[0],ye,a[1]],[a[0],yc,a[1]],[b[0],yc,b[1]],[b[0],ye,b[1]],[[0,0],[0,0],[0,0],[0,0]],cc,0)}quad(C.w,...q.map(b=>[b[0],yc,b[1]]).reverse(),[[0,0],[0,0],[0,0],[0,0]],[.08,.07,.07],0)}}
  else{for(let i=0;i<k;i++)wall(pt[(i+1)%k],pt[i],y0,ye+(ty?0:.4));if(ty===2){const f=.16,o=1.045,q=pt.map(b=>[cx+(b[0]-cx)*o,cz+(b[1]-cz)*o]),t=pt.map(b=>[cx+(b[0]-cx)*f,cz+(b[1]-cz)*f]);for(let i=0;i<k;i++){const a=q[i],b=q[(i+1)%k],c=t[(i+1)%k],d=t[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])/2.4,Sl=Math.hypot(a[0]-d[0],a[1]-d[1],yr-ye)/2.4;quad(C.r,[a[0],ye-.15,a[1]],[d[0],yr,d[1]],[c[0],yr,c[1]],[b[0],ye-.15,b[1]],[[0,Sl],[L*.4,0],[L*.6,0],[L,Sl]],RC)}
    for(let i=1;i<k-1;i++)quad(C.r,[t[0][0],yr,t[0][1]],[t[i+1][0],yr,t[i+1][1]],[t[i][0],yr,t[i][1]],null,[[0,0],[0,0],[0,0]],RC)}
   else for(const f of T.ShapeUtils.triangulateShape(pt.map(b=>new T.Vector2(b[0],b[1])),[])){const q=f.map(i=>[pt[i][0],ye+.02,pt[i][1]]);quad(C.r,q[0],q[2],q[1],null,q.map(()=>[0.02,.02]),[clamp(cl.r,.1,.6),clamp(cl.g,.1,.6),clamp(cl.b,.1,.6)])}}}
 for(const C of cells.values())for(const [o,m] of [[C.w,wallM],[C.r,roofM]]){if(!o.p.length)continue;const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(o.p,3));G.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));G.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));G.setAttribute('color',new T.Float32BufferAttribute(o.c,3));if(o.f)G.setAttribute('win',new T.Float32BufferAttribute(o.f,1));G.computeBoundingSphere();const e=new T.Mesh(G,m);e.castShadow=e.receiveShadow=!!Q.shadow;e.matrixAutoUpdate=false;S.add(e);bldChunks.push({e,x:C.x,z:C.z})}}

/* ---------- landmarks ---------- */
const stone=std({vertexColors:true,side:T.DoubleSide,roughness:.92,envMapIntensity:.55},{key:'lm',u:{uNoi:{value:noiseTex}},vp:'attribute float kd;varying vec3 vNw,vPw,vNo;varying float vK;',vb:'vNw=mat3(modelMatrix)*normal;vNo=normal;vPw=position;vK=kd;',fp:'varying vec3 vNw,vPw,vNo;varying float vK;uniform float uSnow;uniform sampler2D uNoi;float kRough;',
 fr:'roughnessFactor=kRough;',fm:`{float k=floor(vK+.5);vec3 no=normalize(vNo);vec2 tn=abs(no.y)>.97?vec2(1.,0.):normalize(vec2(-no.z,no.x));float u=dot(vPw.xz,tn),y=vPw.y;if(abs(no.y)>.97)y=vPw.z;float gd=length(vRel);vec3 c=diffuseColor.rgb;float n1=texture2D(uNoi,vec2(u,y)/8.5).r,n2=texture2D(uNoi,vec2(u*.55,y*.045)).g,n3=texture2D(uNoi,vec2(u,y)/2.1).b;kRough=.93;
 if(k==0.){c*=.86+.16*n1+.10*(n2-.3);}
 else if(k==1.||k==6.){float s=k==1.?4.2:3.4,rw=floor(y*s),fy=fract(y*s),cu=u*(k==1.?4.6:3.6)+mod(rw,2.)*.5,id=fract(sin(rw*12.98+floor(cu)*78.23)*43758.5),f=exp(-gd/75.);float e=smoothstep(.0,.22,fy)*(1.-.35*smoothstep(.40,.5,abs(fract(cu)-.5)));c*=mix(1.,(.62+.46*e)*(.86+.28*id),f)*(.82+.34*n1);if(k==1.)c=mix(c,c*vec3(.72,.66,.6),smoothstep(.62,.9,n2)*.5);kRough=.85;}
 else if(k==2.){float st=texture2D(uNoi,vec2(u*.42,y*.10)).r;c=mix(c*.42,c*1.18+vec3(.015,.035,.028),smoothstep(.25,.72,st));c=mix(c,c*vec3(.75,.62,.5),smoothstep(.6,.85,n3)*.35);kRough=.58;}
 else if(k==3.){c*=.66+.46*n1*.9+.22*n3;c=mix(c,c*.55,smoothstep(.55,.85,n2)*.45);}
 else if(k==4.){float f=exp(-gd/60.);float m=max(smoothstep(.40,.47,abs(fract(u*1.55)-.5)),smoothstep(.41,.47,abs(fract(y*1.35)-.5)));c=mix(c,vec3(.17,.16,.145),m*.6*f);kRough=.16;}
 else {float d=smoothstep(.40,.66,n1*.6+n3*.4);c=mix(c*vec3(.70,.68,.62),c,d);c=mix(c,c*vec3(.93,.80,.55),smoothstep(.58,.78,texture2D(uNoi,vec2(u+9.,y)/13.).a)*.7);c*=.82+.2*smoothstep(-1.5,3.5,vPw.y);c*=.9+.14*n2;}
 diffuseColor.rgb=mix(c,vec3(.82,.87,.93),uSnow*smoothstep(.40,.8,normalize(vNw).y)*.92);}`});
const place=(P,x,y,z,ry=0)=>{const o=new T.Mesh(P.geo(),stone);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=!!Q.shadow;S.add(o);return o};
const hip=(w,d,h,rl,o=.5)=>{w+=o*2;d+=o*2;const a=w/2,b=d/2,r=rl/2,v=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-r,h,0],[r,h,0]],f=[[0,4,5],[0,5,1],[2,5,4],[2,4,3],[1,5,2],[3,4,0]],g=new T.BufferGeometry,p=[];for(const t of f)for(const i of t)p.push(...v[i]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
const lathe=(pts,seg=16)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg);
buildBasilica(Parts,H,(P,x,y,z,ry)=>place(P,x,y,z,ry));
{/* Komáří vížka: red inn with the white tower */
 const x=2932,z=2578,y=Math.max(H(x-8,z-8),H(x+8,z+8),H(x,z)),P=new Parts,rd='#a8323a',rf='#59616a';P.box(18,7.6,13,rd,0,3.4,0).kind(6).add(hip(18,13,5.2,10,.7),rf,0,7.2,0).kind(0).box(9,5.4,9,'#e9e4d8',11.5,2.4,3.5).add(hip(9,9,3.4,4,.5),'#2f7a68',11.5,5.1,3.5).box(5.4,17,5.4,'#f3f0e8',-10.6,8.2,2).box(6,.5,6,'#d9d4c6',-10.6,16.6,2).add(new T.ConeGeometry(4.5,3.8,4),'#6d747a',-10.6,18.8,2,0,Math.PI/4).rod([-10.6,20.5,2],[-10.6,24,2],.05,'#666').box(20,1.1,6,'#8b7a66',1,-.1,9.6);
 for(let i=0;i<6;i++)for(const [h,s] of[[2.2,1.5],[5.3,1.5]])for(const e of[-1,1])P.box(1.2,s,.14,'#f2efe6',-7+i*2.8,h,e*6.53).box(.95,s-.3,.16,'#27323b',-7+i*2.8,h,e*6.55);for(const q of[4,8.5,13.4])P.box(1,1.7,5.5,'#2b3640',-10.6,q,2);P.add(new T.CylinderGeometry(.9,.9,.1,18),'#fff',-10.6,14.6,4.72,Math.PI/2);place(P,x,y,z,.42)}
{/* castle ruin above the old town */
 const x=2882.5,z=5009,y=H(x,z),P=new Parts,r=rng(8),st=['#a99f8c','#9b917f','#b5ab98','#8d8473'];for(let i=0;i<22;i++){const t=i/22*6.283,h=9.5+Math.sin(i*1.9)*1.7+(r()-.5)*1.4;P.box(1.7,h,1.5,st[i&3],Math.cos(t)*5,h/2-1.5,Math.sin(t)*5,0,-t+Math.PI/2)}for(let i=0;i<30;i++){const t=-1.0+i/30*4.2,R1=17+Math.sin(i*.7)*1.2,h=2.6+Math.sin(i*1.3)*1.0+r(),X=Math.cos(t)*R1+2,Z=Math.sin(t)*R1+3;P.box(2.7,h+3,1.1,st[(i*3)&3],X,H(x+X,z+Z)-y+h/2-1.5,Z,0,-t+Math.PI/2)}place(P,x,y,z)}

/* ---------- water ---------- */
{const p=[];for(const a of M.layers.water){const q=[];for(let i=0;i<a.length-2;i+=2)q.push(new T.Vector2(a[i],a[i+1]));if(q.length<4)continue;let lo=1e9;for(const v of q)lo=Math.min(lo,H(v.x,v.y));const y=lo+.35;if(q.some(v=>!inside(v.x,v.y)))continue;for(const f of T.ShapeUtils.triangulateShape(q,[]))for(const i of f)p.push(q[i].x,y,q[i].y)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,uMid:skyU.uMid,uNoi:{value:noiseTex}},vertexShader:'varying vec3 vRel;varying vec2 vW;void main(){vRel=position-cameraPosition;vW=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D uNoi;uniform float uTime,uSnow;uniform vec3 uMid;varying vec2 vW;${ATM}void main(){vec3 v=normalize(vRel);vec2 a=texture2D(uNoi,vW/23.+uTime*.01).rg-.5,b=texture2D(uNoi,vW/7.-uTime*.013).ba-.5;vec3 n=normalize(vec3((a.x+b.x)*.10,1.,(a.y+b.y)*.10));vec3 r=reflect(v,n);float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);vec3 sk=mix(uHaze,uMid,clamp(r.y*2.2,0.,1.));vec3 c=mix(vec3(.018,.045,.05)+uSunC*.012,sk,clamp(f+.12,0.,1.));c+=uSunC*pow(max(dot(r,uSun),0.),420.)*7.;c=mix(c,vec3(.74,.81,.88),uSnow*.85);gl_FragColor=vec4(atm(c),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});S.add(new T.Mesh(g,m))}

/* ---------- roads ---------- */
{const p=[],n=[],u=[],ix=[];const road=(a,wd,ln)=>{let s=0,prev=-1;const pt=[];for(let i=0;i<a.length-2;i+=2){const l=Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]),k=Math.max(1,Math.ceil(l/7));for(let j=0;j<k;j++)pt.push([lerp(a[i],a[i+2],j/k),lerp(a[i+1],a[i+3],j/k)])}pt.push([a[a.length-2],a[a.length-1]]);
  for(let i=0;i<pt.length;i++){const A=pt[Math.max(0,i-1)],B=pt[Math.min(pt.length-1,i+1)];let dx=B[0]-A[0],dz=B[1]-A[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(i)s+=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);if(!inside(...pt[i])){prev=-1;continue}const b=p.length/3;for(const e of[-1,0,1]){const x=pt[i][0]-dz*e*wd/2,z=pt[i][1]+dx*e*wd/2;p.push(x,H(x,z)+.09,z);n.push(0,1,0);u.push(e*wd/2,s,ln)}if(prev>=0)for(const k of[0,1])ix.push(prev+k,prev+k+1,b+k,b+k,prev+k+1,b+k+1);prev=b}};
 const L=M.layers;for(const [k,wd,ln] of[['service',3.4,0],['minor',5.4,0],['tertiary',6.6,1],['secondary',7.6,1],['primary',9,1]])for(const a of L[k]||[])road(a,wd,ln);
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('rv',new T.Float32BufferAttribute(u,3));g.setIndex(ix);
 const o=new T.Mesh(g,lam({color:'#fff',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,transparent:true,depthWrite:false},{key:'road',u:{uNoi:{value:noiseTex}},vp:'attribute vec3 rv;varying vec3 vR;varying vec2 vW;',vb:'vR=rv;vW=position.xz;',fp:'varying vec3 vR;varying vec2 vW;uniform sampler2D uNoi;uniform float uSnow;',fm:`{float gd=length(vRel);float n=texture2D(uNoi,vW/5.3).r,m=texture2D(uNoi,vW/47.).g;vec3 c=mix(vec3(.105,.108,.115),vec3(.165,.165,.168),m)*(.82+.36*n);float aw=fwidth(vR.x)+.03;float f=exp(-gd/420.);float ln=smoothstep(.09+aw,.09,abs(vR.x))*step(.5,fract(vR.y/9.));c=mix(c,vec3(.62),ln*vR.z*f*.8);c=mix(c,mix(vec3(.30,.31,.33),vec3(.78,.82,.88),smoothstep(.3,.7,n+m*.5-.15+.3*smoothstep(.9,.2,abs(abs(vR.x)-1.2)))),uSnow*.85);diffuseColor=vec4(c,smoothstep(1500.,700.,gd)*.96);}`}));o.receiveShadow=!!Q.shadow;o.frustumCulled=false;o.renderOrder=-5;S.add(o)}

/* ---------- grass around the camera ---------- */
let grass=null;const GR=30;if(Q.grass){const n=256,px=new Uint8Array(n*n*4),r=rng(17);for(let i=0;i<n*n;i++){px[i*4]=105;px[i*4+2]=220}for(let k=0;k<150;k++){let x=4+r()*248,y=1,vx=(r()-.5)*1.3;const h=40+Math.pow(r(),1.7)*205,v=.34+r()*.28,seed=h>170&&r()<.35;for(let i=0;i<h;i++){const t=i/h,w=(1-t)*1.5+.35;for(let q=-w;q<=w;q++){const X=x+q|0,Y=y|0;if(X>1&&X<n-2&&Y<n-2){const o=(Y*n+X)*4;px[o]=clamp((v*(.55+.6*t))*255,0,255);px[o+1]=seed&&t>.82?255:0;px[o+2]=(.35+.65*t)*255;px[o+3]=255}}x+=vx*(.25+t*1.1);y++}}
 const t=new T.DataTexture(px,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;const g=new T.InstancedBufferGeometry,p=[],uv=[],ix=[];for(let k=0;k<3;k++){const a=k*1.047,c=Math.cos(a)*.5,s=Math.sin(a)*.5,b=p.length/3;const lx=-Math.sin(a)*.34,lz=Math.cos(a)*.34;p.push(-c-lx*.5,0,-s-lz*.5,c-lx*.5,0,s-lz*.5,c+lx,1,s+lz,-c+lx,1,-s+lz);uv.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(Q.grass*4),4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;
 const m=new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:!!Q.post,uniforms:{...U,m:{value:t},uNoi:{value:noiseTex}},vertexShader:'attribute vec4 iP;uniform float uTime;varying vec2 vU,vW;varying vec3 vRel;varying float vF,vS;'+SHV+'void main(){vU=uv;vS=.12+.88*lit(iP.xyz+vec3(0.,.3,0.));vW=iP.xz;float a=fract(iP.x*3.17+iP.z*1.71)*6.28;vec3 q=position;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz*2.1;float d=distance(cameraPosition,iP.xyz);vF=smoothstep('+GR+'.,'+(GR*.62).toFixed(1)+',d);vec3 p=iP.xyz+q*iP.w*vec3(1.,mix(.4,1.,vF),1.);p.xz+=uv.y*uv.y*(sin(uTime*1.7+iP.x*.5+iP.z*.3)*.10+sin(uTime*4.1+iP.x)*.03)*iP.w;vRel=p-cameraPosition;vF*=smoothstep(.97,.70,abs(vRel.y)/length(vRel));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`uniform sampler2D m,uNoi;varying vec2 vU,vW;varying float vF,vS;${ATM}${TREEFN}void main(){vec4 t=texture2D(m,vU);float a=clamp((t.a-.4)/max(fwidth(t.a),.05)+.5,0.,1.)*vF;if(a<.12)discard;float n=texture2D(uNoi,vW/61.).r;vec3 tint=mix(vec3(.100,.142,.036),vec3(.165,.158,.060),smoothstep(.35,.75,n)+uAut*.3);t.g*=.0;tint=mix(tint,vec3(.30,.25,.13),texture2D(m,vU).g*.8);vec3 c=treeLit(vec3(t.r*1.05,0.,t.b),mix(tint,vec3(.52,.50,.42),uSnow*.7),vec3(0.,1.,0.),-normalize(vRel),1.,vS);gl_FragColor=vec4(atm(c),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});grass=new T.Mesh(g,m);grass.frustumCulled=false;S.add(grass)}
const rd=new Uint8Array(cnx*cnz);{const mark=(a,w)=>{for(let i=0;i<a.length-2;i+=2){const l=Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]),n=Math.ceil(l/2.5)||1;for(let k=0;k<=n;k++){const x=lerp(a[i],a[i+2],k/n)/CG|0,z=lerp(a[i+1],a[i+3],k/n)/CG|0;if(x>=0&&z>=0&&x<cnx&&z<cnz)rd[z*cnx+x]=1}}};for(const k of['minor','tertiary','secondary','primary','service'])for(const a of M.layers[k])mark(a);
 /* no meadow on yards and squares: ask the aerial picture */
 try{const c=document.createElement('canvas');c.width=cnx;c.height=cnz;const g=c.getContext('2d',{willReadFrequently:true});tiles.forEach((b,i)=>g.drawImage(b,(i/5|0)*1675/CG,(i%5)*1730.8/CG,1675/CG,1730.8/CG));const d=g.getImageData(0,0,cnx,cnz).data;for(let i=0;i<cnx*cnz;i++){const R0=d[i*4],G0=d[i*4+1],B0=d[i*4+2];if(G0<Math.max(R0*.985,B0*1.06)&&R0+G0+B0>250)rd[i]=1}}catch(e){}}
const noGrass=[];const gcn=new T.Vector3(1e9,0,0);const pickGrass=p=>{if(!grass)return;const ag=p.y-H(p.x,p.z);grass.visible=ag<GR*.8&&inside(p.x,p.z);if(!grass.visible||p.distanceTo(gcn)<2.5)return;gcn.copy(p);const st=Math.sqrt(Math.PI*GR*GR/Q.grass)*1.02,a=grass.geometry.attributes.iP.array;let n=0;const r0=GR+2;for(let j=Math.floor((p.z-r0)/st);j<=(p.z+r0)/st&&n<Q.grass;j++)for(let i=Math.floor((p.x-r0)/st);i<=(p.x+r0)/st&&n<Q.grass;i++){let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);const u=(h>>>0&1023)/1024,v=(h>>>10&1023)/1024,w=(h>>>20&1023)/1024,x=(i+u)*st,z=(j+v)*st;const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>r0*r0)continue;const c=(z/CG|0)*cnx+(x/CG|0);if(rd[c]&&Math.hypot(x-4604.8,z-5348)>105||x<1||z<1||x>W-1||z>D-1)continue;if(noGrass.some(f=>f(x,z)))continue;a[n*4]=x;a[n*4+1]=(W_.groundH||H)(x,z)-.05;a[n*4+2]=z;a[n*4+3]=(.24+w*w*.5)*(canopy[c]>4?.6:1);n++}grass.geometry.instanceCount=n;grass.geometry.attributes.iP.needsUpdate=true};


/* ---------- snowfall ---------- */
let flakes=null;{const n=Q.post?2600:700,p=new Float32Array(n*3),r=rng(2);for(let i=0;i<n*3;i++)p[i]=r();const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));flakes=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uPx:{value:1}},vertexShader:'uniform float uTime,uPx;varying float a;void main(){vec3 b=vec3(46.,34.,46.);vec3 q=position*b+vec3(sin(uTime*.6+position.y*20.)*.8+uTime*.7,-uTime*(1.1+position.x*.7),uTime*.4);q=mod(q-cameraPosition,b)-b*.5;vec4 v=viewMatrix*vec4(q+cameraPosition,1.);a=smoothstep(23.,14.,length(q))*smoothstep(.6,2.,length(q));gl_PointSize=uPx*clamp(26./-v.z,1.5,9.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.95,.97,1.),smoothstep(.5,.1,d)*.75*a);}'}));flakes.frustumCulled=false;flakes.visible=false;flakes.renderOrder=20;S.add(flakes)}

/* ---------- sea of clouds in the inversion ---------- */
const sea=new T.Mesh(new T.PlaneGeometry(90000,90000,1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uNoi:{value:noiseTex}},vertexShader:'varying vec3 vRel;varying vec2 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xz;vRel=p.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`uniform sampler2D uNoi;uniform vec3 uSun,uSunC,uHaze;uniform float uTime;varying vec3 vRel;varying vec2 vW;float h(vec2 p){p+=uTime*.9;return texture2D(uNoi,p/5200.).r*.5+texture2D(uNoi,p/1700.+.3).g*.3+texture2D(uNoi,p/520.+.7).b*.2;}void main(){float d=length(vRel);vec3 v=vRel/d;float a=h(vW),b=h(vW+normalize(uSun.xz)*90.);float l=clamp(.55+(a-b)*4.2,0.,1.);float s=max(dot(v,uSun),0.);vec3 c=mix(uHaze*vec3(.60,.68,.80),uSunC*.50+uHaze*.42,l)*(.80+.34*a);c+=uSunC*pow(s,6.)*.22;float f=1.-exp(-d/17000.);c=mix(c,mix(uHaze,uSunC*.62+uHaze*.3,pow(s,7.)*.5),f);gl_FragColor=vec4(c,smoothstep(8.,70.,cameraPosition.y-${THEMES.inverze.fog[1]+34}.)*smoothstep(.18,.50,a+.12)*.96);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));sea.position.y=THEMES.inverze.fog[1]+34;sea.frustumCulled=false;sea.renderOrder=8;sea.visible=false;S.add(sea);

/* ---------- labels ---------- */
const labels=[];const label=(t,la,lo,dy,o={})=>{const c=document.createElement('canvas'),g=c.getContext('2d'),f='600 34px Inter,system-ui,sans-serif';g.font=f;const w=g.measureText(t).width+36;c.width=w;c.height=74;g.font=f;g.fillStyle='#12332ae6';g.beginPath();g.roundRect(0,0,w,56,14);g.fill();g.fillStyle='#eef4ef';g.textBaseline='middle';g.fillText(t,18,29);g.fillStyle='#e8b23e';g.beginPath();g.moveTo(w/2-9,56);g.lineTo(w/2+9,56);g.lineTo(w/2,72);g.fill();const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:x,sizeAttenuation:false,depthTest:false,depthWrite:false,transparent:true,toneMapped:false}));const [X,Z]=o.xz||LL(la,lo);s.position.set(X,H(X,Z)+dy,Z);s.center.set(.5,0);s.renderOrder=50;s.userData={r:w/74,far:o.far||3800,min:o.min||60,on:true};s.visible=false;S.add(s);labels.push(s);return s};
label('Bazilika v Bohosudově',50.68169,13.87165,50);label('Hrad Krupka',50.68476,13.85589,24);label('Komáří vížka',50.70676,13.85658,30);label('Milešovka',50.5551,13.9312,40,{far:1e6});label('Teplice',50.6404,13.8245,60,{far:1e6});label('Kyšperk',50.69552,13.88973,26);label('Štola Starý Martin',50.6973,13.84684,24);
const setL={on:true};

/* ---------- picture finishing ---------- */
const fsq=new T.Mesh(new T.PlaneGeometry(2,2)),fsS=new T.Scene,fsC=new T.OrthographicCamera(-1,1,1,-1,0,1);fsq.frustumCulled=false;fsS.add(fsq);const FV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fm=(f,un)=>new T.ShaderMaterial({vertexShader:FV,fragmentShader:'varying vec2 u;'+f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
const rtO=()=>({type:T.HalfFloatType,depthBuffer:false});let rtS=null,bl=[];const LV=Q.hi?5:4;
const mB=fm('uniform sampler2D t;uniform vec2 p;uniform float f;void main(){vec3 c=texture2D(t,u).rgb*.25+(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb)*.1875;if(f>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.95,2.4,l);}gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new T.Vector2},f:{value:0}});
const mU=fm('uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb)*.18+texture2D(t,u).rgb*.28;gl_FragColor=vec4(c+texture2D(b,u).rgb,1.);}',{t:{value:null},b:{value:null},p:{value:new T.Vector2}});
const mC=fm(`uniform sampler2D t,b;uniform float e,bs;uniform vec2 px;uniform float uT;
 vec3 aces(vec3 v){const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;vec3 x=v*(v+.0245786)-.000090537,y=v*(.983729*v+.4329510)+.238081;return clamp(o*(x/y),0.,1.);}
 void main(){vec3 c=texture2D(t,u).rgb;${Q.hi?'vec3 n=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-n)*.20,-.05,.05),0.);':''}c=min(c,vec3(30.))+texture2D(b,u).rgb*bs;c=aces(c*e*1.75);
 c=mix(c,c*c*(3.-2.*c),.06);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c+=vec3(.010,.004,-.008)*(l-.4);vec2 q=u-.5;c*=1.-dot(q,q)*.42;c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(u+uT,vec2(12.9898,78.233)))*43758.5)-.5)/160.;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},e:{value:1},bs:{value:.55},px:{value:new T.Vector2},uT:{value:0}});
const pass=(m,rt)=>{fsq.material=m;R.setRenderTarget(rt);R.render(fsS,fsC)};
let dprK=1;const resize=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,Q.dpr)*dprK);R.setSize(w,h,false);cam.aspect=w/h;W_.fov&&(cam.fov=W_.fov(cam.aspect));cam.updateProjectionMatrix();flakes.material.uniforms.uPx.value=R.getPixelRatio();
 if(Q.post){const s=R.getDrawingBufferSize(new T.Vector2);rtS&&rtS.dispose();bl.forEach(b=>b.dispose());rtS=new T.WebGLRenderTarget(s.x,s.y,{type:T.HalfFloatType,samples:4});bl=[];let a=s.x,b=s.y;for(let i=0;i<LV*2-1;i++){const k=i<LV?i+1:LV*2-1-i;bl.push(new T.WebGLRenderTarget(Math.max(2,a>>k),Math.max(2,b>>k),rtO()))}mC.uniforms.px.value.set(1/s.x,1/s.y)}};
const draw=()=>{R.info.reset();if(!Q.post){R.setRenderTarget(null);R.render(S,cam);return}R.setRenderTarget(rtS);R.render(S,cam);let src=rtS;for(let i=0;i<LV;i++){mB.uniforms.t.value=src.texture;mB.uniforms.p.value.set(1/src.width,1/src.height);mB.uniforms.f.value=i?0:1;pass(mB,bl[i]);src=bl[i]}
 for(let i=LV-2;i>=0;i--){const d=bl[LV*2-2-i];mU.uniforms.t.value=src.texture;mU.uniforms.b.value=bl[i].texture;mU.uniforms.p.value.set(1/src.width,1/src.height);pass(mU,d);src=d}
 mC.uniforms.t.value=rtS.texture;mC.uniforms.b.value=src.texture;mC.uniforms.uT.value=U.uTime.value%7;pass(mC,null)};

/* ---------- theme ---------- */
let theme=null;const cq=new T.Color;const setTheme=n=>{const t=THEMES[n]||THEMES.leto;theme=n;U.uSun.value.set(...t.sun).normalize();sun.color.set(t.sc);sun.intensity=t.si;hemi.color.set(t.amb);hemi.groundColor.set(t.gnd);hemi.intensity=t.ai;U.uSunC.value.set(t.sc).multiplyScalar(t.si/Math.PI);U.uAmb.value.set(t.amb).multiplyScalar(t.ai/Math.PI);U.uGnd.value.set(t.gnd).multiplyScalar(t.ai/Math.PI);
 U.uHaze.value.set(t.haze);skyU.uTop.value.set(t.sky);skyU.uMid.value.set(t.mid);skyU.uCov.value=t.cov;U.uHazeD.value=t.hd;U.uFog.value.set(...(t.fog||[0,300,30]));U.uSnow.value=t.snow||0;U.uAut.value=t.aut||0;U.uWin.value=t.win||0;R.toneMappingExposure=t.exp*1.5;mC.uniforms.e.value=t.exp;mC.uniforms.bs.value=n==='zapad'?.75:.5;flakes.visible=!!t.snow&&!calm;sea.visible=!!t.fog;
 const e=new T.Scene,sk=new T.Mesh(sky.geometry,skyM);sk.frustumCulled=false;e.add(sk);const old=env,tm=R.toneMapping;R.toneMapping=T.NoToneMapping;env=pm.fromScene(e,0,.1,1000);R.toneMapping=tm;S.environment=env.texture;old&&old.dispose()};

/* ---------- frame ---------- */
const sv=new T.Vector3,sx=new T.Vector3,sy=new T.Vector3;let slow=0,frames=0,acc=0;
const update=(dt,focus)=>{U.uTime.value+=dt;const p=cam.position;focus=focus||p;pickNear(p);pickGrass(p);
 for(const o of ground.children){const u=o.userData,dx=Math.max(u.x0-p.x,0,p.x-u.x0-1675),dz=Math.max(u.z0-p.z,0,p.z-u.z0-1730),d=Math.hypot(dx,dz)/Q.view;const g=u.lods[d<650?0:d<2600?1:2];if(o.geometry!==g)o.geometry=g}
 for(const c of chunks){const d=Math.hypot(Math.max(Math.abs(c.cx-p.x)-210,0),Math.max(Math.abs(c.cz-p.z)-210,0),Math.max(p.y-c.hi,0)),k=d<350?1:d<900?.8:d<1800?.5:d<3500?.28:.16;c.o.geometry.instanceCount=Math.ceil(c.n*Math.min(1,k*(d<250?1:Q.tree)*(d<250&&Q.tree<.5?.7:1)));c.o.renderOrder=d*.001;c.o.visible=d<6500*Q.view+900}
 for(const b of bldChunks)b.e.visible=Math.hypot(b.x-p.x,b.z-p.z)<Q.bld*1.35;
 if(Q.shadow){const s=U.uSun.value,q=Q.sr*2/Q.shadow;sx.set(0,1,0).cross(s).normalize();sy.copy(s).cross(sx);const a=Math.round(focus.dot(sx)/q)*q,b=Math.round(focus.dot(sy)/q)*q,c=focus.dot(s);sv.set(0,0,0).addScaledVector(sx,a).addScaledVector(sy,b).addScaledVector(s,c);sun.target.position.copy(sv);sun.position.copy(sv).addScaledVector(s,450)}else sun.position.copy(p).addScaledVector(U.uSun.value,450),sun.target.position.copy(p);
 if(Q.shadow&&sun.shadow.map){U.uSM.value=sun.shadow.map.texture;U.uSX.value.copy(sun.shadow.matrix);U.uSH.value=1}sea.position.x=p.x;sea.position.z=p.z;const kk=cam.aspect<1?.037:.034;for(const l of labels){const d=l.position.distanceTo(p),u=l.userData;l.visible=setL.on&&u.on&&d>u.min&&d<u.far;l.scale.set(kk*u.r,kk,1)}};
/* drop the resolution when the device cannot keep up */
const watch=dt=>{if(document.hidden||dt>.4)return;acc+=dt;if(++frames>=50){const f=frames/acc;frames=acc=0;if(f<27)slow++;else slow=Math.max(0,slow-1);if(slow>=2&&dprK>.5){dprK=Math.max(.5,dprK*.8);slow=0;resize()}}};
/* trunks around a point: [x, z, height] */
const treesNear=(x,z,q,f)=>{for(const c of chunks){if(Math.abs(c.cx-x)>210+q||Math.abs(c.cz-z)>210+q)continue;for(let i=c.a;i<c.a+c.n;i++)if(tP[i*4+3]>2.5&&Math.abs(tP[i*4]-x)<q&&Math.abs(tP[i*4+2]-z)<q)f(tP[i*4],tP[i*4+2],tP[i*4+3])}};
const W_={T,treesNear,leafTex,groundH:null,scene:S,camera:cam,renderer:R,H,grad,inside,canopy:(x,z)=>inside(x,z)?canopy[Math.min(cnz-1,z/CG|0)*cnx+Math.min(cnx-1,x/CG|0)]:0,line,std,lam,patch,U,Q,quality:qn,label,labels:setL,setTheme,get theme(){return theme},update,draw,watch,resize,fov:null,calm,noiseTex,cvt,rng,setNoGrass:f=>{noGrass.push(f)},map:M,THEMES,stone,trees:nT,info:()=>({tri:R.info.render.triangles,calls:R.info.render.calls,near:nearSet.map(o=>o.geometry.instanceCount),dpr:R.getPixelRatio()})};
R.info.autoReset=false;resize();setTheme(opt.theme||'leto');addEventListener('resize',resize);if(Q.hi)setTimeout(loadHi,1500);W_.loadHi=loadHi;
return W_}
