/* Počítadlo návštěv. Počítá příchod na web (úvod i hry), ne přecházení mezi stránkami ani obnovení.
   Nic neukládá do prohlížeče. Čísla drží bezplatná služba Abacus (abacus.jasoncameron.dev). */
if(location.protocol==="http:"&&location.hostname==="krupkanadlani.cz")location.replace("https:"+location.href.slice(5));
(async()=>{
const base=new URL('.',document.currentScript.src).href,A='https://abacus.jasoncameron.dev/',K='holyvatz-cyber.github.io/krupka-na-dlani';
const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague'}).format(new Date());
const nav=performance.getEntriesByType('navigation')[0],site=/^https:\/\/(holyvatz-cyber\.github\.io|(www\.)?krupkanadlani\.cz)\//.test(base);
const robot=navigator.webdriver||/bot|crawl|spider|preview|lighthouse/i.test(navigator.userAgent);
const hit=site&&!robot&&!document.prerendering&&(!nav||nav.type==='navigate')&&!document.referrer.startsWith(base);
const read=async k=>{const r=await fetch(A+(hit?'hit/':'get/')+k,{referrerPolicy:'no-referrer',credentials:'omit'});if(r.status===404)return 0;if(!r.ok)throw r.status;return (await r.json()).value};
const load=()=>Promise.all([read(K),read(K+'-'+day)]),p=hit?load():null;if(p)p.catch(()=>{});
if(document.readyState==='loading')await new Promise(f=>addEventListener('DOMContentLoaded',f,{once:true}));
const box=document.getElementById('navstevy');if(!box)return;
try{const [all,now]=await(p||load());if(!all)return;
 const cz=n=>n.toLocaleString('cs-CZ'),w=(n=>n===1?'návštěva':n>1&&n<5?'návštěvy':'návštěv')(all);
 box.innerHTML=`<b>${cz(all)}</b> ${w}, dnes <b>${cz(now)}</b><small>Počítáno od 26. 12. 2026, bez cookies</small>`;box.hidden=false}catch(e){}
})();
