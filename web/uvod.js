/* Úvodní stránka: hledání, nejbližší událost, zajímavosti. */
{const O=document.getElementById('q'),R=document.getElementById('vys');let D=null,h=[],i=-1;
const nr=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const nacti=()=>D||(D=fetch(`/web/hledani${J.replace('/','-')}.json`).then(r=>r.json()).then(l=>l.map(([t,s,u,x])=>({t,s,u,a:nr(t),x:nr(x||'')}))).catch(()=>{D=null;return[]}));
const zavri=()=>{R.hidden=true;i=-1;O.setAttribute('aria-expanded','false')};
const kresli=async()=>{const v=nr(O.value.trim());if(v.length<2)return zavri();const l=await nacti();if(nr(O.value.trim())!==v)return;const sl=v.split(/\s+/),ma=(o,s)=>o.a.includes(s)||o.x.includes(s);
 h=l.filter(o=>sl.every(s=>ma(o,s))).map(o=>[o,(o.a.startsWith(v)?4:0)+(new RegExp('(^|\\s)'+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(o.a)?3:0)+(o.a.includes(v)?2:0)]).sort((a,b)=>b[1]-a[1]).slice(0,7).map(z=>z[0]);i=-1;
 R.replaceChildren(...(h.length?h.map((o,j)=>{const a=document.createElement('a'),m=document.createElement('small');a.href=o.u;a.id='v'+j;a.setAttribute('role','option');m.textContent=o.s;a.append(o.t,m);return a}):[Object.assign(document.createElement('p'),{textContent:T('Nic jsme nenašli. Zkuste třeba „cín“, „lanovka“ nebo „1945“.')})]));R.hidden=false;O.setAttribute('aria-expanded','true')};
O.addEventListener('focus',nacti,{once:true});O.addEventListener('input',kresli);
O.addEventListener('keydown',e=>{if(e.key==='Escape')return zavri();if(e.key==='Enter'&&h.length&&!R.hidden){e.preventDefault();location.href=h[Math.max(0,i)].u;return}const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!d||R.hidden||!h.length)return;e.preventDefault();i=(i+d+h.length)%h.length;[...R.children].forEach((a,j)=>a.classList.toggle('on',j===i));O.setAttribute('aria-activedescendant','v'+i)});
document.addEventListener('click',e=>{if(!e.target.closest('.hled'))zavri()});
if(location.hash==='#hledat')addEventListener('load',()=>setTimeout(()=>O.focus(),50));addEventListener('hashchange',()=>{if(location.hash==='#hledat')O.focus()})}
{const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),x=CAL.filter(e=>e.d).map(e=>{let d=new Date(n.getFullYear(),e.m-1,e.d);if(d<t0)d=new Date(n.getFullYear()+1,e.m-1,e.d);return{e,n:Math.round((d-t0)/864e5)}}).sort((a,b)=>a.n-b.n)[0],b=document.getElementById('den');
if(x&&b){const c=b.querySelector('b'),[t,s]=b.querySelectorAll('span>*');c.replaceChildren(...(x.n===0?[T('Dnes')]:x.n===1?[T('Zítra')]:[String(x.n),Object.assign(document.createElement('small'),{textContent:x.n<5?T('dny'):T('dní')})]));t.textContent=x.e.t;s.textContent=`${DEN(x.e.d,x.e.m)}. ${x.e.x}`}}
{const t=document.getElementById('ft'),x=document.getElementById('fx');let f=Math.floor(Date.now()/864e5)%FACTS.length;const k=()=>{t.textContent=FACTS[f][1];x.textContent=FACTS[f][2]};k();document.getElementById('fb').onclick=()=>{f=(f+1)%FACTS.length;k()}}
