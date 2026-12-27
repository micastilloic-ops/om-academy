'use strict';
/* v9 · Modo Planta: incidencias simuladas. Cada acción cuesta minutos; la avería sigue perdiendo energía. Datos ficticios. */
const P=load('omP9',{solved:{},best:0}),saveP=()=>store('omP9',P)
/* equipos: 6 inversores, centro de MT, red */
const INC=[
{id:'sombra',alarm:'INV-02 produce menos que sus vecinos desde las 15:00',at:'i2',sky:'sol',pw:[280,215,281,279,280,282],loss:65,
 info:{i2:'MPPT 7: 4,1 A. Resto de MPPT: 9,8 A. Temperatura normal. Sin consigna.',w:'Irradiancia estable. Sol bajo por el oeste.',h:'Ayer y anteayer: misma caída a la misma hora, se recupera al atardecer.'},need:['i2','h'],
 actions:[['Programar inspección visual del campo del MPPT 7','El patrón horario apunta a sombra o suciedad, y hay que verlo en el campo.'],['Sustituir el inversor','Los otros 11 MPPT funcionan: no hay motivo.'],['Reset remoto','Un reset no quita una sombra.']]},
{id:'riso',alarm:'INV-04 no arranca: aislamiento bajo',at:'i4',sky:'lluvia',pw:[140,142,139,0,141,140],loss:140,
 info:{i4:'Estado: espera. Riso baja. No conecta.',w:'Lluvia nocturna. Humedad 95 %.',h:'Segunda mañana húmeda con el mismo aviso.'},need:['i4','h'],safety:true,
 actions:[['Enviar técnico autorizado a medir por ramas, con descargo','Localiza el ramal sin improvisar y con seguridad.'],['Forzar el arranque','La protección impide conectar por un motivo: nunca se puentea.'],['Cerrar: era la humedad','La coincidencia no prueba la causa y puede repetirse.']]},
{id:'ppc',alarm:'Toda la planta limitada a 180 kW por inversor',at:'all',sky:'sol',pw:[180,180,180,180,180,180],loss:600,
 info:{i1:'Potencia 180 kW. Consigna recibida: 180 kW. Temperatura normal.',w:'Irradiancia alta y estable.',ppc:'Orden del operador de red a las 12:25: limitar exportación.'},need:['ppc'],
 actions:[['Registrar la limitación y confirmar con el operador cuándo termina','No es avería: es una orden externa.'],['Enviar técnico a los ventiladores','La potencia sigue una consigna; no hay indicio térmico.'],['Anular la consigna desde el SCADA','Incumplirías una orden del operador de red.']]},
{id:'coms',alarm:'INV-05 aparece a 0 kW con datos congelados',at:'i5',sky:'sol',pw:[280,281,279,280,null,282],loss:0,
 info:{i5:'Última muestra hace 47 minutos. Todos los valores idénticos.',m:'El contador del centro suma la energía de seis inversores, no de cinco.',w:'Irradiancia alta.'},need:['i5','m'],
 actions:[['Revisar el enlace de comunicaciones del equipo','Produce, pero no informa.'],['Sustituir el inversor por parada','El contador indica que sigue produciendo.'],['Anotar producción perdida de 280 kW','No hay pérdida demostrada: es un fallo de dato.']]},
{id:'termico',alarm:'INV-06 baja potencia al mediodía',at:'i6',sky:'sol',pw:[281,280,282,279,281,205],loss:76,
 info:{i6:'Temperatura interna muy superior a la de sus vecinos. Modo: limitación térmica. Sin consigna.',w:'Calor. Irradiancia estable.',h:'Empeora cada día de la semana a las horas de calor.'},need:['i6'],safety:true,
 actions:[['Planificar revisión de la refrigeración por personal autorizado','El modo está confirmado; la causa del calentamiento, por ver.'],['Cambiar ventiladores sin mirar','Aún no sabes si el problema es el ventilador, el filtro u otro.'],['Ignorar: es normal con calor','Sus vecinos, con el mismo calor, no limitan.']]},
{id:'q1',alarm:'La planta entera deja de exportar',at:'mt',sky:'sol',pw:[0,0,0,0,0,0],loss:1680,
 info:{mt:'Relé: función 51, orden de disparo. Q1 abierto 65 ms después.',red:'La red mantiene 20 kV.',osc:'Aún no hay oscilografía ni inspección del transformador.'},need:['mt','red'],safety:true,
 actions:[['No reponer: pedir registros e inspección antes de cerrar Q1','El disparo está confirmado; el origen, no.'],['Reponer Q1 ahora para recuperar producción','Cerrar sobre un defecto puede agravar el daño.'],['Pedir un transformador nuevo','No hay prueba de daño en el transformador.']]},
{id:'nube',alarm:'Aviso del cliente: «la planta ha caído a la mitad»',at:'all',sky:'nube',pw:[132,129,135,131,128,133],loss:0,
 info:{i1:'Potencia 132 kW. Sin alarmas ni consigna.',w:'Irradiancia: ha bajado a menos de la mitad en 10 minutos.',h:'Los seis inversores bajan a la vez y por igual.'},need:['w'],
 actions:[['Explicar al cliente: baja el recurso, no hay avería','La irradiancia y el alcance común lo explican.'],['Enviar un técnico a cada inversor','Gasto sin indicio de fallo.'],['Reiniciar la planta','Un reinicio no trae el sol.']]},
{id:'celda',alarm:'La batería deja de descargar con el 24 % de carga',at:'bess',sky:'nube',pw:[96,95,97,96,94,96],loss:900,
 info:{bess:'BMS: límite por tensión mínima de celda. Una celda a 2,71 V; el resto, entre 3,19 y 3,22 V.',h:'La celda baja se separa del resto un poco más en cada ciclo.',w:'Nublado. No afecta a la batería.'},need:['bess','h'],safety:true,
 actions:[['Abrir caso con el fabricante y planificar equilibrado o revisión del módulo','El BMS protege la celda más débil: la dispersión creciente es el problema.'],['Anular el límite del BMS para seguir descargando','Sobredescargar una celda puede dañarla y crear un riesgo de seguridad.'],['Recalibrar el SoC y olvidarlo','La tensión de esa celda está medida; no es solo un porcentaje mal estimado.']]},
{id:'gas',alarm:'Detección de gas inflamable en el contenedor de baterías',at:'bess',sky:'sol',pw:[280,281,279,280,282,281],loss:0,
 info:{bess:'Detector de gas: activo. Temperatura de un módulo subiendo. Ventilación en marcha.',plan:'Plan de emergencia: no acercarse, evacuar, avisar al 112 y al responsable, informar de la tecnología LFP.',osc:'Sin relación con esta alarma.'},need:['bess','plan'],
 actions:[['Evacuar, avisar a emergencias y mantener a todos a distancia','Un módulo en fuga térmica libera gas inflamable y tóxico. La prioridad son las personas.'],['Abrir la puerta para ventilar y mirar','Puede haber una atmósfera explosiva dentro.'],['Mandar a un técnico con extintor','No es un fuego que un técnico deba atacar: actúan los servicios de emergencia según el plan.']]}]
const SRC={i1:['Datos de INV-01',5],i2:['Datos de INV-02',5],i4:['Datos de INV-04',5],i5:['Datos de INV-05',5],i6:['Datos de INV-06',5],w:['Estación meteorológica',3],h:['Histórico de 3 días',10],ppc:['Registro del PPC',5],m:['Contador del centro',5],mt:['Relé y celda',5],red:['Medida de red',3],osc:['Oscilografía',20],bess:['Batería y BMS',5],plan:['Plan de emergencia',1]}
function plantSVG(c){let pos=i=>[14+(i%3)*96,i<3?62:148]
let body=`<rect width="300" height="270" rx="14" class="ground ${c.sky}"/>`+(c.sky==='sol'?sun(270,26):`<ellipse cx="250" cy="28" rx="34" ry="15" class="cloud"/><ellipse cx="225" cy="34" rx="24" ry="11" class="cloud"/>`+(c.sky==='lluvia'?[0,1,2,3].map(k=>`<path class="rain" d="M${225+k*16} 48l-5 14"/>`).join(''):''))+`<text x="12" y="24" class="big">Las Encinas</text>`
for(let i=0;i<6;i++){let [x,y]=pos(i),p=c.pw[i],bad=c.at==='i'+(i+1),cls=p===0?'off':p===null?'mute':bad?'low':'ok'
body+=`<g class="hit" data-s="i${i+1}" tabindex="0" role="button" aria-label="Inversor ${i+1}">${[0,1,2].map(k=>`<rect x="${x+k*26}" y="${y}" width="23" height="28" rx="2" class="${bad&&k===2&&c.id==='sombra'?'shaded':'panel'}"/>`).join('')}<rect x="${x}" y="${y+33}" width="75" height="34" rx="8" class="inv ${cls}"/>${T(x+37,y+48,'INV-0'+(i+1),'sm')}${T(x+37,y+62,p===null?'— kW':p+' kW','sm')}${bad?`<circle cx="${x+74}" cy="${y+34}" r="9" class="ping"/>${T(x+74,y+38,'!','sm')}`:''}</g>`}
let dead=c.pw.every(p=>p===0)
body+=`<path class="${dead?'wire':'flow'}" d="M50 240H250"/><g class="hit" data-s="bess" tabindex="0" role="button" aria-label="Batería"><rect x="14" y="220" width="66" height="40" rx="4" class="inv ${c.at==='bess'?(c.id==='gas'?'off':'low'):'ok'}"/>${[0,1,2,3].map(k=>`<path class="grid" d="M${25+k*12} 226v10"/>`).join('')}${T(47,252,'Batería','sm')}${c.at==='bess'?'<circle cx="80" cy="222" r="9" class="ping"/>':''}</g><g class="hit" data-s="mt" tabindex="0" role="button" aria-label="Centro de media tensión"><rect x="96" y="220" width="108" height="40" rx="9" class="inv ${c.at==='mt'?'off':'ok'}"/>${T(150,245,dead?'Q1 ABIERTO':'T1 · Q1','sm')}${c.at==='mt'?'<circle cx="204" cy="222" r="9" class="ping"/>':''}</g><g class="hit" data-s="red" tabindex="0" role="button" aria-label="Red"><rect x="240" y="220" width="46" height="40" rx="9" class="node"/>${T(263,245,'Red','sm')}</g>`
return `<svg class="pic plantmap" viewBox="0 0 300 270" width="100%">${body}</svg>`}
let shift=null
function plantHome(){setRoute('planta');shift=null
view(1,`<div class="read duo">${plantSVG({sky:'sol',pw:[280,281,279,280,282,281]})}<h1>Sala de control</h1><p>Investiga con lo mínimo necesario. Cada minuto con una avería activa es energía perdida.</p><button class="go" id="start">Empezar turno · 3 incidencias</button><h2>Practicar una incidencia</h2><div class="cards">${INC.map((c,i)=>`<a href="#inc-${c.id}" class="inc">${P.solved[c.id]?'<b>'+'★'.repeat(P.solved[c.id])+'</b>':'<b>○</b>'}<span>${P.solved[c.id]?c.alarm:'Incidencia '+(i+1)}</span></a>`).join('')}</div><p class="note">Planta ficticia: potencias, tiempos y lecturas son de entrenamiento. ${P.best?'Tu mejor turno: '+P.best+' de 9 estrellas.':''}</p></div>`)
$q('#start').onclick=()=>{shift={list:shuffle(INC).slice(0,3),k:0,stars:0,kwh:0};incident(shift.list[0].id)}}
function incident(id){let c=INC.find(x=>x.id===id);if(!c)return plantHome();setRoute('inc-'+id)
let min=0,seen=new Set(),errors=0
view(1,`<div class="read duo"><div class="hud"><a href="#planta">✕ Salir</a><span id="clk"></span><span id="lost"></span></div><p class="alarmbar">${c.alarm}</p><div id="map">${plantSVG(c)}</div><p class="note">Toca un equipo o pide un dato.</p><div class="chips" id="src">${Object.keys(c.info).map(k=>`<button data-k="${k}">${SRC[k][0]} · ${SRC[k][1]} min</button>`).join('')}</div><div id="log" role="log"></div><button class="go" id="decide">Decidir</button><div id="act"></div></div>`)
let kwh=()=>Math.round(c.loss*min/60),hud=()=>{$q('#clk').textContent=min+' min';$q('#lost').textContent=kwh()+' kWh perdidos'};hud()
let ask_=k=>{let log=$q('#log');if(!c.info[k]){log.insertAdjacentHTML('afterbegin','<p class="entry dim">Ese equipo no añade nada a esta alarma.</p>');return}if(seen.has(k))return;seen.add(k);min+=SRC[k][1];hud();log.insertAdjacentHTML('afterbegin',`<p class="entry"><b>${SRC[k][0]}</b>${c.info[k]}</p>`);let b=$q(`[data-k="${k}"]`);if(b)b.disabled=true}
$a('[data-k]').forEach(b=>b.onclick=()=>ask_(b.dataset.k))
$a('.hit').forEach(h=>{let go=()=>ask_(h.dataset.s);h.onclick=go;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})
$q('#decide').onclick=()=>{let act=$q('#act'),miss=c.need.filter(k=>!seen.has(k))
if(miss.length){errors++;min+=10;hud();act.innerHTML='<p class="entry dim">Aún no puedes sostener una decisión. Te falta: '+miss.map(k=>SRC[k][0]).join(', ')+'. La duda te cuesta 10 min.</p>';return}
$q('#decide').hidden=true
let decide=()=>{act.innerHTML='<h2>¿Qué haces?</h2>'+shuffle(c.actions.map((a,i)=>i)).map(i=>`<button class="tile" data-a="${i}">${c.actions[i][0]}</button>`).join('')+'<p class="entry dim" id="why" role="status" hidden></p>'
act.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{let i=+b.dataset.a;if(i){errors++;min+=30;hud();b.classList.add('bad');b.disabled=true;let w=$q('#why');w.hidden=false;w.textContent=c.actions[i][1]+' (+30 min)';return}end()});act.scrollIntoView({block:'nearest'})}
if(!c.safety)return decide()
act.innerHTML='<h2>Antes: seguridad</h2><p>Si esto acaba en una intervención, ¿qué es imprescindible?</p>'+shuffle([['Dejar sin tensión y verificarlo, con personal autorizado',1],['Que el SCADA marque 0 kW',0],['Ir rápido para perder menos energía',0]]).map(o=>`<button class="tile" data-s="${o[1]}">${o[0]}</button>`).join('')
act.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(b.dataset.s==='1')decide();else{errors++;b.classList.add('bad');b.disabled=true}});act.scrollIntoView({block:'nearest'})}
function end(){let extra=[...seen].filter(k=>!c.need.includes(k)).length,stars=errors===0?(extra<=1?3:2):errors===1?2:1
P.solved[c.id]=Math.max(stars,P.solved[c.id]||0)
if(shift){shift.stars+=stars;shift.kwh+=kwh();shift.k++;if(shift.k===3)P.best=Math.max(P.best,shift.stars)}
saveP();if(!A.days.includes(today()))A.days.push(today());A.xp+=stars*10;saveA()
$q('#src').remove();$q('#act').innerHTML=`<article class="debrief"><div class="medal">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><h2>${c.actions[0][0]}</h2><p>${c.actions[0][1]}</p><p><b>Las pruebas que bastaban:</b> ${c.need.map(k=>SRC[k][0]).join(' y ')}.</p><p>${min} min · ${kwh()} kWh · ${errors} decisiones erróneas</p></article>${shift&&shift.k<3?'<button class="go" id="nx">Siguiente incidencia</button>':shift?`<article><h2>Fin del turno: ${shift.stars}/9 ★</h2><p>${shift.kwh} kWh perdidos en total.</p></article><a class="go" href="#planta">Volver a la sala</a>`:'<a class="go" href="#planta">Volver a la sala</a>'}`
let n=$q('#nx');if(n)n.onclick=()=>incident(shift.list[shift.k].id);$q('#act').scrollIntoView({block:'start'})}
window.scrollTo(0,0)}
/* rutas */
{const before=navigate
navigate=()=>{let h=location.hash.slice(1),m
if(!h)learnHome();else if(h==='misiones')academy();else if(h==='practica')practice();else if(h==='temario')syllabus();else if(m=h.match(/^apuntes-(\d+)$/))notes(+m[1]);else if(m=h.match(/^prueba-(\d+)$/))unitTest(+m[1]);else if(h==='planta')plantHome();else if(m=h.match(/^l-([\w.]+)$/))play(m[1]);else if(m=h.match(/^inc-(\w+)$/)){if(!shift||shift.list[shift.k]?.id!==m[1])shift=null;incident(m[1])}else before()}
home=learnHome
const simBefore=sim;sim=(n,i)=>{simBefore(n,i);document.querySelectorAll('header nav button').forEach(b=>b.classList.toggle('on',b.dataset.n==='4'))}
const rev=review;review=()=>{rev();app.firstElementChild.insertAdjacentHTML('afterbegin',`<article><h3>Aprende y Planta</h3><p>${streak()} días seguidos · ${A.xp} puntos · ${Object.keys(A.done).length}/${LES.length} lecciones · ${Object.keys(P.solved).length}/${INC.length} incidencias</p></article>`)}
}
