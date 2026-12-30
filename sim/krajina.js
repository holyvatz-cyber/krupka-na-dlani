/* Krajina Krupky: společný grafický základ pro lanovku a paragliding.
   Osy: x = metry na východ, z = metry na jih, y = nadmořská výška. */
import * as T from '../vendor/three.module.min.js';
import {buildBasilica} from './bazilika.js?v=22';
import {nactiPostavy,nactiVrstvy,nactiSesit,nactiLes,obrazky,SVETLO,VRSTVA,DRUHU,LISTNATE} from './les.js?v=22';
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
 vysoka:{dpr:2,hi:1,shadow:3072,sr:70,post:1,nearR:150,near:520,lod0:52,l0r:46,leaf:512,zem:1024,fs:3072,grass:46000,gr:42,tree:1,view:1,oct:5,imp:224,bld:4200},
 stredni:{dpr:1.5,hi:0,shadow:1536,sr:46,post:1,nearR:62,near:130,lod0:12,l0r:22,leaf:256,zem:512,fs:2048,grass:8000,gr:27,tree:.7,view:.8,oct:4,imp:144,bld:3000},
 nizka:{dpr:1,hi:0,shadow:0,sr:0,post:0,nearR:34,near:44,lod0:8,l0r:18,leaf:256,zem:512,fs:0,grass:0,gr:1,tree:.34,view:.5,oct:3,imp:96,bld:2000}};

/* ---------- light and weather ---------- */
export const THEMES={
 leto:{n:'Léto',sun:[0.2502, 0.7431, 0.6206],az:0.5952,sc:'#fff1da',si:4.3,amb:[0.497, 0.552, 0.717],gnd:[.165,.175,.110],hz:[0.281, 0.302, 0.366],hd:1/19000,exp:1.0,mr:.62},
 podzim:{n:'Podzim',sun:[0.5197, 0.3256, 0.7899],az:0.6372,sc:'#ffd9a6',si:4.5,amb:[0.483, 0.525, 0.634],gnd:[.190,.150,.095],hz:[0.603, 0.692, 0.654],hd:1/12500,exp:1.02,aut:1,mr:.35},
 zapad:{n:'Západ slunce',sun:[-0.8031, 0.1478, 0.5772],az:0.6069,sc:'#ff9148',si:4.4,amb:[0.610, 0.630, 0.710],gnd:[.190,.140,.115],hz:[0.305, 0.23, 0.183],hd:1/13500,exp:1.20,win:1,mr:0},
 inverze:{n:'Inverze',sun:[0.7318, 0.3173, 0.6032],az:0.6001,sc:'#ffe0b8',si:4.2,amb:[0.386, 0.504, 0.751],gnd:[.150,.150,.125],hz:[0.777, 0.868, 0.832],hd:1/17000,exp:1.0,fog:[.02,372,26],aut:.55,mr:0},
 zima:{n:'Zima',sun:[-0.4535, 0.2588, 0.8529],az:0.6392,sc:'#ffe9cf',si:3.7,amb:[0.519, 0.552, 0.648],gnd:[.40,.44,.50],hz:[0.384, 0.3, 0.24],hd:1/13000,exp:0.92,snow:1,mr:.25}};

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
 /* ready geometry with its own colours and materials */
 geoP(g,M){const h=g.index?g.toNonIndexed():g.clone();if(M)h.applyMatrix4(M);const a=h.attributes;for(let i=0;i<a.position.count;i++){this.p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));this.n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));this.c.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));this.kd.push(a.kd.getX(i))}return this}
 geo(k){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));if(k||this.kd.some(k=>k))g.setAttribute('kd',new T.Float32BufferAttribute(this.kd,1));return g}}

/* weather at the start: from the address, the last one chosen, or by the month */
export const pocasi=d=>{const m=new Date().getMonth(),q=new URLSearchParams(location.search).get('pocasi'),l=store.get('kr-poc',null);return THEMES[q]?q:THEMES[l]?l:d||(m===11||m<2?'zima':m>8&&m<11?'podzim':'leto')};
export async function createWorld(canvas,opt={}){
const coarse=matchMedia('(pointer:coarse)').matches,small=Math.min(screen.width,screen.height)<700;
let qn=opt.quality||store.get('kr-graf',null)||(coarse||small?'stredni':'vysoka');if(!QS[qn])qn='stredni';const Q=QS[qn];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let got=0;const total=4+20+3,tick=()=>opt.progress&&opt.progress(Math.min(1,++got/total));
const bmp=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);const b=await r.blob();try{return await createImageBitmap(b,{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){return createImageBitmap(b)}};

const R=new T.WebGLRenderer({canvas,antialias:!Q.post,powerPreference:'high-performance',stencil:false});
R.shadowMap.enabled=!!Q.shadow;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
const aniso=Math.min(Q.hi?12:4,R.capabilities.getMaxAnisotropy());
const tx=(img,srgb=true)=>{const t=new T.Texture(img);t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
const base=new URL('.',import.meta.url).href;
const [MA,MB,ZA,ZB,TRA,TRB,postava,LES,bT,bF,bS,bB,M,far,strip,...tiles]=await Promise.all([...nactiVrstvy(R,base,Q),nactiPostavy(base,gz),nactiLes(R,base,Q,gz,tick),gz(base+'teren.gz',tick),gz(base+'okoli.gz',tick),gz(base+'stromy.gz',tick),gz(base+'domy.gz',tick),fetch(base+'../map.json').then(r=>r.json()),
 bmp(base+'t/okoli.webp').then(b=>(tick(),b)),bmp(base+'t/pruh.webp').then(b=>(tick(),b)),
 ...[...Array(20)].map((_,i)=>bmp(`${base}t/s${i/5|0}${i%5}.webp`).then(b=>(tick(),b)))]);

/* ---------- terrain ---------- */
const NX=671,NZ=866,ST=10,HF=grid(bT,NX,NZ,150,50),FNX=316,FNZ=381,FS=100,FX0=-19000,FZ0=-9000,HC=grid(bF,FNX,FNZ,30,50);
const bil=(a,nx,nz,u,v)=>{u=clamp(u,0,nx-1.001);v=clamp(v,0,nz-1.001);const i=u|0,j=v|0,p=u-i,q=v-j,k=j*nx+i;return(a[k]*(1-p)+a[k+1]*p)*(1-q)+(a[k+nx]*(1-p)+a[k+nx+1]*p)*q};
const inside=(x,z)=>x>=0&&z>=0&&x<=W&&z<=D;
/* height of the drawn ground: the same triangles as in the mesh */
const Hm=(x,z)=>{if(!inside(x,z))return H(x,z);const hx=1675/168,hz=1730/173,i=Math.floor(x/hx),j=Math.floor(z/hz),u=x/hx-i,v=z/hz-j,h=(a,b)=>H(Math.min(a*hx,W-.01),Math.min(b*hz,D-.01)),q=h(i+1,j),e=h(i,j+1);return u+v<=1?h(i,j)*(1-u-v)+q*u+e*v:h(i+1,j+1)*(u+v-1)+q*(1-v)+e*(1-u)};
const H=(x,z)=>inside(x,z)?bil(HF,NX,NZ,x/ST,z/ST):bil(HC,FNX,FNZ,(x-FX0)/FS,(z-FZ0)/FS);
const grad=(x,z,e=10)=>[(H(x+e,z)-H(x-e,z))/(2*e),(H(x,z+e)-H(x,z-e))/(2*e)];

const S=new T.Scene,cam=new T.PerspectiveCamera(60,1,.12,46000);cam.rotation.order='YXZ';S.add(cam);
const U={uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Color},uAmb:{value:new T.Color},uGnd:{value:new T.Color},uHaze:{value:new T.Color},uHazeD:{value:1e-4},uFog:{value:new T.Vector3(0,300,30)},uTime:{value:0},uSnow:{value:0},uAut:{value:0},uWin:{value:0},uNC:{value:new T.Vector4(0,0,0,1)},uSM:{value:null},uSX:{value:new T.Matrix4},uSH:{value:0},uSky:{value:null},uSkyR:{value:0},uMrT:{value:null},uMr:{value:0},uF1:{value:null},uF2:{value:null},uX1:{value:new T.Matrix4},uX2:{value:new T.Matrix4},uFO:{value:0},uBare:{value:0}};
const NEBE=`uniform sampler2D uSky;uniform float uSkyR;vec3 nebe(vec3 v,float l){float el=asin(clamp(v.y,-1.,1.))*57.29578;vec3 e=textureLod(uSky,vec2(atan(v.x,-v.z)/6.2831853+uSkyR,clamp((90.-el)/96.,.002,.996)),l).rgb;e=pow(e,vec3(2.2));e=e/(1.003-e);vec3 k=max(e-1.1,0.);return min(e,vec3(1.1))+k/(1.+k*.42);}`;
const ATM=`uniform vec3 uSun,uSunC,uHaze,uFog;uniform float uHazeD;varying vec3 vRel;${NEBE}
vec3 atm(vec3 c){float d=length(vRel);vec3 v=vRel/max(d,.001);float h0=cameraPosition.y,h1=h0+vRel.y;
 float dn=uHazeD*exp(-max((h0+h1)*.5-250.,0.)/1500.);float f=1.-exp(-pow(d*dn,1.25)*1.15);float s=max(dot(v,uSun),0.);
 if(f>.004){vec3 hz=nebe(normalize(vec3(v.x,.045,v.z)),${Q.hi?'5.':'4.'});c=mix(c*mix(vec3(1.),vec3(.93,.97,1.),f),hz,f);}
 if(uFog.x>0.){float a=min((uFog.y-h0)/uFog.z,2.),b=min((uFog.y-h1)/uFog.z,2.);float dy=a-b;float I=abs(dy)<.001?exp(a):(exp(a)-exp(b))/dy;float g=1.-exp(-uFog.x*d*I);c=mix(c,mix(uHaze*1.02,uSunC*.55+uHaze*.45,pow(s,5.)*.5),g);}
 return c;}`;
const SHV=`uniform sampler2D uSM;uniform mat4 uSX;uniform float uSH;float lit(vec3 p){if(uSH<.5)return 1.;vec4 q=uSX*vec4(p,1.);if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 1.;float s=0.;const vec4 u=vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*2.6/${(Q.shadow||1).toFixed(1)};s+=step(q.z-.0022,dot(texture2D(uSM,q.xy+o),u));}float e=smoothstep(.5,.40,max(abs(q.x-.5),abs(q.y-.5)));return mix(1.,s*.25,e);}`;
/* two large maps of shadows from trees and houses: r = 330 m and r = 2300 m around the camera */
const DAL=Q.fs?`uniform highp sampler2D uF1,uF2;uniform mat4 uX1,uX2;uniform float uFO;float dS(highp sampler2D m,vec4 q,float b,float tx){float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2)-.5,float(i/2)-.5)*1.5+vec2(.4,-.2)*float(i-1)*.3)*tx;s+=step(q.z-b,texture2D(m,q.xy+o).r);}return s*.25;}
uniform sampler2D uMrT;uniform float uMr,uTime;float mrak(vec2 w){return uMr>0.?1.-uMr*smoothstep(.50,.66,texture2D(uMrT,w/5200.+uTime*.00055).r*.65+texture2D(uMrT,w/1700.-uTime*.0004).g*.35):1.;}
float dalSt(vec3 p,float b){float mk=mrak(p.xz+uSun.xz*600.);if(uFO<.5)return mk;vec4 q=uX1*vec4(p,1.);float e=max(abs(q.x-.5),abs(q.y-.5));float r=1.;if(e<.495)r=dS(uF1,q,b/uFO,${(1/(Q.fs||1)).toFixed(7)});if(e>.45){vec4 g=uX2*vec4(p,1.);float h=max(abs(g.x-.5),abs(g.y-.5));float w=h<.495?mix(1.,dS(uF2,g,b*2.2/uFO,${(1/2048).toFixed(7)}),smoothstep(.5,.44,h)):1.;r=mix(r,w,smoothstep(.45,.49,e));}return r*mk;}`:'float dalSt(vec3 p,float b){return 1.;}';
const LFB=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=dalS;');
const patch=(m,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRel;\n'+(o.vp||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vb||'')).replace('#include <project_vertex>','#include <project_vertex>\nvRel=mvPosition.xyz*mat3(viewMatrix);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+ATM+DAL+(o.fp||'')).replace('#include <lights_fragment_begin>','float dalS=dalSt(vRel+cameraPosition,.7);\n'+LFB).replace('#include <color_fragment>','#include <color_fragment>\n'+(o.fm||'')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.fr||'')).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(o.fmt||'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.nm||'')).replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+(o.ao||'')).replace('#include <opaque_fragment>',(o.fo||'')+'\n#include <opaque_fragment>\ngl_FragColor.rgb=atm(gl_FragColor.rgb);')};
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
const GU={uGA:{value:ZA},uGB:{value:ZB},uKor:{value:null},uDet:{value:detTex},uNoi:{value:noiseTex},uStrip:{value:stripT},uL:{value:new T.Vector4(line.x0,line.z0,line.ux,line.uz)}};
/* colour of the ground: the aerial picture, graded, with a wood floor under the trees; grass uses the same */
const ZEMF=`uniform sampler2D uNoi,uKor,uDet;uniform float uSnow,uAut;
 float zKor(vec2 w){return texture2D(uKor,w/vec2(${(1340*5).toFixed(1)},${(1730*5).toFixed(1)})).r;}
 vec3 zBarva(vec3 gc,vec2 w,float gd,float les){float nz=texture2D(uNoi,w/61.).r,n2=texture2D(uNoi,w/17.).g;
  float l0=dot(gc,vec3(.3,.59,.11));float gg=smoothstep(-.004,.028,gc.g-max(gc.r*.96,gc.b*1.10));gc=mix(gc,mix(vec3(.105,.150,.036),vec3(.175,.165,.060),smoothstep(.35,.75,nz))*(.50+l0*4.6),gg*.50);
  float bl=dot(gc,vec3(.3,.59,.11));float sa=(max(gc.r,max(gc.g,gc.b))-min(gc.r,min(gc.g,gc.b)))/max(bl,.02);gc=mix(vec3(bl)*vec3(.98,1.,1.03),gc,mix(.25,1.12,smoothstep(.16,.42,sa)));gc*=1.12/(1.+2.0*bl);
  vec3 fl=mix(vec3(.112,.082,.052),vec3(.088,.090,.040),smoothstep(.42,.62,n2*.6+nz*.4));fl=mix(fl,vec3(.070,.105,.030),smoothstep(.58,.74,nz));gc=mix(gc,fl,les*exp(-gd/1500.));
  float gl=dot(gc,vec3(.3,.59,.11));float an=texture2D(uNoi,w/230.).g,dk=smoothstep(.13,.03,gl);gc=mix(gc,mix(vec3(.30,.145,.035),vec3(.36,.25,.06),an)*(gl*7.+.12),uAut*max(dk*.62*smoothstep(.25,.6,an+.15),les*.75));gc=mix(gc,gc*vec3(1.22,1.02,.72),uAut*.45*(1.-dk));return gc;}`;
/* sun glitter on snow */
const GLIT=`{if(gGl>0.){float gd=length(vRel);vec3 p=(vRel+cameraPosition)*26.;vec3 c=floor(p);vec3 h=fract(sin(vec3(dot(c,vec3(12.98,78.23,37.71)),dot(c,vec3(39.34,11.13,83.15)),dot(c,vec3(73.15,52.23,9.15))))*43758.5);vec3 hv=normalize(uSun-normalize(vRel));float g=pow(max(dot(normalize(h*2.-1.+gNw*1.2),hv),0.),90.)*smoothstep(26.,3.,gd)*gGl;outgoingLight+=uSunC*g*3.2*smoothstep(.5,.1,length(fract(p)-.5));outgoingLight+=uSunC*gGl*pow(max(dot(gNw,hv),0.),40.)*.10*dalSt(vRel+cameraPosition,.7);}}`;
const groundFrag=(near)=>`
 vec3 gc=diffuseColor.rgb;float gd=length(vRel);gNw=normalize(vN);gSt=vec3(1.);gAO=1.;gSn=0.;gGl=0.;
 ${near?`float kor=zKor(vW),les=smoothstep(.42,.80,kor+(texture2D(uNoi,vW/9.).r-.5)*.25);
 vec2 lq=vW-uL.xy;float ls=dot(lq,uL.zw),lo=dot(lq,vec2(-uL.w,uL.z));
 if(ls>-28.&&ls<${(LEN+28).toFixed(1)}&&abs(lo)<24.){float cx=(ls+30.)/.2,rw=floor(cx/3016.);vec2 su=vec2(cx-rw*3016.,rw*250.+clamp((lo+25.)/.2,2.,248.))/vec2(3016.,1000.);vec2 g1=dFdx(vW)/vec2(603.,200.),g2=dFdy(vW)/vec2(603.,200.);vec3 sc=textureGrad(uStrip,su,g1,g2).rgb;float bz=smoothstep(.72,.95,sc.b/max(sc.g,.01))*smoothstep(.45,.16,sc.g)*exp(-gd/260.);sc=mix(sc,vec3(.11,.125,.05),bz*.9);gc=mix(gc,sc,smoothstep(24.,17.,abs(lo)));}
 float mdw=smoothstep(150.,95.,distance(vW,vec2(4604.8,5348.)));gc=mix(gc,vec3(.135,.165,.050),mdw*.8);{float mst=smoothstep(34.,16.,distance(vW,vec2(4358.,3724.))+(texture2D(uNoi,vW/23.).r-.5)*22.);gc=mix(gc,vec3(.120,.150,.045),mst*.92);}
 float l1=dot(gc,vec3(.3,.59,.11)),grn=smoothstep(-.006,.02,gc.g-max(gc.r*.97,gc.b*1.1)),soil=(1.-grn)*smoothstep(.10,.24,l1);
 {/* old shadows in the aerial picture are blue: give the meadow its own green */float q=dot(gc,vec3(.3,.59,.11));float bl=smoothstep(.95,1.25,gc.b/max(gc.g,.004))*max(exp(-gd/400.),smoothstep(.15,.08,q)*exp(-gd/3500.));gc=mix(gc,vec3(.62,.86,.26)*max(q,.09)*1.35,bl*(1.-les));}gc=zBarva(gc,vW,gd,les);{float q=dot(gc,vec3(.3,.59,.11));gc*=mix(1.,max(1.,.070/max(q,.008)),max(exp(-gd/300.),smoothstep(.10,.45,kor)*.92));}
 float dw=exp(-gd/70.),dm=exp(-gd/420.);
 /* scanned ground: grass or bare soil in the open, leaves and needles in the wood */
 float ndl=smoothstep(.45,.60,texture2D(uNoi,vW/73.+.31).b);vec2 u0=vW/1.9,u1=vW/2.3,uf=mat2(.8,.6,-.6,.8)*vW/11.3;float k0=soil>.55?4.:0.,k1=ndl>.5?2.:1.;
 if(gd<520.){vec4 a0=texture(uGA,vec3(u0,k0)),b0=texture(uGB,vec3(u0,k0)),a1=texture(uGA,vec3(u1,k1)),b1=texture(uGB,vec3(u1,k1));float w=clamp((les*1.6-.8+(b1.z-b0.z)*.55)*3.5+.5,0.,1.);vec3 a=mix(a0.rgb,a1.rgb,w);vec3 b=mix(b0.xyz,b1.xyz,w);float am=dot(texture(uGA,vec3(uf,mix(k0,k1,step(.5,w)))).rgb,vec3(.333));
  vec3 dt=a*a/.36;dt=mix(vec3(dot(dt,vec3(.333))),dt,.40);gc*=mix(vec3(1.),dt,.92*dw+.0)*mix(1.,am*am/.36,.50*dm);gc*=mix(1.,.60+.62*b.z,dw*.8);gAO=mix(1.,.45+.55*b.z,dw*.7);
  vec2 q=(b.xy*2.-1.)*1.25*exp(-gd/85.);gNw=normalize(gNw+vec3(q.x,0.,-q.y));}
 gc*=mix(1.,.76+.48*texture2D(uNoi,vW/41.).g,exp(-gd/900.)*.7);
 {float q=smoothstep(.15,.95,kor);gAO*=mix(1.,.74,q);gSt=mix(vec3(1.),mix(vec3(1.32,1.37,.87),vec3(2.75,2.55,.80),smoothstep(30.,170.,gd)),max(q,.35*smoothstep(60.,200.,gd))*(1.-uSnow));}`:`gc=zBarva(gc,vW,9999.,0.);gc*=.9+.2*texture2D(uNoi,vW/900.).r;`}
 float gl=dot(gc,vec3(.3,.59,.11));float sn=smoothstep(.06,.5,uSnow*1.12-.25*texture2D(uNoi,vW/140.).b-(1.-vN.y)*.55${near?'-les*.16*smoothstep(.40,.62,texture2D(uNoi,vW/3.7).r)':''});vec3 wc=vec3(.80,.85,.93)*(.62+.42*smoothstep(.010,.13,gl));
 ${near?`if(sn>.01&&gd<420.){vec2 us=vW/3.4;vec4 a=texture(uGA,vec3(us,3.)),b=texture(uGB,vec3(us,3.)),b2=texture(uGB,vec3(mat2(.8,.6,-.6,.8)*vW/13.,3.));wc=mix(wc,vec3(.86,.895,.95),exp(-gd/150.)*.85);wc*=mix(1.,.80+.34*b.z,dw*.8)*mix(1.,.86+.24*b2.z,dm);vec2 q=(b.xy*2.-1.)*.80*exp(-gd/110.)+(b2.xy*2.-1.)*.55*exp(-gd/500.);gNw=normalize(mix(gNw,vec3(vN.x+q.x,vN.y,vN.z-q.y),sn));gAO=mix(gAO,mix(1.,.72,smoothstep(.15,.95,kor))*(.85+.15*b.z),sn);gGl=sn;(void(0));}`.replace('(void(0));',''):''}
 gc=mix(gc,wc,sn*.96);gSn=sn;
 diffuseColor.rgb=gc;`;
const gp={vp:'varying vec2 vW;varying vec3 vN;',vb:'vW=transformed.xz;vN=normal;',fp:'varying vec2 vW;varying vec3 vN;uniform sampler2D uStrip;uniform highp sampler2DArray uGA,uGB;uniform vec4 uL;vec3 gNw,gSt;float gAO,gSn,gGl;'+ZEMF,nm:'normal=normalize((viewMatrix*vec4(gNw,0.)).xyz);',ao:'reflectedLight.indirectDiffuse*=gAO*gSt;',fo:GLIT};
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
  }
 /* pieces, so that only what can be seen is drawn; phones take every second point */
 const q=Q.hi?1:2,kus=new Map;for(let j=0;j+q<FNZ;j+=q)for(let i=0;i+q<FNX;i+=q){const k=j*FNX+i,x=FX0+i*FS,z=FZ0+j*FS,e=q*FS;if(x>=100&&z>=100&&x+e<=W-100&&z+e<=D-100)continue;const h=(j*8/FNZ|0)*8+(i*8/FNX|0);let l=kus.get(h);if(!l)kus.set(h,l=[]);l.push(k,k+FNX*q,k+q,k+q,k+FNX*q,k+FNX*q+q);I.push(k,k+FNX*q,k+q,k+q,k+FNX*q,k+FNX*q+q)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();const mf=lam({map:tx(far)},{...gp,u:GU,fm:groundFrag(false),key:'far'});for(const l of kus.values()){const h=new T.BufferGeometry;for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(l);const b=new T.Box3,v=new T.Vector3;for(const i of l)b.expandByPoint(v.fromArray(P,i*3));h.boundingSphere=b.getBoundingSphere(new T.Sphere);S.add(new T.Mesh(h,mf))}}

/* ---------- sky ---------- */
const skyU={...U,uMid:{value:new T.Color}};U.uMrT.value=noiseTex;U.uSky.value=(()=>{const t=new T.DataTexture(new Uint8Array([120,140,170,255]),1,1);t.needsUpdate=true;return t})();
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:skyU,vertexShader:'varying vec3 vd;void main(){vd=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vd;uniform vec3 uSun,uSunC;${NEBE}
 void main(){vec3 v=normalize(vd);vec3 c=nebe(v,0.);c=mix(c,nebe(normalize(vec3(v.x,.045,v.z)),4.),smoothstep(.030,-.012,v.y));float s=max(dot(v,uSun),0.);
 c+=uSunC*(.05*pow(s,90.)+.35*pow(s,1400.));c+=uSunC*smoothstep(.99988,.99997,s)*22.*smoothstep(-.02,.02,v.y);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.IcosahedronGeometry(100,4),skyM);sky.frustumCulled=false;sky.renderOrder=-1000;S.add(sky);
const sun=new T.DirectionalLight('#fff',3),hemi=new T.HemisphereLight('#fff','#555',1);S.add(sun,sun.target,hemi);
if(Q.shadow){sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);const c=sun.shadow.camera;c.left=c.bottom=-Q.sr;c.right=c.top=Q.sr;c.near=10;c.far=900;sun.shadow.bias=-.00016;sun.shadow.normalBias=Q.sr*2/Q.shadow*1.6;sun.shadow.radius=2.2}
const pm=new T.PMREMGenerator(R);let env=null;

/* ---------- trees ---------- */
/* the old leaf atlas is drawn only for the ferns by the downhill track */
let lt_=null;const leafTexF=()=>{if(lt_)return lt_;const n=1024,px=new Uint8Array(n*n*4),r=rng(21);for(let i=0;i<n*n;i++){px[i*4]=120;px[i*4+2]=200}
 const dab=(ox,oy,x,y,an,L,Wd,v,b,lim)=>{const c=Math.cos(an),s=Math.sin(an),m=Math.ceil(L);for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){const u=(i*c+j*s)/L,w=(-i*s+j*c)/Wd;const q=u*u+w*w*(1+.6*u);if(q<1){const X=x+i|0,Y=y+j|0;if(X<4||Y<4||X>lim-5||Y>lim-5)continue;const k=((oy+Y)*n+ox+X)*4;px[k]=clamp(v*(1-.22*Math.abs(w)*(w>0?1:.2))*255,0,255);px[k+1]=0;px[k+2]=b*255;px[k+3]=255}}};
 for(const [ox,oy,cnt] of [[0,0,1500],[512,0,1350]])for(let k=0;k<cnt;k++){const a=r()*6.283,q=Math.pow(r(),.62),b=.72+.28*Math.sin(a*5+ox)*Math.sin(a*3+1.3),x=256+Math.cos(a)*q*b*236,y=256+Math.sin(a)*q*b*236,dp=k/cnt;dab(ox,oy,x,y,a+(r()-.5)*2.6,ox?6.5+r()*4:8+r()*5,ox?3.6+r()*2:4.6+r()*2.8,.27+dp*.24+r()*.17,.42+dp*.58,512)}
 /* spruce branch, tip at the right */
 for(let k=0;k<2600;k++){const t=Math.pow(r(),.8),x=14+t*484,wd=(1-t)*150+26,sd=r()<.5?-1:1,o=Math.pow(r(),.75)*wd,y=256+sd*o;const an=sd*(1.0-.25*t)+(r()-.5)*.35;dab(0,512,x,y,an,11+r()*7,2.4+r()*1.3,.24+.34*(o/wd)*r()+.18*r()+.1*t,.45+.55*o/wd,512)}
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){const k=((512+y)*n+512+x)*4,v=.42+.12*Math.abs(Math.sin(x*.12+Math.sin(y*.05)*2.4))*(.4+.6*r());px[k]=v*255;px[k+1]=255;px[k+2]=210;px[k+3]=255}
 const t=new T.DataTexture(px,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.needsUpdate=true;return lt_=t};
const nT=bS[0]|bS[1]<<8|bS[2]<<16|bS[3]<<24,tb=k=>4+k*nT;
const tP=new Float32Array(nT*4),tC=new Uint8Array(nT*4),lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
/* canopy grid: what a glider can hit */
const CG=5,cnx=Math.ceil(W/CG),cnz=Math.ceil(D/CG),canopy=new Float32Array(cnx*cnz);
const chunks=[];{const r=rng(77);let cell=-1,cur=null;for(let i=0;i<nT;i++){let h=bS[tb(4)+i]/7;const x=(bS[tb(0)+i]|bS[tb(1)+i]<<8)/8,z=(bS[tb(2)+i]|bS[tb(3)+i]<<8)/7,b=bS[tb(5)+i],c=bS[tb(6)+i],con=b>>6&1;const y=H(x,z);if(Math.hypot(x-4356,z-3719)<16||Math.hypot(x-4349,z-3704)<13||Math.hypot(x-4340,z-3712)<10||opt.clear&&opt.clear(x,z,h))h=0;
  const ce=(z/420|0)*16+(x/420|0);if(ce!==cell){cell=ce;cur={a:i,n:0,lo:1e9,hi:0,cx:((ce&15)+.5)*420,cz:((ce>>4)+.5)*420};chunks.push(cur)}cur.n++;cur.lo=Math.min(cur.lo,y);cur.hi=Math.max(cur.hi,y+h);
  tP[i*4]=x;tP[i*4+1]=y-.15;tP[i*4+2]=z;tP[i*4+3]=h;
  let g=lin((b&63)/63),rr=lin((c>>4)/15),bb=lin((c&15)/15);const l=rr*.3+g*.59+bb*.11,tg=con?.060:.120,k=clamp(tg/Math.max(l,.012),.5,4.5)*(.55+.45*clamp(l/.07,0,1.5)),j=.86+r()*.28;rr=lerp(rr*k,con?.040:.088,.50)*j;g=lerp(g*k,con?.068:.138,.50)*(.95+r()*.1);bb=lerp(bb*k,con?.034:.032,.74)*j;
  tC[i*4]=clamp(Math.sqrt(rr)*255,0,255);tC[i*4+1]=clamp(Math.sqrt(g)*255,0,255);tC[i*4+2]=clamp(Math.sqrt(bb)*255,0,255);
  const gx=x/CG|0,gz2=z/CG|0,rd=h>9?1:0;for(let q=-rd;q<=rd;q++)for(let p=-rd;p<=rd;p++){const X=gx+p,Z=gz2+q;if(X>=0&&Z>=0&&X<cnx&&Z<cnz){const v=h*(p||q?.6:.92);if(v>canopy[Z*cnx+X])canopy[Z*cnx+X]=v}}}
 /* kinds: slender beeches inside the wood, broad crowns where there is light, birches in groups */
 for(let i=0;i<nT;i++){const x=tP[i*4],z=tP[i*4+2],h=tP[i*4+3],con=bS[tb(5)+i]>>6&1,gx=x/CG|0,gz2=z/CG|0;let c=0;for(const [p,q] of[[-3,0],[3,0],[0,-3],[0,3],[2,2],[-2,-2]]){const X=clamp(gx+p,0,cnx-1),Z=clamp(gz2+q,0,cnz-1);if(canopy[Z*cnx+X]>4)c++}const u=r(),gr2=.5+.5*Math.sin(x*.013+1.7*Math.sin(z*.009))*Math.sin(z*.017+1.1);let k;if(con)k=c<4?(u<.7?7:5):u<.5?5:u<.86?6:7;else if(gr2>.80&&u<.62)k=3;else if(c>4)k=u<.60?1:u<.76?0:u<.86?2:u<.92?3:4;else k=u<.24?0:u<.36?1:u<.62?2:u<.74?3:4;tC[i*4+3]=k<<5|(r()*32|0)}}
const DEC='vec3 tint=iC.rgb*iC.rgb;float fl=floor(iC.a*255.+.5),kd=floor(fl/32.);float rot=(fl-kd*32.)/32.*6.2832;float con=step(4.5,kd);float id=fract(iP.x*.1373+iP.z*.0917);{float ll=dot(tint,vec3(.3,.59,.11));tint=mix(vec3(ll),tint,mix(.70,.92,fract(id*13.7)))*mix(vec3(.90,.97,1.04),vec3(1.14,1.02,.88),fract(id*9.1))*mix(.84,1.12,fract(id*5.3));}float wf=mix(1.05+.22*fract(id*5.1),.96+.16*fract(id*5.1),con);';
/* small height maps of the wood: shade under the trees, colour of the meadow from above */
const korT=(()=>{const a=new Uint8Array(cnx*cnz),t=new Float32Array(cnx*cnz);for(let i=0;i<a.length;i++)t[i]=canopy[i]>3?1:0;for(let p=0;p<2;p++){const o=t.slice();for(let j=1;j<cnz-1;j++)for(let i=1;i<cnx-1;i++){const k=j*cnx+i;t[k]=(o[k]*2+o[k-1]+o[k+1]+o[k-cnx]+o[k+cnx]+.5*(o[k-cnx-1]+o[k-cnx+1]+o[k+cnx-1]+o[k+cnx+1]))/8}}for(let i=0;i<a.length;i++)a[i]=t[i]*255;const x=new T.DataTexture(a,cnx,cnz,T.RedFormat);x.magFilter=x.minFilter=T.LinearFilter;x.unpackAlignment=1;x.needsUpdate=true;return x})();
GU.uKor.value=korT;let IMP=null;const impU={...U,mA:{value:null},mN:{value:null},uKor:{value:korT}};
const PICK=`float ea=clamp(el/.4887,0.,3.),aa=az/.7854;`;
const impV=(sun)=>`attribute vec4 iP;attribute vec4 iC;uniform vec4 uNC;uniform vec3 uSun;uniform float uTime;varying vec2 vU;varying vec2 vU2;varying float vB;varying vec3 vT;varying vec3 vRel;varying float vRot,vH,vF,vCon,vId;varying vec3 vC;
 void main(){${DEC}vRot=rot;vCon=con;vId=id;vT=tint;vec3 c=iP.xyz+vec3(0.,.5*iP.w,0.);vC=vec3(iP.w,kd,wf);${sun?'vec3 v=uSun;float d=0.;vF=1.;':'vec3 tc=cameraPosition-c;float d=length(tc);vec3 v=tc/d;vF=d>uNC.w*1.6?1.:smoothstep(uNC.w-9.,uNC.w-1.,distance(uNC.xyz,iP.xyz));'}
 float el=asin(clamp(v.y,-1.,1.)),az=atan(v.x,v.z)-rot;${PICK}float ei=floor(ea+.5),a0=floor(aa),f=aa-a0;vB=smoothstep(.36,.64,f);
 vec3 rt=normalize(cross(vec3(0.,1.,0.),v)),up=cross(v,rt);float g=1.+.16*smoothstep(500.,2600.,d);
 vec3 p=c+(rt*position.x*mix(wf,1.,v.y*v.y)*g+up*position.y*g)*iP.w*.62;vec2 q=(position.xy*.5+.5)*.985+.0075;vU=(vec2(mod(a0,8.),kd*4.+ei)+q)/vec2(8.,${DRUHU*4}.);vU2=(vec2(mod(a0+1.,8.),kd*4.+ei)+q)/vec2(8.,${DRUHU*4}.);vH=clamp(position.y*.62+.5,0.,1.);vRel=p-cameraPosition;gl_Position=${sun?'projectionMatrix*viewMatrix*vec4(p,1.)':'vF<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.)'};}`;
const impM=new T.ShaderMaterial({uniforms:impU,alphaToCoverage:!!Q.post,vertexShader:impV(0),
 fragmentShader:`uniform sampler2D mA,mN;uniform float uBare;varying vec2 vU,vU2;varying float vB;varying vec3 vT,vC;varying float vRot,vH,vF,vCon,vId;${ATM}${SVETLO}${DAL}
 void main(){${Q.hi?'vec4 t=mix(texture2D(mN,vU),texture2D(mN,vU2),vB);':'vec2 u=vB>.5?vU2:vU;vec4 t=texture2D(mN,u);'}float th=mix(.42,.20,uBare*(1.-vCon));float w=max(fwidth(t.a),.08);float a=clamp((t.a-th)/w+.5,0.,1.);{vec2 q=vU*vec2(textureSize(mN,0));float ld=.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q))));float so=clamp(t.a*1.22+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.24*step(t.a,.92)*step(.03,t.a),0.,1.);a=mix(a,so,smoothstep(-.6,.9,ld));}if(uBare*(1.-vCon)>.5)a=clamp(t.a*.86+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.26*step(.03,t.a),0.,1.);if(vF<.999){float n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));if(n>vF)discard;}if(a<${Q.post?'.10':'.4'})discard;
 vec4 m=${Q.hi?'mix(texture2D(mA,vU),texture2D(mA,vU2),vB)':'texture2D(mA,u)'};vec3 n=normalize(t.xyz*2.-1.);float cr=cos(vRot),sr=sin(vRot);n=vec3(n.x*cr+n.z*sr,n.y,-n.x*sr+n.z*cr);vec3 v=-normalize(vRel);n=normalize(n+v*max(0.,-dot(n,v))*1.1);
 vec3 P=vRel+cameraPosition;float sv=dalSt(P+uSun*vC.x*.22,vC.x*.16);m.b*=mix(.50,1.,smoothstep(.0,.72,vH));
 float sn=uSnow*mix(smoothstep(.10,.80,n.y)*.38,smoothstep(-.02,.70,n.y)*.88,vCon)*smoothstep(.12,.5,m.r+vCon*.2);vec3 brk=(vC.y>2.5&&vC.y<3.5?vec3(.62,.60,.56):mix(vec3(.30,.265,.22),vec3(.185,.165,.150),uBare*(1.-vCon)))*m.r*m.r*(vCon>.5?.8:1.1);
 vec3 c=listLit(m.rgb,season(vT,vCon,vId),brk,n,n,v,sv,sn,.8);gl_FragColor=vec4(atm(c),${Q.post?'a':'1.'});
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
{const q=new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),bp=new T.BufferAttribute(q,3),ix=new T.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);for(const c of chunks){/* the wood thins out evenly with distance: shuffle inside a chunk */const r=rng(c.a+5);for(let i=c.n-1;i>0;i--){const j=r()*(i+1)|0,a=c.a+i,b=c.a+j;for(const A of[tP,tC])for(let k=0;k<4;k++){const v=A[a*4+k];A[a*4+k]=A[b*4+k];A[b*4+k]=v}}
 const g=new T.InstancedBufferGeometry;g.setAttribute('position',bp);g.setIndex(ix);g.setAttribute('iP',new T.InstancedBufferAttribute(tP.subarray(c.a*4,(c.a+c.n)*4),4));g.setAttribute('iC',new T.InstancedBufferAttribute(tC.subarray(c.a*4,(c.a+c.n)*4),4,true));g.instanceCount=c.n;g.boundingSphere=new T.Sphere(new T.Vector3(c.cx,(c.lo+c.hi)/2,c.cz),Math.hypot(210,210,(c.hi-c.lo)/2)+12);c.o=new T.Mesh(g,impM);S.add(c.o)}}
/* close trees as full models */
const NV=`attribute vec4 iP;attribute vec4 iC;attribute vec4 aX;uniform float uTime,uBare;${VRSTVA}
 vec3 strom(out vec3 nn,float wf,float rot){float cr=cos(rot),sr=sin(rot);vec3 q=position;q.xz*=wf;nn=normal;q=vec3(q.x*cr+q.z*sr,q.y,-q.x*sr+q.z*cr);nn=vec3(nn.x*cr+nn.z*sr,nn.y,-nn.x*sr+nn.z*cr);vec3 p=iP.xyz+q*iP.w;
 float fx=aX.z/255.,h=max(q.y,0.),ph=iP.x*.21+iP.z*.17;p.xz+=vec2(1.,.6)*h*h*iP.w*(sin(uTime*.9+ph)*.0050+sin(uTime*.37+ph*1.7)*.0045);float b=uTime*1.7+ph*3.+p.y*.35+p.x*.4;p+=vec3(sin(b),sin(b*1.27+1.)*.7,cos(b*.93))*fx*fx*.17;if(aX.x<9.5)p+=nn*sin(uTime*5.2+p.x*3.1+p.z*2.3+p.y*2.7)*.018;return p;}`;
const nearM=new T.ShaderMaterial({uniforms:{...U,tA:{value:LES.tA},tB:{value:LES.tB}},side:T.DoubleSide,alphaToCoverage:!!Q.post,vertexShader:`${NV}varying vec2 vU;varying vec3 vT,vN,vRel,vP;varying float vL,vA,vCon,vId;varying vec2 vK;
 void main(){${DEC}vCon=con;vId=id;vT=tint;vU=uv;vK=vec2(kd,iP.w);vL=vrstva(aX.x,uBare);vA=aX.y/255.;vP=strom(vN,wf,rot);vRel=vP-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:`uniform highp sampler2DArray tA,tB;varying vec2 vU;varying vec3 vT,vN,vP;varying float vL,vA,vCon,vId;varying vec2 vK;${ATM}${SVETLO}${DAL}${SHV}
 void main(){float l=floor(vL+.5),lf=l<9.5?1.:0.;vec4 a=texture(tA,vec3(vU,l));float al=1.;vec3 px=dFdx(vRel),py=dFdy(vRel);vec3 v=-normalize(vRel);vec3 g=normalize(cross(px,py));if(dot(g,v)<0.)g=-g;if(l<15.5){vec2 q=vU*${LES.n}.;vec2 dx=dFdx(q),dy=dFdy(q);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float eg=smoothstep(.06,.34,dot(g,v));if(l>9.5)al=clamp(smoothstep(.12,1.,a.a*(1.+lod*.10))+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.2*step(.06,a.a),0.,1.)*eg;else{float c=a.a*(1.+lod*.20);al=clamp((c-.40)/max(fwidth(c),.08)+.5,0.,1.);al=mix(al,clamp(a.a*1.18+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.26*step(.04,a.a),0.,1.),smoothstep(.7,2.3,lod))*eg;}if(al<${Q.post?'.08':'.4'})discard;}
 vec4 b=texture(tB,vec3(vU,l));vec3 N=normalize(vN);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 r1=cross(py,g),r2=cross(g,px),t=r1*ux.x+r2*uy.x,s=r1*ux.y+r2*uy.y;float im=inversesqrt(max(max(dot(t,t),dot(s,s)),1e-12));vec2 q=b.xy*2.-1.;
 vec3 n;if(l<15.5)n=normalize(N*.62+(g*.62+t*im*q.x+s*im*q.y)*.62);else{if(dot(N,v)<0.)N=-N;n=normalize(N+(t*im*q.x+s*im*q.y)*1.1);}
 float d=length(vRel);float sv=min(mix(1.,lit(vP+N*.10),1.),dalSt(vP+uSun*vK.y*.16,vK.y*.14));float lm=dot(a.rgb,vec3(.3,.59,.11));
 float sn=0.;if(uSnow>0.){vec2 up=vec2(t.y,s.y)*im;float tw=dot(q,up);if(l<9.5)sn=smoothstep(.18,.70,N.y*.85+tw*.35+(lm-.62)*.7)*.93*smoothstep(.15,.6,vA+.15);else if(l<15.5)sn=smoothstep(.10,.55,tw+max(0.,g.y)*.55*step(0.,v.y+.15))*.9;else sn=smoothstep(.46,.78,n.y+lm*.2)*.9;sn*=uSnow;}
 vec3 br=a.rgb*a.rgb;if(l>9.5&&l<15.5)br=mix(vec3(dot(br,vec3(.333))),br,.5)*vec3(.46,.43,.41);if(l>15.5){br*=1.05;float mo=smoothstep(.25,.0,(vP.y-cameraPosition.y+vRel.y*0.)*.0+.3)*0.;br=mix(br,br*vec3(.55,.75,.35),mo);}
 vec3 c=listLit(vec3(lm,lf,vA*mix(1.,b.a,.75)),season(vT,vCon,vId)*mix(vec3(1.),br/max(dot(br,vec3(.333)),.001),lf*.55),br,n,N,v,sv,sn,b.b);gl_FragColor=vec4(atm(c),${Q.post?'al':'1.'});
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const nearD=new T.ShaderMaterial({uniforms:{...U,tA:{value:LES.tA}},side:T.DoubleSide,vertexShader:`${NV}varying vec2 vU,vZ;varying float vL;void main(){${DEC}vU=uv;vL=vrstva(aX.x,uBare);vec3 n;gl_Position=projectionMatrix*viewMatrix*vec4(strom(n,wf,rot),1.);vZ=gl_Position.zw;}`,fragmentShader:`#include <packing>
 uniform highp sampler2DArray tA;varying vec2 vU,vZ;varying float vL;void main(){float l=floor(vL+.5);if(l<15.5&&texture(tA,vec3(vU,l)).a<(l>9.5?.16:.36))discard;gl_FragColor=packDepthToRGBA(.5*vZ.x/vZ.y+.5);}`});
const nearSet=LES.G.map(k=>[k[0],k[1],k[1]].map((b,l)=>{const m=l?Q.near:Q.lod0,g=new T.InstancedBufferGeometry;g.index=b.index;for(const a in b.attributes)g.setAttribute(a,b.attributes[a]);g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(m*4),4).setUsage(T.DynamicDrawUsage));g.setAttribute('iC',new T.InstancedBufferAttribute(new Uint8Array(m*4),4,true).setUsage(T.DynamicDrawUsage));g.instanceCount=0;const o=new T.Mesh(g,nearM);o.frustumCulled=false;o.castShadow=!!Q.shadow&&l<2;o.customDepthMaterial=nearD;S.add(o);return o}));
const nc=new T.Vector3(1e9,0,0);const pickNear=p=>{if(p.distanceTo(nc)<Math.max(3,Q.nearR*.05))return;nc.copy(p);let l=[];for(const c of chunks){if(Math.abs(c.cx-p.x)>210+Q.nearR||Math.abs(c.cz-p.z)>210+Q.nearR)continue;for(let i=c.a;i<c.a+c.n;i++){if(tP[i*4+3]<.5)continue;const d=Math.hypot(tP[i*4]-p.x,tP[i*4+1]+tP[i*4+3]*.4-p.y,tP[i*4+2]-p.z);if(d<Q.nearR)l.push([Math.hypot(tP[i*4]-p.x,tP[i*4+1]-p.y,tP[i*4+2]-p.z),i])}}
 let r=Q.nearR;l.sort((a,b)=>a[0]-b[0]);if(l.length>Q.near){r=l[Q.near][0];l.length=Q.near}while(l.length&&l.at(-1)[0]>r)l.pop();U.uNC.value.set(p.x,p.y,p.z,r);const k=LES.G.map(()=>[0,0,0]);l.forEach(([d,i],q)=>{const v=tC[i*4+3]>>5,e=q<Q.lod0&&d<Q.l0r?0:d<Q.sr*1.05?1:2,g=nearSet[v][e].geometry,o=k[v][e]++*4;for(let c=0;c<4;c++){g.attributes.iP.array[o+c]=tP[i*4+c];g.attributes.iC.array[o+c]=tC[i*4+c]}});
 nearSet.forEach((b,v)=>b.forEach((o,e)=>{o.geometry.instanceCount=k[v][e];o.visible=k[v][e]>0;o.geometry.attributes.iP.needsUpdate=o.geometry.attributes.iC.needsUpdate=true}))};
const lesSez=bare=>{if(IMP&&IMP.bare===bare)return;const o=IMP;IMP=obrazky(R,LES,Q.imp,bare);IMP.bare=bare;impU.mA.value=IMP.a;impU.mN.value=IMP.b;sunM.uniforms.mN.value=IMP.b;U.uBare.value=bare?1:0;o&&o.zrus()};
/* the wood and houses seen from the sun: far shadows */
const sunM=new T.ShaderMaterial({uniforms:{...U,mN:{value:null}},side:T.DoubleSide,vertexShader:impV(1),fragmentShader:'uniform sampler2D mN;uniform float uBare;varying vec2 vU,vU2;varying float vB,vCon;void main(){if(texture2D(mN,vB>.5?vU2:vU).a<mix(.42,.30,uBare*(1.-vCon)))discard;gl_FragColor=vec4(1.);}'});
const sunB=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}),SF=new T.Scene,sfc=new T.OrthographicCamera(-1,1,1,-1,10,6000),f1c=new T.Vector3(1e9,0,0),f2c=new T.Vector3(1e9,0,0);let f1=null,f2=null;const FO=5000,sfB=[];
const mkF=n=>{const t=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});t.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);t.texture.generateMipmaps=false;return t};
if(Q.fs){f1=mkF(Q.fs);f2=mkF(2048);U.uF1.value=f1.depthTexture;U.uF2.value=f2.depthTexture;for(const c of chunks){c.f=new T.Mesh(c.o.geometry,sunM);c.f.frustumCulled=false;SF.add(c.f)}}
const farDo=(t,c,r,m,p)=>{c.copy(p);const s=U.uSun.value;sfc.left=sfc.bottom=-r;sfc.right=sfc.top=r;sfc.near=0;sfc.far=FO;sfc.position.copy(p).addScaledVector(s,FO*.5);sfc.up.set(0,1,0);sfc.lookAt(p.x,p.y,p.z);sfc.updateProjectionMatrix();sfc.updateMatrixWorld();m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(sfc.projectionMatrix).multiply(sfc.matrixWorldInverse);
 const R2=r*1.5+330;for(const c2 of chunks){c2.f.visible=Math.hypot(c2.cx-p.x,c2.cz-p.z)<R2*(r>900?1.05:1.3);c2.sk=c2.o.geometry.instanceCount;c2.o.geometry.instanceCount=Math.ceil(c2.n*(r>900?.55:1))}for(const b of sfB)b.o.visible=Math.hypot(b.x-p.x,b.z-p.z)<R2+200;
 const e=R.shadowMap.enabled;R.shadowMap.enabled=false;R.setRenderTarget(t);R.clear();R.render(SF,sfc);R.setRenderTarget(null);R.shadowMap.enabled=e;for(const c2 of chunks)c2.o.geometry.instanceCount=c2.sk;U.uFO.value=FO};
let fTur=0;const farSh=p=>{if(!Q.fs||!IMP)return;const g=H(p.x,p.z),q=sv.set(p.x,Math.min(p.y,g+60),p.z);if(q.distanceTo(f1c)>55)farDo(f1,f1c,330,U.uX1.value,q);else if(q.distanceTo(f2c)>420)farDo(f2,f2c,2300,U.uX2.value,q);void fTur};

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
 for(const C of cells.values())for(const [o,m] of [[C.w,wallM],[C.r,roofM]]){if(!o.p.length)continue;const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(o.p,3));G.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));G.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));G.setAttribute('color',new T.Float32BufferAttribute(o.c,3));if(o.f)G.setAttribute('win',new T.Float32BufferAttribute(o.f,1));G.computeBoundingSphere();const e=new T.Mesh(G,m);e.castShadow=e.receiveShadow=!!Q.shadow;e.matrixAutoUpdate=false;S.add(e);bldChunks.push({e,x:C.x,z:C.z});if(Q.fs){const f=new T.Mesh(G,sunB);f.frustumCulled=false;SF.add(f);sfB.push({o:f,x:C.x,z:C.z})}}}

/* ---------- machines, wood, cloth and people: one material, parts told apart by kd ---------- */
/* kd 0 painted steel, 1 varnished wood, 2 bare steel, 3 rubber and webbing, 4 cloth, 5 denim, 6 leather, 7 skin, 8 hair, 9 glass and eyes, 10 laminate, 11 concrete, 12 galvanised lattice, 13 sheet metal, 14 dark casting */
const stroj=(o={})=>std({vertexColors:true,roughness:.6,metalness:.0,envMapIntensity:o.env??.9,side:o.side||T.FrontSide},{key:'stroj'+(o.snow?1:0)+(o.key||''),u:{mA:{value:MA},mB:{value:MB},uNoi:{value:noiseTex},...(o.u||{})},vp:'attribute float kd;varying float vK;varying vec3 vO,vNo,vNw;varying mat3 vNM;'+(o.vp||''),vb:'vK=kd;vO=position;vNo=normal;\n#ifdef USE_INSTANCING\nvNM=mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix);vNw=mat3(modelMatrix)*mat3(instanceMatrix)*normal;\n#else\nvNM=mat3(viewMatrix)*mat3(modelMatrix);vNw=mat3(modelMatrix)*normal;\n#endif\n'+(o.vb||''),
 fp:'varying float vK;varying vec3 vO,vNo,vNw;varying mat3 vNM;uniform highp sampler2DArray mA,mB;uniform sampler2D uNoi;uniform float uSnow;float kR,kM;vec3 kN,kE;'+(o.fp||''),
 fm:(o.fmx||'')+`{float k=floor(vK+.5);vec3 n=normalize(vNo),a=abs(n);vec2 q=a.y>=a.x&&a.y>=a.z?vO.xz:a.x>=a.z?vO.zy:vO.xy;float gd=length(vRel);vec3 c=diffuseColor.rgb;kR=.6;kM=0.;kN=vec3(0.);kE=vec3(0.);float l=-1.,s=1.,tn=.6,ns=1.;
 if(k<.5){l=0.;s=1.1;tn=.10;ns=.12;}else if(k<1.5){l=2.;s=1.6;tn=.9;ns=.8;}else if(k<2.5){l=0.;s=2.2;tn=.35;ns=.8;kM=.85;}else if(k<4.5&&k>3.5){l=3.;s=7.;tn=.55;ns=1.1;}else if(k<5.5&&k>4.5){l=4.;s=3.1;tn=.9;ns=1.;}else if(k<6.5&&k>5.5){l=5.;s=4.5;tn=.6;ns=1.;}else if(k>10.5&&k<11.5){l=9.;s=.55;tn=.42;}else if(k>11.5&&k<12.5){l=0.;s=.8;tn=.6;ns=.6;kM=.45;}else if(k>12.5&&k<13.5){l=10.;s=.9;tn=.8;}else if(k>13.5){l=1.;s=1.3;tn=.6;kM=.35;}
 float nz=texture2D(uNoi,q*1.7+n.xy).r,n2=texture2D(uNoi,q*.23+.4).g;
 if(l>-.5){vec4 t=texture(mA,vec3(q*s,l)),b=texture(mB,vec3(q*s,l));vec3 d=t.rgb*t.rgb/.36;c*=mix(vec3(1.),l==2.||l==1.?d:vec3(dot(d,vec3(.333))),tn);kR=b.z;vec2 m=(b.xy*2.-1.)*ns*exp(-gd/30.);kN=a.y>=a.x&&a.y>=a.z?vec3(m.x,0.,m.y):a.x>=a.z?vec3(0.,m.y,m.x):vec3(m.x,m.y,0.);
  if(k<.5||k>11.5&&k<12.5){float ru=smoothstep(.66,.80,nz*.55+n2*.55)*(k<.5?.10:.75);if(k<.5)kR=.34+.14*nz;vec3 rt=texture(mA,vec3(q*1.3,1.)).rgb;c=mix(c,rt*rt*vec3(.62,.36,.24),ru);kR=mix(kR,.9,ru);kM*=1.-ru;c*=.90+.18*n2;}
  if(k>.5&&k<1.5)kR=clamp(kR*.85,.28,.7);if(k>2.5&&k<6.5)kR=max(kR,.62);}
 else if(k<3.5){kR=.78;c*=.86+.25*nz;}else if(k<7.5){kR=.52;c*=.94+.10*nz;}else if(k<8.5){float h=texture2D(uNoi,vec2(q.x*9.,q.y*1.4)).r;c*=.62+.75*h;kR=.46;kN=vec3((h-.5)*.6,0.,0.);}else if(k<9.5)kR=.06;else if(k<10.5){kR=.30;c*=.90+.18*n2;}
 if(k>8.5&&k<9.5)c*=.35;
 ${o.snow?'float sn=uSnow*smoothstep(.45,.72,normalize(vNw).y+(nz-.5)*.25);c=mix(c,vec3(.80,.85,.93),sn);kR=mix(kR,.85,sn);kM*=1.-sn;':''}diffuseColor.rgb=c;}`,
 fr:'roughnessFactor=kR;',fmt:'metalnessFactor=kM;',nm:'{vec3 nm_=normalize(vNo+kN);vec3 d0=nm_-normalize(vNo);normal=normalize(normal+vNM*d0);}',
 fo:`{float k=floor(vK+.5);vec3 nn=normalize(vNw);if(k>6.5&&k<7.5){float w=max(0.,(dot(nn,uSun)+.45)/1.45)-max(0.,dot(nn,uSun));outgoingLight+=diffuseColor.rgb*uSunC*vec3(1.,.45,.30)*w*.55*dalSt(vRel+cameraPosition,.7);}if(k>9.5&&k<10.5){float bk=max(0.,-dot(nn,uSun));outgoingLight+=diffuseColor.rgb*uSunC*vec3(.8,1.,.55)*bk*.55*dalSt(vRel+cameraPosition,.7);}}`+(o.fo||'')});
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
const silnice=[];
{const p=[],n=[],u=[],ix=[];const road=(a,wd,ln)=>{let s=0,prev=-1;const pt=[];for(let i=0;i<a.length-2;i+=2){const l=Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]),k=Math.max(1,Math.ceil(l/7));for(let j=0;j<k;j++)pt.push([lerp(a[i],a[i+2],j/k),lerp(a[i+1],a[i+3],j/k)])}pt.push([a[a.length-2],a[a.length-1]]);
  for(let i=0;i<pt.length;i++){const A=pt[Math.max(0,i-1)],B=pt[Math.min(pt.length-1,i+1)];let dx=B[0]-A[0],dz=B[1]-A[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(i)s+=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);if(!inside(...pt[i])){prev=-1;continue}const b=p.length/3;for(const e of[-1,0,1]){const x=pt[i][0]-dz*e*wd/2,z=pt[i][1]+dx*e*wd/2;p.push(x,H(x,z)+.09,z);n.push(0,1,0);u.push(e*wd/2,s,ln)}if(prev>=0)for(const k of[0,1])ix.push(prev+k,prev+k+1,b+k,b+k,prev+k+1,b+k+1);prev=b}};
 const L=M.layers;for(const [k,wd,ln] of[['service',3.4,0],['minor',5.4,0],['tertiary',6.6,1],['secondary',7.6,1],['primary',9,1]])for(const a of L[k]||[])road(a,wd,ln);
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('rv',new T.Float32BufferAttribute(u,3));
 const mR=(lam({color:'#fff',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,transparent:true,depthWrite:false},{key:'road',u:{uNoi:{value:noiseTex}},vp:'attribute vec3 rv;varying vec3 vR;varying vec2 vW;',vb:'vR=rv;vW=position.xz;',fp:'varying vec3 vR;varying vec2 vW;uniform sampler2D uNoi;uniform float uSnow;',fm:`{float gd=length(vRel);float n=texture2D(uNoi,vW/5.3).r,m=texture2D(uNoi,vW/47.).g;vec3 c=mix(vec3(.105,.108,.115),vec3(.165,.165,.168),m)*(.82+.36*n);float aw=fwidth(vR.x)+.03;float f=exp(-gd/420.);float ln=smoothstep(.09+aw,.09,abs(vR.x))*step(.5,fract(vR.y/9.));c=mix(c,vec3(.62),ln*vR.z*f*.8);c=mix(c,mix(vec3(.30,.31,.33),vec3(.78,.82,.88),smoothstep(.3,.7,n+m*.5-.15+.3*smoothstep(.9,.2,abs(abs(vR.x)-1.2)))),uSnow*.85);diffuseColor=vec4(c,smoothstep(1500.,700.,gd)*.96);}`}));const kus=new Map;for(let i=0;i<ix.length;i+=3){const h=(p[ix[i]*3+2]/620|0)*100+(p[ix[i]*3]/620|0);let l=kus.get(h);if(!l)kus.set(h,l=[]);l.push(ix[i],ix[i+1],ix[i+2])}for(const l of kus.values()){const h=new T.BufferGeometry;for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(l);const b=new T.Box3,v=new T.Vector3;for(const i of l)b.expandByPoint(v.fromArray(p,i*3));h.boundingSphere=b.getBoundingSphere(new T.Sphere);const o=new T.Mesh(h,mR);o.receiveShadow=!!Q.shadow;o.renderOrder=-5;S.add(o);silnice.push(o)}}

/* ---------- grass around the camera ---------- */
/* colour of the ground from above in a 5 m grid; roads and yards carry no grass */
const rd=new Uint8Array(cnx*cnz);const aerT=(()=>{const mark=(a,w)=>{for(let i=0;i<a.length-2;i+=2){const l=Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]),n=Math.ceil(l/2.5)||1;for(let k=0;k<=n;k++){const x=lerp(a[i],a[i+2],k/n)/CG|0,z=lerp(a[i+1],a[i+3],k/n)/CG|0;if(x>=0&&z>=0&&x<cnx&&z<cnz)rd[z*cnx+x]=1}}};for(const k of['minor','tertiary','secondary','primary','service'])for(const a of M.layers[k])mark(a);
 let d=null;try{const c=document.createElement('canvas');c.width=cnx;c.height=cnz;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';tiles.forEach((b,i)=>g.drawImage(b,(i/5|0)*1675/CG,(i%5)*1730.8/CG,1675/CG,1730.8/CG));d=g.getImageData(0,0,cnx,cnz).data;for(let i=0;i<cnx*cnz;i++){const R0=d[i*4],G0=d[i*4+1],B0=d[i*4+2];if(G0<Math.max(R0*.985,B0*1.06)&&R0+G0+B0>250)rd[i]=1}}catch(e){d=new Uint8Array(cnx*cnz*4).fill(90)}
 const t=new T.DataTexture(new Uint8Array(d.buffer.slice(0)),cnx,cnz);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t})();
let grass=null,kapr=null;const GR=Q.gr,KAP=Q.grass>>3;if(Q.grass){const g=new T.InstancedBufferGeometry,p=[],uv=[],ix=[];const inst=(g,n)=>{g.setAttribute('iP',new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage));g.setAttribute('iQ',new T.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(T.DynamicDrawUsage));g.instanceCount=0};for(let k=0;k<2;k++){const a=k*1.5708+.3,c=Math.cos(a)*.5,s=Math.sin(a)*.5,b=p.length/3,lx=-Math.sin(a)*.16,lz=Math.cos(a)*.16;p.push(-c-lx*.4,0,-s-lz*.4,c-lx*.4,0,s-lz*.4,c+lx,1,s+lz,-c+lx,1,-s+lz);uv.push(0,0,1,0,1,1,0,1);ix.push(b,b+1,b+2,b,b+2,b+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);inst(g,Q.grass);{const q=[];for(let i=0;i<p.length;i+=3){const l=Math.hypot(p[i]*.35,1,p[i+2]*.35);q.push(p[i]*.35/l,1/l,p[i+2]*.35/l)}g.setAttribute('normal',new T.Float32BufferAttribute(q,3))}
 /* fern: arching fronds around one root */
 const gk=new T.InstancedBufferGeometry;{const p=[],u=[],q=[],ix=[],r=rng(77),SG=Q.hi?6:4,F=Q.hi?9:7;for(let f=0;f<F;f++){const a=f/F*6.283+r()*.5,L=.78+r()*.40,ca=Math.cos(a),sa=Math.sin(a),h=f&1?.5:0,w=L*.235,b0=.30+r()*.35,b1=1.45+r()*.45,b=p.length/3;let R=.02,Y=0;for(let k=0;k<=SG;k++){const t=k/SG,e=lerp(b0,b1,t);const nx=-Math.cos(e),ny=Math.sin(e);for(const s of[-1,1]){p.push(ca*R-sa*w*s,Y,sa*R+ca*w*s);q.push(ca*nx-sa*s*.25,ny+.25,sa*nx+ca*s*.25);u.push(h+.25+s*.25,t)}if(k<SG){const e2=lerp(b0,b1,t+.5/SG);R+=Math.sin(e2)*L/SG;Y+=Math.cos(e2)*L/SG;const c=b+k*2;ix.push(c,c+1,c+3,c,c+3,c+2)}}}gk.setAttribute('position',new T.Float32BufferAttribute(p,3));gk.setAttribute('normal',new T.Float32BufferAttribute(q,3));gk.setAttribute('uv',new T.Float32BufferAttribute(u,2));gk.setIndex(ix);inst(gk,KAP)}
 const m=new T.ShaderMaterial({side:T.DoubleSide,alphaToCoverage:!!Q.post,uniforms:{...U,tA:{value:TRA},tB:{value:TRB},uAer:{value:aerT},uNoi:{value:noiseTex},uKor:{value:korT},uDet:{value:detTex}},vertexShader:`attribute vec4 iP;attribute vec2 iQ;uniform vec3 uSun;uniform sampler2D uAer;varying vec2 vU,vW;varying vec3 vRel,vT,vN;varying float vL,vS,vR,vD;${ZEMF}${DAL}
 void main(){vU=uv;vL=iQ.x;vR=iQ.y;vW=iP.xz;float a=iQ.y*6.283;vec3 q=position;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;float d=distance(cameraPosition,iP.xyz);float f=smoothstep(${GR}.,${(GR*.55).toFixed(1)},d);vec3 p=iP.xyz+q*iP.w*vec3(1.,f,1.);float w=uTime*1.5+iP.x*.35+iP.z*.22;p.xz+=uv.y*uv.y*vec2(1.,.6)*(sin(w)*.5+sin(w*2.7+iP.x*2.)*.25+.35)*.13*iP.w*f;
 vN=normal;vN.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*vN.xz;vec3 ae=texture2D(uAer,iP.xz/vec2(${(cnx*CG).toFixed(1)},${(cnz*CG).toFixed(1)})).rgb;vT=zBarva(ae,iP.xz,d,0.);float l=dot(vT,vec3(.3,.59,.11));l=clamp(l*1.05,.080,.165);{vec3 pal=mix(vec3(.088,.142,.030),vec3(.185,.160,.055),smoothstep(.30,.78,texture2D(uNoi,iP.xz/61.).r)*.8+uAut*.35);float gr=smoothstep(.0,.03,vT.g-max(vT.b*1.25,vT.r*.8));vT=mix(pal,vT/max(dot(vT,vec3(.3,.59,.11)),.01)*dot(pal,vec3(.3,.59,.11)),.45*gr);vT*=l/dot(vT,vec3(.3,.59,.11));}vD=d;vT=mix(vT,vec3(.105,.140,.036)*(l*3.+.62),iQ.x>2.5&&iQ.x<4.5?.85:.35);vT*=.80+.45*fract(iQ.y*7.3);vS=dalSt(iP.xyz+vec3(0.,.4,0.),.5);vRel=p-cameraPosition;gl_Position=f<.02?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform highp sampler2DArray tA,tB;varying vec2 vU,vW;varying vec3 vT,vN;varying float vL,vS,vR,vD;${ATM}${SVETLO}${SHV}
 void main(){float L=floor(vL+.5);vec4 t=texture(tA,vec3(vU,L));vec2 q=vU*${Q.leaf}.;float lod=max(0.,.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))));float c=t.a*(1.+lod*.14);float a=clamp((c-.38)/max(fwidth(c),.08)+.5,0.,1.);a=mix(a,clamp(t.a*1.12+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.26*step(.04,t.a),0.,1.),smoothstep(.6,2.0,lod));if(a<.08)discard;vec4 b=texture(tB,vec3(vU,L));float lm=dot(t.rgb,vec3(.3,.59,.11));float pt=smoothstep(.93,.98,b.z);vec3 al=t.rgb*t.rgb;
 vec3 v=-normalize(vRel);vec3 n=normalize(vN+vec3((b.x-.5)*1.1,0.,(b.y-.5)*.9));float sv=vS*lit(vRel+cameraPosition+vec3(0.,.12,0.));float sh=mix(.62,1.,smoothstep(.0,.40,vU.y))*mix(.75,1.,b.a);float fd=smoothstep(5.,24.,vD);sh=mix(sh,.90,fd*.75);lm=mix(lm,.66,fd*.45*(1.-pt));
 vec3 tint=mix(vT*al/max(dot(al,vec3(.333)),.001),vec3(.42,.32,.17)*1.1,max(uSnow*.9,uAut*.55*step(.4,vR)));vec3 col=listLit(vec3(lm,1.-pt,sh),tint,al*1.05,n,vec3(0.,1.,0.),v,sv,uSnow*smoothstep(.25,.9,vU.y)*.25,b.z*(1.-pt));gl_FragColor=vec4(atm(col),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});grass=new T.Mesh(g,m);grass.frustumCulled=false;S.add(grass);kapr=new T.Mesh(gk,m);kapr.frustumCulled=false;S.add(kapr)}
const noGrass=[];const gcn=new T.Vector3(1e9,0,0);const pickGrass=p=>{if(!grass)return;const ag=p.y-H(p.x,p.z);grass.visible=kapr.visible=ag<GR*.8&&inside(p.x,p.z);if(!grass.visible||p.distanceTo(gcn)<GR*.055)return;gcn.copy(p);const snow=U.uSnow.value>.5,st=Math.sqrt(Math.PI*GR*GR/Q.grass)*1.0,a=grass.geometry.attributes.iP.array,qa=grass.geometry.attributes.iQ.array,ka=kapr.geometry.attributes.iP.array,kq=kapr.geometry.attributes.iQ.array;let n=0,nk=0;const r0=GR+1,gh=W_.groundH||Hm;
 for(let j=Math.floor((p.z-r0)/st);j<=(p.z+r0)/st&&n<Q.grass;j++)for(let i=Math.floor((p.x-r0)/st);i<=(p.x+r0)/st&&n<Q.grass;i++){let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);const u=(h>>>0&1023)/1024,v=(h>>>10&1023)/1024,w=(h>>>20&1023)/1024,x=(i+u)*st,z=(j+v)*st,dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>r0*r0||x<1||z<1||x>W-1||z>D-1)continue;const gx=x/CG|0,gz=z/CG|0,c=gz*cnx+gx;const sek=W_.sekana?W_.sekana(x,z):0;if(rd[c]&&!sek&&Math.hypot(x-4604.8,z-5348)>105)continue;
  const k=canopy[c]>4,e=canopy[c-1]>4||canopy[c+1]>4||canopy[c-cnx]>4||canopy[c+cnx]>4;const N1=.5+.25*(Math.sin(x*.19+z*.07)+Math.sin(z*.23-x*.05)),N2=.5+.25*(Math.sin(x*.061+2)+Math.sin(z*.053+x*.02)),q=(h>>>5&1023)/1024;let ty,sz;
  if(snow){if(q>(k?.012:.055))continue;ty=5;sz=.55+w*.45}
  else if(k){if(q>(.06+.30*N1*N1+(e?.22:0)))continue;ty=w<.42*N2+.08?3:w<.62?4:0;sz=ty===3?.65+v*.55:ty===4?.45+v*.4:.45+v*.3}
  else{ty=q<.05*N1+(e?.14:0)?(e&&w<.35?3:4):q<.36*N2+.10?1:q>.86-.10*N1?2:0;sz=ty===1?.62+w*.42:ty===2?.60+w*.32:ty===0?.50+w*.36:.45+w*.4}
  if(sek&&!snow){ty=0;sz=.13+w*.13}if(noGrass.some(f=>f(x,z)))continue;if(ty===3){if(nk<KAP){ka[nk*4]=x;ka[nk*4+1]=gh(x,z)-.03;ka[nk*4+2]=z;ka[nk*4+3]=sz;kq[nk*2]=3;kq[nk*2+1]=w*2.7%1;nk++}continue}a[n*4]=x;a[n*4+1]=gh(x,z)-.03;a[n*4+2]=z;a[n*4+3]=sz;qa[n*2]=ty;qa[n*2+1]=w;n++}
 grass.geometry.instanceCount=n;kapr.geometry.instanceCount=nk;for(const o of[grass,kapr])o.geometry.attributes.iP.needsUpdate=o.geometry.attributes.iQ.needsUpdate=true};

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
const mC=fm(`uniform sampler2D t,b;uniform float e,bs,rb;uniform vec2 px,rc;uniform float uT;
 vec3 aces(vec3 v){const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;vec3 x=v*(v+.0245786)-.000090537,y=v*(.983729*v+.4329510)+.238081;return clamp(o*(x/y),0.,1.);}
 void main(){vec3 c=texture2D(t,u).rgb;${Q.hi?'vec3 n=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-n)*.20,-.05,.05),0.);':''}if(rb>0.){vec2 m=u-rc;float k=rb*smoothstep(.16,.75,length(m*vec2(1.,.8)));if(k>.003){float j=fract(sin(dot(u,vec2(91.7,47.3)))*4375.5);vec3 a=c;for(int i=1;i<6;i++)a+=texture2D(t,u-m*k*(float(i)-.5*j)*.040).rgb;c=a/6.;}}c=min(c,vec3(30.))+texture2D(b,u).rgb*bs;c=aces(c*e*1.75);
 c=mix(c,c*c*(3.-2.*c),.06);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c+=vec3(.010,.004,-.008)*(l-.4);vec2 q=u-.5;c*=1.-dot(q,q)*.42;c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(u+uT,vec2(12.9898,78.233)))*43758.5)-.5)/160.;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},e:{value:1},bs:{value:.55},rb:{value:0},rc:{value:new T.Vector2(.5,.5)},px:{value:new T.Vector2},uT:{value:0}});
const pass=(m,rt)=>{fsq.material=m;R.setRenderTarget(rt);R.render(fsS,fsC)};
let dprK=1;const resize=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,Q.dpr)*dprK);R.setSize(w,h,false);cam.aspect=w/h;W_.fov&&(cam.fov=W_.fov(cam.aspect));cam.updateProjectionMatrix();flakes.material.uniforms.uPx.value=R.getPixelRatio();
 if(Q.post){const s=R.getDrawingBufferSize(new T.Vector2);rtS&&rtS.dispose();bl.forEach(b=>b.dispose());rtS=new T.WebGLRenderTarget(s.x,s.y,{type:T.HalfFloatType,samples:4});bl=[];let a=s.x,b=s.y;for(let i=0;i<LV*2-1;i++){const k=i<LV?i+1:LV*2-1-i;bl.push(new T.WebGLRenderTarget(Math.max(2,a>>k),Math.max(2,b>>k),rtO()))}mC.uniforms.px.value.set(1/s.x,1/s.y)}};
const draw=()=>{R.info.reset();if(!Q.post){R.setRenderTarget(null);R.render(S,cam);return}R.setRenderTarget(rtS);R.render(S,cam);let src=rtS;for(let i=0;i<LV;i++){mB.uniforms.t.value=src.texture;mB.uniforms.p.value.set(1/src.width,1/src.height);mB.uniforms.f.value=i?0:1;pass(mB,bl[i]);src=bl[i]}
 for(let i=LV-2;i>=0;i--){const d=bl[LV*2-2-i];mU.uniforms.t.value=src.texture;mU.uniforms.b.value=bl[i].texture;mU.uniforms.p.value.set(1/src.width,1/src.height);pass(mU,d);src=d}
 mC.uniforms.t.value=rtS.texture;mC.uniforms.b.value=src.texture;mC.uniforms.uT.value=U.uTime.value%7;pass(mC,null)};

/* ---------- theme ---------- */
const nebeT={},maxT=R.capabilities.maxTextureSize;const nacNebe=n=>nebeT[n]||(nebeT[n]=fetch(`${base}nebe/${n}${Q.hi&&maxT>=8192?'':'-m'}.webp`).then(r=>{if(!r.ok)throw Error('nebe '+r.status);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})).then(b=>{const t=new T.Texture(b);t.flipY=false;t.wrapS=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t}).catch(e=>{delete nebeT[n];throw e}));
let theme=null;const envDo=()=>{const e=new T.Scene,sk=new T.Mesh(sky.geometry,skyM);sk.frustumCulled=false;e.add(sk);const old=env,tm=R.toneMapping;R.toneMapping=T.NoToneMapping;env=pm.fromScene(e,0,.1,1000);R.toneMapping=tm;S.environment=env.texture;old&&old.dispose()};
const setTheme=n=>{if(!THEMES[n])n='leto';const t=THEMES[n];theme=n;U.uSun.value.set(...t.sun).normalize();sun.color.set(t.sc);sun.intensity=t.si;U.uSunC.value.set(t.sc).multiplyScalar(t.si/Math.PI);U.uAmb.value.setRGB(...t.amb);U.uGnd.value.setRGB(...t.gnd);hemi.color.setRGB(...t.amb);hemi.groundColor.setRGB(...t.gnd);hemi.intensity=Math.PI;
 U.uHaze.value.setRGB(...t.hz);skyU.uMid.value.setRGB(...t.amb);U.uSkyR.value=t.az-Math.atan2(t.sun[0],-t.sun[2])/6.2831853;U.uHazeD.value=t.hd;U.uFog.value.set(...(t.fog||[0,300,30]));U.uSnow.value=t.snow||0;U.uAut.value=t.aut||0;U.uWin.value=t.win||0;U.uMr.value=t.mr||0;R.toneMappingExposure=t.exp*(Q.post?1.5:1.18);mC.uniforms.e.value=t.exp;mC.uniforms.bs.value=n==='zapad'?.62:n==='zima'?.26:.42;flakes.visible=!!t.snow&&!calm;sea.visible=!!t.fog;lesSez(!!t.snow);gcn.set(1e9,0,0);f1c.set(1e9,0,0);f2c.set(1e9,0,0);
 return nacNebe(n).then(x=>{if(theme!==n)return;U.uSky.value=x;envDo()}).catch(e=>console.warn(e))};

/* ---------- frame ---------- */
const sv=new T.Vector3,sx=new T.Vector3,sy=new T.Vector3;let slow=0,frames=0,acc=0;
const update=(dt,focus)=>{U.uTime.value+=dt;const p=cam.position;focus=focus||p;pickNear(p);pickGrass(p);farSh(p);
 for(const o of ground.children){const u=o.userData,dx=Math.max(u.x0-p.x,0,p.x-u.x0-1675),dz=Math.max(u.z0-p.z,0,p.z-u.z0-1730),d=Math.hypot(dx,dz)/Q.view;const g=u.lods[d<650?0:d<2600?1:2];if(o.geometry!==g)o.geometry=g}
 for(const c of chunks){const d=Math.hypot(Math.max(Math.abs(c.cx-p.x)-210,0),Math.max(Math.abs(c.cz-p.z)-210,0),Math.max(p.y-c.hi,0)),k=d<350?1:d<900?.8:d<1800?.5:d<3500?.28:.16;c.o.geometry.instanceCount=Math.ceil(c.n*Math.min(1,k*(d<250?1:Q.tree)*(d<250&&Q.tree<.5?.7:1)));c.o.renderOrder=d*.001;c.o.visible=d<6500*Q.view+900}
 for(const o of silnice){const b=o.geometry.boundingSphere;o.visible=b.center.distanceTo(p)<1500+b.radius}
 for(const b of bldChunks)b.e.visible=Math.hypot(b.x-p.x,b.z-p.z)<Q.bld*1.35;
 if(Q.shadow){const s=U.uSun.value,q=Q.sr*2/Q.shadow;sx.set(0,1,0).cross(s).normalize();sy.copy(s).cross(sx);const a=Math.round(focus.dot(sx)/q)*q,b=Math.round(focus.dot(sy)/q)*q,c=focus.dot(s);sv.set(0,0,0).addScaledVector(sx,a).addScaledVector(sy,b).addScaledVector(s,c);sun.target.position.copy(sv);sun.position.copy(sv).addScaledVector(s,450)}else sun.position.copy(p).addScaledVector(U.uSun.value,450),sun.target.position.copy(p);
 if(Q.shadow&&sun.shadow.map){U.uSM.value=sun.shadow.map.texture;U.uSX.value.copy(sun.shadow.matrix);U.uSH.value=1}sea.position.x=p.x;sea.position.z=p.z;const kk=cam.aspect<1?.037:.034;for(const l of labels){const d=l.position.distanceTo(p),u=l.userData;l.visible=setL.on&&u.on&&d>u.min&&d<u.far;l.scale.set(kk*u.r,kk,1)}};
/* drop the resolution when the device cannot keep up */
const watch=dt=>{if(document.hidden||dt>.4)return;acc+=dt;if(++frames>=50){const f=frames/acc;frames=acc=0;if(f<27)slow++;else slow=Math.max(0,slow-1);if(slow>=2&&dprK>.5){dprK=Math.max(.5,dprK*.8);slow=0;resize()}}};
/* trunks around a point: [x, z, height] */
const treesNear=(x,z,q,f)=>{for(const c of chunks){if(Math.abs(c.cx-x)>210+q||Math.abs(c.cz-z)>210+q)continue;for(let i=c.a;i<c.a+c.n;i++)if(tP[i*4+3]>2.5&&Math.abs(tP[i*4]-x)<q&&Math.abs(tP[i*4+2]-z)<q)f(tP[i*4],tP[i*4+2],tP[i*4+3])}};
const W_={T,base,ATM,DAL,Hm,sekana:null,treesNear,get leafTex(){return leafTexF()},groundH:null,scene:S,camera:cam,renderer:R,H,grad,inside,canopy:(x,z)=>inside(x,z)?canopy[Math.min(cnz-1,z/CG|0)*cnx+Math.min(cnx-1,x/CG|0)]:0,line,std,lam,patch,U,Q,quality:qn,label,labels:setL,setTheme,get theme(){return theme},update,draw,watch,resize,fov:null,calm,noiseTex,stroj,postava,MA,MB,ZA,ZB,KA:LES.tA,KB:LES.tB,gz,sesit:(u,n,c,l)=>nactiSesit(R,u,n,c,l,Q),aniso,cvt,rng,setNoGrass:f=>{noGrass.push(f)},map:M,THEMES,stone,trees:nT,rozmaz:(v,x=.5,y=.5)=>{mC.uniforms.rb.value=v;mC.uniforms.rc.value.set(x,y)},info:()=>({tri:R.info.render.triangles,calls:R.info.render.calls,near:nearSet.map(l=>l.map(o=>o.geometry.instanceCount)),dpr:R.getPixelRatio()})};
R.info.autoReset=false;resize();await setTheme(opt.theme||pocasi());addEventListener('resize',resize);if(Q.hi)setTimeout(loadHi,1500);W_.loadHi=loadHi;
return W_}
