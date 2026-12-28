/* Hora, která se láme tam, kam kopnete.
   Skála je pole vzdáleností po 20 cm (kladné = kámen, záporné = vzduch) rozdělené na kostky. Kostka se uloží,
   až když do ní zasáhne výlom, a po každém výlomu se znovu vypočítá její povrch i světlo.
   Souřadnice jako ve Výpravě: x doprava, y nahoru, do hory se jde k -z. */
const {sin,cos,PI,abs,max,min,hypot,floor,ceil,sqrt,exp,pow}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const nahoda=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

export const hora=(E,zrno,jiskreni)=>{const {T,V,S}=E,h=.2,C=16,NX=24,NY=12,NZ=24,X0=-38.4,Y0=-28.8,Z0=-70.4,Q=.7,K=127/Q,L=C+4;
const CH=new Array(NX*NY*NZ).fill(null),ME=new Map,G=new T.Group;S.add(G);
const pevne=(i,j,k)=>i<3||j<3||k<3||i>NX*C-4||j>NY*C-4;
const get=(i,j,k)=>{if(i<0||j<0||k<0||i>=NX*C||j>=NY*C||k>=NZ*C)return 127;const c=CH[(i>>4)+NX*((j>>4)+NY*(k>>4))];return c?c[(i&15)|(j&15)<<4|(k&15)<<8]:127};
/* distance from the wall in metres, minus = in the air */
const fs=(x,y,z)=>{x=(x-X0)/h;y=(y-Y0)/h;z=(z-Z0)/h;const i=floor(x),j=floor(y),k=floor(z);x-=i;y-=j;z-=k;const a=get(i,j,k)*(1-x)+get(i+1,j,k)*x,b=get(i,j+1,k)*(1-x)+get(i+1,j+1,k)*x,c=get(i,j,k+1)*(1-x)+get(i+1,j,k+1)*x,d=get(i,j+1,k+1)*(1-x)+get(i+1,j+1,k+1)*x;return((a*(1-y)+b*y)*(1-z)+(c*(1-y)+d*y)*z)/K};
const grad=(x,y,z,o,e=.12)=>o.set(fs(x+e,y,z)-fs(x-e,y,z),fs(x,y+e,z)-fs(x,y-e,z),fs(x,y,z+e)-fs(x,y,z-e)).normalize();
/* how far it is to the wall; -1 = farther than m */
const paprsek=(ox,oy,oz,dx,dy,dz,m)=>{let t=0,p=0;while(t<m){const f=fs(ox+dx*t,oy+dy*t,oz+dz*t);if(f>0){let a=p,b=t;for(let i=0;i<5;i++){const c=(a+b)/2;fs(ox+dx*c,oy+dy*c,oz+dz*c)>0?b=c:a=c}return b}p=t;t+=max(.05,-f*.75)}return-1};

/* ---------- noises ---------- */
const NT=32,nab=new Float32Array(NT**3),r0=nahoda(911*zrno+5),mr=new Float32Array(32768);for(let i=0;i<32768;i++)mr[i]=r0();
{/* broken planes: every bit of rock belongs to one face of a random slant */const F=8,W=NT/F,p=[];for(let i=0;i<F**3;i++){const a=r0()*6.283,u=r0()*2-1,q=sqrt(1-u*u);p.push([r0(),r0(),r0(),cos(a)*q,u,sin(a)*q,r0()-.5])}
 for(let k=0;k<NT;k++)for(let j=0;j<NT;j++)for(let i=0;i<NT;i++){let b=99,v=0;const ci=i/W,cj=j/W,ck=k/W;for(let c=-1;c<2;c++)for(let d=-1;d<2;d++)for(let e=-1;e<2;e++){const a=floor(ci)+c,f=floor(cj)+d,g=floor(ck)+e,q=p[(a+F)%F+F*((f+F)%F+F*((g+F)%F))],x=ci-a-q[0],y=cj-f-q[1],z=ck-g-q[2],m=x*x+y*y+z*z;if(m<b){b=m;v=(x*q[3]+y*q[4]+z*q[5])*.75+q[6]*.55}}nab[i+NT*(j+NT*k)]=v}}
const sum=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);x-=i;y-=j;z-=k;x*=x*(3-2*x);y*=y*(3-2*y);z*=z*(3-2*z);const m=(a,b,c)=>mr[(a&31)|(b&31)<<5|(c&31)<<10];return lerp(lerp(lerp(m(i,j,k),m(i+1,j,k),x),lerp(m(i,j+1,k),m(i+1,j+1,k),x),y),lerp(lerp(m(i,j,k+1),m(i+1,j,k+1),x),lerp(m(i,j+1,k+1),m(i+1,j+1,k+1),x),y),z)};

/* ---------- what is in the mountain ---------- */
const zula=(x,y,z)=>sst(-8.5,-11.5,y+(sum(x*.07,3,z*.07)-.5)*5);
const nr=(x,y,z)=>{const l=hypot(x,y,z);return[x/l,y/l,z/l]};
const ZI=[{n:nr(.10,.97,-.22),p:[0,1.15,-9],th:.19,s:3,w:0},{n:nr(.80,.42,.30),p:[-9,-3,-20],th:.20,s:11,w:.1},{n:nr(-.75,.55,-.25),p:[10,-3,-24],th:.20,s:17,w:.15},{n:nr(.2,.93,.25),p:[0,-10,-34],th:.26,s:23,w:.55},{n:nr(-.35,.80,-.40),p:[-8,-14,-40],th:.26,s:29,w:.75},{n:nr(.90,.2,-.3),p:[8,-12,-46],th:.22,s:31,w:.65}];
const RU=[0,0];
/* ore: how much (0..1) and how much of it is wolframite */
const ruda=(x,y,z)=>{let s=0,w=0;for(let i=0;i<ZI.length;i++){const v=ZI[i],n=v.n,p=v.p,d0=(x-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2];if(abs(d0)>1.7)continue;const d=abs(d0+(sum(x*.13+v.s,y*.13,z*.13)-.5)*(i?2.2:1.1)+(sum(x*.6,y*.6+v.s,z*.6)-.5)*.34),a=1.3-d/v.th;if(a<=0)continue;let m=sst(.40,.52,sum(x*.12+v.s*3,y*.12,z*.12+v.s));if(!i)m=max(m,1-sst(4,8,hypot(x,z+9)));const q=min(1,a)*m;if(q>s){s=q;w=v.w}}
 /* pockets of rich ore */const N=5,a=floor(x/N),b=floor(y/N),c=floor(z/N),k=((a*73856093^b*19349663^c*83492791^zrno*7919)>>>0),q=mr[k&32767];if(q<.40-b*.03){const e=mr[k+7&32767],cx=(a+.28+.44*mr[k+1&32767])*N,cy=(b+.28+.44*mr[k+2&32767])*N,cz=(c+.28+.44*mr[k+3&32767])*N,r=.55+.60*e,d=hypot(x-cx,(y-cy)*1.25,z-cz)+(sum(x*1.1,y*1.1,z*1.1)-.5)*.7,t=clamp((r-d)/.22+.4,0,1);if(t>s){s=t;w=cy<-6&&mr[k+4&32767]<.62?1:cy<-2&&mr[k+4&32767]<.2?1:0}}
 RU[0]=s;RU[1]=w;return RU};
/* cavities: crystals, things left by the old miners, the gnome's room and the great one at the end */
const DU=[];{const r=nahoda(zrno*77+13),dal=(p,m)=>DU.every(d=>hypot(d.p[0]-p[0],d.p[1]-p[1],d.p[2]-p[2])>m+d.r)&&hypot(p[0],p[1]-1,p[2]+7)>8.5,misto=(y0,y1,z0,z1,m=5)=>{for(let i=0;i<500;i++){const p=[(r()-.5)*56,lerp(y0,y1,r()),-lerp(z0,z1,r())];if(dal(p,m))return p}return null},add=(typ,k,p,rr)=>p&&DU.push({id:typ+k+DU.length,typ,k,p,r:rr,o:[]});
 add('velka','',[lerp(-14,14,r()),-19.5,-lerp(44,54,r())],4.6);
 const s=r()<.5?-1:1;add('stare','zelizko',[s*4.6,-.5,-15.2],1.5);add('krystal','kremen',[-s*5.4,-1.9,-19.5],1.25);add('stare','kahan',[s*1.5,-3.4,-26],1.5);add('krystal','fluorit',[-s*10,-4.6,-25],1.3);add('permonik','',[s*13,-6,-33],1.9);
 for(const k of['groz','dzban','zvonek','dymka'])add('stare',k,misto(-9,2.5,12,56),1.45);
 for(const [k,a,b] of[['cinovec',-7,-1],['molybdenit',-14,-7],['wolframit',-13,-6],['topaz',-17,-10],['kremen',-8,3],['fluorit',-9,0],['cinovec',-10,-3],['topaz',-19,-11],['wolframit',-16,-8],['molybdenit',-18,-9]])add('krystal',k,misto(a,b,16,62),1.0+r()*.55)}
/* white quartz tells that a cavity is near */
const kremen=(x,y,z,l)=>{let q=0;for(const d of l){const e=hypot(x-d.p[0],y-d.p[1],z-d.p[2])-d.r;q=max(q,1-sst(.5,2.1,e))}return q};
const velka=DU[0],tvrdost=(x,y,z)=>{const d=hypot(x-velka.p[0],(y-velka.p[1])*1.3,z-velka.p[2]);return d<velka.r+2.2&&d>velka.r-.2?6:lerp(1,2.5,zula(x,y,z))};

/* ---------- breaking ---------- */
const sp=new Set,zas=[0,0,0,0,0,0];let zije=0;/* a cavity nobody has reached yet is not drawn at all */for(const d of DU)d.ch=new Set;const odkryj=d=>{if(d.ch)for(const id of d.ch)sp.add(id);d.ch=null};
/* o: {a,b: ends, r, yf: floor or undefined, n: roughness}; returns how much ore came out */
const vylom=(o,tise)=>{const [ax,ay,az]=o.a,[bx,by,bz]=o.b||o.a,R=o.r+.75,dx=bx-ax,dy=by-ay,dz=bz-az,dd=dx*dx+dy*dy+dz*dz||1,n0=o.n??1,yf=o.yf??-99;const I=(v,o0,m)=>clamp(v,3,m*C-4);
 const i0=I(floor((min(ax,bx)-R-X0)/h),0,NX),i1=I(ceil((max(ax,bx)+R-X0)/h),0,NX),j0=I(floor((max(yf-.75,min(ay,by)-R)-Y0)/h),0,NY),j1=I(ceil((max(ay,by)+R-Y0)/h),0,NY),k0=I(floor((min(az,bz)-R-Z0)/h),0,NZ),k1=clamp(ceil((max(az,bz)+R-Z0)/h),3,NZ*C-1);
 let kg=0,wo=0,ven=0,a0=1e9,a1=-1,b0=1e9,b1=-1,c0=1e9,c1=-1;
 for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=X0+i*h,y=Y0+j*h,z=Z0+k*h,t=clamp(((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/dd,0,1),ex=x-ax-dx*t,ey=(y-ay-dy*t)*(o.pl||1),ez=z-az-dz*t;let s=sqrt(ex*ex+ey*ey+ez*ez)-o.r;const nn=nab[(i&31)+NT*((j&31)+NT*(k&31))];s+=nn*.42*n0;if(yf>-90)s=max(s,yf-y+nn*.10);const v=s>=Q?127:s<=-Q?-127:Math.round(s*K);if(v===127)continue;
  const q=(i>>4)+NX*((j>>4)+NY*(k>>4));let c=CH[q];if(!c)c=CH[q]=new Int8Array(4096).fill(127);const e=(i&15)|(j&15)<<4|(k&15)<<8,old=c[e];if(v>=old)continue;c[e]=v;if(i<a0)a0=i;if(i>a1)a1=i;if(j<b0)b0=j;if(j>b1)b1=j;if(k<c0)c0=k;if(k>c1)c1=k;
  if(old>0&&v<=0&&!tise){ven++;const r=ruda(x,y,z);if(r[0]>.25){const g=r[0]*(1+max(0,-y)*.10)*.042;kg+=g*(1-r[1]);wo+=g*r[1]*.6}}}
 if(a1<0)return{cin:0,wo:0,ven:0};
 const f=(a,m)=>clamp(floor((a-2)/C),0,m-1),g=(a,m)=>clamp(floor((a+2)/C),0,m-1);for(let k=f(c0,NZ);k<=g(c1,NZ);k++)for(let j=f(b0,NY);j<=g(b1,NY);j++)for(let i=f(a0,NX);i<=g(a1,NX);i++)sp.add(i+NX*(j+NY*k));if(zije)for(const d of DU)if(d.ch&&hypot(ax-d.p[0],ay-d.p[1],az-d.p[2])<d.r+o.r+1.6)odkryj(d);
 zas[0]=X0+a0*h;zas[1]=X0+a1*h;zas[2]=Y0+b0*h;zas[3]=Y0+b1*h;zas[4]=Z0+c0*h;zas[5]=Z0+c1*h;return{cin:kg,wo,ven:ven*h*h*h}};

/* ---------- light known in advance: small lamps on the walls and the day at the mouth ---------- */
let LP=[],zare=null;const DEN=[0,1.3,5.6],vv=V();
const videt=(x,y,z,a,b,c)=>{const dx=a-x,dy=b-y,dz=c-z,l=hypot(dx,dy,dz);let t=.12;while(t<l-.2){const f=fs(x+dx/l*t,y+dy/l*t,z+dz/l*t);if(f>.02)return 0;t+=max(.12,-f*.9)}return 1};

/* ---------- the surface of one cube ---------- */
const P=new Int8Array(L*L*L),VI=new Int32Array((C+1)**3),pos=new Float32Array(4096*3*2),nor=new Float32Array(4096*3*2),aL=new Uint8Array(4096*4*2),aD=new Int8Array(4096*4*2),aZ=new Uint8Array(4096*4*2),idx=new Uint32Array(65536),gx=V();
const EC=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
const J=new Map;/* sparkling points of every cube */
const plocha=id=>{const ci=id%NX,cj=(id/NX|0)%NY,ck=id/NX/NY|0,bi=ci*C-2,bj=cj*C-2,bk=ck*C-2;let any=0;
 /* copy the cube with a rim */
 for(let k=0;k<L;k++)for(let j=0;j<L;j++)for(let i=0;i<L;i++){const v=get(bi+i,bj+j,bk+k);P[i+L*(j+L*k)]=v;if(v<=0)any=1}
 const old=ME.get(id);if(!any){if(old){G.remove(old);old.geometry.dispose();ME.delete(id);J.delete(id)}return}
 const ox=X0+bi*h,oy=Y0+bj*h,oz=Z0+bk*h,cx=ox+L*h/2,cy=oy+L*h/2,cz=oz+L*h/2;const lam=LP.filter(l=>hypot(l[0]-cx,l[1]-cy,l[2]-cz)<9),du=DU.filter(d=>hypot(d.p[0]-cx,d.p[1]-cy,d.p[2]-cz)<d.r+5.2),den=cz>-16,jis=[];
 let n=0;const c8=new Float32Array(8),W=C+1;VI.fill(-1);
 for(let k=0;k<W;k++)for(let j=0;j<W;j++)for(let i=0;i<W;i++){const b=(i+1)+L*((j+1)+L*(k+1));let m=0;for(let e=0;e<8;e++){const v=P[b+(e&1)+(e>>1&1)*L+(e>>2)*L*L];c8[e]=v;if(v<=0)m|=1<<e}if(!m||m===255)continue;
  let x=0,y=0,z=0,q=0;for(const [a,d] of EC){const u=c8[a],w=c8[d];if((u<=0)===(w<=0))continue;const t=u/(u-w);x+=(a&1)+((d&1)-(a&1))*t;y+=(a>>1&1)+((d>>1&1)-(a>>1&1))*t;z+=(a>>2)+((d>>2)-(a>>2))*t;q++}x/=q;y/=q;z/=q;
  /* slope from the neighbours, blended over the cube */let nx=0,ny=0,nz=0;for(let e=0;e<8;e++){const w=((e&1)?x:1-x)*((e>>1&1)?y:1-y)*((e>>2)?z:1-z),o=b+(e&1)+(e>>1&1)*L+(e>>2)*L*L;nx+=w*(P[o+1]-P[o-1]);ny+=w*(P[o+L]-P[o-L]);nz+=w*(P[o+L*L]-P[o-L*L])}const l=-1/(hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l;
  const X=ox+(i+1+x)*h,Y=oy+(j+1+y)*h,Z=oz+(k+1+z)*h;VI[i+W*(j+W*k)]=n;pos[n*3]=X;pos[n*3+1]=Y;pos[n*3+2]=Z;nor[n*3]=nx;nor[n*3+1]=ny;nor[n*3+2]=nz;
  let ao=1;for(const [d,w] of[[.22,.9],[.45,.55],[.68,.35]])ao-=w*clamp(d+fs(X+nx*d,Y+ny*d,Z+nz*d),0,d)/d*.62;ao=clamp(ao,.06,1);
  let g=0,lx=0,ly=0,lz=0;for(const a of lam){const dx=a[0]-X,dy=a[1]-Y,dz=a[2]-Z,d2=dx*dx+dy*dy+dz*dz;if(d2>49)continue;const d=sqrt(d2),co=(dx*nx+dy*ny+dz*nz)/d,s=videt(X+nx*.1,Y+ny*.1,Z+nz*.1,a[0],a[1],a[2]),e=(max(0,co)*s+.10*(.4+.6*s))/(d2+.12)*(1-sst(5,7,d));g+=e;lx+=dx/d*e;ly+=dy/d*e;lz+=dz/d*e}
  let b0=0;if(den){const dx=DEN[0]-X,dy=DEN[1]-Y,dz=DEN[2]-Z,d2=dx*dx+dy*dy+dz*dz,d=sqrt(d2),s=videt(X+nx*.1,Y+ny*.1,Z+nz*.1,...DEN);b0=(max(0,(dx*nx+dy*ny+dz*nz)/d)*s*max(.1,dz/d)+.05*(.3+.7*s))*2.4/(d2+1)}else if(zare){const dx=zare[0]-X,dy=zare[1]-Y,dz=zare[2]-Z,d2=dx*dx+dy*dy+dz*dz;if(d2<110){const d=sqrt(d2);b0=(.35+.65*max(0,(dx*nx+dy*ny+dz*nz)/d))*(.3+.7*videt(X+nx*.1,Y+ny*.1,Z+nz*.1,...zare))*2.3/(d2+3)}}
  const l2=hypot(lx,ly,lz)||1;aL[n*4]=ao*255;aL[n*4+1]=min(1,pow(g/7,.4))*255;aL[n*4+2]=min(1,pow(b0/7,.4))*255;const r=ruda(X-nx*.06,Y-ny*.06,Z-nz*.06);aL[n*4+3]=r[1]*255;
  aD[n*4]=g?lx/l2*127:nx*127;aD[n*4+1]=g?ly/l2*127:ny*127;aD[n*4+2]=g?lz/l2*127:nz*127;aD[n*4+3]=ny>.4?90:0;
  const vv0=sst(velka.r+1.6,velka.r+.2,hypot(X-velka.p[0],Y-velka.p[1],Z-velka.p[2]));aZ[n*4]=r[0]*255;aZ[n*4+1]=sst(.60,.78,sum(X*.16+40,Y*.16,Z*.16))*255*(1-vv0);aZ[n*4+2]=du.length?kremen(X,Y,Z,du)*255*(1-vv0):0;aZ[n*4+3]=zula(X,Y,Z)*255;
  if(r[0]>.72&&mr[(n*37+id*11)&32767]<.11&&jis.length<9)jis.push([X+nx*.02,Y+ny*.02,Z+nz*.02,mr[(n*5+id)&32767]*6.28]);n++}
 let q=0;const v=(i,j,k)=>VI[i+W*(j+W*k)],qu=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;const D=(p,r)=>hypot(pos[p*3]-pos[r*3],pos[p*3+1]-pos[r*3+1],pos[p*3+2]-pos[r*3+2]);if(!f){const t=b;b=d;d=t}if(D(a,c)<D(b,d)){idx[q++]=a;idx[q++]=b;idx[q++]=c;idx[q++]=a;idx[q++]=c;idx[q++]=d}else{idx[q++]=a;idx[q++]=b;idx[q++]=d;idx[q++]=b;idx[q++]=c;idx[q++]=d}};
 for(let k=0;k<C;k++)for(let j=0;j<C;j++)for(let i=0;i<C;i++){const b=(i+2)+L*((j+2)+L*(k+2)),s=P[b]<=0;
  /* vertices of cells touching the edge; cell index is one lower than the node */if(s!==P[b+1]<=0)qu(v(i+1,j,k),v(i+1,j+1,k),v(i+1,j+1,k+1),v(i+1,j,k+1),!s);if(s!==P[b+L]<=0)qu(v(i,j+1,k),v(i,j+1,k+1),v(i+1,j+1,k+1),v(i+1,j+1,k),!s);if(s!==P[b+L*L]<=0)qu(v(i,j,k+1),v(i+1,j,k+1),v(i+1,j+1,k+1),v(i,j+1,k+1),!s)}
 if(!q){if(old){G.remove(old);old.geometry.dispose();ME.delete(id)}J.delete(id);return}
 const g=new T.BufferGeometry,A=T.BufferAttribute;g.setAttribute('position',new A(pos.slice(0,n*3),3));g.setAttribute('normal',new A(nor.slice(0,n*3),3));g.setAttribute('aL',new A(aL.slice(0,n*4),4,true));g.setAttribute('aD',new A(aD.slice(0,n*4),4,true));g.setAttribute('aZ',new A(aZ.slice(0,n*4),4,true));g.setIndex(new A(Uint16Array.from(idx.subarray(0,q)),1));g.boundingSphere=new T.Sphere(V(cx,cy,cz),L*h*.87);
 if(old){old.geometry.dispose();old.geometry=g}else{const o=new T.Mesh(g,E.rockK);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;G.add(o);ME.set(id,o)}J.set(id,jis)};
let jm=1;const obnov=(m=1e9)=>{let n=0;for(const id of sp){sp.delete(id);plocha(id);jm=1;if(++n>=m)break}return n};
/* everything that a lamp can reach has to be counted again */
const okolo=(x,y,z,r)=>{for(const [id] of ME){const ci=id%NX,cj=(id/NX|0)%NY,ck=id/NX/NY|0;if(hypot(X0+(ci+.5)*C*h-x,Y0+(cj+.5)*C*h-y,Z0+(ck+.5)*C*h-z)<r+2.8)sp.add(id)}};
/* sparkles of ore near the lantern */
const jiN=140,jiO=jiskreni(E,Array.from({length:jiN},()=>[0,-99,0,0]),.55),jiA=jiO.geometry.attributes.iF.array;S.add(jiO);let jx=0,jz=0;
const vid=cp=>{for(const [id,o] of ME){const b=o.geometry.boundingSphere,d=b.center.distanceTo(cp)-b.radius;o.visible=d<24;o.castShadow=d<6}
 if(jm||hypot(cp.x-jx,cp.z-jz)>2){jm=0;jx=cp.x;jz=cp.z;const l=[];for(const [id,o] of ME)if(o.visible&&J.has(id))for(const p of J.get(id)){const d=hypot(p[0]-cp.x,p[1]-cp.y,p[2]-cp.z);if(d<10)l.push([d,p])}l.sort((a,b)=>a[0]-b[0]);const n=min(jiN,l.length);for(let i=0;i<n;i++)jiA.set(l[i][1],i*4);jiO.geometry.instanceCount=n;jiO.geometry.attributes.iF.needsUpdate=true;jiO.visible=n>0}};
for(const d of DU)vylom({a:d.p,r:d.r-.15,n:1.1,pl:d.typ==='velka'?1.35:1.12,yf:d.typ==='krystal'?undefined:d.p[1]-(d.typ==='velka'?2.9:.95)},1),d.ch=new Set(sp),sp.clear();zije=1;
return{G,h,fs,get,grad,paprsek,videt,vylom,obnov,okolo,vid,plocha,ruda,zula,tvrdost,sum,DU,velka,sp,zas,ME,meze:{x0:X0+2,x1:-X0-2,y0:Y0+2,y1:Y0+NY*C*h-2,z0:Z0+2},set zare(z){zare=z},set lampy(l){LP=l},get lampy(){return LP},vse(){for(const [id] of ME)sp.add(id)},prekresli:id=>sp.add(id),
 odkryj}};
