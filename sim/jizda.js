/* Divoká jízda vozíkem: vozík, překážky, ruda, pravidla a plány tratí. */
import {nahoda,DS,SAL,PIS} from './vozik.js?v=17';import {krystal,portal,cedule} from './vyprava.js?v=17';
const {sin,cos,abs,min,max,PI,exp,floor,hypot,atan,sign,sqrt,random:R}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* One word = 12 metres of passage: r timbered, p bare rock, m bridge, u tight, s old stope, v tall fissure;
   - gentle bend, ~ sharp bend; \ steep, | very steep, / uphill, _ level;
   T low beam, O post at the side, K swinging log, S falling boulder, P old planks across, N bats, C collapse, F violet crystal */
export const TRATE=[
 {k:'martin',r:1,n:'Štola Martin',p:'Pro začátek. Jezero, huť a vodní kolo.',z:301,cil:700,nap:1.9,l:[
  {t:'r_ r pF r-'},{t:'pO r- vT p-'},{t:'s- rO',s:'jezero',n:'Podzemní jezero'},{t:'p-N u- r\\ pO m v- rT'},{t:'s~ p',s:'hut',n:'Stará huť'},{t:'r- pP v- sK p- r\\ p mF r-O p~ v-T p'},{t:'r-N s\\ p- r_'},
  {v:[{n:'Vodní kolo',p:'Klidnější cesta',l:[{t:'p- rT v- pO',s:'kolo',n:'Vodní kolo'},{t:'r- pF'}]},{n:'Krystalová komora',p:'Se skokem, zato s rudou',l:[{t:'v- pO r\\ p',s:'krystaly!',n:'Krystalová komora'},{t:'pF r-'}]}]},
  {t:'s-O p\\ v- mF r-T p~ rO'},{t:'p- rP v-T p',s:'propast',n:'Propast'},{t:'p-N v| s- rK p-F r\\ pT r- r r_',c:1}]},
 {k:'lukas',r:1.16,n:'Žíla Lukáš',p:'Rychlejší. Spirála dobývkou a skoky.',z:77,cil:800,nap:1.5,l:[
  {t:'r p- vT s-O p\\'},{t:'v- mF pK r-',s:'krystaly',n:'Krystalová komora'},{t:'p-T u~ rO v\\ p-'},{t:'r p_',s:'dobyvka',n:'Velká dobývka'},{t:'p- r-O sP v~ mN pT r\\'},
  {v:[{n:'Přes propast',p:'Skok přes rozbitý most',l:[{t:'pO v- r\\ p',s:'propast!',n:'Propast'},{t:'pF s-'}]},{n:'Podle jezera',p:'Delší, ale beze skoku',l:[{t:'r-T p- vO p',s:'jezero',n:'Podzemní jezero'},{t:'s- pF'}]}]},
  {t:'v-K p~ rT s\\S p- u-'},{t:'r-P p| s| vO p- m r~ sT p',s:'krystaly!',n:'Krystalová komora'},{t:'mF r-O v- p_',s:'kolo',n:'Vodní kolo'},{t:'p-T v| p- rC s-C pC v-C rC p- r r_',c:1}]},
 {k:'glatz',r:1.36,n:'Důl Glatz',p:'Nejdivočejší. Propasti, zával a spády.',z:1905,cil:900,nap:1.2,l:[
  {t:'r\\ p-O v| p| s-T p~ rK'},{t:'mF p- r\\',s:'propast!',n:'Propast'},{t:'v-T p~O u~ rS p\\ sP'},{t:'p-N v- p_',s:'dobyvka',n:'Velká dobývka'},{t:'r-O pT v| s| m p~ rK s-S'},
  {v:[{n:'Krystalová komora',p:'Skok nad krystaly',l:[{t:'v-T p- r\\ p',s:'krystaly!',n:'Krystalová komora'},{t:'pF u~'}]},{n:'Stará huť',p:'Mezi ohni',l:[{t:'u~ p-O vT p',s:'hut',n:'Stará huť'},{t:'pF s-'}]}]},
  {t:'p\\K v- mN rT p~ s-O v|'},{t:'p-F u~O r- pP p',s:'kolo',n:'Vodní kolo'},{t:'v-T p| s-K r~ pS v- r',s:'krystaly!',n:'Krystalová komora'},{t:'p- rT p',s:'jezero',n:'Podzemní jezero'},{t:'u-S p~T v- p\\C rC s-C p-C v~C pC rC r r_',c:1}]}];
const MISTA=[['jezero','Podzemní jezero'],['hut','Stará huť'],['kolo','Vodní kolo'],['krystaly','Krystalová komora'],['krystaly!','Krystalová komora'],['propast','Propast'],['propast!','Propast'],['dobyvka','Velká dobývka']];
/* endless ride: a new part made for the place where we are */
const dalsi=(r,i,pam)=>{const ob='TOKSP',tz=min(1,.35+i*.07),n=4+r()*3|0,w=[];let v=0;for(let j=0;j<n;j++){let k='rppsvvum'[r()*8|0];const po=j===n-1;let t=k;const m=k==='m';if(!m&&!po)t+=r()<.16+tz*.18?'~':r()<.6?'-':'';if(!po&&r()<.12+tz*.22&&!t.includes('~'))t+=r()<tz*.35?'|':'\\';if(!m&&!po&&!v&&r()<.45+tz*.45){t+=ob[r()*min(5,2+i)|0];v=1}else{v=0;if(r()<.20)t+='F';else if(r()<.12)t+='N'}w.push(t)}
 let s;do s=MISTA[r()*MISTA.length|0];while(pam.some(p=>p===s[0].replace('!',''))||i<2&&s[0]==='dobyvka');pam.push(s[0].replace('!',''));if(pam.length>3)pam.shift();return{t:w.join(' '),s:s[0],n:s[1]}};
/* room that the pieces take, so that two passages never grow through each other */
const MIS={jezero:[[0,-12,10],[0,-25,11],[0,-38,9]],dobyvka:[[-10,-13,14],[0,-5,3.5],[0,-31,4]],krystaly:[[0,-18,8.5],[0,-5,4],[0,-31,4]],kolo:[[3,-18,9],[0,-5,3.5],[0,-31,3.5]],hut:[[0,-12,7.5],[0,-3,4],[0,-21,4]],propast:[[0,-12,8],[0,-2,3.5],[0,-22,3.5]],vyh:[[0,-4,3.5],[0,-14,5.5],[-3.6,-22,3.4],[3.6,-22,3.4]]},VYS={dobyvka:[-14,12],propast:[-10,6],krystaly:[-9,8],jezero:[-3,9],kolo:[-8,7]};

export const jizda=(E,W,Z,H)=>{const {T,V,S,st,U,P1}=E,I={n:0,skr:0,brz:0};
/* ================= the cart ================= */
const voz=new T.Group;S.add(voz);const prk=[];/* boards that fall off */
{const P=new E.Parts,zp=-1.0,zk=.62,xo=y=>.375+(y-.42)*.20;for(let i=0;i<5;i++)P.plank([-.30+i*.15,.36,zk],[-.30+i*.15,.36,zp+.02],.142,.04);
 const bok=(Q,s,j)=>{const y=.45+j*.15;Q.plank([s*xo(y),y,zk],[s*xo(y),y,zp],.036,.145)},cel=(Q,j)=>{const y=.45+j*.15,w=xo(y);Q.plank([-w,y,zp+.01],[w,y,zp+.01],.036,.145,[0,1,0])};
 for(const s of[-1,1])for(let j=0;j<2;j++)bok(P,s,j);cel(P,0);cel(P,1);for(const f of[Q=>bok(Q,-1,2),Q=>bok(Q,1,2),Q=>cel(Q,2)]){const Q=new E.Parts;f(Q);prk.push(Q.mesh(voz))}
 /* iron straps, corners, rim, wheels */
 for(const z of[-.78,-.18,.42])for(const s of[-1,1]){P.plank([s*(xo(.37)+.024),.34,z],[s*(xo(.84)+.024),.84,z],.055,.010,[s,.2,0],3);for(const y of[.45,.60,.75])P.add(new T.SphereGeometry(.011,8,6),3,E.tr(s*(xo(y)+.031),y,z))}
 for(const x of[-.2,.2])P.plank([x,.34,zp-.014],[x,.84,zp-.014],.055,.010,[0,0,1],3);for(const s of[-1,1]){P.plank([s*xo(.38),.36,zp-.004],[s*xo(.85),.85,zp-.004],.035,.035,[0,0,1],3)}
 for(const z of[-.66,.34]){P.rod([-.37,.232,z],[.37,.232,z],.020,3,.020,10);P.plank([-.34,.30,z],[.34,.30,z],.10,.07);for(const s of[-1,1]){const w=E.lathe([[0,-.030],[.105,-.030],[.122,-.022],[.122,.012],[.142,.014],[.142,.028],[.10,.030],[.09,.012],[.03,.012],[.03,.034],[0,.034]],26);P.add(w,3,E.tr(s*.275,.232,z,0,0,s*PI/2))}}
 P.plank([-.30,.30,zp-.10],[-.30,.30,zk+.08],.07,.09);P.plank([.30,.30,zp-.10],[.30,.30,zk+.08],.07,.09);P.plank([-.36,.30,zp-.12],[.36,.30,zp-.12],.09,.10);
 /* pole with a hook for the lantern */P.rod([-.47,.40,-.93],[-.52,1.05,-.96],.017,3,.014,8);P.rod([-.52,1.05,-.96],[-.50,1.12,-1.03],.013,3,.011,8);P.rod([-.50,1.12,-1.03],[-.46,1.10,-1.11],.011,3,.009,8);P.mesh(voz)}
/* brake lever */
const pak=new T.Group;pak.position.set(.50,.42,-.44);{const P=new E.Parts;P.rod([0,0,0],[.0,.56,0],.015,3,.012,9);P.rod([0,.50,0],[0,.70,0],.021,1,.019,10);P.mesh(pak)}voz.add(pak);
const per=new T.Mesh(E.geoOf('permonik',1),E.skinMat('.0008','permonik'));per.castShadow=per.receiveShadow=true;voz.add(per);
const ma=V(),mb=V(),mc=V(),wc=(x,y,z,o)=>o.set(x,y,z).applyMatrix4(voz.matrixWorld),wd=(x,y,z,o)=>o.set(x,y,z).transformDirection(voz.matrixWorld);
/* ================= things on the way ================= */
const PF={};{const mk=(k,f)=>{const P=new E.Parts;f(P);PF[k]=P.geo()};
 mk('T0',P=>{P.rod([-1.5,1.33,0],[1.5,1.47,.05],.125,2,.11,16);P.rod([-1.02,-.1,.12],[-.94,1.36,.05],.090,2,.085,12);P.rod([1.0,-.1,-.05],[1.05,1.47,0],.085,2,.085,12);P.plank([-.9,1.52,.10],[.6,1.62,-.05],.22,.035)});
 mk('T1',P=>{P.rod([-1.5,1.62,.1],[1.5,1.28,-.05],.13,2,.115,16);P.rod([-1.5,1.80,-.3],[1.4,1.70,-.25],.10,2,.09,14);P.plank([-.2,1.42,-.18],[-.05,2.35,.05],.20,.035)});
 mk('O',P=>{P.rod([1.30,-.15,.12],[.13,2.0,0],.125,2,.11,16);P.rod([1.12,1.15,-.28],[.44,-.05,.1],.085,2,.075,12);P.plank([1.15,1.78,.2],[.28,1.55,-.14],.2,.035);P.plank([1.10,.9,.12],[.5,1.35,.12],.16,.035)});
 mk('K',P=>{P.rod([0,0,-1.15],[0,0,1.05],.185,2,.17,18);for(const z of[-.7,.65]){P.rod([-.02,.15,z],[-.02,2.7,z*.55],.016,7,.016,7,0);P.add(new T.TorusGeometry(.195,.018,6,16),7,E.tr(0,0,z))}P.plank([0,0,-1.17],[0,0,-1.20],.30,.30,[0,1,0],3)});
 mk('P',P=>{for(let i=0;i<5;i++){const y=.42+i*.27,a=(i*37%5-2)*.035;P.plank([-1.05,y-a,(i%2)*.05],[1.05,y+a,(i%2)*.05-.02],.045,.17,[0,1,0])}P.plank([-.7,.3,-.06],[.75,1.65,-.06],.14,.035,[0,0,1]);for(const s of[-1,1])P.rod([s*1.02,-.1,.08],[s*.98,1.9,.08],.075,2,.07,10)});
 mk('P2',P=>{for(const s of[-1,1]){P.rod([s*1.02,-.1,.08],[s*.98,1.9,.08],.075,2,.07,10);for(let i=0;i<5;i++)if(i!==2)P.plank([s*1.05,.42+i*.27,0],[s*(.66+(i*29%5)*.05),.42+i*.27+s*.02,-.04],.045,.17,[0,1,0])}});
 mk('ZAV',P=>{P.rod([0,0,0],[0,.5,0],.008,7,.008,6,0)})}
const PO={},VID=[];const vem=k=>{const p=PO[k]||(PO[k]=[]);let o=p.find(x=>!x.visible);if(!o){if(k==='S'){o=new T.Group;const g=E.geoOf('kus');g.deleteAttribute('uv');g.setAttribute('aK',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(.4),1));for(const [x,y,z,s,q] of[[0,.42,0,1.55,0],[.42,.18,.5,.75,1],[-.1,.14,-.62,.6,2]]){const m=new T.Mesh(g,balM);m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.set(q,q*2,q*3);m.castShadow=m.receiveShadow=true;o.add(m)}}else{o=new T.Mesh(PF[k],E.woodD);o.castShadow=o.receiveShadow=true}S.add(o);p.push(o)}o.visible=true;return o},balM=E.stoneM(0,'kamen0');
/* pieces of wood in the air */
const TRI=[];{const l=[0,1,2,3].map(i=>{const P=new E.Parts,d=.32+i*.16;P.plank([0,0,-d],[0,(i%2)*.03,d],.10+i*.02,.035);return P.geo()});for(let i=0;i<18;i++){const m=new T.Mesh(l[i%4],E.woodD);m.visible=false;m.castShadow=i%2===0;S.add(m);TRI.push({m,v:V(),w:V(),t:0})}}let ti=0;
const triska=(p,v,k=1)=>{const e=TRI[ti++%TRI.length];e.m.visible=true;e.m.position.copy(p);e.v.copy(v);e.w.set(E.G(14),E.G(14),E.G(14));e.m.rotation.set(R()*6,R()*6,R()*6);e.m.scale.setScalar(k);e.t=2.2;e.fl=p.y-1.1};
/* ore: lumps with tin, violet crystals */
const NC=54,cinG=E.geoOf('kamen');cinG.deleteAttribute('uv');cinG.setAttribute('aK',new T.InstancedBufferAttribute(Float32Array.from({length:NC},R),1));const cinM=E.stoneM(1,'kamen1');const cin=new T.InstancedMesh(cinG,cinM,NC);cin.frustumCulled=false;cin.castShadow=true;S.add(cin);
const KRY=[0,1,2].map(()=>{const g=krystal(E,'fluorit',3.4);g.children.at(-1).visible=false;g.visible=false;g.traverse(m=>{if(m.isMesh&&m.material.emissive){m.material.emissive.set('#7a3cff');m.material.emissiveIntensity=.10}});S.add(g);return g});
/* bats */
const NB=26,NET=(()=>{const g=new T.InstancedBufferGeometry,p=[],k=[];for(const s of[-1,1])for(const t of[[[0,0,-.05],[0,0,.06],[.5,0,-.02]],[[0,0,.06],[.36,0,.13],[.5,0,-.02]],[[.5,0,-.02],[.36,0,.13],[.95,0,.10]]])for(const q of t){p.push(q[0]*s*.17,q[1],q[2]*.9);k.push(q[0]*s)}for(const q of[[-.018,0,-.07],[.018,0,-.07],[0,-.01,.07]]){p.push(...q);k.push(0)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,1));const iP=new T.InstancedBufferAttribute(new Float32Array(NB*4),4),iV=new T.InstancedBufferAttribute(new Float32Array(NB*2),2);g.setAttribute('iP',iP);g.setAttribute('iV',iV);g.instanceCount=0;const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:'attribute float k;attribute vec4 iP;attribute vec2 iV;varying vec3 w;varying float q;uniform float uT;void main(){float f=sin(uT*34.+iP.w*9.);vec3 p=position;float a=abs(k);p.y+=f*a*a*.16+f*.02;p.x*=1.-abs(f)*a*.25;q=a;float c=cos(iV.x),s=sin(iV.x);p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)*1.25;w=p+iP.xyz;vec4 v=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec3 w;varying float q;uniform vec3 uLamp;uniform float uLI;void main(){vec3 l=uLamp-w;float d=length(l);gl_FragColor=vec4(mix(vec3(.030,.020,.016),vec3(.085,.040,.030),smoothstep(.1,.7,q))*uLI*.55/(d*d+.6)+vec3(.0015),length(cameraPosition-w));}'}));m.frustumCulled=false;S.add(m);return{g,iP,iV,l:[]}})();
const slet=s=>{const o=W.poza(s,{});for(let i=0;i<NB;i++)NET.l.push({s:s+R()*7,x:E.G(1.7),y:1.2+R()*1.1,v:3+R()*4,a:R()*9,f:1+R()*2});if(NET.l.length>NB)NET.l.splice(0,NET.l.length-NB)};
/* way out into the day */
const ven=portal(E,0);ven.visible=false;S.add(ven);

/* ================= laying the track ================= */
let D=null,rn=nahoda(1),fr=[],vy=null,CP=[],VE=[],OB=[],cil=0,part=0,pam=[],kolk=0;
const disky=q=>{const sal=MIS[q.n0],l=sal||[[0,-3,q.n==='j5'?4.6:3],[0,-9,q.n==='j5'?4.6:3]],y=VYS[q.n0]||[-1,q.n==='j6'?7:4.4],o=sal?p=>p:p=>{const s=-p[1],f=q.k*s;return[abs(q.k)>1e-5?(cos(f)-1)/q.k:0,abs(q.k)>1e-5?-sin(f)/q.k:-s,p[2]]};return l.map(p=>{const [x,z,r]=o(p),w=W.doSveta(q,[x,0,z]);return[w[0],w[2],r,q.p.y+y[0]-(sal?0:.6),q.p.y+y[1]]})};
const srazka=i0=>{let n=0;const G=W.SEG;for(let i=i0;i<G.length;i++){const a=G[i].d||(G[i].d=disky(G[i]));for(let j=0;j<i-1;j++){if(G[i].s0-G[j].s1>135)continue;const b=G[j].d||(G[j].d=disky(G[j]));for(const p of a)for(const q of b)if(hypot(p[0]-q[0],p[1]-q[1])<p[2]+q[2]&&p[3]<q[4]&&q[3]<p[4])n++}}return n};
const SKL={'\\':-.19,'|':-.38,'/':.08,_:-.02};
const cti=t=>t.split(' ').filter(Boolean).map(w=>({n:PIS[w[0]],m:w.includes('~')?.075:w.includes('-')?.040:0,g:SKL[(w.match(/[\\|\/_]/)||[''])[0]]??-.092,c:w.slice(1).replace(/[~\-\\|\/_]/g,'')}));
const poloz=u=>{const L=cti(u.t),n0=W.SEG.length,t0=W.TR.length,e0={...W.TR.at(-1)};let best=null;
 const postav=zn=>{W.SEG.length=n0;W.TR.length=t0;L.forEach((a,i)=>{const b=L[i+1],k=a.m*zn[i],k1=b?b.m*zn[i+1]:0,g=b?(a.g+b.g)/2:u.s||u.vv?0:-.03;const q=W.kus(a.n,k,g,clamp((k+k1)*1.35,-.2,.2)*(b?1:0));q.c=a.c;q.m=a.m});if(u.s){const q=W.sal(u.s);q.jm=u.n}if(u.vv)W.vyh()};
 for(let t=0;t<70;t++){const zn=[];let z=0;for(let i=0;i<L.length;i++){let s=rn()<.5?-1:1;if(z>=2&&rn()<.8)s=-1;if(z<=-2&&rn()<.8)s=1;z=L[i].m?(sign(z)===s?z+s:s):z*.5|0;zn.push(s)}postav(zn);const h=srazka(n0);if(!best||h<best.h)best={h,zn};if(!h)break}
 if(best.h)postav(best.zn);kolk+=best.h;CP.push({s:t0?(t0-1)*DS:0,n:u.n});
 for(let i=n0;i<W.SEG.length;i++)obsad(W.SEG[i],i===0);return n0};
/* obstacles and ore on one piece */
const dej=(s,x,h,t=0)=>{VE.push({s,x,h,t,f:R()*6})};
const obsad=(q,prvni)=>{const s=q.s0;if(q.vyh)return;if(q.sal){const m=q.mez;if(m){const a=m[0],b=m[1];for(let i=0;i<4;i++)dej(a-8+i*2,0,.95);for(let i=0;i<4;i++)dej(lerp(a,b,.15+i*.23),i===3?0:i-1,1.35+.35*sin((.15+i*.23)*PI),i===2&&q.n==='krystaly!'?1:0);for(let i=0;i<4;i++)dej(b+2.5+i*2,0,.95);return}
   if(q.n0==='dobyvka'){for(let i=0;i<22;i++)dej(s+16+i*2.6,i%11===10?0:-1,.98,i===15?1:0);for(let i=0;i<4;i++)dej(q.s1-12+i*2,0,.98);return}
   const n=q.L/2.2|0,f=rn()*6;for(let i=1;i<n-1;i++){const a=sin(i*.42+f);dej(s+i*2.2,abs(a)<.38?0:sign(a),.98,i===(n*.6|0)?1:0)}return}
 const c=q.c||'',vn=q.k>0?-1:q.k<0?1:0;let x=0,t='';for(const z of'TOKSP')if(c.includes(z))t=z;const so=s+7.4;
 if(t){x=t==='T'?rn()<.5?0:1:q.k?-vn:rn()<.5?-1:1;OB.push({t,s:so,x,k:q.k})}
 if(c.includes('C'))OB.push({t:'C',s:s+2,x:rn()<.5?-1:1,b:1});if(c.includes('N'))OB.push({t:'N',s:s+1,b:1});
 if(c.includes('F')){dej(s+7,vn||(rn()<.5?-1:1),1.0,1);return}if(prvni)return;
 const p=rn();if(t==='T')for(let i=0;i<4;i++)dej(so-2.6+i*1.9,0,i>0&&i<3?.82:.98);else if(t==='O'||t==='K'||t==='S')for(let i=0;i<4;i++)dej(so-3.6+i*2.0,-x,.98);else if(t==='P')for(let i=0;i<3;i++)dej(so+1.5+i*1.6,0,1);
 else if(vn)for(let i=0;i<6;i++)dej(s+1+i*2,vn,.98);else if(p<.55){const a=rn()*3-1|0;for(let i=0;i<5;i++)dej(s+1.5+i*2,a,.98)}else if(p<.85){const z=rn()<.5?-1:1;for(let i=0;i<6;i++)dej(s+1+i*2,i<2?-z:i<4?0:z,.98)}};
/* keep about 150 metres ready in front of us */
const pokladej=()=>{while(!cil&&W.delka-s<150){if(vy)return;if(!fr.length){if(!D.den)return;fr.push(dalsi(rn,part,pam))}const u=fr.shift();part++;if(u.v){poloz({t:'r_ p_',vv:1});vy={q:W.SEG.at(-1),u};return}poloz(u);if(u.c){cil=W.delka;W.cil=1;const o=W.poza(cil-.05,{});ven.position.set(o.x,o.y+1.4,o.z);ven.rotation.y=o.a+PI;ven.scale.set(.5,.62,1)}else if(D.den&&part%4===3){const r=()=>{const a=dalsi(rn,part,pam);return a};const a=r(),b=r();fr.push({v:[{n:a.n,p:POP[a.s.replace('!','')+(a.s.includes('!')?'!':'')],l:[a]},{n:b.n,p:POP[b.s],l:[b]}]})}}};
const POP={jezero:'Po lávce nad vodou',hut:'Mezi ohni',kolo:'Pod sprškou vody',krystaly:'Plno rudy',propast:'Po mostě',dobyvka:'Spirála dolů, brzdit','krystaly!':'Se skokem, zato s rudou','propast!':'Skok přes rozbitý most'};
const zvol=e=>{const {q,u}=vy;W.odboc(q,e);q.d=null;const b=u.v[e<0?0:1];fr.unshift(...b.l);vy=null;H.vyb(null);H.rekni(`<b>${b.n}</b>`,1.6);pokladej()};

/* ================= the ride ================= */
let s=2,v=0,na=0,dr=0,cas=0,ziv=3,kg=0,cp=0,cpk=0,nar=0,kom=0,nas=1,kry=0,tip=0,tis=1,brz=0,mod='stop',tm=0,nez=0,cl=0,let_=null,poh=0,houp=0,hv=0,zpom=1,vmx=0,pre=0,smd=0,bou=0,konv=null,misto='',ozn=0,sipk='',dolu=0,vyk=0,svet=0,vst=0,vyh=0;const o={},o2={},kam=V();
const G=9.81,TK=q=>q&&q.n0==='dobyvka'?.150:.036,seg=x=>{const l=W.SEG;for(let i=0;i<l.length;i++)if(l[i].s1>x)return l[i];return l.at(-1)};
const zatez=(x,vv,n)=>{W.poza(x,o2);return vv*vv*o2.k/G-o2.b*1.25+n*.45*min(1,vv/6)};
const vymaz=()=>{for(const c of OB)if(c.m){c.m.visible=false;c.m=null}for(const e of TRI)e.m.visible=false;E.bloky.clear();E.chips.clear();NET.l.length=0};
const nastup=(d,den)=>{D=d;ry=d.r||1;zhas=zaval=0;rn=nahoda(d.z);vymaz();W.start();fr=d.den?[{t:'r_ r pF r-'}]:JSON.parse(JSON.stringify(d.l));vy=null;CP=[];VE=[];OB=[];cil=0;W.cil=0;part=0;pam=[];kolk=0;ven.visible=false;s=2.5;v=0;na=dr=cas=kg=nar=kom=kry=tip=brz=tm=nez=cpk=cp=bou=poh=houp=hv=vmx=smd=pre=0;nas=1;ziv=3;let_=null;zpom=1;konv=null;misto='';mod='ceka';for(const p of prk)p.visible=true;U.uB.value=0;U.uDC.value.set(.9,.95,1);Object.assign(st,{voda:0,ohen:0,hukot:0,trest:0,rozm:0,fov:0,hemi:.13});pokladej();P1.c=null;H.stav(stav())};
const stav=()=>({ziv,kg,nas,kom,kry,v,s,cil,nar,bou,cas,vmx,cp,delka:cil||W.delka+fr.reduce((a,u)=>a+(u.v?300:u.t.split(' ').length*12+(u.s?SAL[u.s.replace('!','')]:0)),0)});
const rana=(t,smer=0)=>{if(nez>0)return 0;nez=1.5;nar++;kom=0;nas=1;ziv--;v=max(5.5,v*.62);st.trest=2.4;hv-=1.6;Z.dun(null,1.2);Z.prask(null,.9);H.vibr([60,30,90]);H.vin(.8);const p=prk.filter(x=>x.visible);if(p.length){const q=p[R()*p.length|0];q.visible=false;for(let i=0;i<4;i++)triska(wc(E.G(.9),.9,-.7+E.G(.5),V()),V(E.G(4)-sin(o.a)*v*.5,2+R()*2,E.G(4)-cos(o.a)*v*.5),.8)}E.prach(E.cm(0,-.1,-1.2,V()),6,.5,.45);H.stav(stav());if(ziv<=0)rozpad();else H.rekni(t,2);return 1};
const rozpad=()=>{mod='rozpad';tm=0;for(let i=0;i<9;i++)triska(wc(E.G(.9),.6+R()*.4,-.6+E.G(.9),V()),V(E.G(5)-sin(o.a)*v*.7,2+R()*3,E.G(5)-cos(o.a)*v*.7));for(const p of prk)p.visible=false};
const vykol=()=>{mod='vykol';tm=0;Z.dun(null,1.4);Z.hrom(.4);st.trest=3;H.vibr([90,40,140]);nar++;ziv--;kom=0;nas=1;const p=prk.find(x=>x.visible);if(p)p.visible=false;H.stav(stav())};
const zpet=()=>{/* back on the rails */tip=0;poh=0;hv=houp=0;let_=null;na=0;nez=2.5;v=6.5;if(ziv<=0){if(D.den){konec(0);return}ziv=3;bou++;const c=CP.filter(c=>c.s<=s+1).at(-1);s=max(2.5,(c?c.s:0)+2);for(const p of prk)p.visible=true;for(const e of VE)if(e.s>s)e.on=0;for(const c of OB)if(c.s>s-1)c.h=0;kg=max(0,min(kg,cpk));cp=s;H.clona(null);H.rekni('Vozík je zase pohromadě. Jede se dál.',2.5)}else{const q=seg(s);s=max(2.5,q.sal&&q.mez?q.s0-6:s-4);for(const c of OB)if(c.s>s&&c.s<s+14)c.h=1;H.clona(null);H.rekni('Zpátky na kolejích. V zatáčce se <b>vyklánějte dovnitř</b>.',3)}mod='jede';H.stav(stav())};
const konec=ok=>{if(konv)return;mod='konec';konv={ok,...stav()};H.konec(konv)};
const seber=e=>{e.on=1;e.l=.22;kom++;const n=min(5,1+(kom/9|0));if(n>nas){nas=n;H.nas(n);Z.tn(660+n*110,990+n*160,.05,.25,'triangle')}if(e.t){kry++;kg+=10*nas;H.zisk('+'+10*nas+' kg',1);Z.nalez();H.vibr(20)}else{kg+=nas;const f=523*2**([0,2,4,7,9,12,14,16,19][kom%9]/12);Z.tn(f,f*1.003,.05,.22,'triangle',.5);Z.tn(f*2,f*2,.018,.3,'sine',.6)}H.stav(stav())};
/* view and cart from the state */
const oko={y:1.40,z:.34};
E.zaves=dt=>{W.poza(s,o);const lt=let_?let_.y:0;if(let_)o.y=let_.y;else o.y+=houp;const c=cos(o.a),q=sin(o.a),kl=min(1,v/9)*(let_?0:1),ch=E.calm?0:1;
 const rl=o.b-tis*tip*.46-(mod==='vykol'?tis*sst(0,.8,tm)*1.15:0)+sin(E.t*17)*.006*kl,pt=(let_?atan(let_.g)*.8:atan(o.g))+hv*-.012+sin(E.t*23)*.003*kl;
 voz.position.set(o.x,o.y+.165+sin(E.t*61)*.0022*kl,o.z);voz.rotation.set(pt,o.a,rl,'YXZ');const px=tis*tip*.12;voz.position.x+=c*px;voz.position.z-=q*px;voz.position.y+=tip*.10;voz.updateMatrixWorld(true);
 W.poza(s+min(7,2.5+v*.33),o2);const za=E.uh(o2.a-o.a),dy=clamp((o2.y-o.y)/max(2.5,2.5+v*.33),-.5,.4);svet=lerp(svet,za,1-exp(-dt*6));pre=lerp(pre,dy,1-exp(-dt*5));
 const n=E.cam.aspect<.75?0:E.cam.aspect<1.2?.5:1,nd=clamp(pt-atan(pre)*.86,0,.5);vst=lerp(vst,nd,1-exp(-dt*7));{const q=seg(s);vyh=lerp(vyh,q&&q.n0==='dobyvka'&&o.k>.05?1:0,1-exp(-dt*2.5))}const ey=lerp(oko.y,.96,dr)+vst*.95-houp*.3+.014*sin(E.t*31)*kl*ch*.35,ex=na*.40;
 E.cam.position.set(ex,ey,oko.z-.10*dr).applyMatrix4(voz.matrixWorld);E.cam.rotation.set(-.085+(let_&&!let_.p?-.10*sin(PI*clamp((s-let_.a)/let_.L,0,1)):0)+atan(pre)*.86+vst*.42-.05*dr+(mod==='rozpad'?-.3*sst(0,.7,tm):0),o.a+svet*lerp(.44,.62,n)+vyh*.22*n-na*.03,-na*.13*ch+svet*.12*ch+rl*(.55+.45*sst(.3,1,tip)),'YXZ');
 P1.pos.set(o.x,o.y,o.z);P1.yaw=o.a;P1.pit=pre;st.hak=st.hak||V();st.hak.set(-.46,1.085,-1.11).applyMatrix4(voz.matrixWorld);
 pak.rotation.x=lerp(-.30,.34,brz);per.rotation.set(sin(E.t*5)*.02*kl-.05,PI+sin(E.t*.7)*.25+svet*.8,-na*.18)};
per.position.set(.25,.80,-.93);per.scale.setScalar(.62);
E.RU.l=h=>{const x=lerp(-.27,-.30,E.cam.aspect<.75?0:1);wc(x,.835,-.985,ma);wd(1,0,.10,mb);wc(x-.10,.55,-.15,mc);E.grip(h,ma,mb,mc,.2)};
E.RU.p=h=>{pak.updateMatrixWorld(true);ma.set(0,.62,0).applyMatrix4(pak.matrixWorld);mb.set(0,1,0).transformDirection(pak.matrixWorld);wc(.52,.62,.42,mc);E.grip(h,ma,mb,mc,.15)};
/* what will come and what to do */
const rada=()=>{let a='',t='';const od=D.den?lerp(1.5,.85,1-exp(-s/1500)):D.nap||1.4,q=seg(s);if(mod!=='jede')return H.sip('','');
 if(tip>.12){a=tis>0?'v':'p';t='Vyklonit!';H.sip(a,t,1);H.puls('brz',1);return}
 const c=OB.find(c=>!c.b&&c.t!=='P'&&!c.h&&c.s>s-.2);const d=c?(c.s-s)/max(4,v):9;
 if(let_)return H.sip('','');
 if(c&&d<od){if(c.t==='T'){a=dr>.5?'':'d';t='Skrčit'}else{a=na*c.x<-.25?'':c.x>0?'v':'p';t=c.x>0?'Vlevo':'Vpravo'}}
 H.puls('krc',a==='d');
 /* a bend that is too fast even when leaning in */
 let br=0;for(let i=1;i<26&&!br;i+=2){W.poza(s+i,o2);const k=abs(o2.k);if(k<.02)continue;const vm=sqrt(G*(.50+.40+abs(o2.b)*1.2)/k);if(v>vm+.3&&v*v-vm*vm>2*4.2*max(0,i-2))br=1}
 if(q&&q.mez||SEGmez())br=0;H.puls('brz',br);
 if(!a){for(const i of[max(3,v*.55),max(5,v*.95)]){W.poza(s+i,o2);if(abs(o2.k)>.03&&abs(zatez(s+i,v,0))>.36&&na*-sign(o2.k)<.3){a=o2.k>0?'v':'p';t=br?'Brzdit a vyklonit':'Vyklonit';break}}if(!a&&br){t='Brzdit!'}}
 H.sip(a,t,0)};
const SEGmez=()=>{for(const q of W.SEG)if(q.mez&&q.mez[0]>s&&q.mez[0]-s<30)return q;return null};
/* ---- one step ---- */
const tick=dt0=>{let dt=dt0;tm+=dt;cas+=mod==='jede'?dt:0;
 zpom+=((let_&&!E.calm?.42:1)-zpom)*(1-exp(-dt*9));dt*=zpom;nez=max(0,nez-dt0);
 if(mod==='jede'||mod==='ceka'){na+=(clamp(I.n,-1,1)-na)*(1-exp(-dt0*8.5));dr+=((I.skr?1:0)-dr)*(1-exp(-dt0*12));brz+=((I.brz?1:0)-brz)*(1-exp(-dt0*10))}
 if(mod==='jede'){const q=seg(s);W.poza(s,o);const k=o.k,zb=SEGmez();if(D.den)ry=1+.6*(1-exp(-s/1700));
  if(!let_){let a=-G*o.g*.92*ry-.04-.0017*v*v-TK(q)*v*v*abs(k)-brz*7.2*(v>4?1:0);{const vm=9.2*ry;if(v<vm)a+=(vm-v)*1.1*(1-brz)};if(zb&&brz<.4&&v<12.5)a+=(12.8-v)*2.2;if(cil&&cil-s<60&&v>13)a-=2;v=clamp(v+a*dt,2.5,24);
   /* tipping over in a bend */const z=v*v*k/G-o.b*1.25+na*.45*min(1,v/6);if(abs(z)>.60&&nez<.6){tis=z>0?1:-1;tip+=(abs(z)-.58)*1.75*dt}else tip=max(0,tip-dt*1.5);if(tip>.05){smd+=dt;if(R()<dt*60)E.jiskry(wc(tis*.29,.10,R()<.5?-.66:.34,V()),3,.9);H.vin(tip*.55)}else if(smd>.55){H.zisk('Po dvou kolech +5 kg');kg+=5;Z.dobre();smd=0;hv-=1.2;Z.dun(null,.5);st.trest=max(st.trest,.8);H.stav(stav())}else smd=0;
   if(tip>=1){vykol();return}
   /* off the end of the broken bridge */if(q.mez&&s>=q.mez[0]&&s<q.mez[1]-.6){if(v<7.6){mod='pad';tm=0;poh=0;W.poza(s,o);let_={y:o.y,g:-.2,vy:.6,p:1};Z.uf();return}const y0=W.poza(q.mez[0],{}).y,y1=W.poza(q.mez[1],{}).y,L=q.mez[1]-q.mez[0],t=L/v;let_={a:q.mez[0],L,y0,y1,h:min(1.5,G*t*t/8),y:y0,g:.2,t:0};Z.nz('bandpass',700,.20,.9,.7,1700);H.rekni('',0);H.vibr(15);tip=0}}
  s+=v*dt;vmx=max(vmx,v);
  if(let_){let_.t+=dt;const u=(s-let_.a)/let_.L;if(u>=1){W.poza(s,o);let_=null;hv=-3.2;st.trest=1.9;Z.dun(null,1);Z.ham(.7);Z.kamen(.5);H.vibr([40,20,40]);for(const x of[-.29,.29])E.jiskry(wc(x,.1,-.2,V()),12,1.3);E.prach(wc(0,.1,-.6,V()),4,.6,.35);H.zisk('Skok! +10 kg');kg+=10;H.stav(stav())}else{let_.y=lerp(let_.y0,let_.y1,u)+let_.h*4*u*(1-u);let_.g=(let_.y1-let_.y0)/let_.L+let_.h*4*(1-2*u)/let_.L}}
  hv+=(-houp*190-hv*13)*dt;houp=clamp(houp+hv*dt,-.09,.09);
  /* rail joints and noise of the wheels */
  if((cl-=v*dt)<0&&!let_){cl=3;hv-=.10+v*.012;Z.nz('bandpass',1500,.05+v*.006,.035,3);Z.nz('bandpass',1300,.04+v*.005,.03,3,1300,.5,null,min(.3,1/v));st.trest=max(st.trest,.06+v*.012)}
  if(R()<dt*v*(brz>.4?7:.7)&&!let_)E.jiskry(wc((R()<.5?-1:1)*.29,.10,R()<.5?-.66:.34,V()),brz>.4?3:1,.6);
  /* what we meet */
  for(const c of OB){if(c.h||s<c.s-(c.b?26:.15))continue;if(c.b){if(c.t==='C'&&s<c.s-13)continue;c.h=1;if(c.t==='N'){slet(c.s+16);Z.nz('highpass',4200,.05,.9);for(let i=0;i<9;i++)Z.tn(5200+R()*1500,4300,.008,.05,'sine',.6,null,.2+R()*1.1)}else zaval=max(zaval,1.5);continue}
   c.h=1;if(nez>1)continue;if(c.t==='P'){c.m&&(c.m.visible=false);c.m=vem('P2');umisti(c);for(let i=0;i<9;i++)triska(wc(E.G(1.2),.5+R()*.9,-1.1,V()),V(E.G(5)-sin(o.a)*v*(.5+R()*.8),1+R()*3,E.G(5)-cos(o.a)*v*(.5+R()*.8)),.7+R()*.5);Z.prask(null,1.1);Z.dun(null,.7);st.trest=1.5;v*=.93;hv-=1;H.vibr(40);H.zisk('+3 kg');kg+=3;H.stav(stav());E.prach(E.cm(0,0,-1.5,V()),4,.5,.4);continue}
   if(let_)continue;const ok=c.t==='T'?dr>.42:na*c.x<-.14;if(ok){Z.nz('bandpass',480,.20,.25,.7,1400);kom+=1;continue}
   if(rana(c.t==='T'?'Nízký trám. <b>Skrčit se!</b>':'Těsně vedle. <b>Vyklonit se na druhou stranu!</b>')&&c.t!=='S'&&c.m){E.jiskry(E.cm(0,.1,-.7,V()),4,.6)}if(mod!=='jede')return}
  for(const e of VE){if(e.on||e.s>s+1.0)continue;if(e.s<s-1.2){e.on=2;continue}const d=abs(na-e.x*.92);if(d<(e.x?.62:.55)||e.t&&d<.75)seber(e);else if(e.s<s-.2)e.on=2}
  const c=CP.filter(c=>c.s<=s).at(-1);if(c&&c.s>cp){cp=c.s;cpk=kg}
  if(q.jm&&q!==ozn){ozn=q;misto=q.jm;H.rekni(`<b>${q.jm}</b>`,2.2);if(q.n0==='dobyvka')H.rekni('<b>Velká dobývka.</b> Brzdit a vyklonit doleva!',3);if(q.mez)H.rekni(`<b>${q.jm}.</b> Teď nebrzdit, skáče se!`,2.6)}
  if(q.n0==='kolo'&&!q.zh&&s>q.s0+17.5){q.zh=1;zhas=5.2;Z.nz('highpass',2600,.30,1.2,.5,4200);Z.nz('lowpass',700,.35,.8);H.rekni('Voda zhasla lucernu!',2.6);for(let i=0;i<40;i++){const w=wc(E.G(1.6),1.2+R()*1.2,-1.6-R()*1.6,V());E.emit(w.x,w.y,w.z,E.G(2),-2-R()*2,E.G(2),.02,.05,.5,[1,1.2,1.35],.55,0,9.8,{st:1})}}
  if(vy){const d=vy.q.s0-s;if(d<34){H.vyb(vy.u.v,abs(na)>.12?sign(na):0,d);if(d<9)zvol(na<-.12?-1:na>.12?1:rn()<.5?-1:1)}}
  if(!vy)pokladej();if(cil){const z=cil-s;ven.visible=z<100;if(z<75)U.uB.value=sst(75,12,z);st.hemi=.13+sst(30,0,z)*1.2;if(ven.visible)U.uDay.value.set(ven.position.x,ven.position.y,ven.position.z);if(z<3.4){konec(1)}}
  else st.hemi=.13;
  W.uklid(s);while(VE.length&&VE[0].s<s-40)VE.shift();while(OB.length&&OB[0].s<s-60&&!OB[0].m)OB.shift()}
 else if(mod==='konec'){v*=exp(-dt*.6);if(konv.ok){s=min(W.delka-.6,s+v*dt)}}
 else if(mod==='vykol'){v*=exp(-dt*2.4);s+=v*dt;if(R()<dt*70)E.jiskry(wc(tis*.4,.3,-.4,V()),4,1.1);if(tm>.65)H.clona('','');if(tm>1.25)zpet()}
 else if(mod==='rozpad'){v*=exp(-dt*3);s+=v*dt;if(tm>.8)H.clona(D.den?'':'Vozík se rozsypal','');if(tm>(D.den?1.2:2.1))zpet()}
 else if(mod==='pad'){let_.vy-=G*dt;let_.y+=let_.vy*dt;let_.g=-.5*min(1,tm*2);s+=v*.8*dt;if(tm>.55)H.clona('','');if(tm>1.3){let_=null;ziv--;nar++;H.stav(stav());zpet();if(mod==='jede')H.rekni('Před skokem <b>nebrzdit</b>.',3)}}
 else if(mod==='ceka'){v=0}
 if(zaval>0){zaval-=dt;st.hukot=.16;if(R()<dt*7){const f=W.poza(s+7+R()*12,{}),x=(R()<.5?-1:1)*(.75+R()*.5),p=W.bod(f,x,2.3);E.bloky.spawn(p,V(E.G(.8),-1.5,E.G(.8)),.12+R()*.26,f.y+.03);E.prach(p,2,.8,.4)}if(R()<dt*2.2)Z.kamen(.6)}else if(st.hukot)st.hukot=max(0,st.hukot-dt*.2);
 if(zhas>0){zhas-=dt;st.lampa=max(.10,st.lampa-dt*4);if(zhas<=0){Z.chyt();E.jiskry(st.hak.clone().setY(st.hak.y-.2),6,.4)}}else st.lampa=min(1,st.lampa+dt*2.2);
 {const q=seg(s),c=q.sal&&q.s1-s>7?SVE[q.n0]:1;sv+=(c-sv)*(1-exp(-dt*(c<sv?4.5:1.8)));st.lampyK=sv;st.sila=2.3+(sv-1)*.55}
 kulisy(dt);rada();
 const k=min(1,v/20);st.fov=lerp(st.fov||0,(let_?6:0)+k*k*13,1-exp(-dt0*3));st.rozm=E.calm?0:sst(10,23,v)*.85*(mod==='jede'?1:.5);
 const j=mod==='ceka'||mod==='stop'?0:let_?.15:1;Z.loop('vozik','bandpass',240+v*34,(.06+v*.016)*j,.7,.8+v*.05);Z.loop('kola','lowpass',150+v*10,(.10+v*.014)*j,.5,.7);Z.loop('vitr','bandpass',380+v*30,v*v*.00045,.7,1);Z.loop('brzda','bandpass',2350+v*40,brz>.3&&v>4&&j?.05+v*.004:tip>.05?.10:0,7,.9)};
let zaval=0,sv=1,ry=1,zhas=0;const SVE={jezero:2.3,hut:1.15,kolo:1.9,krystaly:2.1,propast:2.1,dobyvka:2.7,vyh:1.4};
const mt=new T.Matrix4,mq=new T.Quaternion,me=new T.Euler;
const umisti=c=>{const f=W.poza(c.s,{}),m=c.m;m.position.set(f.x,f.y,f.z);m.rotation.set(0,f.a+(c.x>0&&(c.t==='T')?PI:0),0);if(c.t==='O'){m.scale.x=c.x}if(c.t==='S'){const p=W.bod(f,c.x*.62,0);m.position.copy(p);m.rotation.y=f.a+c.x;c.fl=p.y}if(c.t==='K'){c.b0=W.bod(f,0,0);c.a0=f.a}return f};
const kulisy=dt=>{
 for(const c of OB){if(c.b)continue;const vid=c.s>s-4&&c.s<s+52;if(vid&&!c.m){c.m=vem(c.t==='T'?(c.x?'T0':'T1'):c.t==='P'&&c.h?'P2':c.t);c.m.scale.set(1,1,1);umisti(c);c.u=0}else if(!vid&&c.m){c.m.visible=false;c.m=null}if(!c.m)continue;const d=c.s-s;
  if(c.t==='K'){const t=clamp(d,-1,60)/max(5,v),a=.62*cos(t*2.5)*c.x*(t>2.4?-1:1),f=2.55;const p=c.b0;c.m.rotation.set(0,c.a0,a,'YXZ');c.m.position.set(p.x+cos(c.a0)*sin(a)*f*.62,p.y+3.55-cos(a)*f,p.z-sin(c.a0)*sin(a)*f*.62)}
  if(c.t==='S'){const t=d/max(5,v);if(t<1.75&&!c.u){c.u=.001;Z.kamen(.8);Z.prask(null,.5);E.prach(V(c.m.position.x,c.fl+2.2,c.m.position.z),4,.6,.5)}if(c.u&&c.u<9){c.u+=dt;const y=max(0,2.7-4.9*c.u*c.u);c.m.position.y=c.fl+y;if(y<=0){c.u=9;Z.dun(null,.8);st.trest=max(st.trest,.8);E.prach(V(c.m.position.x,c.fl+.3,c.m.position.z),6,.7,.5)}}else if(!c.u)c.m.position.y=c.fl+2.7}
  /* red signal lamp */if(!c.h&&d>0){const q=W.poza(c.s,o2),x=c.t==='T'?0:c.x*.55,y=c.t==='T'?1.42:c.t==='S'?1.0:1.62;const p=W.bod(q,x,y,.22),b=.75+.25*sin(E.t*9);W.zar(p.x,p.y,p.z,.42*b,[1.5,.16,.05]);if(c.t==='T')for(const x of[-.75,.75]){const p=W.bod(q,x,1.42,.2);W.zar(p.x,p.y,p.z,.26*b,[1.5,.16,.05])}}}
 for(const e of TRI)if(e.m.visible){e.t-=dt;if(e.t<0){e.m.visible=false;continue}e.v.y-=G*dt;e.m.position.addScaledVector(e.v,dt);e.m.rotation.x+=e.w.x*dt;e.m.rotation.y+=e.w.y*dt;e.m.rotation.z+=e.w.z*dt;if(e.m.position.y<e.fl){e.m.position.y=e.fl;e.v.set(e.v.x*.4,-e.v.y*.25,e.v.z*.4);e.w.multiplyScalar(.3)}}
 let n=0,kn=0;for(const g of KRY)g.visible=false;for(const e of VE){if(e.on===2||e.on===1&&(e.l-=dt)<0)continue;if(e.s<s-2||e.s>s+44)continue;const f=W.poza(e.on===1?max(e.s,s+1.15):e.s,o2),p=W.bod(f,e.x*.60,e.h+.03*sin(E.t*2.2+e.f));if(e.on===1){const k=1-e.l/.22;wc(0,.62,-.80,ma);p.lerp(ma,k*k*(3-2*k))}
  if(e.t){if(kn<KRY.length){const g=KRY[kn++];g.visible=true;g.position.copy(p);g.position.y-=.06;g.rotation.y=E.t*1.4;W.zar(p.x,p.y+.03,p.z,.55,[.75,.45,1.5],e.f/7);W.zar(p.x,p.y,p.z,.9,[.28,.12,.6])}continue}
  if(n<NC){me.set(e.f,E.t*1.7+e.f,e.f*2);mq.setFromEuler(me);const z=.60*(e.on?1-.6*(1-e.l/.22):1);mt.compose(p,mq,ma.set(z,z,z));cin.setMatrixAt(n++,mt);if(!e.on&&e.s-s<30)W.zar(p.x,p.y,p.z,.26,[1.35,1.0,.62],(e.f/7)%.99)}}cin.count=n;cin.instanceMatrix.needsUpdate=true;
 {const l=NET.l;let m=0;for(let i=l.length-1;i>=0;i--){const b=l[i];b.s-=b.v*dt;if(b.s<s-3){l.splice(i,1);continue}if(b.s>W.delka)continue;const f=W.poza(b.s,o2),p=W.bod(f,b.x+sin(E.t*b.f+b.a)*.35,b.y+sin(E.t*b.f*1.7+b.a)*.2);NET.iP.array.set([p.x,p.y,p.z,b.a],m*4);NET.iV.array[m*2]=f.a+PI+sin(E.t*b.f+b.a)*.4;m++}NET.g.instanceCount=m;NET.iP.needsUpdate=NET.iV.needsUpdate=true}
 W.okno(s,dt);W.poUpdate()};
/* the player who never makes a mistake; for trying the tracks */
const robot=(chyb=0)=>{const q=seg(s);let n=0;I.skr=I.brz=0;const c=OB.find(c=>!c.b&&c.t!=='P'&&!c.h&&!c.z&&c.s>s-.2),d=c?(c.s-s)/max(4,v):9;if(chyb){if(c&&c.y===undefined){c.y=1;if(R()<chyb)c.z=1}if(q.z===undefined)q.z=R()<chyb*1.6}W.poza(s+v*.30,o2);const k=o2.k;if(abs(k)>.015&&!q.z)n=-sign(k)*clamp(abs(zatez(s+v*.3,v,0))*2.2,0,1);if(c&&d<.8){if(c.t==='T')I.skr=1;else n=-c.x}else if(abs(n)<.3){const e=VE.find(e=>!e.on&&e.s>s+.6);if(e&&e.s-s<v*.6)n=e.x*.95;else n=0}if(tip>.1)n=-tis;for(let i=1;i<30;i+=1.5){W.poza(s+i,o2);const a=abs(o2.k);if(a<.02)continue;const vm=sqrt(G*(.80+abs(o2.b)*1.2)/a);if(v>vm&&v*v-vm*vm>2*5*max(0,i-3))I.brz=1}if(SEGmez()||q.z)I.brz=0;I.n=n};
return{I,voz,oko,per,pak,prk,nastup,tick,stav,robot,jed(){mod='jede';v=4.5;Z.uf()},stoj(){mod='stop'},get mod(){return mod},set mod(x){mod=x},get s(){return s},set s(x){s=x},get v(){return v},set v(x){v=x},get na(){return na},get tip(){return tip},get let(){return let_},get OB(){return OB},get VE(){return VE},get kolk(){return kolk},get D(){return D},get cil(){return cil},vykol,rana,pokladej,zvol,get vy(){return vy},CP,seg,kulisy}};
