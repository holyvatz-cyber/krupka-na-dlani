/* Kostra jezdce: klouby spočítané z polohy kola (x doprava, y nahoru, jede se k −z) */
import * as T from '../vendor/three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t;
export const A1=.285,A2=.250,L1=.425,L2=.415,TR=.50;
/* bottom bracket, front axle, steering axis and its point, grip centre */
export const BB=[0,.36,.16],PIV=[0,.445,.175],OSA=V(0,.898,.440).normalize(),SP=V(0,.858,-.3203),GRIP=[.345,1.062,-.252],PEDX=.137,KLIKA=.170;
export const KOSTI=['panev','hrud','hlava','pazeP','pazeL','predP','predL','rukaP','rukaL','stehP','stehL','holP','holL','nohaP','nohaL'];
const X=V(1,0,0),mt=new T.Matrix4,d=V(0,0,0),xa=V(0,0,0),za=V(0,0,0),e=V(0,0,0);
/* frame at a: y along c−a, z as close as possible to r */
const ram=(a,c,r,M)=>{d.copy(c).sub(a).normalize();xa.copy(d).cross(r).normalize();za.copy(xa).cross(d);M.makeBasis(xa,d,za);return M.setPosition(a)};
const ohyb=(a,c,l1,l2,pole,o)=>{d.copy(c).sub(a);let D=d.length();const m=(l1+l2)*.997;d.divideScalar(D||1);if(D>m)D=m;const x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));e.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();return o.copy(a).addScaledVector(d,x).addScaledVector(e,h)};
export const novaKostra=()=>({P:V(0,0,0),S:V(0,0,0),N:V(0,0,0),H:V(0,0,0),sh:[V(0,0,0),V(0,0,0)],el:[V(0,0,0),V(0,0,0)],wr:[V(0,0,0),V(0,0,0)],gr:[V(0,0,0),V(0,0,0)],hp:[V(0,0,0),V(0,0,0)],kn:[V(0,0,0),V(0,0,0)],an:[V(0,0,0),V(0,0,0)],pe:[V(0,0,0),V(0,0,0)],M:KOSTI.map(()=>new T.Matrix4)});
const q1=new T.Quaternion,q2=new T.Quaternion,E=new T.Euler,t1=V(0,0,0),t2=V(0,0,0),pl=V(0,0,0),one=V(1,1,1),sa=new T.Quaternion;
/* o: c crouch 0..1, lean, steer, ph crank angle, air, tuck, brz brake, turn, hands off (ruce), feet off (nohy), hx hz shift of the hips, look (yaw), pitch of the head */
export const kostra=(o,K)=>{const{c=.16,lean=0,steer=0,ph=0,air=0,tuck=0,brz=0,turn=0,ruce=0,nohy=0,hx=0,hz=0,hy=0,hlx=0,hly=0,tw=0,vst=0}=o;
 const sx=-lean*.16+hx,th=.70-.18*c-.16*tuck+.10*brz-.05*air+ruce*.42+vst*.8;
 K.P.set(sx,1.165-.205*c-.055*tuck-.05*air+hy+vst*.16+ruce*.03,.40+.10*c+.05*brz+.05*air+hz-vst*.10);
 const ro=-lean*.35+tw*.2;K.S.set(K.P.x+Math.sin(ro)*TR*.5+sx*-.1,K.P.y+Math.sin(th)*TR,K.P.z-Math.cos(th)*TR);
 /* chest */
 ram(K.P,K.S,t1.set(0,Math.cos(th),Math.sin(th)),K.M[1]);q1.setFromAxisAngle(t2.copy(K.S).sub(K.P).normalize(),-turn*.22-steer*.25-tw*.4);mt.makeRotationFromQuaternion(q1);{const p=K.P;K.M[1].setPosition(0,0,0);K.M[1].premultiply(mt);K.M[1].setPosition(p)}
 /* pelvis tilts a bit less than the chest */
 {const a=lerp(th,Math.PI/2,.35);t2.set(K.P.x,K.P.y+Math.sin(a),K.P.z-Math.cos(a));ram(K.P,t2,t1.set(0,Math.cos(a),Math.sin(a)),K.M[0]);q1.setFromAxisAngle(t2.set(0,1,0),-turn*.10+tw*.5);mt.makeRotationFromQuaternion(q1);const p=K.P;K.M[0].setPosition(0,0,0);K.M[0].premultiply(mt);K.M[0].setPosition(p)}
 K.N.set(0,TR+.055,-.030).applyMatrix4(K.M[1]);K.H.copy(K.N).add(t1.set(-lean*.02,.105,-.078));
 E.set(-.10+hlx+c*.03,-turn*.50+hly,lean*.42,'YXZ');K.M[2].compose(K.H,q1.setFromEuler(E),one);
 sa.setFromAxisAngle(OSA,-steer);
 for(let i=0;i<2;i++){const s=i?-1:1;K.sh[i].set(s*.178,TR-.035,-.012).applyMatrix4(K.M[1]);
  K.gr[i].set(s*GRIP[0],GRIP[1],GRIP[2]).sub(SP).applyQuaternion(sa).add(SP);const off=ruce*(o.jen===undefined||o.jen===i?1:0);
  if(off>0){t1.set(s*.86,K.S.y+.16,K.S.z+.05);K.gr[i].lerp(t1,off)}
  q2.setFromEuler(E.set(.10,-s*.10,0,'YXZ'));q1.copy(sa).multiply(q2);if(off>0){q2.setFromEuler(E.set(-.6,s*-.3,s*.9,'YXZ'));q1.slerp(q2,off)}
  K.M[7+i].compose(K.gr[i],q1,one);K.wr[i].set(-s*.004,.030,.078).applyMatrix4(K.M[7+i]);
  pl.set(s*1.0,.436-(c-.16)*1.5-.35*air+off*.2,.30+off*.5+(c-.16)*.6);ohyb(K.sh[i],K.wr[i],A1,A2,pl,K.el[i]);
  ram(K.sh[i],K.el[i],pl,K.M[3+i]);ram(K.el[i],K.wr[i],pl,K.M[5+i]);
  K.hp[i].set(s*.092,-.035,.0).applyMatrix4(K.M[0]);const fa=i?ph+Math.PI:ph;K.pe[i].set(s*PEDX,BB[1]+Math.sin(fa)*KLIKA,BB[2]-Math.cos(fa)*KLIKA);
  const no=nohy*(o.jen===undefined||o.jen===i?1:0);if(no>0){t1.set(s*.52,.50,.52);K.pe[i].lerp(t1,no)}
  q1.setFromEuler(E.set(.13-.10*air-no*.5,-s*(.10+no*.5),0,'YXZ'));K.M[13+i].compose(K.pe[i],q1,one);K.an[i].set(s*.006,.112,.108).applyMatrix4(K.M[13+i]);
  pl.set(s*(.26+Math.abs(lean)*.30)+(-lean)*.35,.10,-1);ohyb(K.hp[i],K.an[i],L1,L2,pl,K.kn[i]);
  ram(K.hp[i],K.kn[i],pl,K.M[9+i]);ram(K.kn[i],K.an[i],pl,K.M[11+i])}
 return K};
/* pose in which the figure was sculpted */
export const ZAKLAD={c:.16};
