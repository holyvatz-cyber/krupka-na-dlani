/* Mapa, místa, procházky, poloha a hornický pas na stránce /objevovat/. */
let M=null,pcOn=null,sel=store.get('kr-sel2','bazilika'),favs=store.get('kr-fav',[]);
if(!PL.some(p=>p.id===sel))sel='bazilika';
const pcol=p=>PCAT[p.c].c;
let walk=null,me=null,watch=null,deep=false,stamps=store.get('kr-stamps',{});const asked=new Set;
const shown=()=>walk?walk.st.map(id=>PL.find(p=>p.id===id)):PL.filter(p=>!pcOn||p.c===pcOn);
const pnum=p=>walk?walk.st.indexOf(p.id)+1:PL.indexOf(p)+1;
const distTo=p=>me?Math.hypot((p.lon-me.lo)*70523,(p.lat-me.la)*110950):null;
const mf=$('#mapfig'),base=$('#base'),ov=$('#ov');
const V={x:0,y:0,s:1};
const LBL=[['Krupka',50.68470,13.85775,1],['Bohosudov',50.68211,13.87090,1],['Horní Krupka',50.70290,13.85694,1],['Fojtovice',50.71621,13.85508,1],['Vrchoslav',50.68204,13.84852,1],['Nové Modlany',50.67163,13.87429,1],['Unčín',50.6895,13.8925,1],[T('Habartice (zaniklé)'),50.72228,13.88023,0],['Proboštov',50.66773,13.83601,0],['Trnovany',50.66024,13.84337,0],['Přítkov',50.68035,13.83010,0],['Srbice',50.66065,13.86929,0],[T('NĚMECKO'),50.7262,13.8300,2]];
const PEAK=[['Komáří hůrka 809',50.70662,13.85645],['Lysá hora 836',50.71828,13.83164],['Liščí vrch 776',50.70182,13.86737],['Supí hora 694',50.70556,13.88240],['Medvědí vrch 555',50.69191,13.81559]];
const toXY=(la,lo)=>M?[(lo-M.bbox[0])*M.kx,(M.bbox[3]-la)*M.ky]:[0,0];
const LAY=[['forest','f','--m-forest'],['grass','f','--m-grass'],['farm','f','--m-farm'],['resid','f','--m-resid'],['indus','f','--m-indus'],['park','f','--m-park'],['cem','f','--m-cem'],['water','f','--m-water'],['stream','l','--m-water',1.4,.5],['track','l','--m-path',1.2,.25,'4 3'],['path','l','--m-path',1,.2,'2 3'],['service','c','--m-road',2,.6],['minor','c','--m-road',3.2,1.1],['tertiary','c','--m-road',4.2,1.4],['secondary','c','--m-main',5,1.6],['primary','c','--m-main',5.5,1.8],['rail','r','--m-rail',2.4,.8],['build','b','--m-build'],['border','l','#a8432f',2.5,1.2,'8 4 2 4'],['aerial','a','#a8432f',2.5,1.5,'1 6']];
const dPath=(arr,close)=>{let d='';for(const a of arr){d+='M'+a[0]+' '+a[1];for(let i=2;i<a.length;i+=2)d+='L'+a[i]+' '+a[i+1];if(close)d+='Z'}return d};
const buildBase=()=>{let o='';const L=M.layers;
 for(const [k,t,col,w,wl,da] of LAY){const arr=L[k]||[];if(!arr.length)continue;
  if(t==='f'){const holes=L['hole_'+k]||[];o+=`<path d="${dPath(arr,1)}${dPath(holes,1)}" fill="var(${col})" fill-rule="evenodd"/>`}
  else if(t==='b'){o+=`<path d="${dPath(arr,1)}" fill="var(${col})" stroke="var(--m-buildl)" stroke-width=".6" vector-effect="non-scaling-stroke" class="bld"/>`}
  else if(t==='c'){const d=dPath(arr,0);o+=`<path d="${d}" fill="none" stroke="var(--m-${col==='--m-main'?'mainc':'roadc'})" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" data-w="${w+1.6}" data-wl="${wl+1}" class="rw"/><path d="${d}" fill="none" stroke="var(${col})" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" data-w="${w}" data-wl="${wl}" class="rw"/>`}
  else {const c=col.startsWith('--')?`var(${col})`:col;const d=dPath(arr,0);if(t==='r')o+=`<path d="${d}" fill="none" stroke="${c}" vector-effect="non-scaling-stroke" data-w="${w}" data-wl="${wl}" class="rw"/><path d="${d}" fill="none" stroke="var(--m-bg)" stroke-dasharray="5 5" vector-effect="non-scaling-stroke" data-w="${w*.45}" data-wl="${wl*.45}" class="rw"/>`;else o+=`<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" ${da?`stroke-dasharray="${da}"`:''} vector-effect="non-scaling-stroke" data-w="${w}" data-wl="${wl}" class="rw"/>`}}
 base.innerHTML=o;M.rw=[...base.querySelectorAll('.rw')];M.bld=base.querySelector('.bld')};
let lastZ=-1;
const render=()=>{if(!M)return;const W=mf.clientWidth,H=mf.clientHeight;const vw=W/V.s,vh=H/V.s;
 base.setAttribute('viewBox',`${(V.x-vw/2).toFixed(1)} ${(V.y-vh/2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
 const z=V.s;const zb=Math.round(Math.log2(z)*4);
 if(zb!==lastZ){lastZ=zb;const t=Math.max(0,Math.min(1,(Math.log2(z)+3)/3.2));for(const p of M.rw){const w=+p.dataset.wl+(+p.dataset.w- +p.dataset.wl)*t;p.setAttribute('stroke-width',w.toFixed(2))}if(M.bld)M.bld.style.opacity=z<.35?.55:1}
 const sx=(x)=>(x-V.x)*V.s+W/2,sy=(y)=>(y-V.y)*V.s+H/2;
 let o='';if(walk){let d='';const l=walk.line;for(let i=0;i<l.length;i+=2)d+=(i?'L':'M')+sx(l[i]).toFixed(1)+' '+sy(l[i+1]).toFixed(1);o+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/><path d="${d}" fill="none" stroke="#a8432f" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>`}const boxes=[];const fits=(x,y,w,h)=>{for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false;boxes.push([x,y,w,h]);return true};
 const vis=shown();
 const pins=vis.map(p=>{const [x,y]=toXY(p.lat,p.lon);return {p,x:sx(x),y:sy(y)}});
 pins.forEach(q=>boxes.push([q.x-14,q.y-14,28,28]));
 const sp=pins.find(q=>q.p.id===sel);
 let slx=0,sly=0;if(sp){const w=sp.p.n.length*7.8+10;slx=Math.max(w/2+6,Math.min(W-w/2-6,sp.x));sly=sp.y+(sp.y>H-60?-30:34);boxes.push([slx-w/2,sly-15,w,22])}
 if(z>.5){for(const [nm,ps] of M.streets){const tw=nm.length*6.5;let best=null;
   for(const a of ps)for(let i=0;i<a.length-2;i+=2){const x1=sx(a[i]),y1=sy(a[i+1]),x2=sx(a[i+2]),y2=sy(a[i+3]);const cx=(x1+x2)/2,cy=(y1+y2)/2;if(cx<20||cx>W-20||cy<16||cy>H-16)continue;const len=Math.hypot(x2-x1,y2-y1);if(len>tw+12&&(!best||len>best[0]))best=[len,x1,y1,x2,y2]}
   if(!best)continue;const [,x1,y1,x2,y2]=best;const cx=(x1+x2)/2,cy=(y1+y2)/2;let ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
   const r=Math.max(Math.abs(Math.cos(ang*Math.PI/180))*tw,14),h=Math.max(Math.abs(Math.sin(ang*Math.PI/180))*tw,14);if(!fits(cx-r/2,cy-h/2,r,h))continue;
   o+=`<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="11.5">${esc(nm)}</text>`}}
 for(const [nm,la,lo,lv] of LBL){if(lv===0&&z<.5)continue;const [x,y]=toXY(la,lo);const X=sx(x),Y=sy(y);if(X<-50||X>W+50||Y<0||Y>H)continue;const fs=lv===1?(z>1?15:13.5):12.5;const w=nm.length*fs*.6;if(!fits(X-w/2,Y-fs,w,fs*1.3))continue;o+=`<text x="${X.toFixed(1)}" y="${Y.toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="${lv===1?700:500}" ${lv===2?'letter-spacing="2" style="fill:var(--mut)"':''} font-style="${lv===0?'italic':'normal'}">${esc(nm)}</text>`}
 if(z>.45)for(const [nm,la,lo] of PEAK){const [x,y]=toXY(la,lo);const X=sx(x),Y=sy(y);if(X<0||X>W||Y<0||Y>H)continue;const w=nm.length*6.5+12;if(!fits(X-6,Y-8,w,16))continue;o+=`<path d="M${X-5} ${Y+4}L${X} ${Y-5}L${X+5} ${Y+4}Z" fill="#6b5a45"/><text x="${X+8}" y="${Y+4}" font-size="11.5" style="fill:#6b5a45">${esc(nm)}</text>`}
 const r=W<520?12:14;
 if(me){const [mx,my]=toXY(me.la,me.lo);o+=`<circle cx="${sx(mx).toFixed(1)}" cy="${sy(my).toFixed(1)}" r="${Math.max(12,me.acc*V.s).toFixed(1)}" fill="#1f6fd1" opacity=".16"/><circle cx="${sx(mx).toFixed(1)}" cy="${sy(my).toFixed(1)}" r="8" fill="#1f6fd1" stroke="#fff" stroke-width="3"/>`}
 for(const q of pins){const on=q.p.id===sel,i=pnum(q.p);o+=`<g class="pin" tabindex="0" role="button" aria-label="${esc(q.p.n)}" data-p="${q.p.id}" transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})">${on?`<circle r="${r+9}" fill="${pcol(q.p)}" opacity=".3"/>`:''}<circle r="${r}" fill="${pcol(q.p)}" stroke="#fff" stroke-width="2.5"/><text y="4.5" text-anchor="middle" font-size="13" font-weight="700" style="fill:#fff;stroke:none">${i}</text></g>`}
 if(sp)o+=`<text x="${slx.toFixed(1)}" y="${sly.toFixed(1)}" text-anchor="middle" font-size="14.5" font-weight="700">${esc(sp.p.n)}</text>`;
 ov.innerHTML=o;
 const mPer=100/z,steps=[20,50,100,200,500,1000,2000];let m=steps.find(v=>v*z>=70)||2000;$('#mscale').innerHTML=`${m>=1000?m/1000+' km':m+' m'}<i style="width:${(m*z).toFixed(0)}px"></i>`};
let raf=0;const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};
const clampV=()=>{if(!M)return;V.s=Math.max(.05,Math.min(8,V.s));V.x=Math.max(0,Math.min(M.w,V.x));V.y=Math.max(0,Math.min(M.h,V.y))};
const fitTo=(la0,lo0,la1,lo1)=>{const [x0,y0]=toXY(la1,lo0),[x1,y1]=toXY(la0,lo1);const W=mf.clientWidth,H=mf.clientHeight;V.y=(y0+y1)/2;V.s=Math.min((W-56)/(x1-x0),H/(y1-y0))*.95;V.x=(x0+x1)/2+28/V.s;clampV();req()};
const fitAll=()=>fitTo(50.668,13.839,50.711,13.892);
const zoomAt=(f,px,py)=>{const W=mf.clientWidth,H=mf.clientHeight;const wx=V.x+(px-W/2)/V.s,wy=V.y+(py-H/2)/V.s;V.s*=f;clampV();V.x=wx-(px-W/2)/V.s;V.y=wy-(py-H/2)/V.s;clampV();req()};
const flyTo=(p,bliz)=>{if(!M)return;const [x,y]=toXY(p.lat,p.lon);const W=mf.clientWidth,H=mf.clientHeight;const vw=W/V.s,vh=H/V.s;if(bliz){V.x=x;V.y=y;V.s=.6;clampV()}else if(Math.abs(x-V.x)>vw*.38||Math.abs(y-V.y)>vh*.38){V.x=x;V.y=y;if(V.s<.6)V.s=.9;clampV()}req()};
const ptrs=new Map();let pinch=null,moved=0;
mf.addEventListener('pointerdown',e=>{$('#mhint').hidden=true;if(e.target.closest('.mctl,.mattr'))return;mf.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}mf.classList.add('drag')});
mf.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const pr=ptrs.get(e.pointerId);const dx=e.clientX-pr.x,dy=e.clientY-pr.y;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const r=mf.getBoundingClientRect();zoomAt(d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch.d=d;moved+=10;return}
 moved+=Math.abs(dx)+Math.abs(dy);V.x-=dx/V.s;V.y-=dy/V.s;clampV();req()});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(!ptrs.size)mf.classList.remove('drag')};
mf.addEventListener('pointerup',e=>{up(e);if(moved<6){const el=document.elementFromPoint(e.clientX,e.clientY);const p=el&&el.closest('[data-p]');if(p)selectPlace(p.dataset.p,false)}});
mf.addEventListener('pointercancel',up);
mf.addEventListener('wheel',e=>{e.preventDefault();const r=mf.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*(e.deltaMode?0.05:0.0018)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
mf.addEventListener('dblclick',e=>{const r=mf.getBoundingClientRect();zoomAt(2,e.clientX-r.left,e.clientY-r.top)});
mf.addEventListener('keydown',e=>{const k=e.key,st=80/V.s;if(k==='ArrowLeft')V.x-=st;else if(k==='ArrowRight')V.x+=st;else if(k==='ArrowUp')V.y-=st;else if(k==='ArrowDown')V.y+=st;else if(k==='+'||k==='=')V.s*=1.4;else if(k==='-')V.s/=1.4;else if(k==='Enter'){const p=e.target.closest('[data-p]');if(p)selectPlace(p.dataset.p,false);return}else return;e.preventDefault();clampV();req()});
$('#zin').onclick=()=>zoomAt(1.6,mf.clientWidth/2,mf.clientHeight/2);$('#zout').onclick=()=>zoomAt(1/1.6,mf.clientWidth/2,mf.clientHeight/2);$('#zall').onclick=fitAll;
const mapRO=new ResizeObserver(()=>req());mapRO.observe(mf);
fetch('/map.json').then(r=>{if(!r.ok)throw new Error(r.status);const total=+r.headers.get('content-length')||0;const rd=r.body.getReader();let got=0,chunks=[];
 const pump=()=>rd.read().then(({done,value})=>{if(done)return;chunks.push(value);got+=value.length;$('#mload').textContent=T('Načítám mapu… {0} MB',(got/1048576).toFixed(1));return pump()});
 return pump().then(()=>{const b=new Uint8Array(got);let o=0;for(const c of chunks){b.set(c,o);o+=c.length}return JSON.parse(new TextDecoder().decode(b))})})
 .then(j=>{M=j;buildBase();$('#mload').remove();if(walk)fitWalk();else if(deep)flyTo(PL.find(p=>p.id===sel),true);else fitAll()})
 .catch(()=>{$('#mload').textContent=T('Mapu se nepodařilo načíst. Místa najdete v seznamu níže.')});

const mapsLinks=p=>`<a class="btn ghost" href="https://mapy.com/fnc/v1/showmap?mapset=outdoor&center=${p.lon},${p.lat}&zoom=17&marker=true">Mapy.cz</a><a class="btn ghost" href="https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=17/${p.lat}/${p.lon}">OSM</a>`;
const drawCats=()=>{$('#pcats').innerHTML=`<button class="chip ${pcOn?'':'on'}" data-pc="">${T('Vše')}</button>`+Object.entries(PCAT).map(([k,v])=>`<button class="chip ${pcOn===k?'on':''}" data-pc="${k}"><i style="background:${v.c}"></i>${v.n}</button>`).join('')};
const drawList=()=>{const l=shown();if(me&&!walk)l.sort((a,b)=>distTo(a)-distTo(b));$('#plist').innerHTML=l.map(p=>{const i=pnum(p)-1;const k=p.ph.find(has);return `<button class="pbtn ${p.id===sel?'on':''}" data-p="${p.id}"><span class="th" style="background:${pcol(p)}">${k?`<img src="/img/t/${k}.jpg" alt="" loading="lazy">`:''}<b style="background:${pcol(p)}">${i+1}</b></span><span>${favs.includes(p.id)?'<span class="fav">★ </span>':''}${esc(p.n)}<small>${me?'<b>'+km(distTo(p))+'</b> · ':''}${esc(p.s)}</small></span></button>`}).join('')};
const drawDetail=()=>{const p=PL.find(x=>x.id===sel)||PL[0];const f=favs.includes(p.id);const ks=p.ph.filter(has);
 const pics=ks.length?ks.map(k=>`<figure data-lb="${k}" data-set="${ks.join(',')}"><img src="/img/${k}.jpg" alt="${esc(p.n)}" loading="lazy"><figcaption>${T('Foto')}: ${credit(k)}</figcaption></figure>`).join(''):`<figure style="cursor:default;background:linear-gradient(${pcol(p)},color-mix(in srgb,${pcol(p)} 55%,#0b1a14))"><svg viewBox="0 0 220 140" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${PIC[p.pic]||''}</svg></figure>`;
 $('#detail').innerHTML=`<div class="dcard"><div style="position:relative"><div class="dpics" id="dpics">${pics}</div>${ks.length>1?`<div class="dpn">${ks.map(()=>'<span></span>').join('')}</div>`:''}</div><div class="dbody"><div class="cat">${pnum(p)} · ${esc(PCAT[p.c].n)}${me?' · '+T('{0} od vás',km(distTo(p))):''}${ks.length>1?' · '+T('{0} fotky, posuňte do strany',ks.length):''}</div><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p><ul>${p.k.map(k=>`<li>${esc(k)}</li>`).join('')}</ul><div class="drow"><button class="btn" id="favb" aria-pressed="${f}">${f?'★':'☆'} ${T('Chci navštívit')}</button><button class="btn ghost" id="stb" aria-pressed="${!!stamps[p.id]}">${stamps[p.id]?'✓ '+T('Navštíveno'):T('Tady už jsem byl(a)')}</button><button class="btn ghost" id="nextp">${walk?T('Další zastávka'):T('Další')} →</button><button class="btn ghost" id="shp">${T('Sdílet')}</button>${STR[p.id]?`<a class="btn ghost" href="${J}/mista/${STR[p.id]}/">${T('Více o místě')}</a>`:''}${p.id==='lanovka'?`<a class="btn ghost" href="/simulace.html">${T('Jízda ve 3D')}</a>`:''}${mapsLinks(p)}</div></div></div>`;
 const dp=$('#dpics'),dots=document.querySelectorAll('.dpn span');const upd=()=>{const i=Math.round(dp.scrollLeft/dp.clientWidth);dots.forEach((d,j)=>d.style.background=j===i?'#fff':'#fff8')};dp.addEventListener('scroll',upd,{passive:true});upd();
 $('#favb').onclick=()=>{favs=f?favs.filter(x=>x!==p.id):[...favs,p.id];store.set('kr-fav',favs);drawPlaces();drawFav()};
 $('#stb').onclick=()=>setStamp(p.id,!stamps[p.id]);$('#shp').onclick=()=>share(p.n+' · Krupka na dlani','misto-'+p.id);
 $('#nextp').onclick=()=>{const vis=shown();selectPlace(vis[(vis.indexOf(p)+1)%vis.length].id,false)}};
const drawPlaces=()=>{if(walk&&!walk.st.includes(sel))walk=null;drawBar();drawCats();drawList();drawDetail();req()};
const selectPlace=(id,scroll)=>{sel=id;store.set('kr-sel2',id);drawPlaces();const p=PL.find(x=>x.id===id);flyTo(p);if(scroll!==false)mf.scrollIntoView({block:'center'})};
document.addEventListener('click',ev=>{const p=ev.target.closest('.pbtn[data-p]');if(p)selectPlace(p.dataset.p,false);const c=ev.target.closest('[data-pc]');if(c){walk=null;pcOn=c.dataset.pc||null;const vis=PL.filter(x=>!pcOn||x.c===pcOn);if(!vis.some(x=>x.id===sel))sel=vis[0].id;drawPlaces()}});
const prof=e=>{const a=Math.min(...e),b=Math.max(...e),y=v=>50-(v-a)/Math.max(60,b-a)*44,p=e.map((v,i)=>`${(i/(e.length-1)*300).toFixed(1)} ${y(v).toFixed(1)}`).join('L');return `<svg viewBox="0 0 300 56" preserveAspectRatio="none" role="img" aria-label="${T('Výškový profil od {0} do {1} m n. m.',e[0],e[e.length-1])}"><path d="M0 56L${p}L300 56Z" fill="var(--och)" opacity=".25"/><path d="M${p}" fill="none" stroke="var(--och)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`};
const fitWalk=()=>{if(!M||!walk)return;const l=walk.line,X=l.filter((_,i)=>!(i%2)),Y=l.filter((_,i)=>i%2);const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);V.x=(x0+x1)/2;V.y=(y0+y1)/2;V.s=Math.min((mf.clientWidth-130)/(x1-x0),(mf.clientHeight-90)/(y1-y0));V.x+=22/V.s;clampV();req()};
const drawBar=()=>{const b=$('#wbar');b.hidden=!walk;if(walk){b.innerHTML=`<span><b>${esc(walk.n)}</b> · ${km(walk.len)} · ${T('zastávka {0} z {1}',walk.st.indexOf(sel)+1,walk.st.length)}</span><button class="btn" id="wend">${T('Ukončit trasu')}</button>`;$('#wend').onclick=()=>{walk=null;drawPlaces();fitAll()}}};
const startWalk=(id,scroll=true)=>{const w=WALKS.find(w=>w.id===id);if(!w)return;walk=w;pcOn=null;sel=w.st[0];drawPlaces();fitWalk();if(scroll)$('#wbar').scrollIntoView()};
const RANK=[[0,T('Zatím bez razítka')],[1,T('Kutač')],[5,T('Havíř')],[10,T('Hutman')],[15,T('Perkmistr')],[PL.length,T('Pán krupských hor')]];
const cnt=()=>PL.filter(p=>stamps[p.id]).length,lvl=()=>RANK.filter(r=>cnt()>=r[0]).length-1;
const drawPas=()=>{const n=cnt(),i=lvl(),nx=RANK[i+1];$('#pcount').textContent=T('{0} z {1}',n,PL.length);$('#prank').textContent=RANK[i][1]+(nx?' · '+T('do hodnosti {0} zbývá {1}',nx[1],nx[0]-n):'');$('#pbar').style.width=n/PL.length*100+'%';
 $('#stamps').innerHTML=PL.map((p,j)=>{const s=stamps[p.id];return `<button class="stamp ${s?'has':''} ${s&&s.g?'gps':''}" data-st="${p.id}" style="--pc:${pcol(p)};--sc:light-dark(${pcol(p)},color-mix(in srgb,${pcol(p)} 60%,#fff));--r:${(j*37)%21-10}deg"><i>${s?`<span>KRUPKA<br>${esc(s.t)}</span>`:j+1}</i>${esc(p.n)}</button>`}).join('')};
const rad=id=>['steinknochen','knotel','preisselberg'].includes(id)?350:120;
const setStamp=(id,on,gps)=>{const before=lvl();if(on){const d=new Date();stamps[id]={t:`${d.getDate()}. ${d.getMonth()+1}. ${String(d.getFullYear()).slice(2)}`,g:gps||(me&&distTo(PL.find(p=>p.id===id))<rad(id))?1:0}}else delete stamps[id];store.set('kr-stamps',stamps);drawPas();drawDetail();const after=lvl();if(on)toast(after>before?T('Razítko je v pasu. Nová hodnost: {0}!',RANK[after][1]):T('Razítko je v pasu.'))};
$('#stamps').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(b){walk=null;pcOn=null;selectPlace(b.dataset.st,true)}});
$('#pshare').onclick=()=>share(T('Mám {0} z {1} razítek v hornickém pasu Krupky.',cnt(),PL.length),'pas');
let lastDraw=0,first=false;
const stopGps=()=>{if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;me=null;$('#zgps').classList.remove('on');$('#zgps').setAttribute('aria-pressed','false');drawPlaces()};
const startGps=()=>{if(!navigator.geolocation){toast(T('Tento prohlížeč neumí zjistit polohu.'));return}first=true;$('#zgps').classList.add('on');$('#zgps').setAttribute('aria-pressed','true');toast(T('Zjišťuji polohu…'));
 watch=navigator.geolocation.watchPosition(p=>{me={la:p.coords.latitude,lo:p.coords.longitude,acc:p.coords.accuracy};const inside=M?me.lo>M.bbox[0]&&me.lo<M.bbox[2]&&me.la>M.bbox[1]&&me.la<M.bbox[3]:true;const nr=[...PL].sort((a,b)=>distTo(a)-distTo(b))[0];
  if(first){first=false;if(!walk)sel=nr.id;drawPlaces();if(M&&inside){[V.x,V.y]=toXY(me.la,me.lo);V.s=Math.max(V.s,.5);clampV();req()}toast(inside?T('Nejblíž máte: {0}, {1}.',nr.n,km(distTo(nr))):T('Jste mimo mapu. Nejbližší místo je {0}, {1}.',nr.n,km(distTo(nr))))}
  else if(Date.now()-lastDraw>5000){lastDraw=Date.now();drawList();req()}else req();
  if(me.acc<100&&distTo(nr)<rad(nr.id)&&!asked.has(nr.id)&&!(stamps[nr.id]&&stamps[nr.id].g)){asked.add(nr.id);toast(T('Jste na místě: {0}',nr.n),T('Orazítkovat'),()=>{setStamp(nr.id,true,true)})}},
  e=>{if(e.code!==1&&me)return;stopGps();toast(e.code===1?T('Poloha je zakázaná. Povolte ji v nastavení prohlížeče.'):T('Polohu se nepodařilo zjistit. Zkuste to venku znovu.'))},{enableHighAccuracy:true,maximumAge:5000,timeout:20000})};
$('#zgps').onclick=()=>watch===null?startGps():stopGps();
const route=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}let m;if((m=h.match(/^misto-(\w+)$/))&&PL.some(p=>p.id===m[1])){deep=true;walk=null;pcOn=null;selectPlace(m[1],true);flyTo(PL.find(p=>p.id===m[1]),true)}else if(m=h.match(/^trasa-(\w+)$/))startWalk(m[1])};
const drawFav=()=>{const f=PL.filter(p=>favs.includes(p.id));$('#favl').textContent=f.length?T('Chcete navštívit: {0}.',f.map(p=>p.n).join(', ')):''};
drawPlaces();drawPas();drawFav();if(location.hash==='#blizko'){mf.scrollIntoView({block:'center'});startGps()}
$('#hnear').onclick=()=>{mf.scrollIntoView({block:'center'});if(watch===null)startGps()};
addEventListener('hashchange',route);setTimeout(route,60);
