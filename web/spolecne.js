/* Společné funkce stránek: uložená nastavení, zvětšené fotky, hlášky a sdílení. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const has=k=>!!PH[k];
const credit=k=>{const p=PH[k];return `${esc(p.a.replace(/^User:/,''))}, ${esc(p.l)}`};
let lbList=[],lbI=0;
const lbShow=()=>{const k=lbList[lbI],p=PH[k];$('#lbi').src='/img/'+k+'.jpg';$('#lbi').alt=p.c||p.t;$('#lbc').innerHTML=`${esc(p.c||'')}${p.c?' · ':''}<a href="${esc(p.u)}">${credit(k)}</a>`};
const openLB=(list,k)=>{lbList=list.filter(has);lbI=Math.max(0,lbList.indexOf(k));lbShow();$('#lb').classList.add('show');$('#lbx').focus()};
const closeLB=()=>$('#lb').classList.remove('show');
if($('#lb')){$('#lbx').onclick=closeLB;$('#lbp').onclick=()=>{lbI=(lbI-1+lbList.length)%lbList.length;lbShow()};$('#lbn').onclick=()=>{lbI=(lbI+1)%lbList.length;lbShow()};
$('#lb').addEventListener('click',e=>{if(e.target.id==='lb')closeLB()});
document.addEventListener('keydown',e=>{if(!$('#lb').classList.contains('show'))return;if(e.key==='Escape')closeLB();if(e.key==='ArrowLeft')$('#lbp').click();if(e.key==='ArrowRight')$('#lbn').click()});
document.addEventListener('click',e=>{const f=e.target.closest('[data-lb]');if(f){openLB(f.dataset.set.split(','),f.dataset.lb)}});}
const fig=(k,cap,set,cls='')=>has(k)?`<figure class="${cls}" data-lb="${k}" data-set="${set}"><img src="/img/t/${k}.jpg" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}<small>${T('Foto')}: ${credit(k)}</small></figcaption></figure>`:'';
const km=d=>d>=950?(d/1000).toFixed(1).replace('.',J==='/en'?'.':',')+' '+T('km'):Math.max(10,Math.round(d/10)*10)+' '+T('m');
let tT=0;const toast=(m,btn,fn)=>{const e=$('#toast');e.innerHTML=`<span>${esc(m)}</span>${btn?`<button class="btn">${esc(btn)}</button>`:''}`;e.classList.add('show');if(btn)e.querySelector('button').onclick=()=>{e.classList.remove('show');fn()};clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('show'),btn?15000:5000)};
const share=async(text,hash,adr)=>{const url=adr||location.href.split('#')[0]+(hash?'#'+hash:'');if(navigator.share){try{await navigator.share({title:'Krupka na dlani',text,url})}catch(e){}return}try{await navigator.clipboard.writeText(text+' '+url);toast(T('Odkaz je zkopírovaný.'))}catch(e){toast(url)}};
const mins=w=>{const m=Math.round((w.len/4000*60+w.up/10)/5)*5||5;return m>=60?`${Math.floor(m/60)} h${m%60?' '+m%60+' min':''}`:m+' min'};
