/* Cizojazyčné verze stránek. Česká stránka se rozloží na úseky textu, každý se nahradí překladem
   ze slovníku nastroje/preklady/<jazyk>.json (klíč je český text). Když se český text změní a překlad chybí,
   generátor to vypíše a úsek zůstane česky. Které stránky se překládají, určuje PRELOZ. */
import fs from 'fs';
export const JAZ={de:{n:'Deutsch',og:'de_DE',u:'zur Startseite'},en:{n:'English',og:'en_GB',u:'to the home page'},uk:{n:'Українська',og:'uk_UA',u:'на головну'},vi:{n:'Tiếng Việt',og:'vi_VN',u:'về trang chủ'}};
export const PRELOZ=c=>/^\/(|objevovat\/|pribeh\/|hry\/|obyvatele\/|historie\/|hornictvi\/|prochazky\/|kalendar\/|mista\/([a-z-]+\/)?)$/.test(c);
const INL=new Set(['a','b','strong','em','i','small','sup','sub','span','br']),PRAZDNE=new Set(['br','img','input','meta','link','source','wbr']);
const TOK=/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>|<[^>]+>|[^<]+/gi;
const jm=t=>(t.match(/^<\/?([a-z0-9]+)/i)||[])[1]?.toLowerCase(),pism=s=>/[A-Za-zÀ-ž]{2}/.test(s.replace(/<\d+\/?>|<\/\d+>|&[a-z]+;/g,''));
export const klic=s=>s.replace(/&nbsp;|\u00a0/g,' ').replace(/\s+/g,' ').trim();
/* tr(klíč, druh) vrátí překlad nebo undefined */
function usek(tk,tr){ // tk: text, značky v řádku, svg
 const text=i=>tk[i][0]!=='<';if(!tk.some((t,i)=>text(i)&&t.trim()))return tk.join('');
 // párování
 const par=new Array(tk.length).fill(-1),z=[];tk.forEach((t,i)=>{if(text(i)||/^<(svg|!--|script|style)/i.test(t)||PRAZDNE.has(jm(t)))return;if(t[1]==='/'){const j=z.findLastIndex(k=>jm(tk[k])===jm(t));if(j>=0){const k=z[j];z.length=j;par[i]=k;par[k]=i}}else z.push(i)});
 // nepárové značky dělí úsek
 const ne=tk.findIndex((t,i)=>!text(i)&&par[i]<0&&!/^<(svg|br|!--)/i.test(t)&&!PRAZDNE.has(jm(t)));
 if(ne>=0)return usek(tk.slice(0,ne),tr)+tk[ne]+usek(tk.slice(ne+1),tr);
 // děti nejvyšší úrovně
 const d=[];for(let i=0;i<tk.length;i++){if(text(i)||par[i]<0)d.push([i,i]);else{d.push([i,par[i]]);i=par[i]}}
 const primy=d.some(([a])=>text(a)&&tk[a].trim()&&pism(tk[a])||text(a)&&/[,.:]/.test(tk[a]));
 if(!primy)return d.map(([a,b])=>a===b?(text(a)?tk[a]:tk[a]):tk[a]+usek(tk.slice(a+1,b),tr)+tk[b]).join('');
 let L=0,P=d.length;const pr=([a,b])=>a===b&&(!text(a)||!tk[a].trim());while(L<P&&pr(d[L]))L++;while(P>L&&pr(d[P-1]))P--;
 const a=d[L][0],b=d[P-1][1],zn=[],zav={};let k='';for(let i=a;i<=b;i++){if(text(i))k+=tk[i];else if(par[i]<0){zn.push(tk[i]);k+=`<${zn.length}/>`}else if(par[i]>i){zn.push([tk[i],tk[par[i]]]);zav[par[i]]=zn.length;k+=`<${zn.length}>`}else k+=`</${zav[i]}>`}
 const ml=k.match(/^\s*/)[0],mp=k.match(/\s*$/)[0],kk=klic(k);if(!pism(kk)&&!/\d,\d/.test(kk))return tk.join('');
 const p=tr(kk,'t');if(p===undefined)return tk.join('');
 return tk.slice(0,a).join('')+ml+p.replace(/<(\/?)(\d+)(\/?)>/g,(m,z1,n,z2)=>{const t=zn[n-1];return Array.isArray(t)?t[z1?1:0]:t||''})+mp+tk.slice(b+1).join('')}
const deEnt=s=>s.replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'),ent=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const atr=(t,tr)=>t.replace(/\b(alt|title|aria-label|placeholder)="([^"]+)"/g,(m,a,v)=>{if(!pism(v))return m;const p=tr(klic(v),'a');return p===undefined?m:`${a}="${p.replace(/"/g,'&quot;')}"`});
const NE=/^(id|c|u|l|a|pic|ph|img|g|fx|t\d|st|deg|el|de)$/;
const data=(o,tr,k='')=>typeof o==='string'?(pism(o)&&!/^(https?:|\/|#|[a-z0-9_-]+$)/.test(o)?(x=>x===undefined?o:deEnt(x))(tr(klic(ent(o)),'d')):o):Array.isArray(o)?o.map(x=>data(x,tr,k)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([q,v])=>[q,NE.test(q)&&typeof v==='string'||q==='ph'?v:data(v,tr,q)])):o;
const DATA=new Set(['PL','WALKS','CAL','FACTS','PCAT','MONG','MON','CCAT']);
export const JS=new Set(); // texty ze skriptů, plní se v T('…')
const T1=/\bT\('((?:[^'\\]|\\.)*)'/g;
const skript=(t,tr,j,texty)=>{
 t=t.replace(/const (PL|WALKS|CAL|FACTS|PCAT|CCAT)=([\[{][\s\S]*?[\]}])(?=;|,\$=)/g,(m,n,q)=>{try{return`const ${n}=${JSON.stringify(data(JSON.parse(q),tr)).replace(/</g,'\\u003c')}`}catch(e){console.log('nečitelná data',n,e.message);return m}});
 if(!/^<script[^>]*src=/.test(t))t=t.replace(/'(\/(?:[a-z-]+\/)*(?:#[a-z-]*)?)'/g,(m,a)=>`'${adresa(j,a)}'`);
 return t};
const LDK=new Set(['name','headline','description']);
const ldp=(o,tr,u)=>Array.isArray(o)?o.map(x=>ldp(x,tr,u)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='inLanguage'&&o['@type']!=='VideoObject'?u.j:typeof v==='string'?(LDK.has(k)&&o['@type']!=='Person'&&o['@type']!=='VideoObject'?(p=>p===undefined?v:deEnt(p))(tr(klic(ent(v)),'l')):/^(url|item)$/.test(k)?u.adr(v):v):ldp(v,tr,u)])):o;
const U='https://krupkanadlani.cz';
export const adresa=(j,h)=>{const m=h.match(/^(\/[^#?]*)(.*)$/);return m&&PRELOZ(m[1])?`/${j}${h}`:h};
export function prelozStranku(h,c,j,tr,texty={}){
 // texty ze skriptů stránky
 const L={};for(const m of h.matchAll(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/g)){const u=m[0].match(/src="\/web\/([a-z]+)\.js/);for(const q of((u&&texty[u[1]])||m[0]).matchAll(T1)){const k=q[1].replace(/\\'/g,"'"),p=tr(klic(k),'j');if(p!==undefined)L[k]=p}}
 const ven=[];let bl=[];const vyl=()=>{if(bl.length){ven.push(usek(bl,tr));bl=[]}};
 for(const t of h.match(TOK)){
  if(/^<script/i.test(t)){vyl();ven.push(/^<script type="application\/ld\+json"/.test(t)?t.replace(/>([\s\S]*)</,(m,x)=>'>'+JSON.stringify(ldp(JSON.parse(x),tr,{j,adr:v=>v.startsWith(U+'/')?U+adresa(j,v.slice(U.length)):v})).replace(/</g,'\\u003c')+'<'):skript(t,tr,j));continue}
  if(/^<(style|!)/i.test(t)){vyl();ven.push(t);continue}
  if(t[0]!=='<'){bl.push(t);continue}
  if(/^<svg/i.test(t)){bl.push(atr(t,tr));continue}
  const n=jm(t),x=atr(t,tr);if(INL.has(n))bl.push(x);else{vyl();ven.push(n==='meta'&&/name="description"|og:(title|description)/.test(t)?x.replace(/content="([^"]+)"/,(m,v)=>{const p=tr(klic(v),'m');return p===undefined?m:`content="${p.replace(/"/g,'&quot;')}"`}):x)}}
 vyl();let o=ven.join('');
 o=o.replace('<html lang="cs">',`<html lang="${j}">`).replace(/(<link rel="canonical" href=")[^"]*/,`$1${U}/${j}${c}`).replace('content="cs_CZ"',`content="${JAZ[j].og}"`).replace(/(og:url" content=")[^"]*/,`$1${U}/${j}${c}`);
 // odkazy: přeložené stránky do stejného jazyka, ostatní jsou zatím česky
 o=o.replace(/<a\b([^>]*?)\shref="(\/[^"]*)"([^>]*)>/g,(m,a,h2,b)=>{if(/\bdata-j\b/.test(a+b))return m;const n=adresa(j,h2);return n!==h2?`<a${a} href="${n}"${b}>`:/^\/(img|web|film)\//.test(h2)?m:`<a${a} href="${h2}" hreflang="cs"${b}>`});
 o=o.replace("var L10N=0,J=''",()=>`var L10N=${JSON.stringify(L).replace(/</g,'\\u003c')},J='/${j}'`);
 return o}
export const hreflang=c=>PRELOZ(c)?[['cs',c],...Object.keys(JAZ).map(j=>[j,`/${j}${c}`]),['x-default',c]].map(([j,a])=>`<link rel="alternate" hreflang="${j}" href="${U}${a}">`).join(''):'';
/* přepínač v hlavičce */
const GLOB='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
export const prepinac=(c,j)=>{const ano=PRELOZ(c),r=(k,n,u,d)=>`<a href="${u}" lang="${k}" hreflang="${k}" data-j${k===j?' aria-current="true"':''}>${n}${d?`<small>${d}</small>`:''}</a>`;
 return`<details class="jz"><summary aria-label="Jazyk / Language">${GLOB}<span>${j.toUpperCase()}</span></summary><div>${r('cs','Čeština',c||'/')}${Object.entries(JAZ).map(([k,v])=>r(k,v.n,ano?`/${k}${c}`:`/${k}/`,ano?'':v.u)).join('')}${ano?'':'<p>Tahle stránka je zatím jen česky.</p>'}</div></details>`};
/* Slovník a vzory vět, které se skládají z čísel a názvů. Podoba vzoru v jazyce je v oddílu @vzory slovníku:
   $1 přeloží první část, $1= ji nechá, jak je. */
const MES='ledna|února|března|dubna|května|června|července|srpna|září|října|listopadu|prosince',CAS='((?:\\d+ h ?)?(?:\\d+ min)?)';
const VZ={foto:'(.+)\\. Foto: <1>(.+)</1>, (.+)',blizko:'<1>(.+)</1>, ([\\d,]+ k?m) vzdušnou čarou\\. (.+)',trasa:`<1>(.+)</1>: ([\\d,]+ km), asi ${CAS}\\. (.+)`,delka:`([\\d,]+ km), asi ${CAS}`,hmin:'(\\d+) h (\\d+) min',h:'(\\d+) h',min:'(\\d+) min',km:'([\\d ,]+) km',m:'([\\d ,]+) m',mapa:'Mapa: (.+)',mapat:'Mapa trasy (.+)',profil:'Výškový profil: start (\\d+) m n\\. m\\., cíl (\\d+) m n\\. m\\.',profila:'Výškový profil od (\\d+) do (\\d+) metrů nad mořem',zastavka:'<1>([^<]+)</1>\\. (.+)',drob2:'<1>(.+)</1> › <2>(.+)</2> › (.+)',drob1:'<1>([^<]+)</1> › ([^<]+)',datum:`(\\d+)\\. (${MES})`,rok:'(\\d{4}): (.+)',era:'(.+), (\\d+) až (\\d+)',datx:`(\\d+\\. (?:${MES})): (.+)`,cislo:'<1>([\\d ,]+ ?(?:km|m|min|h \\d+ min|h)?)</1> (.+)'};
export const VZORY=Object.keys(VZ);
export function slovnik(R,j){const f=`${R}/nastroje/preklady/${j}.json`,s=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{},chybi=new Map,pouz=new Set;
 const vz=Object.entries(s['@vzory']||{}).map(([k,v])=>[new RegExp('^'+VZ[k]+'$'),v]),cis=x=>j==='en'?x.replace(/(\d),(\d)/g,'$1.$2'):x;
 const tr0=k=>{if(/^(GPS: .*|Mapy\.cz|[a-z-]+\.(cz|eu))$/.test(k))return k;if(k in s){pouz.add(k);return s[k]}
  for(const[r,v]of vz){const m=k.match(r);if(!m)continue;let ok=true;const q=v.replace(/\$(\d)(=?)/g,(z,n,e)=>{const x=(m[n]||'').trim();if(e||!x)return cis(x);const p=tr0(x)??tr0(x.endsWith('.')?x.slice(0,-1):x+'.');if(p===undefined){ok=false;return''}return p});if(ok)return q.replace(/([.!?。])\.(?=$|\s)/g,'$1')}
  return pism(k)?undefined:cis(k)};
 const tr=(k,d)=>{const p=tr0(k);if(p===undefined&&!chybi.has(k))chybi.set(k,d);return p};
 const kl=Object.keys(s).filter(k=>k.length>7&&k[0]!=='@');
 const hledej=([t,o,u,x])=>{const c=u.replace(/#.*/,''),hra=/^\/([a-z]+\.html|dul\/)$/.test(c);if(!PRELOZ(c)&&!hra)return null;const n=tr(klic(ent(t)),'h'),q=tr(klic(ent(o)),'h');if(n===undefined||q===undefined)return null;const e=ent(x||'').toLowerCase();return[deEnt(n),deEnt(q)+(hra?' (CZ)':''),adresa(j,u),deEnt(kl.filter(k=>e.includes(k.toLowerCase())).map(k=>s[k]).join(' ')+' '+t).replace(/<[^>]+>/g,'').toLowerCase()]};
 return{tr,chybi,pouz,s,hledej}}
