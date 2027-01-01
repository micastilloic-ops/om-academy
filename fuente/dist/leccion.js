'use strict';
/* v11 · Motor de Aprende: portada por bloques, lecciones, prueba de unidad, repaso espaciado, apuntes y temario */
A.srs??={};A.units??={}
/* lecciones a medias: lo que queda por hacer de cada una */
const CUR=load('omCur',{l:{}});CUR.l??={}
const enCurso=id=>{let c=CUR.l[id];return c&&c.q?.length&&c.s>0?c:null}
const ALL=[...LES,...ULES],findL=id=>ALL.find(l=>l.id===id)
const EXK=new Map(ALL.flatMap(l=>l.ex.map(e=>[e.key,e])))
A.weak=(A.weak||[]).map(w=>EXK.has(w)?w:hash(w)).filter(w=>EXK.has(w))
const SRSD=[1,3,7,16,35,90]
function remember(e,ok){let s=A.srs[e.key]||{n:0};s.n=ok?Math.min(s.n+1,SRSD.length):0;s.due=now()+(ok?SRSD[s.n-1]:.5)*DAY;A.srs[e.key]=s;A.weak=ok?A.weak.filter(k=>k!==e.key):[...new Set([...A.weak,e.key])]}
const dueEx=()=>Object.entries(A.srs).filter(([k,s])=>s.due<=now()&&EXK.has(k)).sort((a,b)=>a[1].due-b[1].due).map(([k])=>EXK.get(k))
const unitDone=u=>u.lessons.filter(l=>A.done[l.id]).length
const isTheory=e=>e.t==='i'||e.t==='s'||e.t==='d'
function learnHome(){setRoute('')
let next=LES.find(l=>!A.done[l.id]),n=LES.filter(l=>A.done[l.id]).length,due=dueEx().length,reviews=dueList().length,cur=next?next.u.b:-1
view(0,`<div class="wide"><section class="cover">${dusk()}<div class="covertext"><h1>${n?'Sigue donde lo dejaste':'De cero a entender una planta'}</h1><p>${next?(n?next.title+', en «'+next.u.n+'».':'No necesitas saber nada. Empezamos por qué es un kilovatio.'):'Has terminado el temario. Ahora, turnos en la planta.'}</p>${next?link(n?'Continuar':'Empezar','l-'+next.id,'go'):link('Ir a la planta','planta','go')}</div></section>
<div class="stats"><span>${ico('fire')}<b>${streak()}</b> días seguidos</span><span>${ico('star')}<b>${A.xp}</b> puntos</span><span>${ico('ok')}<b>${n}/${LES.length}</b> lecciones</span></div>
${n?`<article class="daily"><div><h3>Repaso</h3><p>${due?(due===1?'Hay 1 ejercicio':'Hay '+due+' ejercicios')+' que toca recordar hoy.':'Nada pendiente. Puedes hacer una ronda mezclada.'}</p></div>${link('Repasar','practica','go')}</article>`:''}
<h2 class="tcurso">Los equipos</h2><p class="sub">Qué piezas tienen y qué hace cada una. <a href="#equipos">Ver la lista</a></p><div class="eqs">${FICHAS.map(f=>`<a href="#e-${f.id}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${f.ic}"/></svg>${f.c}</a>`).join('')}</div>
<h2 class="tcurso">El curso</h2>
<div class="blocks">${BLOCKS.map(([bn,bd],b)=>{let us=UNITS.filter(u=>u.b===b),t=us.reduce((a,u)=>a+u.lessons.length,0),d=us.reduce((a,u)=>a+unitDone(u),0)
return`<details class="block" data-k="b${b}" ${abre('b'+b,b===cur)}><summary><span class="bn">${b+1}</span><span class="bt"><b>${bn}</b><small>${bd}</small></span><span class="bp">${d}/${t}</span></summary><div class="course">${us.map(u=>unitHTML(u,next)).join('')}</div></details>`}).join('')}</div>
<p class="tema"><a href="#temario">Temario completo y de dónde sale</a></p><div class="fincurso"></div>
<p class="note">Formación no oficial. No habilita para trabajar en instalaciones eléctricas.</p></div>`)}
/* recuerda lo que se abre y se cierra a mano mientras dura la visita */
const ABRE=new Map(),abre=(k,def)=>(ABRE.get(k)??def)?'open':''
app.addEventListener('click',e=>{let d=e.target.closest('summary')?.parentElement;if(d?.dataset.k)ABRE.set(d.dataset.k,!d.open)})
function unitHTML(u,next){let d=unitDone(u)
return`<section style="--u:${u.c}" id="u${u.i}"><details data-k="u${u.i}" ${abre('u'+u.i,next?.u===u)}><summary class="unit"><span><small>Unidad ${u.i+1}${A.units[u.i]?', prueba superada':''}</small><h2>${u.n}</h2><p>${u.d}</p></span><span class="bp">${d}/${u.lessons.length}</span></summary><ol class="lessons">${u.lessons.map(l=>{let k=A.done[l.id],now_=next&&next.id===l.id;return`<li class="${k?'done':now_?'now':''}"><a href="#l-${l.id}"><span class="dot">${k?ico('ok'):now_?ico('play'):''}</span><span>${LES.find(x=>x.id===l.id).title}${enCurso(l.id)?`<small class="amedias">A medias: ${enCurso(l.id).s} de ${enCurso(l.id).n}</small>`:''}</span></a></li>`}).join('')}</ol>
<div class="chips">${link('Apuntes','apuntes-'+u.i)}${link(A.units[u.i]?'Repetir la prueba':d?'Prueba de la unidad':'Ya me lo sé: hacer la prueba','prueba-'+u.i)}</div>
<a class="reto uni ${A.done['u'+u.i]?'done':''}" href="#l-u${u.i}">${ico(A.done['u'+u.i]?'ok':'star')}<span><small>Opcional</small>Nivel universitario</span></a>
${FICHAS.filter(f=>u.eq.includes(f.eq)||f.u===u.i).map(f=>`<a class="reto" href="#e-${f.id}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${f.ic}"/></svg><span><small>Equipo: piezas, 3D y simulador</small>${f.n}</span></a>`).join('')}${u.mis.map(id=>{let m=MISSIONS.find(x=>x.id===id),ok=M.m[id]?.level;return`<a class="reto ${ok?'done':''}" href="#m-${id}">${ico(ok?'ok':'star')}<span><small>Misión</small>${m.title}</span></a>`}).join('')}</details></section>`}
/* sesiones */
function practice(){let due=dueEx(),seen=ALL.filter(l=>A.done[l.id]).flatMap(l=>l.ex.filter(e=>!isTheory(e)))
if(!seen.length&&!due.length)return learnHome();setRoute('practica');let ex=due.slice(0,12),rest=shuffle(seen.filter(e=>!ex.includes(e)));while(ex.length<8&&rest.length)ex.push(rest.pop())
play({id:'practica',mode:'repaso',u:{c:'#ff8a1f',eq:[]},title:'Repaso',ex:shuffle(ex)})}
function unitTest(i){let u=UNITS[i];if(!u)return learnHome();setRoute('prueba-'+i)
let by=u.lessons.map(l=>shuffle(l.ex.filter(e=>!isTheory(e)))),ex=[];while(ex.length<12&&by.some(a=>a.length))by.forEach(a=>{if(a.length&&ex.length<12)ex.push(a.pop())})
play({id:'prueba',mode:'prueba',u,title:'Prueba: '+u.n,ex:shuffle(ex)})}
/* evita separar el número de su unidad al partir línea */
const nbsp=el=>{let w=document.createTreeWalker(el,4),n;while(n=w.nextNode())if(/\d /.test(n.data))n.data=n.data.replace(/(\d) (?=(?:°C|%|€|×?[kMGmµ]?(?:V|A|W|Ω|Hz|VA|var|Wh|Ah|h|s|m)(?:h|p)?(?:\/m)?²?|mm²)(?![\wáéíóúñ]))/g,'$1\u00a0')}
const help=e=>{let l=findL(e.les);if(!l)return null;let is=x=>x.t==='i'||x.t==='d';for(let k=e.n-1;k>=0;k--)if(is(l.ex[k]))return l.ex[k];return l.ex.find(is)||null}
const demo_=(e,open)=>`<p class="big">${e.intro}</p><ol class="dem">${e.st.map(([f,x],i)=>`<li${open||!i?'':' hidden'}>${eq_(f)}<p>${x}</p></li>`).join('')}</ol><div class="lims"${open?'':' hidden'}><div><b>Hipótesis</b><p>${e.hyp}</p></div><div><b>Dónde deja de valer</b><p>${e.lim}</p></div></div>`
const card=e=>e.t==='d'?demo_(e,1):`${e.pic?PIC[e.pic]||e.pic:''}${e.x?`<p class="big">${e.x}</p>`:''}${e.ej?`<div class="ejb"><b>Ejemplo</b>${tut(...e.ej)}</div>`:''}${e.ojo?`<div class="ojo"><b>Ojo</b><p>${e.ojo}</p></div>`:''}`
const readNum=s=>{let raw=s.trim().replace('−','-').replace(/\s/g,'');if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(raw))raw=raw.replace(/\./g,'');raw=raw.replace(',','.');let v=Number(raw);return!raw||!Number.isFinite(v)?null:v}
function play(arg){let special=typeof arg==='object',les=special?arg:findL(arg);if(!les)return learnHome();if(!special)setRoute('l-'+arg)
let mode=special?arg.mode:'',queue=[...les.ex],total=queue.length,solved=0,good=0,wrong=new Set(),sigue=false
if(!special){let c=enCurso(les.id),q=c?.q.map(i=>les.ex[i]);if(c&&c.n===total&&c.h===hash(les.ex.map(e=>e.key).join())&&q.every(Boolean)){queue=q;solved=c.s;good=c.g;c.w.forEach(i=>wrong.add(les.ex[i]));sigue=true}}
let guarda=()=>{if(special)return;let ix=e=>les.ex.indexOf(e);CUR.l[les.id]={n:total,h:hash(les.ex.map(e=>e.key).join()),q:queue.map(ix),s:solved,g:good,w:[...wrong].map(ix),t:Date.now()};store('omCur',CUR)}
function show(){let src=queue[0];if(!src)return finish()
let e=src;if(src.gen){let[q,a,why,tol]=src.gen();e={...src,q,a,why,tol}}
window.curEx=e;window.curLes=les;window.curMode=mode;window.curAns=null
view(0,`<div class="read duo play" style="--u:${les.u.c}"><div class="top"><a href="#" class="x" aria-label="Salir">✕</a><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${solved}"><i style="width:${100*solved/total}%"></i></div></div><div id="ex"></div><div id="foot" role="status"></div></div>`)
let box=$q('#ex'),foot=$q('#foot'),h=mode==='prueba'?null:help(src),head=`<h2>${e.q}</h2>${e.pic&&!isTheory(e)?PIC[e.pic]||e.pic:''}`
if(!special&&(sigue||A.done[les.id]&&!solved)){let sg=sigue;sigue=false;box.insertAdjacentHTML('beforebegin',`<p class="yahecha" role="status">${ico('ok')}<span>${sg?'Sigues donde lo dejaste.':'Ya has completado esta lección.'}</span><button type="button">${sg?'Empezar de nuevo':'Ir a la siguiente'}</button></p>`)
$q('.yahecha button').onclick=()=>{if(sg){queue=[...les.ex];solved=good=0;wrong.clear();CUR.l[les.id]={t:Date.now()};store('omCur',CUR);show()}else{let nx=LES.find(l=>!A.done[l.id]);jump(nx?'l-'+nx.id:'')}}}
let next=()=>{queue.shift();solved++;guarda();show()}
let answer=(ok,why)=>{let c=box.querySelector('.tile.bad'),n=$q('#num');window.curAns={ok,said:n?n.value:c?c.textContent:''};dispatchEvent(new CustomEvent('om-answer',{detail:{ok,mode}}));box.querySelectorAll('button,input').forEach(b=>b.disabled=true);queue.shift();let first=!wrong.has(src)
if(ok){solved++;if(first){good++;remember(src,true)}A.xp+=first?10:5}else{if(first)remember(src,false);wrong.add(src);if(mode==='prueba')solved++;else queue.push(src)}saveA();guarda()
foot.className=ok?'yes':'no';foot.innerHTML=`<b>${ok?'¡Bien!':mode==='prueba'?'No es correcto.':'Casi. Volverá al final.'}</b><p>${why||''}</p>${!ok&&h?`<details class="again"><summary>Ver otra vez la explicación</summary><h3>${h.q}</h3>${card(h)}</details>`:''}<button class="go">Continuar</button>`;nbsp(foot);foot.querySelector('.go').onclick=show;foot.scrollIntoView({block:'nearest'})}
let aid=()=>{if(!h)return;box.insertAdjacentHTML('beforeend',`<details class="again"><summary>No me acuerdo: ver la explicación</summary><h3>${h.q}</h3>${card(h)}</details>`)}
if(e.t==='i'){box.innerHTML=`<h2>${e.q}</h2>${card(e)}<button class="go">Entendido</button>`;box.querySelector('.go').onclick=next}
else if(e.t==='d'){box.innerHTML=`<h2>${e.q}</h2>${demo_(e)}<button class="go" id="dn">Siguiente paso</button>`
let li=[...box.querySelectorAll('.dem li')],k=1;$q('#dn').onclick=()=>{if(k<li.length){li[k].hidden=false;li[k].scrollIntoView({block:'nearest'});if(++k===li.length){box.querySelector('.lims').hidden=false;$q('#dn').textContent='Entendido'}}else next()}}
else if(e.t==='p'){let P=e.mk(),bad=0,k=0,vals=[];box.innerHTML=`<h2>${e.q}</h2><p class="big">${P.x}</p><p class="note">Ve paso a paso. Dos decimales bastan, salvo que se diga otra cosa.</p><ol id="steps" class="pasos"></ol><form><label for="num" id="pq"></label><input id="num" type="text" inputmode="text" autocomplete="off" placeholder="Escribe el número"><p class="note" id="nmsg" role="status"></p><button class="go">Comprobar</button></form>`
let ask=()=>{$q('#pq').textContent=(k+1)+'. '+P.p[k][0];$q('#num').value='';window.curEx={...e,x:P.x,step:P.p[k][0],a:P.p[k][1],why:P.p[k][2]};nbsp(box)};ask()
box.querySelector('form').onsubmit=ev=>{ev.preventDefault();let v=readNum($q('#num').value);if(v===null){$q('#nmsg').textContent='Escribe solo el número, sin la unidad.';return}$q('#nmsg').textContent='';let[q,a,why,tol]=P.p[k],ok=Math.abs(v-a)<=(tol||Math.abs(a)*.006+.006);if(!ok)bad++;vals.push(v)
$q('#steps').insertAdjacentHTML('beforeend',`<li class="${ok?'si':'no'}"><b>${q}</b><p>${ok?'Bien. ':'Tu respuesta: '+Number(v).toLocaleString('es-ES',{maximumFractionDigits:4,useGrouping:'always'})+'. '}${why}</p></li>`);nbsp($q('#steps'))
if(++k<P.p.length){ask();$q('#num').focus();return}ev.target.remove();window.curEx=e;answer(!bad,bad?`${P.p.length-bad} de ${P.p.length} pasos bien. Volverá con otros datos.`:'Todos los pasos correctos.')};aid()}
else if(e.t==='s'){box.innerHTML=`<h2>${e.q}</h2><div id="draw"></div>${e.ctl.map(([k,t,a,b,s,v])=>`<label>${t}<output id="so-${k}"></output><input type="range" id="sc-${k}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`).join('')}<p class="goal"><b>Reto.</b> ${e.goal}</p><div id="won"></div>`
let done=false,paint=()=>{let v={};e.ctl.forEach(([k,,,,,,u])=>{v[k]=+$q('#sc-'+k).value;$q('#so-'+k).value=es(v[k])+(u?' '+u:'')});$q('#draw').innerHTML=e.draw(v);if(!done&&e.ok(v)){done=true;$q('.goal').classList.add('hit_');$q('#won').innerHTML=`<p class="big">${e.x}</p><button class="go">Continuar</button>`;$q('#won .go').onclick=next}}
$a('#ex input').forEach(i=>i.oninput=paint);paint()}
else if(e.t==='c'){box.innerHTML=head+shuffle(e.opts.map((o,i)=>i)).map(i=>`<button class="tile" data-ok="${i?0:1}">${e.opts[i]}</button>`).join('')
box.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{let ok=b.dataset.ok==='1';b.classList.add(ok?'good':'bad');if(!ok)box.querySelector('[data-ok="1"]').classList.add('good');answer(ok,e.why)});aid()}
else if(e.t==='v'){box.innerHTML=head+`<div class="tf"><button class="tile" data-v="1">Verdadero</button><button class="tile" data-v="0">Falso</button></div>`
box.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{let ok=(b.dataset.v==='1')===e.a;b.classList.add(ok?'good':'bad');answer(ok,e.why)});aid()}
else if(e.t==='n'){box.innerHTML=head+`<form><input id="num" type="text" inputmode="text" autocomplete="off" aria-label="Respuesta numérica" placeholder="Escribe el número"><p class="note" id="nmsg" role="status"></p><button class="go">Comprobar</button></form>`
box.querySelector('form').onsubmit=ev=>{ev.preventDefault();let v=readNum($q('#num').value);if(v===null){$q('#nmsg').textContent='Escribe solo el número, sin la unidad.';return}
let tol=e.tol||Math.abs(e.a)*.005+.0005,ok=Math.abs(v-e.a)<=tol,k=Math.abs(e.a)>0&&[1000,.001].some(f=>Math.abs(v-e.a*f)<=tol*f)
answer(ok,(ok?'':(k?'Te has ido mil veces: revisa el prefijo. ':'')+'Respuesta: '+Number(e.a.toFixed(4)).toLocaleString('es-ES',{maximumFractionDigits:4,useGrouping:'always'})+'. ')+e.why)};aid()}
else if(e.t==='m'){box.innerHTML=head+`<div class="match"><div>${shuffle(e.pairs.map((p,i)=>i)).map(i=>`<button class="tile" data-l="${i}">${e.pairs[i][0]}</button>`).join('')}</div><div>${shuffle(e.pairs.map((p,i)=>i)).map(i=>`<button class="tile" data-r="${i}">${e.pairs[i][1]}</button>`).join('')}</div></div><p class="note">Toca uno de la izquierda y luego su pareja.</p>`
let sel=null,left=e.pairs.length,miss=false
box.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{box.querySelectorAll('[data-l]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b})
box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(!sel)return;if(e.pairs[sel.dataset.l][1]===e.pairs[b.dataset.r][1]){[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('good');x.disabled=true});sel=null;if(!--left)answer(!miss,miss?'Hubo un cruce equivocado: '+e.pairs.map(p=>p.join(' → ')).join('; ')+'.':'Todo emparejado.')}else{miss=true;b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500)}});aid()}
else{box.innerHTML=head+`<ol id="got" class="slots"></ol><div>${shuffle(e.items.map((x,i)=>i)).map(i=>`<button class="tile" data-o="${i}">${e.items[i]}</button>`).join('')}</div><p class="note" id="msg" role="status">Toca los pasos en orden.</p>`
let n=0,miss=false;box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(+b.dataset.o!==n){miss=true;$q('#msg').textContent='Esa va más tarde.';return}b.remove();$q('#msg').textContent='';$q('#got').insertAdjacentHTML('beforeend','<li>'+e.items[n]+'</li>');if(++n===e.items.length)answer(!miss,e.why)});aid()}
nbsp(box);window.scrollTo(0,0);dispatchEvent(new Event('om-screen'))}
function finish(){let clean=!wrong.size,t='',msg='',links=''
if(!A.days.includes(today()))A.days.push(today())
if(mode==='prueba'){let p=Math.round(100*good/total),ok=p>=80;if(ok){A.units[les.u.i]=p;les.u.lessons.forEach(l=>A.done[l.id]??={test:1})}
t=ok?'Unidad superada':'Todavía no';msg=`${good} de ${total} a la primera (${p} %). ${ok?'Las lecciones de la unidad quedan completadas.':'Hace falta un 80 %. Repasa los apuntes y vuelve: las preguntas cambian.'}`
links=ok?'':link('Ver los apuntes','apuntes-'+les.u.i,'go')}
else if(mode){t='Repaso terminado';msg=`${good} de ${total} a la primera. Lo acertado tardará más en volver; lo fallado, menos.`}
else{CUR.l[les.id]={t:Date.now()};store('omCur',CUR);A.done[les.id]={clean:clean||A.done[les.id]?.clean};t='Lección completada';msg=clean?'Sin un solo fallo.':wrong.size+(wrong.size===1?' ejercicio necesitó':' ejercicios necesitaron')+' otra vuelta. Lo verás pronto en el repaso.'
let nx=les.uni?ULES[les.u.i+1]:LES[LES.indexOf(les)+1],last=!les.uni&&(!nx||nx.u!==les.u);links=(last?link('Prueba de la unidad','prueba-'+les.u.i):'')+(nx?link('Siguiente: '+nx.title,'l-'+nx.id,'go'):'')+(les.u.eq[0]?link('Practicar con '+EQ.find(e=>e.id===les.u.eq[0]).name,'eq-'+les.u.eq[0]):'')}
saveA()
view(0,`<div class="read duo win" style="--u:${les.u.c}"><div class="medal">${ico(clean?'star':'ok')}</div><h1>${t}</h1><p class="big">${msg}</p><p>${streak()} ${streak()===1?'día seguido':'días seguidos'}, ${A.xp} puntos</p>${links}${link('Volver al inicio','','')}</div>`)}
show()}
/* apuntes: todas las explicaciones de la unidad seguidas, para leer o consultar */
function notes(i){let u=UNITS[i];if(!u)return learnHome();setRoute('apuntes-'+i)
view(0,`<div class="read duo notes" style="--u:${u.c}"><h1>${u.n}</h1><p class="big">${u.d}</p>${u.lessons.map(l=>{let ex=l.ex.filter(e=>e.t==='i');return`<section><h2>${LES.find(x=>x.id===l.id).title}</h2>${ex.map(e=>`<h3>${e.q}</h3>${card(e)}`).join('')||'<p>Esta lección es solo de ejercicios.</p>'}${link('Hacer la lección','l-'+l.id)}</section>`}).join('')}<section class="unote"><h2>Nivel universitario</h2><p>Al terminar deberías poder:</p><ul>${UNI[i].ob.map(t=>`<li>${t}.</li>`).join('')}</ul>${UNI[i].ex.filter(e=>e.t==='d').map(e=>`<h3>${e.q}</h3>${demo_(e,1)}`).join('')}${link('Hacer el nivel universitario','l-u'+i)}<h3>Para seguir leyendo</h3><ul>${UNI[i].bib.map(t=>`<li>${t}</li>`).join('')}</ul><p class="note">Consulta la edición vigente de cada norma y libro.</p></section><div class="chips">${u.i?link('Unidad anterior','apuntes-'+(u.i-1)):''}${UNITS[i+1]?link('Unidad siguiente','apuntes-'+(i+1)):''}</div></div>`);nbsp(app)}
/* temario y su origen */
const ORIG=[['FP superior: Energías Renovables','Sistemas eléctricos en centrales, subestaciones, telecontrol, riesgo eléctrico, configuración y montaje FV','https://juntadeandalucia.es/boja/2014/160/BOJA14-160-00069-13942-01_00053380.pdf','Currículo de Andalucía (BOJA 160/2014)'],
['FP superior: Sistemas Electrotécnicos y Automatizados','Alterna, máquinas, transformadores, medidas, electrónica, montaje y verificación','https://www.boe.es/boe/dias/2010/10/08/pdfs/BOE-A-2010-15355.pdf','RD 1127/2010 (BOE)'],
['Certificado ENAE0108','Electrotecnia, replanteo, montaje y mantenimiento FV: 540 horas','https://web.lanbide.eus/descargas/egailancas/certificados/normativa/ENAE0108_NOR.pdf','Normativa ENAE0108'],
['Grado en Ingeniería Eléctrica, UNED','Circuitos, máquinas, alta tensión, electrónica industrial, sistemas eléctricos y FV','https://www.uned.es/universidad/inicio/dam/jcr:2a6e295b-1c03-462f-8542-507abd9b4322/ING-ELECTRICA-NUEVO-26-27-QR.pdf','Plan 2026-27'],
['Grado en Ingeniería Eléctrica, Málaga','Redes, máquinas, baja y alta tensión, centrales, explotación','https://www.uma.es/grado-en-ingenieria-electrica/cms/menu/informacion-grado/plan-de-estudios','Plan de estudios'],
['NABCEP PVCMS','Puesta en marcha y mantenimiento FV','https://www.nabcep.org/wp-content/uploads/2021/02/NABCEP-Specialist-JTA-2-25-21.pdf','Análisis de tareas'],
['NABCEP OMAT','Técnico de O&M: seguridad, base, infraestructura y mantenimiento','https://www.nabcep.org/wp-content/uploads/2026/01/OMAT-JTA-v.2026.5.Final_.pdf','Análisis de tareas 2026'],
['Laborelec: BESS','Tecnologías, integración, seguridad, operación y negocio de baterías','https://www.laborelec.com/wp-content/uploads/2026/08/2026_Laborelec-BESS_Training_Detailed_Programme.pdf','Programa 2026']]
function syllabus(){setRoute('temario');let q=LES.reduce((a,l)=>a+l.ex.filter(e=>!isTheory(e)).length,0),x=LES.reduce((a,l)=>a+l.ex.filter(isTheory).length,0)
view(0,`<div class="wide"><h1>El temario</h1><p class="lead">${UNITS.length} unidades, ${LES.length} lecciones, ${x} explicaciones y ${q} ejercicios. Cada unidad indica dónde se estudia en la enseñanza reglada o en el sector.</p><p>Además, ${ULES.length} lecciones opcionales de nivel universitario, con ${ULES.reduce((a,l)=>a+l.ex.filter(e=>e.t==='d').length,0)} demostraciones, ${ULES.reduce((a,l)=>a+l.ex.filter(e=>e.t==='p').length,0)} problemas largos con datos nuevos cada vez y bibliografía. Se apoyan en cálculo de primer curso.</p>
${BLOCKS.map(([bn],b)=>`<h2>${b+1}. ${bn}</h2><div class="syl">${UNITS.filter(u=>u.b===b).map(u=>`<article><h3>${u.i+1}. ${u.n}</h3><p>${u.lessons.map(l=>`<a href="#l-${l.id}">${LES.find(x=>x.id===l.id).title}</a>`).join(', ')}. <a href="#l-u${u.i}">Nivel universitario</a>.</p><p class="note">${u.st}</p></article>`).join('')}</div>`).join('')}
<h2>Planes consultados</h2><div class="syl">${ORIG.map(([a,b,h,t])=>`<article><h3>${a}</h3><p>${b}.</p><a target="_blank" rel="noopener" href="${h}">${t}</a></article>`).join('')}</div>
<h2>Lo que este curso no cubre</h2><p>Un grado incluye también cálculo, física, mecánica de fluidos, resistencia de materiales y proyectos. La FP y el certificado incluyen cientos de horas de taller y prácticas en empresa. Aquí tienes la base técnica para entender y diagnosticar; el título, la práctica y la autorización se obtienen fuera.</p></div>`)}
