/* Bazilika Panny Marie Bolestné v Bohosudově s ambitem.
   Tvary podle fotografií, rozměry podle leteckého snímku a laserového měření. */
import * as T from '../vendor/three.module.min.js';
const PL=0,TILE=1,CU=2,ST=3,GL=4,OLD=5,SLATE=6;
const V=(x,y,z)=>new T.Vector3(x,y,z),cyl=(a,b,h,s=16,o=false)=>new T.CylinderGeometry(a,b,h,s,1,o),lathe=(p,s=16)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),s);
const tris=(l)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(l.flat(2),3));g.computeVertexNormals();return g};
const quad=(a,b,c,d)=>[[a,b,c],[a,c,d]];
/* make every triangle face away from the vertical axis */
const outw=t=>t.map(([a,b,c])=>{const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const d=nx*(a[0]+b[0]+c[0])+nz*(a[2]+b[2]+c[2]);return(Math.abs(d)<1e-6?ny:d)<0?[a,c,b]:[a,b,c]});
/* upright prism over a polygon [x,z] and a roof that narrows to a smaller copy of it */
const prism=(p,y0,y1)=>{const t=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];t.push(...quad([a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y0,b[1]]))}for(let i=1;i<n-1;i++)t.push([[p[0][0],y1,p[0][1]],[p[i+1][0],y1,p[i+1][1]],[p[i][0],y1,p[i][1]]]);return tris(outw(t))};
const taper=(p,k0,y0,k1,y1)=>{const t=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];t.push(...quad([a[0]*k0,y0,a[1]*k0],[a[0]*k1,y1,a[1]*k1],[b[0]*k1,y1,b[1]*k1],[b[0]*k0,y0,b[1]*k0]))}return tris(outw(t))};
const archShape=(w,h)=>{const s=new T.Shape,r=w/2;s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,Math.PI,0,true);s.lineTo(r,0);s.closePath();return s};
const ext=(s,d,seg=10)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:seg});g.translate(0,0,-d/2);return g};
const segShape=(w,h,b)=>{const s=new T.Shape,r=w/2;s.moveTo(-r,0);s.lineTo(-r,h-b);s.quadraticCurveTo(0,h+b*.9,r,h-b);s.lineTo(r,0);s.closePath();return s};
export function buildBasilica(Parts,H,place){
const wh='#ece7da',st='#8c7d69',sd='#6d6153',dk='#1d252c',gold='#d8a62e',cu='#50655a',cd='#39493f',rf='#5e534c',tile='#b85c3a',nb='#38352f',old='#cfc8b6';
const OX=3989.5,OZ=5352,AX=.108,gy=H(4009,5353);
{const P=new Parts;
 /* a window on a wall that faces (nx,nz); arched, with a stone frame */
 const win=(x,y,z,ry,w,h,o={})=>{const s=Math.sin(ry),c=Math.cos(ry),p=(d,yy)=>[x+s*d,y+yy,z+c*d];const f=o.f??.24;const sh=o.seg?segShape:archShape;P.kind(ST).add(ext(o.seg?sh(w+f*2,h+f*1.6,.45):sh(w+f*2,h+f),.22),o.fc||st,...p(.02,-f*.5),0,ry);P.kind(GL).add(ext(o.seg?sh(w,h,.35):sh(w,h),.24),dk,...p(.05,0),0,ry);P.kind(ST).add(new T.BoxGeometry(w+f*2+.35,.24,.5),o.fc||st,...p(.1,-f*.5-.05),0,ry);
  if(o.hood){P.add(ext(segShape(w+1.3,.62,.30),.55),sd,...p(.2,h+f+.10),0,ry)}
  if(o.bal){P.add(new T.BoxGeometry(w+.3,.2,.34),'#a89a83',...p(.22,1.0),0,ry);for(let i=0;i<6;i++){const u=(i+.5)/6*w-w/2;P.add(cyl(.075,.11,.9,6),'#b3a690',x+s*.2+c*u,y+.5,z+c*.2-s*u)}for(let i=0;i<9;i++)P.kind(PL).add(new T.BoxGeometry(w*.96,.09,.12),'#4c443a',...p(.17,1.3+i*(h-1.9)/8),.5,ry)}};
 const cornice=(x,z,w,d,y,k=1)=>{P.kind(ST).box(w+.5*k,.42,d+.5*k,sd,x,y+.21,z).box(w+1.0*k,.34,d+1.0*k,st,x,y+.59,z).box(w+1.6*k,.30,d+1.6*k,sd,x,y+.91,z)};
 /* ---- towers ---- */
 for(const s of[-1,1]){const x=4.1,z=s*8.75,W=7.5;P.kind(PL).box(W+.7,4.2,W+.7,'#d9d1bf',x,-.7,z).box(W,24.5,W,wh,x,12.5,z).box(W-.5,8,W-.5,wh,x,28.6,z);
  P.kind(ST).box(W+1,.3,W+1,sd,x,1.5,z);
  for(const [i,j] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=W/2-.62;P.kind(PL).box(1.45,19.2,1.45,'#f1ede2',x+i*q,11.2,z+j*q);P.kind(ST).box(1.62,1.0,1.62,st,x+i*q,20.9,z+j*q).box(1.75,.28,1.75,sd,x+i*q,21.5,z+j*q).box(1.6,.5,1.6,st,x+i*q,1.9,z+j*q);
   const q2=(W-.5)/2-.52;P.kind(PL).box(1.2,5.2,1.2,'#f1ede2',x+i*q2,28,z+j*q2);P.kind(ST).box(1.34,.75,1.34,st,x+i*q2,30.75,z+j*q2).box(1.3,.35,1.3,st,x+i*q2,25.5,z+j*q2)}
  P.kind(ST).box(W+.5,.62,W+.5,st,x,21.95,z);cornice(x,z,W+.1,W+.1,23.7);P.kind(ST).box(W-.1,.42,W-.1,st,x,31.35,z);cornice(x,z,W-.4,W-.4,31.7,.85);
  for(const [ry,nx,nz] of[[-Math.PI/2,-1,0],[Math.PI/2,1,0],[0,0,1],[Math.PI,0,-1]]){const inn=nz===-s;win(x+nx*(W-.5)/2,26.2,z+nz*(W-.5)/2,ry,2.05,3.9,{bal:1,f:.32,fc:'#9b8c77'});if(nx!==1&&!inn){win(x+nx*W/2,16.2,z+nz*W/2,ry,1.55,3.3,{seg:1,hood:1});win(x+nx*W/2,8.0,z+nz*W/2,ry,1.45,2.9,{seg:1})}
   if(s===1&&nx===-1){P.kind(ST).add(new T.TorusGeometry(.72,.09,6,22),'#39322a',x-(W-.5)/2-.55,31.9,z,0,Math.PI/2);for(let k=0;k<3;k++)P.add(new T.BoxGeometry(.06,1.4,.07),'#39322a',x-(W-.5)/2-.55,31.9,z,k*1.047)}}
  /* copper: flared skirt, big onion, open lantern, little onion */
  const y=32.75,sq=[[-1,-1],[1,-1],[1,1],[-1,1]].map(p=>[p[0]*3.75,p[1]*3.75]);const sk=taper(sq,1.06,y,.70,y+.95);P.kind(CU).raw((sk.translate(x,0,z),sk),cu);
  P.add(lathe([[2.9,.35],[3.0,.8],[3.22,1.35],[3.42,1.95],[3.44,2.45],[3.25,3.0],[2.75,3.55],[2.05,4.0],[1.5,4.4],[1.28,4.85],[1.42,5.0],[1.42,5.2],[0,5.2]],28),cu,x,y,z);
  for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8,c=Math.cos(a),q=Math.sin(a);P.tube([[2.98,.7],[3.45,2.1],[3.28,3.0],[2.1,4.0],[1.32,4.8]].map(([r,h])=>[x+c*r,y+h,z+q*r]),.055,cd,10,5);P.box(.24,2.1,.24,cd,x+c*1.12,y+6.2,z+q*1.12,0,-a);P.add(new T.TorusGeometry(.32,.07,5,8,Math.PI),cd,x+Math.cos(a+Math.PI/8)*1.1,y+6.95,z+Math.sin(a+Math.PI/8)*1.1,0,-a-Math.PI/8+Math.PI/2)}
  P.add(cyl(.5,.5,2.2,8),'#141a18',x,y+6.2,z).add(cyl(1.42,1.42,.5,16),cd,x,y+5.35,z).add(cyl(1.5,1.28,.42,16),cu,x,y+7.45,z);
  P.add(lathe([[1.45,7.6],[1.0,7.85],[1.02,8.15],[1.22,8.65],[1.22,8.95],[1.0,9.4],[.6,9.85],[.34,10.3],[.24,11.0],[.16,11.7],[0,11.75]],20),cu,x,y,z);P.kind(PL).add(new T.SphereGeometry(.42,14,10),gold,x,y+12.05,z).box(.08,1.9,.08,gold,x,y+13.3,z).box(.08,.08,1.1,gold,x,y+13.5,z).box(.08,.08,.7,gold,x,y+13.1,z);for(const q of[-1,1])P.rod([x,y+13.1,z-.32*q],[x,y+13.9,z+.32*q],.025,gold,4)}
 /* ---- west front between the towers ---- */
 P.kind(PL).box(2.2,25,10.4,wh,1.15,12.5,0);P.kind(ST).box(2.5,.62,10.4,st,1.0,21.95,0);cornice(1.2,0,2.1,9.4,23.7);
 for(const z of[-4.5,-3.1,3.1,4.5]){P.kind(PL).box(.5,19.2,1.05,'#f1ede2',-.05,11.2,z);P.kind(ST).box(.66,1.0,1.2,st,-.08,20.9,z).box(.74,.28,1.3,sd,-.1,21.5,z).box(.62,.5,1.15,st,-.08,1.9,z)}
 {const a=[-.35,24.9,-5.6],b=[-.35,24.9,5.6],c=[-.35,29.5,0],a2=[2.2,24.9,-5.6],b2=[2.2,24.9,5.6],c2=[2.2,29.5,0];P.kind(PL).raw(tris([[a,b,c],[b2,a2,c2]]),'#f2eee4');P.kind(SLATE).raw(tris([...quad(b,b2,c2,c),...quad(a2,a,c,c2)]),rf);
  const L=Math.hypot(5.9,4.75),q=Math.atan2(4.75,5.9);for(const s of[-1,1]){P.kind(ST).box(.95,.42,L,st,-.45,27.15,s*2.85,s*q).box(1.25,.24,L+.3,sd,-.5,27.5,s*2.85,s*q)}
  /* cartouche with IHS */
  P.kind(ST).add(cyl(.98,.98,.3,8),'#40362b',-.5,26.55,0,Math.PI/8,0,Math.PI/2,[.72,1,1]).box(.3,.5,1.0,'#40362b',-.5,27.35,0);P.kind(PL);for(const [z,w] of[[-.42,.07],[-.12,.07],[.16,.07]])P.box(.06,.55,w,gold,-.7,26.55,z);P.box(.06,.07,.3,gold,-.7,26.55,.02);for(const [y,z] of[[.24,.42],[0,.42],[-.24,.42]])P.box(.06,.07,.26,gold,-.7,26.55+y,z);P.box(.06,.26,.07,gold,-.7,26.68,.32).box(.06,.26,.07,gold,-.7,26.43,.52);
  P.kind(ST).box(1.0,.5,1.25,sd,.1,29.7,0).box(.8,1.5,.95,st,.1,30.6,0).box(1.05,.25,1.2,sd,.1,31.4,0).add(cyl(.12,.42,.6,8),st,.1,31.8,0);P.kind(PL).box(.07,1.2,.07,gold,.1,32.6,0).box(.07,.07,.75,gold,.1,32.75,0);
  for(const s of[-1,1]){P.kind(ST).box(.9,.7,.9,sd,.2,25.2,s*4.55).add(cyl(.22,.46,1.35,9),st,.2,26.2,s*4.55).add(new T.SphereGeometry(.21,9,7),st,.2,27.1,s*4.55).rod([.2,26.5,s*4.4],[-.1,26.9,s*3.95],.09,st,5)}}
 win(0,14.6,0,-Math.PI/2,2.3,4.9,{hood:1,f:.36});
 /* portal */
 P.kind(ST).box(.7,.5,5.4,sd,-.35,.3,0);for(const s of[-1,1])P.add(cyl(.30,.34,4.7,12),st,-.55,2.9,s*2.05).box(.75,.4,.8,sd,-.5,5.4,s*2.05);P.box(.9,.55,5.4,st,-.45,5.9,0).add(ext(segShape(5.2,1.25,.7),.8),sd,-.45,6.2,0,0,Math.PI/2);P.add(ext(archShape(2.7,4.7),.3),'#a3937c',-.05,.5,0,0,Math.PI/2);P.kind(PL).add(ext(archShape(2.2,4.3),.34),'#4a2f1d',-.1,.5,0,0,Math.PI/2);for(const s of[-1,1])win(0,8.8,s*0,-Math.PI/2,1.6,2.4,{f:.2});
 /* ---- nave ---- */
 const X0=7.6,X1=43,HW=7.9,EV=19.9,RI=27.9;P.kind(PL).box(X1-X0,EV,HW*2,wh,(X0+X1)/2,EV/2,0).box(X1-X0,3,HW*2,wh,(X0+X1)/2,-1.5,0);for(const s of[-1,1]){P.box(X1-X0,.55,.35,'#f4f0e6',(X0+X1)/2,19.0,s*(HW+.12));P.kind(ST).box(X1-X0,.32,.7,'#b9ad99',(X0+X1)/2,19.55,s*(HW+.2));P.kind(PL)}
 const e=8.75;P.kind(SLATE).raw(tris([...quad([X0,EV-.1,e],[X1,EV-.1,e],[X1,RI,0],[X0,RI,0]),...quad([X1,EV-.1,-e],[X0,EV-.1,-e],[X0,RI,0],[X1,RI,0]),[[X0,EV,-e],[X0,EV,e],[X0,RI,0]]]),rf);
 const ap=[];for(let i=0;i<=5;i++){const a=-Math.PI/2+i*Math.PI/5;ap.push([X1+Math.cos(a)*HW,Math.sin(a)*HW,a])}
 for(let i=0;i<5;i++){const a=ap[i],b=ap[i+1],k=e/HW,q=p=>[X1+(p[0]-X1)*k,p[1]*k];P.kind(PL).raw(tris(quad([a[0],-3,a[1]],[a[0],EV,a[1]],[b[0],EV,b[1]],[b[0],-3,b[1]])),wh);const A=q(a),B=q(b);P.kind(SLATE).raw(tris([[[A[0],EV-.1,A[1]],[X1,RI,0],[B[0],EV-.1,B[1]]]]),rf);const m=(a[2]+b[2])/2,r=HW*Math.cos(Math.PI/10);if(i&&i<4)win(X1+Math.cos(m)*r,12.6,Math.sin(m)*r,Math.PI/2-m,1.9,4.9,{fc:'#d8d0bf'});P.kind(PL).box(.9,EV,.9,'#f3efe5',a[0],EV/2,a[1],0,-a[2])}
 for(const s of[-1,1])for(let i=0;i<3;i++){P.kind(SLATE).add(cyl(.45,.45,.9,3),rf,14+i*9,23.6,s*4.5,0,s*.3,0)}
 /* bays: big half-round windows, slanted buttresses above the aisles */
 const AW=12.3,AE=10.7,AT=13.7;for(const s of[-1,1]){const r=s>0?0:Math.PI;
  P.kind(PL).box(29.6,AE+3,AW-HW,wh,X0+14.8,AE/2-1.5,s*(AW+HW)/2);P.kind(ST).box(30,.34,.75,'#b9ad99',X0+14.9,AE-.15,s*(AW+.12));P.kind(CU);{const a=[X0,AE,s*(AW+.5)],b=[X0+30,AE,s*(AW+.5)],c=[X0+30,AT,s*HW],d=[X0,AT,s*HW];P.raw(tris(s>0?quad(a,b,c,d):quad(b,a,d,c)),'#5a5d54')}P.kind(PL).raw(tris(s>0?[[[X0+29.6,AE,AW],[X0+29.6,AE,HW],[X0+29.6,AT,HW]]]:[[[X0+29.6,AE,-HW],[X0+29.6,AE,-AW],[X0+29.6,AT,-HW]]]),wh);
  for(let b=0;b<4;b++){const x=11.6+b*7.15;
   {const w=5.0,h=3.7,arc=(ww,hh)=>{const q=new T.Shape;q.moveTo(-ww/2,0);q.lineTo(-ww/2,hh*.38);q.bezierCurveTo(-ww/2,hh*1.12,ww/2,hh*1.12,ww/2,hh*.38);q.lineTo(ww/2,0);q.closePath();return q};P.kind(ST).add(ext(arc(w+.7,h+.5),.24,14),'#cbbfaa',x,14.35,s*(HW+.02),0,r);P.kind(GL).add(ext(arc(w,h),.28,14),dk,x,14.55,s*(HW+.05),0,r);P.kind(PL);for(const u of[-.9,.9])P.box(.16,h*.95,.1,'#d9d2c2',x+u,14.55+h*.47,s*(HW+.22))}
   win(x,4.0,s*AW,r,1.6,4.0,{fc:'#d3cab8'});P.kind(PL).box(.9,AE,.4,'#f4f0e6',x+3.57,AE/2,s*(AW+.1))}
  for(let b=0;b<5;b++){const x=8.05+b*7.15,t=1.25;const q=[[HW,AE],[HW,18.6],[HW+.6,18.6],[AW+.35,12.5],[AW+.35,AE]],f=k=>q.map(p=>[x+k*t/2,p[1],s*p[0]]);const A=f(-1),B=f(1),F=l=>[[l[0],l[1],l[2]],[l[0],l[2],l[3]],[l[0],l[3],l[4]]];P.kind(PL).raw(tris([...F(s>0?A:[...A].reverse()),...F(s>0?[...B].reverse():B)].map(z=>z)),'#efeade');const g=tris(s>0?[...quad(A[2],A[3],B[3],B[2]),...quad(A[3],A[4],B[4],B[3])]:[...quad(B[2],B[3],A[3],A[2]),...quad(B[3],B[4],A[4],A[3])]);P.raw(g,'#efeade');
   const L=Math.hypot(AW-.25-HW,6.1)+.4,an=Math.atan2(6.1,AW-.25-HW);P.kind(CU).box(t+.5,.22,L,'#5b4a3e',x,15.65,s*((HW+.6+AW+.35)/2),s*an);P.kind(PL).box(t+.35,1.9,1.1,'#efeade',x,AE+.9,s*(AW+.1));P.kind(ST).box(t+.7,.25,1.4,'#a79a86',x,AE+1.95,s*(AW+.1))}
  win(40.3,13.6,s*HW,r,1.8,4.6,{fc:'#cbbfaa'});P.kind(PL).box(.9,EV,.4,'#f4f0e6',37.9,EV/2,s*(HW+.1))}
 /* little bell turret on the ridge */
 P.kind(CU).box(2.0,1.3,2.0,'#4a443e',38.5,27.9,0).add(cyl(.72,.86,3.0,8),'#2f2c28',38.5,29.9,0).add(cyl(1.05,1.05,.22,8),'#413b34',38.5,31.4,0).add(lathe([[.98,0],[.8,.15],[.86,.45],[1.08,.95],[1.0,1.4],[.6,1.95],[.25,2.4],[.12,3.2],[0,3.9]],16),'#4a4a42',38.5,31.5,0);P.kind(PL).add(new T.SphereGeometry(.2,9,7),gold,38.5,35.3,0).box(.05,.9,.05,gold,38.5,35.9,0).box(.05,.05,.5,gold,38.5,36,0);
 place(P,OX,gy,OZ,-AX)}
/* ---- oval cloister ---- */
{const P=new Parts,CX=4013.7,CZ=5355.9,A=42.9,B=33.6,HWd=3.3,N=112,E=7.4,RG=10.5,by=gy;const at=(t,o,y)=>{const x=Math.cos(t)*A,z=Math.sin(t)*B,nx=Math.cos(t)*B,nz=Math.sin(t)*A,l=Math.hypot(nx,nz);return[x+nx/l*o,y,z+nz/l*o]};const nrm=t=>Math.atan2(Math.cos(t)*B,Math.sin(t)*A);
 const strip=(o0,y0,o1,y1)=>{const l=[];for(let i=0;i<N;i++){const a=i/N*6.28319,b=(i+1)/N*6.28319;l.push(...quad(at(a,o0,y0),at(a,o1,y1),at(b,o1,y1),at(b,o0,y0)))}return tris(l)};
 P.kind(OLD).raw(strip(HWd,-4,HWd,E),'#d8d4c8');P.kind(PL).raw(strip(-HWd,E-.4,-HWd,-3),'#e8e2d2');P.kind(TILE).raw(strip(HWd+.55,E-.05,0,RG),tile).raw(strip(0,RG,-HWd-.55,E-.45),tile);P.kind(PL).raw(strip(HWd,E-.55,HWd+.35,E-.1),'#e9e4d6').raw(strip(HWd+.35,E-.1,HWd+.55,E-.05),'#8a7d6a').raw(strip(-HWd-.5,E-.45,-HWd,E-.6),'#e9e4d6');
 for(let i=0;i<56;i++){const t=(i+.5)/56*6.28319,p=at(t,HWd+.04,0),r=nrm(t);P.kind(PL).box(3.3,2.5,.12,'#e4e0d5',p[0],5.2,p[2],0,r).box(3.3,2.6,.12,'#e4e0d5',p[0],1.9,p[2],0,r).box(.55,E+3,.2,'#dedacd',...[at(i/56*6.28319,HWd+.06,0)].map(q=>[q[0],E/2-1.6,q[2]])[0],0,nrm(i/56*6.28319));if(i%5===2)P.kind(GL).box(.8,1.1,.2,dk,p[0],3.6,p[2],0,r);const q=at(t,-HWd-.02,0);P.kind(ST).add(ext(archShape(2.75,4.3),.16),'#cfc5b1',q[0],.7,q[2],0,r+Math.PI);P.kind(GL).add(ext(archShape(2.25,3.9),.22),dk,q[0],.8,q[2],0,r+Math.PI)}
 for(let i=0;i<112;i++){const p=at(i/112*6.28319,0,RG+.05);P.kind(TILE).box(2.5,.2,.32,'#a54f30',p[0],p[1],p[2],0,nrm(i/112*6.28319))}
 const loc=(px,py)=>[3945.5+px*150/1100-CX,5285+py*150/1100-CZ];
 /* small wings with plain hipped roofs */
 for(const [px,py,w,d] of[[410,250,5.5,5],[640,275,5.5,5],[205,358,7,6.5],[826,440,6,6],[800,672,6,6],[592,795,7.5,7],[352,770,9,7.5]]){const [x,z]=loc(px,py),t=Math.atan2(z/B,x/A),r=nrm(t);P.kind(OLD).box(w,E+4,d+2,old,x-Math.sin(r)*1,E/2-2,z-Math.cos(r)*1,0,r);const a=w/2+.5,b=d/2+1.5,h=3.0,R=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[0,h,b-a*.9],[0,h,-b]];const g=tris([[R[0],R[1],R[4]],[R[1],R[2],R[5]],[R[1],R[5],R[4]],[R[3],R[0],R[4]],[R[3],R[4],R[5]]]);P.kind(TILE).add(g,tile,x-Math.sin(r)*1,E,z-Math.cos(r)*1,0,r);P.kind(GL).box(.9,1.3,.2,dk,x+Math.sin(r)*(d/2+.02),4,z+Math.cos(r)*(d/2+.02),0,r)}
 /* octagonal chapels */
 const s=5.0,c=2.35,oct=[[-s+c,s],[s-c,s],[s,s-c],[s,-s+c],[s-c,-s],[-s+c,-s],[-s,-s+c],[-s,s-c]];
 for(const [px,py] of[[300,262],[537,230],[762,318],[143,480],[872,560],[240,722],[712,770]]){const [x,z]=loc(px,py),t=Math.atan2(z/B,x/A),r=nrm(t),cr=Math.cos(r),sr=Math.sin(r),K=(X,Z)=>[x+X*cr+Z*sr,z-X*sr+Z*cr];P.kind(OLD).add(prism(oct,-4,9.3),old,x,0,z,0,r);P.kind(PL).add(taper(oct,1.0,8.9,1.06,9.35),'#ddd6c5',x,0,z,0,r).add(taper(oct,1.06,9.35,1.09,9.55),'#7d705e',x,0,z,0,r).add(taper(oct,1.02,-4,1.02,1.0),'#a89f8d',x,0,z,0,r);P.kind(TILE).add(taper(oct,1.11,9.5,.27,13.0),tile,x,0,z,0,r);
  for(const [X,Z] of oct){const q=K(X*.985,Z*.985);P.kind(OLD).box(.75,8,.75,'#d9d2c0',q[0],4.6,q[1],0,r+Math.atan2(X,Z))}
  for(const k of[0,1,3]){const a=r+k*Math.PI/2,q=[x+Math.sin(a)*(s+.03),z+Math.cos(a)*(s+.03)];if(k){P.kind(ST).add(ext(archShape(2.7,2.6),.14),'#c4baa6',q[0],4.6,q[1],0,a);P.kind(GL).add(ext(archShape(2.3,2.35),.2),dk,q[0],4.7,q[1],0,a)}else{P.kind(OLD).box(4.0,1.5,.10,'#bda56a',q[0],7.6,q[1],0,a);P.kind(PL).add(ext(archShape(3.2,2.0),.16),'#d8d0be',q[0],4.6,q[1],0,a);P.kind(OLD).add(ext(archShape(2.6,1.65),.2),'#c5bda9',q[0],4.75,q[1],0,a).box(4.2,3.1,.10,'#c9c1ae',q[0],2.2,q[1],0,a)}}
  P.kind(PL).add(cyl(1.62,1.72,.4,20),'#d3cbb9',x,12.85,z).add(cyl(1.42,1.5,2.9,20),'#e9e4d8',x,14.3,z).add(cyl(1.68,1.46,.38,20),'#d9d2c2',x,15.75,z);for(let k=0;k<4;k++){const a=r+k*Math.PI/2+Math.PI/4;P.kind(PL).add(new T.TorusGeometry(.48,.09,6,16),'#cfc7b6',x+Math.sin(a)*1.45,14.5,z+Math.cos(a)*1.45,0,a,0,[.85,1.1,1]);P.kind(GL).add(cyl(.42,.42,.2,14),k%2?dk:'#4a4a46',x+Math.sin(a)*1.40,14.5,z+Math.cos(a)*1.40,Math.PI/2,0,-a)}
  P.kind(CU).add(lathe([[1.72,0],[1.5,.16],[1.55,.4],[1.72,.85],[1.66,1.25],[1.3,1.7],[.7,2.05],[.26,2.35],[.15,2.9],[.12,3.5],[0,3.5]],22),nb,x,15.9,z);for(let k=0;k<8;k++){const a=k*Math.PI/4;P.tube([[1.52,.3],[1.74,.9],[1.3,1.72],[.3,2.33]].map(([q,h])=>[x+Math.cos(a)*q,15.9+h,z+Math.sin(a)*q]),.035,'#24221e',7,4)}P.kind(PL).add(new T.SphereGeometry(.33,12,9),gold,x,19.6,z).box(.05,1.1,.05,gold,x,20.4,z);for(let k=0;k<4;k++)P.add(new T.BoxGeometry(.05,.62,.05),gold,x,20.7,z,0,r,k*Math.PI/4)}
 /* gate south of the west chapel */
 {const t=Math.PI-.34,p=at(t,HWd+.1,0),r=nrm(t);P.kind(PL).box(5.6,E+3.6,.5,'#ebe8e0',p[0],E/2-1.6,p[2],0,r);P.kind(ST).add(ext(archShape(3.5,4.5),.7),'#d9d4c8',p[0],-1.2,p[2],0,r);P.kind(GL).add(ext(archShape(2.8,4.1),.8),'#17140f',p[0],-1.2,p[2],0,r);P.kind(PL).add(ext(archShape(1.0,1.6),.62),'#b9b2a2',p[0],4.6,p[2],0,r)}
 /* round holy-stairs pavilion in the yard */
 {const [x,z]=loc(562,697);P.kind(PL).add(cyl(3.7,3.8,7,12),'#e4decf',x,1.2,z);P.kind(ST).add(cyl(4.05,3.8,.35,12),st,x,4.75,z);P.kind(TILE).add(cyl(1.0,4.35,3.0,12),'#94493a',x,6.4,z);P.kind(PL).add(cyl(.8,.9,1.2,8),'#e4decf',x,8.3,z);P.kind(CU).add(lathe([[1.1,0],[.95,.2],[1.05,.6],[.5,1.2],[.1,1.8],[0,2.4]],12),nb,x,8.9,z);for(let k=0;k<6;k++){const a=k*1.047;P.kind(GL).add(ext(archShape(1.0,2.1),.2),dk,x+Math.sin(a)*3.65,1.8,z+Math.cos(a)*3.65,0,a)}}
 place(P,CX,by,CZ);
 /* former Jesuit college next door: four wings around a yard */
 {const J=new Parts,c=[4007.5,5432.5],y=H(...c),w=11.5,hx=26,hz=25.3,EH=11.2,red='#b0503c';for(const [x,z,L,r] of[[0,-hz+w/2,hx*2,0],[0,hz-w/2,hx*2,0],[-hx+w/2,0,hz*2,Math.PI/2],[hx-w/2,0,hz*2,Math.PI/2]]){J.kind(PL).box(L,EH+4,w,'#eadfc4',x,EH/2-2,z,0,r).box(L+.4,.5,w+.5,'#d9cba8',x,EH-.2,z,0,r);const a=L/2+.5,b=w/2+.6,rd=4.6,cx=a-b,v=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-cx,rd,0],[cx,rd,0]];J.kind(TILE).add(tris([...quad(v[0],v[1],v[5],v[4]),...quad(v[2],v[3],v[4],v[5]),[v[1],v[2],v[5]],[v[3],v[0],v[4]]]),red,x,EH,z,0,r);const n=Math.round(L/4);for(let i=0;i<n;i++)for(const s of[-1,1])for(const wy of[2.2,5.6,8.8]){const u=(i+.5)/n*L-L/2,q=s*(w/2+.03);J.kind(ST).box(1.6,2.2,.12,'#f3ecd8',x+(r?q:u),wy,z+(r?u:q),0,r);J.kind(GL).box(1.15,1.75,.2,dk,x+(r?q:u),wy,z+(r?u:q),0,r)}}place(J,c[0],y,c[1],-.03)}
 /* tall wooden cross on the green in front */
 const C=new Parts,wx=3941,wz=5341;C.box(.42,9,.42,'#a5713d',0,4.2,0).box(.3,.42,4.2,'#8f8674',0,6.7,0,0,.5).box(3.6,.35,3.6,'#77736b',0,.1,0);place(C,wx,H(wx,wz),wz)}
}
