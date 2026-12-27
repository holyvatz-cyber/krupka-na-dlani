/* Sedačková lanovka Bohosudov – Komáří vížka */
import {T,Parts,clamp,lerp} from './krajina.js?v=10';
import {seated,LOOKS} from './lide.js?v=10';
export function createLift(w){
const {H,line,scene:S,std,Q}=w,{x0,z0,ux,uz,rx,rz,len:LEN}=line,sh=!!Q.shadow;
const G=1.55,HANG=2.95; /* half of the rope gauge, rope above the seat */
const gl=s=>H(x0+ux*s,z0+uz*s),at=(s,o=0)=>[x0+ux*s+rx*o,z0+uz*s+rz*o],yaw=Math.atan2(ux,uz);
/* pylon positions read from the aerial picture */
const ps=[-6,20.7,50.5,103,260,322,399.5,612,631,688,739,790,922,1058,1156,1216,1272,1341,1499.5,1568,1631,1682,1835,1992.5,2017,2134,2245.5,2297,2323,2339.5,LEN+6],n=ps.length;
const gmax=(s,r=3)=>Math.max(gl(s-r),gl(s),gl(s+r));
const yL=gl(8)+3.7,yU=gl(LEN-8)+3.7,py=ps.map((s,i)=>i===0?yL:i===n-1?yU:gl(s)+(i<2||i>n-3?4.3:i<3||i>n-4?5.6:8.4)),sag=l=>l*l/8200;
const cabIn=(s,Y)=>{let i=0;while(i<n-2&&s>ps[i+1])i++;const l=ps[i+1]-ps[i],t=clamp((s-ps[i])/l,0,1);return lerp(Y[i],Y[i+1],t)-sag(l)*4*t*(1-t)};
const need=s=>{const e=Math.min(s,LEN-s);return e<18?3.4:lerp(3.7,6.6,clamp((e-18)/55,0,1))};
for(let k=0;k<160;k++){for(let i=0;i<n-1;i++){const l=ps[i+1]-ps[i],m=Math.max(3,l/6|0);for(let j=1;j<m;j++){const t=j/m,s=lerp(ps[i],ps[i+1],t),d=gl(s)+need(s)-cabIn(s,py);if(d>0){const a=1-t,b=t,q=a*a+b*b;if(i>0)py[i]+=d*a/q*.55;if(i+1<n-1)py[i+1]+=d*b/q*.55}}}
 /* rope must press down on a support, small hold-downs allowed */
 for(let i=1;i<n-1;i++){const t=(ps[i]-ps[i-1])/(ps[i+1]-ps[i-1]),m=lerp(py[i-1],py[i+1],t)-.4;if(py[i]<m&&py[i]-gl(ps[i])<13)py[i]+=(m-py[i])*.3}}
const cable=s=>cabIn(s,py);
const lane=(s,side)=>[x0+ux*s+rx*G*side,cable(s),z0+uz*s+rz*G*side];
const steel=std({vertexColors:true,roughness:.52,metalness:.35},{key:'steel'}),paint=std({vertexColors:true,roughness:.6,metalness:.05},{key:'paint'});
const put=(P,m,cast=1)=>{const o=new T.Mesh(P.geo(),m);o.castShadow=cast&&sh;o.receiveShadow=sh;S.add(o);return o};
/* lattice pylons */
for(let i=1;i<n-1;i++){const s=ps[i],[x,z]=at(s),g=gl(s),top=py[i]-.75,h=top-g,P=new Parts,c='#c9cfce',dk='#3a4143';
 const wd=t=>lerp(.42,h>9?.95:.75,Math.pow(1-t,1.7)),R=.045,lv=Math.max(3,Math.round(h/1.55));const pt=(k,a,b)=>{const q=wd(k/lv);return[a*q,h*k/lv,b*q*.8]};
 for(const [a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(let k=0;k<lv;k++)P.rod(pt(k,a,b),pt(k+1,a,b),R,c,4);P.box(.5,.9,.5,'#a7a294',a*wd(0),-.1,b*wd(0)*.8)}
 for(let k=0;k<lv;k++)for(const [a,b,a2,b2] of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){P.rod(pt(k+1,a,b),pt(k+1,a2,b2),.022,c,4);P.rod(pt(k,a,b),pt(k+1,a2,b2),.02,c,4);if(k<2||Q.hi)P.rod(pt(k,a2,b2),pt(k+1,a,b),.02,c,4)}
 for(let k=0;k<h/.34;k++)P.box(.36,.025,.03,c,.0,k*.34+.4,wd(k*.34/h)*.8+.10);
 for(const zz of[-.24,.24]){P.rod([-G-.75,h,zz],[G+.75,h,zz],.05,c,4);P.rod([-G-.75,h+.34,zz],[G+.75,h+.34,zz],.04,c,4);for(let k=0;k<8;k++){const a=-G-.75+k*(2*G+1.5)/8;P.rod([a,h+(k&1?.34:0),zz],[a+(2*G+1.5)/8,h+(k&1?0:.34),zz],.02,c,4)}}
 P.box(2*G+1.4,.03,.42,'#8d9492',0,h+.38,0);
 if(i%3!==1){const t=1.65;for(const zz of[-.2,.2]){P.rod([-.45,h+.35,zz],[G*.95,h+.35+t,zz*.3],.04,c,4);P.rod([.8,h+.35,zz],[G*.95,h+.35+t,zz*.3],.035,c,4);P.rod([-.45,h+.35,zz],[-1.4,h+.35+t*.62,zz*.3],.03,c,4)}P.rod([-1.5,h+.35+t*.60,0],[G*.98,h+.35+t,0],.035,c,4)}
 for(const sd of[-1,1]){const X=sd*G;P.box(.10,.16,2.3,dk,X,h+.52,0);for(const zz of[-.92,-.31,.31,.92]){const wy=h+.62;P.add(new T.CylinderGeometry(.155,.155,.09,14),'#23282a',X,wy-.03,zz,0,0,Math.PI/2);P.add(new T.CylinderGeometry(.07,.07,.13,8),'#c0a24a',X,wy-.03,zz,0,0,Math.PI/2)}P.box(.12,.36,.3,c,X,h+.28,0)}
 P.box(.42,.28,.02,'#f2efe4',0,2.3,wd(2.3/h)*.8+.13);
 const o=put(P,steel);o.position.set(x,g,z);o.rotation.y=yaw}
/* ropes */
for(const sd of[1,-1]){const p=[],m=n*14;for(let i=0;i<n-1;i++)for(let k=0;k<14;k++)p.push(new T.Vector3(...lane(lerp(ps[i],ps[i+1],k/14),sd)));p.push(new T.Vector3(...lane(ps[n-1],sd)));
 const P=[],I=[],N=[];const rs=6;p.forEach((q,i)=>{const d=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize(),r=new T.Vector3(rx,0,rz),u=r.clone().cross(d);for(let k=0;k<rs;k++){const a=k/rs*6.283,v=r.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a));P.push(q.x+v.x*.016,q.y+v.y*.016,q.z+v.z*.016);N.push(v.x,v.y,v.z);if(i<p.length-1){const A=i*rs+k,B=i*rs+(k+1)%rs;I.push(A,B,A+rs,B,B+rs,A+rs)}}});const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const o=new T.Mesh(g,std({color:'#33393b',roughness:.45,metalness:.7,side:T.DoubleSide}));S.add(o)}
/* chair, looks along +z (sideways to the travel), x runs along the rope */
const chair=(P,fine)=>{const c='#dfe3e2',wd=['#b9803f','#c48b48','#ad7538'],sg=fine?18:8,rs=fine?9:5,gr='#1e4d3c';
 for(const s of[-1,1]){const x=s*.60;P.tube([[x,.36,-.40],[x,.20,-.24],[x,-.01,-.20],[x,-.03,.24],[x,-.16,.36],[x,-.46,.30],[x,-.50,.20]],.017,c,sg,rs);P.tube([[x,.72,-.34],[x,.45,-.29],[x,.10,-.235]],.016,c,sg>>1,rs);P.tube([[x,.27,-.27],[x,.285,-.02],[x,.26,.22],[x,.10,.29],[x,-.03,.25]],.016,c,sg,rs)}
 for(const s of[-1,1])P.tube([[s*.30,-.03,-.05],[s*.31,-.02,-.30],[s*.28,.45,-.42],[s*.20,1.25,-.44],[s*.06,1.55,-.40]],.019,c,sg,rs);
 P.tube([[0,1.50,-.41],[0,1.95,-.40],[0,2.35,-.34],[0,2.62,-.14],[0,2.80,-.02],[0,HANG-.06,0]],.027,c,sg+4,rs+1);P.box(.34,.10,.09,'#4b5355',0,HANG-.02,0).box(.10,.16,.14,'#2d3335',0,HANG-.03,0);
 for(let i=0;i<6;i++)P.box(1.16,.022,.058,wd[i%3],0,.004,-.17+i*.073);for(let i=0;i<4;i++)P.box(1.16,.062,.020,wd[(i+1)%3],0,.20+i*.115,-.262-i*.022,-.18);
 P.box(1.08,.018,.05,'#9aa1a0',0,-.505,.17).box(1.08,.018,.05,'#9aa1a0',0,-.50,.25).box(1.08,.018,.05,'#9aa1a0',0,-.49,.33);
 /* curved green roof with white edge */
 const g=new T.BufferGeometry,p=[],ix=[],nx=fine?28:8,nz=fine?10:4;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz;p.push(u*.78,1.66+.17*Math.sin(v*2.6+.25)-.05*u*u+(fine?.007*Math.cos(i*3.14159):0),-.58+v*1.12)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2,a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const f=g.toNonIndexed();f.computeVertexNormals();P.raw(f,gr);
 for(const s of[-1,1])P.tube([[s*.785,1.70,-.58],[s*.785,1.79,-.2],[s*.785,1.78,.2],[s*.785,1.70,.54]],.013,'#e8ebe8',10,5);P.tube([[-.785,1.66,.545],[0,1.71,.545],[.785,1.66,.545]],.012,'#e8ebe8',8,5);
 for(const s of[-1,1])P.rod([s*.19,1.28,-.44],[s*.5,1.74,.1],.011,c,5)};
const mkI=(f,k)=>{const P=new Parts;f(P);const o=new T.InstancedMesh(P.geo(),paint,k);o.frustumCulled=false;o.castShadow=sh;o.receiveShadow=sh;S.add(o);return o};
const NC=58,kinds=[P=>chair(P,0),...[[0,1],[2,3],[4,5]].map(([a,b])=>P=>{chair(P,0);seated(P,-.29,LOOKS[a]);seated(P,.29,{...LOOKS[b],k:b===3?.82:.97})}),P=>{chair(P,0);seated(P,.27,LOOKS[1])}];
const sets=kinds.map(k=>mkI(k,NC));
const ownP=new Parts;chair(ownP,1);ownP.box(1.0,.03,.02,'#cfd4d3',0,.30,.24);const own=put(ownP,paint);const legs=new Parts;seated(legs,-.28,{legsOnly:1,jk:'#2f6fa8',pt:'#33435c',shoe:'#7a4a26'});for(const s of[-1,1])legs.add(new T.SphereGeometry(.045,10,8),'#d9a583',-.28+s*.13,.185,.27,0,0,0,[1,.7,1.35]).add(new T.CapsuleGeometry(.047,.2,4,9),'#2f6fa8',-.28+s*.19,.235,.10,Math.PI/2-.35,0,-s*.25);const ownL=put(legs,paint);own.visible=ownL.visible=false;own.frustumCulled=ownL.frustumCulled=false;
/* stations: open halls with a wooden ceiling and a bull wheel */
const wheels=[];const hall=(s,dir,big)=>{const [x,z]=at(s),y=cable(dir>0?8:LEN-8)-3.52,P=new Parts,L=big?26:20,Wd=10.5,wl='#e9e3d4',wood='#a8703c',c0=dir>0?-L:0;const o=new T.Group;const mid=c0+L/2;
 P.box(Wd,5,L,'#a39d92',0,-2.52,mid).box(Wd,.12,L+2.4,'#8f8c86',0,-.02,mid);for(const sx of[-1,1]){P.box(.35,6.6,L,wl,sx*Wd/2,3.3,mid);for(let k=0;k<4;k++)P.box(.12,1.5,2.4,'#2c3942',sx*(Wd/2+.12),3.6,mid-L/2+3+k*(L-6)/3).box(.14,1.7,.14,'#f3f0e6',sx*(Wd/2+.13),3.6,mid-L/2+3+k*(L-6)/3);P.box(.10,.02,L,'#e2b32e',sx*2.95,.085,mid)}
 P.box(Wd,6.6,.35,wl,0,3.3,dir>0?c0:c0+L);const f=dir>0?c0+L:c0;for(const sx of[-1,1])P.box(1.55,6.6,.35,wl,sx*(Wd/2-.75),3.3,f);P.box(Wd,.9,.4,'#7a4a2c',0,6.15,f);
 for(let k=0;k<14;k++)P.box(Wd/14-.03,.09,L,k%2?wood:'#9b6433',-Wd/2+(k+.5)*Wd/14,6.35,mid);for(let k=0;k<6;k++)P.box(Wd,.3,.2,'#7b4c26',0,6.2,c0+1.5+k*(L-3)/5);
 {const g=new T.BufferGeometry,a=Wd/2+.8,b0=c0-.9,b1=c0+L+.9,q=[[-a,6.4,b0],[0,9.0,b0],[a,6.4,b0],[-a,6.4,b1],[0,9.0,b1],[a,6.4,b1]],t=[0,1,4,0,4,3,1,2,5,1,5,4,0,2,1,3,4,5],p=[];for(const i of t)p.push(...q[i]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();P.kind(1).raw(g,'#a14a38').kind(0)}
 for(const sx of[-1,1]){P.rod([sx*G,3.86,f],[sx*G,3.86,c0+(dir>0?6:L-6)],.05,'#30383a',4);P.box(.5,1.05,.5,'#d9a520',sx*3.4,.6,f-dir*1.2)}P.box(1.6,1.5,1.1,'#2f6f94',Wd/2-1.2,.8,mid).box(.9,2,.5,'#7a4a2c',-Wd/2+.8,1.1,mid+2);
 const h=new T.Mesh(P.geo(),w.stone);h.castShadow=h.receiveShadow=sh;o.add(h);const Wp=new Parts;Wp.add(new T.TorusGeometry(G,.10,8,40),'#8c2f28',0,0,0,Math.PI/2).add(new T.CylinderGeometry(.24,.24,.5,14),'#3a4143');for(let k=0;k<6;k++){const a=k*1.0472;Wp.rod([Math.cos(a)*.2,0,Math.sin(a)*.2],[Math.cos(a)*G,0,Math.sin(a)*G],.045,'#8c2f28',5)}const bw=new T.Mesh(Wp.geo(),steel);bw.position.set(0,0,dir>0?c0+6:c0+L-6);o.add(bw);wheels.push(bw);
 o.position.set(x,y,z);o.rotation.y=yaw;S.add(o);bw.position.y=3.52;return o};
hall(15,1,0);hall(LEN-7,-1,1);
const NL=8,span=LEN-2*NL;/* chairs run between the wheels */
w.setNoGrass((x,z)=>{const s=(x-x0)*ux+(z-z0)*uz,o=Math.abs((x-x0)*rx+(z-z0)*rz);return o<6.5&&(s<16||s>LEN-8)});
const m4=new T.Matrix4,qq=new T.Quaternion,q2=new T.Quaternion,up=new T.Vector3(0,1,0),ax=new T.Vector3(1,0,0),one=new T.Vector3(1,1,1),pv=new T.Vector3;
const yawS=sd=>Math.atan2(rx*sd,rz*sd);const kindOf=i=>{const r=(i*7919)%13;return r<6?0:r<8?1:r<10?2:r<11?3:4};
const place=(base,skip,t)=>{const gap=2*span/NC,cp=w.camera.position,cnt=[0,0,0,0,0];for(let i=0;i<NC;i++){if(skip&&!i)continue;let p=((base+i*gap)%(2*span)+2*span)%(2*span);const u=p<span,s=NL+(u?p:2*span-p),sd=u?1:-1,[x,y,z]=lane(s,sd);qq.setFromAxisAngle(up,yawS(sd));q2.setFromAxisAngle(ax,Math.sin(t*1.3+i*2)*.012);qq.multiply(q2);m4.compose(pv.set(x,y-HANG,z),qq,one);const d=pv.distanceTo(cp);if(d>1500)continue;const k=d>260?0:kindOf(i);sets[k].setMatrixAt(cnt[k]++,m4)}sets.forEach((s,k)=>{s.count=cnt[k];s.visible=cnt[k]>0;s.instanceMatrix.needsUpdate=true});const a=base/G;wheels.forEach((q,i)=>q.rotation.y=i?a:a)};
return{LEN,span,NL,HANG,G,lane,cable,gl,at,ps,py,own,ownL,place,yawS,yaw}}
