/* Postavy: sedící cestující a pilot */
import * as T from '../vendor/three.module.min.js';
const cap=(r,l,s=9)=>new T.CapsuleGeometry(r,l,3,s);
const limb=(P,a,b,r,c)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=cap(r,d.length(),9);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);P.raw(g.toNonIndexed(),c)};
/* sits at the origin and looks along +z */
export const seated=(P,x,o)=>{const {jk,pt,hr,sk='#d9a583',k=1,shoe='#2b2724',hat}=o,q=a=>[x+a[0]*k,a[1]*k,a[2]*k];
 if(!o.legsOnly){P.add(cap(.165*k,.30*k,14),jk,x,.33*k,-.06*k,-.06,0,0,[1.12,1,.80]);P.add(cap(.055*k,.05*k),sk,x,.60*k,-.045*k);P.add(new T.SphereGeometry(.112*k,16,12),sk,x,.755*k,-.02*k,0,0,0,[.88,1.12,1]);P.add(new T.SphereGeometry(.122*k,16,10,0,6.3,0,1.75),hat||hr,x,.785*k,-.04*k,-.35,0,0,[.93,1.08,1.05]);if(hat)P.add(new T.CylinderGeometry(.13*k,.13*k,.05*k,14),hat,x,.80*k,-.03*k);P.add(new T.SphereGeometry(.02*k,6,5),sk,x,.745*k,.095*k);
  for(const s of[-1,1]){limb(P,q([s*.205,.47,-.05]),q([s*.255,.21,.02]),.052*k,jk);limb(P,q([s*.255,.21,.02]),q([s*.15,.135,.25]),.043*k,jk);P.add(new T.SphereGeometry(.043*k,8,7),sk,x+s*.135*k,.135*k,.29*k)}}
 for(const s of[-1,1]){limb(P,q([s*.095,.075,-.05]),q([s*.11,.09,.40]),.078*k,pt);limb(P,q([s*.11,.07,.42]),q([s*.115,-.34,.40]),.056*k,pt);P.add(cap(.046*k,.13*k),shoe,x+s*.118*k,-.40*k,.45*k,Math.PI/2)}};
export const LOOKS=[{jk:'#c98d15',pt:'#2d3b52',hr:'#5a3b22'},{jk:'#2f6fa8',pt:'#3a3a3e',hr:'#2a201b'},{jk:'#a8432f',pt:'#3f4a5e',hr:'#b58a4e'},{jk:'#3f7a5f',pt:'#4a4038',hr:'#6b6660'},{jk:'#e4ded0',pt:'#33465e',hr:'#3c2718',hat:'#a8323a'},{jk:'#6b4c86',pt:'#2b2f38',hr:'#8a5a2c'}];
export const pilot=P=>{const jk='#1f5f9e',pt='#262b33',pod='#20262d';P.add(cap(.17,.34,14),jk,0,.36,.05,-.32,0,0,[1.15,1,.85]);P.add(new T.SphereGeometry(.15,18,14),'#f4f1e8',0,.80,-.04);P.add(new T.SphereGeometry(.152,18,8,0,6.3,1.15,.5),'#e8b23e',0,.80,-.04);P.add(new T.SphereGeometry(.128,14,10,0,3.14,.9,1.1),'#1b2026',0,.79,-.075,0,Math.PI,0);
 P.add(cap(.25,.42,14),pod,0,.16,.12,Math.PI/2-.35,0,0,[1.05,1,.85]);P.add(cap(.17,.85,12),pod,0,.08,-.62,Math.PI/2-.10,0,0,[1.15,1,.8]);P.add(cap(.09,.2),'#c98d15',0,.10,-1.22,Math.PI/2);P.box(.34,.06,.3,'#e8b23e',0,.30,-.30,.25);
 for(const s of[-1,1]){limb(P,[s*.23,.52,.03],[s*.36,.72,-.06],.05,jk);limb(P,[s*.36,.72,-.06],[s*.30,1.02,-.05],.042,jk);P.add(new T.SphereGeometry(.05,8,7),'#2a2f36',s*.30,1.07,-.05);P.rod([s*.20,.42,0],[s*.24,1.28,.03],.014,'#e4c46a',5)}};
