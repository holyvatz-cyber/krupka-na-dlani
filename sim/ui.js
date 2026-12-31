/* Společné ovládání: rozhlížení, počasí, grafika */
import {THEMES,QN,store,pocasi} from './krajina.js?v=25';
export const fail=(e,$)=>{console.error(e);const m=String(e&&e.message||e),L=$('#ld');if(/WebGL|old browser/i.test(m)){L.textContent='Tento prohlížeč na 3D krajinu nestačí. Zkuste prosím novější prohlížeč nebo jiný telefon.';return}
 L.textContent=navigator.onLine===false?'Jste bez připojení a krajina tu ještě není uložená. Připojte se a zkuste to znovu.':'Krajinu se nepodařilo spustit.';$('.bar').hidden=true;
 L.insertAdjacentHTML('afterend','<div class="row"><button class="go" id="znovu">Zkusit znovu</button></div><small id="det"></small>');$('#det').textContent='Podrobnosti: '+m.slice(0,140);$('#znovu').onclick=()=>location.reload()};
export const ui=(w,$,o={})=>{const look={y:0,p:0,used:false},st={look,labels:store.get('kr-pop',true)};const c=w.renderer.domElement;let d=null;
 c.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId);$('#panel').hidden=true;$('#set').setAttribute('aria-expanded','false')});c.addEventListener('pointermove',e=>{if(!d)return;look.used=true;look.y+=(e.clientX-d[0])*.0042;look.p=Math.max(-1.25,Math.min(1.1,look.p+(e.clientY-d[1])*.0042));d=[e.clientX,e.clientY]});for(const v of['pointerup','pointercancel'])c.addEventListener(v,()=>d=null);
 const p=$('#panel'),row=(t,o,on,k)=>`<div class="pr"><b>${t}</b><div class="row">${Object.entries(o).map(([i,n])=>`<button data-${k}="${i}" class="${i===on?'on':''}">${n}</button>`).join('')}</div></div>`;
 const poc=pocasi(o.theme);if(w.theme!==poc)w.setTheme(poc);
 const draw=()=>{p.innerHTML=row('Počasí',Object.fromEntries(Object.entries(THEMES).map(([k,v])=>[k,v.n])),w.theme,'th')+row('Grafika',QN,w.quality,'gr')+row('Popisky míst',{1:'Zapnuté',0:'Vypnuté'},st.labels?'1':'0','lb')+(st.snd?row('Zvuk',{1:'Zapnutý',0:'Vypnutý'},st.snd()?'1':'0','sn'):'')+'<small>Vyšší grafika potřebuje výkonnější zařízení a stáhne asi o 5 MB víc.</small>'};draw();
 $('#set').onclick=()=>{p.hidden=!p.hidden;$('#set').setAttribute('aria-expanded',String(!p.hidden))};
 p.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.th){w.setTheme(b.dataset.th);store.set('kr-poc',b.dataset.th)}if(b.dataset.sn&&(b.dataset.sn==='1')!==st.snd())st.flip();if(b.dataset.lb){st.labels=b.dataset.lb==='1';store.set('kr-pop',st.labels)}if(b.dataset.gr&&b.dataset.gr!==w.quality){store.set('kr-graf',b.dataset.gr);location.reload();return}draw()};st.sound=(g,t)=>{st.snd=g;st.flip=t;draw()};
 return st};
