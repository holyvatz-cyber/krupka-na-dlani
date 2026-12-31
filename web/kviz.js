/* Kvíz o Krupce. */
let qi=0,qs=0,qa=false;const QN=12,mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};let QZ=[];const newQ=()=>{QZ=mix(QUIZ).slice(0,QN).map(([q,o,ok,ex])=>{const m=mix(o.map((_,i)=>i));return [q,m.map(i=>o[i]),m.indexOf(ok),ex]})};newQ();
const qBest=()=>{const b=store.get('kr-best',null);$('#qbest').textContent=b!==null?`Váš nejlepší výsledek: ${b} z ${QZ.length}`:'Zatím jste kvíz nehráli.'};
const drawQ=()=>{$('#qscore').textContent=`${qs}/${QZ.length}`;$('#qbar').style.width=(qi/QZ.length*100)+'%';
 if(qi>=QZ.length){const b=store.get('kr-best',0);if(qs>b)store.set('kr-best',qs);qBest();
  $('#qbox').innerHTML=`<div class="qn">Hotovo</div><h3>${qs===QZ.length?'Bezchybně! Jste pravý krupský patriot.':qs>=8?'Výborně, Krupku znáte dobře.':'Dobrý začátek. Projděte si historii a mapu a zkuste to znovu.'}</h3><div class="drow"><button class="btn" id="qre">Hrát s novými otázkami</button><button class="btn ghost" id="qsh">Vyzvat známé</button></div>`;$('#qre').onclick=()=>{qi=0;qs=0;newQ();drawQ()};$('#qsh').onclick=()=>share(`V kvízu o Krupce mám ${qs} z ${QZ.length}. Kolik dáte vy?`);return}
 const [q,o]=QZ[qi];qa=false;
 $('#qbox').innerHTML=`<div class="qn">Otázka ${qi+1} z ${QZ.length}</div><h3>${esc(q)}</h3><div class="opts">${o.map((t,i)=>`<button class="opt" data-o="${i}">${esc(t)}</button>`).join('')}</div><div class="qfb" id="qfb" aria-live="polite"></div>`};
$('#qbox').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b&&!qa){qa=true;const [,,ok,ex]=QZ[qi];const i=+b.dataset.o;
 document.querySelectorAll('.opt').forEach(x=>{if(+x.dataset.o===ok)x.classList.add('ok')});if(i!==ok)b.classList.add('bad');else qs++;
 $('#qscore').textContent=`${qs}/${QZ.length}`;$('#qfb').innerHTML=`${i===ok?'Správně. ':'Bohužel. '}${esc(ex)} <button class="btn" id="qnx" style="margin-left:8px">${qi+1<QZ.length?'Další otázka':'Výsledek'}</button>`;$('#qnx').onclick=()=>{qi++;drawQ()};$('#qnx').focus()}});
qBest();drawQ();
