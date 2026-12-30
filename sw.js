/* Verzi zvyšuje nastroje/verze.py, spusťte ho před každým zveřejněním. */
const V='krupka-23';
const CORE=['./','map.json','manifest.webmanifest','img/ikona-192.png','img/simulace.jpg','img/paragliding.jpg','img/dul.jpg','img/downhill.jpg','vyprava.html','img/vyprava.jpg','img/k-vyprava.jpg','vozik.html','img/vozik.jpg','img/k-vozik.jpg','kutani.html','img/kutani.jpg','img/k-kutani.jpg','havir.html','img/havir.jpg','img/k-havir.jpg','img/k-dul.jpg','img/k-lanovka.jpg','img/k-paragliding.jpg','img/k-downhill.jpg','dul/','dul/texty.js?v=23','img/t/p00.jpg','img/t/p01.jpg','img/t/p02.jpg','img/t/p03.jpg','img/t/p04.jpg','img/t/p05.jpg','img/t/p06.jpg','img/t/p07.jpg','img/t/p09.jpg','img/t/p10.jpg','img/t/p11.jpg','img/t/p12.jpg','img/t/p13.jpg','img/t/p14.jpg','img/t/p16.jpg','img/t/p17.jpg','img/t/p18.jpg','img/t/p19.jpg','img/t/p20.jpg','img/t/p21.jpg','img/t/p22.jpg','img/t/p23.jpg','img/t/p24.jpg','img/t/p25.jpg','img/t/p26.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('krupka-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=(req,r)=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(req,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 const own=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
 if(/\/sim\/t\/h|\.mp4$/.test(u.pathname))return;
 if(q.mode==='navigate'){const k=u.origin+u.pathname;e.respondWith(fetch(u.href,{cache:'no-cache'}).then(r=>r.redirected?Response.redirect(r.url,302):put(k,r)).catch(()=>caches.match(k).then(r=>r||caches.match('./'))));return}
 e.respondWith(caches.match(q).then(r=>r||fetch(q,own?{cache:'no-cache'}:{}).then(x=>put(q,x))))});
