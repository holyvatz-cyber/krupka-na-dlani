/* Když se nová stránka potká se staršími uloženými soubory, jednou se uložené soubory smažou a stránka se načte znovu. */
(()=>{const K='kr-oprava';let busy=false;
window.oprava=async()=>{if(busy)return true;try{if(Date.now()-(+sessionStorage.getItem(K)||0)<120000)return false}catch(e){return false}
 busy=true;try{const r=await fetch(location.pathname+'?t='+Date.now(),{method:'HEAD',cache:'no-store'});if(!r.ok)throw 0;sessionStorage.setItem(K,Date.now());
  if(window.caches)for(const k of await caches.keys())if(k.startsWith('krupka-'))await caches.delete(k);
  if(navigator.serviceWorker){const g=await navigator.serviceWorker.getRegistration();if(g)g.update().catch(()=>{})}
  location.reload();return true}catch(e){busy=false;return false}};
/* a script that cannot be loaded or linked never reaches the page's own error handling */
addEventListener('error',async e=>{if(window.sim||!(e.target&&e.target.tagName==='SCRIPT'||/SyntaxError/.test(e.message||'')))return;if(await window.oprava())return;const l=document.querySelector('#ld');if(l&&!l.hidden)l.textContent=navigator.onLine===false?'Jste bez připojení. Připojte se a zkuste to znovu.':'Nepodařilo se to spustit. Zkuste stránku načíst znovu.'},true)})();
