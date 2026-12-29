'use strict';
/* O&M Academy v7: rutas con historial, ruta desde cero y módulos visuales nuevos. Datos simulados salvo donde se cita fuente. */
const v7=load('omV7',{safety:false,symbols:0,strings:[],faults:[],logs:0,sg:[]}),saveV7=()=>store('omV7',v7)
const HASH0=location.hash;let setRoute=h=>{if(location.hash.slice(1)!==h)history.pushState(null,'',h?'#'+h:location.pathname+location.search)}
const $q=s=>app.querySelector(s),$a=s=>[...app.querySelectorAll(s)]
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function page(html,nav=0){view(nav,'<div class="read v7">'+html+'</div>')}
/* Pregunta reutilizable: cada opción lleva su propia explicación. La primera es la correcta. */
function ask(host,[q,...opts],onOk){
host.innerHTML='<h3>'+q+'</h3>'+shuffle(opts.map((o,i)=>[...o,i===0])).map(([t,w,ok])=>'<button class="opt" data-ok="'+(ok?1:0)+'" data-why="'+w.replace(/"/g,'&quot;')+'">'+t+'</button>').join('')+'<p class="fb" role="status"></p>'
host.querySelectorAll('button').forEach(b=>b.onclick=()=>{let ok=b.dataset.ok==='1';b.classList.add(ok?'good':'bad');host.querySelector('.fb').textContent=(ok?'Correcto. ':'No. ')+b.dataset.why;if(ok){host.querySelectorAll('button').forEach(x=>x.disabled=true);onOk&&onOk()}})}

/* ---------- Ruta desde cero ---------- */
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const steps=ids=>[ids.filter(i=>learn.passed.includes(i)).length,ids.length]
const mods=ms=>[state.passed.filter(i=>ms.includes(Math.floor(i/3))).length,ms.length*3]
const sum=(...p)=>p.reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0])
const labsOk=()=>['A','B','C','D','E','F'].filter(k=>(localStorage.getItem('lab'+k)||'').includes('Resuelto')).length
function levels(){return[
['Antes de tocar','Quién puede hacer qué y las cinco etapas para dejar sin tensión.',[v7.safety?1:0,1],[['Las cinco etapas','seguridad']]],
['Medir y calcular','Unidades, gráficas, tensión, corriente, potencia y energía.',steps(range(0,5)),[['Pasos 1 a 6','inicio'],['Glosario','glosario']]],
['Circuitos','Resistencia, serie y paralelo.',steps(range(6,8)),[['Pasos 7 a 9','paso6'],['Prueba del bloque','salida']]],
['Magnetismo y alterna','Inducción, ondas, valor eficaz y trifásica.',steps(range(9,13)),[['Pasos 10 a 14','paso9'],['Simulador trifásico','sim1']]],
['Tierra y protecciones','Aislamiento, fuga, cortocircuito, sobrecarga y sobretensión.',sum(steps(range(14,20)),[learn.wetResult?1:0,1]),[['Lecciones','protecciones'],['Dos mañanas en espera','humedad']]],
['Leer esquemas y media tensión','Símbolos, unifilar, dónde está el fallo y qué protege.',sum([Math.min(v7.symbols,8),8],[v7.faults.length,5],[learn.mt?.passed?1:0,1],[learn.trip?.grade===3?1:0,1]),[['Símbolos','esquemas'],['Fallos en el unifilar','faltas'],['Del inversor a la red','mt'],['Disparo de Q1','disparo']]],
['Campo FV y SG350HX','Strings, MPPT, sombras y lo que pasa dentro del inversor.',sum([v7.strings.length,3],[v7.sg.length,5],mods([1,2,3])),[['Constructor de strings','strings'],['Dentro del SG350HX','sg350'],['Módulos FV','modulo1'],['Electrónica','modulo2']]],
['Diagnosticar con evidencias','Logs, horas, huecos, hipótesis y defensa de la conclusión.',sum([v7.logs,6],[labsOk(),6],[Object.values(state.field||{}).filter(Boolean).length,30]),[['Leer un registro','registros'],['Laboratorio','lab'],['30 casos de campo','casos']]]]}
const pct=([a,b])=>Math.round(100*a/b)
function home(){setRoute('')
let ls=levels(),next=ls.findIndex(l=>l[2][0]<l[2][1]),started=learn.started
view(0,`<div class="hero"><canvas id="art"></canvas><div class="tag">Las Encinas · Planta ficticia</div><h1>De cero eléctrico a defender un diagnóstico</h1><p>Mira el esquema, predice, comprueba y explica.</p>${started?link('Retomar paso '+(learn.last+1),'paso'+learn.last):link('Empiezo de cero','paso0')}</div>
<div class="v7"><h2>Tu ruta</h2><ol class="path">${ls.map(([t,d,p,items],i)=>`<li class="${p[0]>=p[1]?'done':i===next?'now':''}"><span class="node">${p[0]>=p[1]?'✓':i}</span><details ${i===next?'open':''}><summary><b>${t}</b><small>${pct(p)} %${i===next?' · sigue aquí':''}</small></summary><div class="bar"><i style="width:${pct(p)}%"></i></div><p>${d}</p><div class="chips">${items.map(([a,h])=>h==='lab'?'<a class="jump" href="#laboratorio">'+a+'</a>':link(a,h)).join('')}</div></details></li>`).join('')}</ol>
<div class="chips">${link('Unifilar de Las Encinas','mt')}${link('Tierra y protecciones','protecciones')}${link('Voy al laboratorio','laboratorio')}${link('Mapa de prerrequisitos','mapa')}${link('Índice del curso','inicio')}</div>
<div class="row" style="margin:28px 0 16px"><h2 style="margin:0">Biblioteca de módulos</h2><small class="right">${state.passed.length} de 30 completadas</small></div><div class="list">${modules.map((m,j)=>btn('<b><svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[j]+'"/></svg></b><span>'+m+'<small>'+count(j)+' de 3 completadas</small></span>','unit('+j+')','module')).join('')}</div>
<p class="note">Esta academia enseña a razonar. No habilita para trabajar en instalaciones: eso exige formación acreditada o experiencia, práctica supervisada y autorización de tu empresa.</p></div>`);art()}

/* ---------- Seguridad ---------- */
const gold=[['Desconectar','Se abren todas las fuentes. En una planta FV con batería hay varias: red, campo y almacenamiento.'],['Prevenir la realimentación','Bloquear y señalizar para que nadie ni nada vuelva a cerrar.'],['Verificar la ausencia de tensión','Se comprueba, no se supone. Una pantalla apagada o 0 kW no lo demuestra.'],['Poner a tierra y en cortocircuito','Obligatorio en alta tensión; en baja, cuando pueda ponerse en tensión accidentalmente.'],['Proteger de elementos próximos y señalizar','Delimitar la zona frente a partes que siguen en tensión.']]
function safetyRules(){setRoute('seguridad');let done=0
page(`${link('Ruta','')}<h1>Antes de tocar nada</h1><p>Toca las etapas en orden. Son las del RD 614/2001 para trabajar sin tensión.</p><ol class="steps" id="got"></ol><div id="pool">${shuffle(gold.map((g,i)=>i)).map(i=>'<button class="opt" data-i="'+i+'">'+gold[i][0]+'</button>').join('')}</div><p class="fb" role="status"></p><article id="who" hidden></article><p class="note">Resumen didáctico. Manda el texto del <a target="_blank" rel="noopener" href="https://www.boe.es/eli/es/rd/2001/06/08/614/con">RD 614/2001 (Anexo II)</a> y el procedimiento de tu empresa. Los equipos FV y BESS pueden conservar tensión peligrosa aunque no produzcan.</p>`)
let fb=$q('.fb')
$a('#pool button').forEach(b=>b.onclick=()=>{let i=+b.dataset.i
if(i!==done){fb.textContent='Todavía no. Antes de «'+gold[i][0].toLowerCase()+'» falta '+(done===0?'cortar las fuentes de energía.':done===1?'asegurar que nadie pueda volver a conectar.':done===2?'comprobar que de verdad no hay tensión.':'dejar la instalación a tierra y en cortocircuito.');return}
b.remove();done++;fb.textContent=gold[i][1];$q('#got').insertAdjacentHTML('beforeend','<li><b>'+gold[i][0]+'</b><small>'+gold[i][1]+'</small></li>')
if(done===5){v7.safety=true;saveV7();let w=$q('#who');w.hidden=false;ask(w,['Has terminado este curso. ¿Puedes hacer una maniobra en el centro de MT?',['No. Necesito la cualificación y la autorización que exija ese trabajo','El decreto distingue trabajador autorizado y cualificado; la empresa autoriza según capacidad demostrada.'],['Sí, si sigo las cinco etapas','Conocer las etapas no te autoriza a ejecutarlas.'],['Sí, si la planta no está produciendo','Sin producción puede haber tensión de red, de strings o de batería.']])}})}

/* ---------- Símbolos ---------- */
const symbols=[
['Módulo FV','M8 9h32v30H8zM19 9v30M29 9v30M8 24h32','Convierte luz en corriente continua.'],
['Fusible','M24 4v10M24 34v10M16 14h16v20H16zM24 14v20','Se funde ante sobrecorriente. Hay que sustituirlo.'],
['Seccionador','M24 4v12M24 32v12M24 32L10 16M18 16h12','Separa y deja un corte visible. No está pensado para cortar carga.'],
['Interruptor automático','M24 4v12M24 32v12M24 32L10 16M20 12l8 8M28 12l-8 8','Puede abrir con carga y con falta, según su poder de corte.'],
['Inversor (CC/CA)','M6 6h36v36H6zM6 42L42 6M11 14h11M11 19h11M27 34q3-6 6 0t6 0','Convierte continua en alterna.'],
['Transformador','M24 2v8M24 38v8M24 10a9 9 0 1 0 .1 0M24 20a9 9 0 1 0 .1 0','Cambia el nivel de tensión en alterna.'],
['Transformador de intensidad','M24 4v40M24 16a8 8 0 1 0 .1 0M32 24h12','Entrega al relé o contador una señal proporcional a la corriente.'],
['Descargador (SPD)','M24 4v10M16 14h16v18H16zM24 18v9M20 23l4 4 4-4M24 32v6M16 38h16M20 43h8','Desvía a tierra sobretensiones transitorias.'],
['Puesta a tierra','M24 6v22M10 28h28M16 35h16M21 42h6','Conexión con el terreno para la protección.'],
['Contador','M24 4v8M24 36v8M24 12a12 12 0 1 0 .1 0M18 29V20l6 7 6-7v9','Mide energía en una frontera concreta.']]
const symbol=(d,n='')=>'<svg viewBox="0 0 48 48" class="sym" role="img" aria-label="'+n+'"><path d="'+d+'"/></svg>'
function schemes(){setRoute('esquemas')
page(`${link('Ruta','')}<h1>Leer un esquema</h1><p>Un unifilar dibuja las tres fases con una sola línea. Toca un símbolo. Representación simplificada, inspirada en IEC 60617; el plano real tiene su leyenda.</p><div class="symgrid">${symbols.map((s,i)=>'<button data-s="'+i+'">'+symbol(s[1],s[0])+'<small>'+s[0]+'</small></button>').join('')}</div><p class="fb" id="info" role="status"></p><article id="q"></article>`)
$a('[data-s]').forEach(b=>b.onclick=()=>{let s=symbols[+b.dataset.s];$q('#info').textContent=s[0]+'. '+s[2]})
let order=shuffle(symbols.map((s,i)=>i)),n=0
function quizSym(){let i=order[n%symbols.length],s=symbols[i],others=shuffle(symbols.filter((x,j)=>j!==i)).slice(0,2)
ask($q('#q'),['¿Qué es esto? '+symbol(s[1]),[s[0],s[2]],...others.map(o=>[o[0],'Eso se dibuja distinto. '+o[0]+': '+o[2]])],()=>{v7.symbols++;saveV7();n++;$q('#q').insertAdjacentHTML('beforeend','<button class="cta">Otro símbolo</button>');$q('#q').lastElementChild.onclick=quizSym})}
quizSym()}

/* ---------- Strings y sombra ---------- */
const MOD={voc:49,isc:18,a:12,kv:-0.0027}
function stringCurve(n,g,tc,sh,left){ /* módulos en serie con diodo de bypass; devuelve puntos [V,I] */
let voc=MOD.voc*(1+MOD.kv*(tc-25)),pts=[]
const Is=[];for(let k=0;k<=200;k++){let x=1-Math.pow(k/200,12);Is.push(MOD.isc*g*x,MOD.isc*g*left*x)}
for(let k=0;k<=100;k++)Is.push(MOD.isc*g*k/100)
for(let I of Is.sort((a,b)=>b-a)){let V=0
for(let [num_,f] of [[n-sh,1],[sh,left]]){if(!num_)continue;let isc=MOD.isc*g*f;V+=num_*(I<isc?voc*Math.pow(1-I/isc,1/MOD.a):-0.7)}
if(V>=0)pts.push([V,I])}
return {pts,voc:voc*n}}
const peak=c=>c.pts.reduce((b,[V,I])=>V*I>b[0]*b[1]?[V,I]:b,[0,0])
function strings(){setRoute('strings')
page(`${link('Ruta','')}<h1>Construye un string</h1><p>Módulos en serie. Sombrea algunos y mira cómo aparece un segundo pico.</p><div class="figure"><div id="mods"></div><svg id="pv" viewBox="0 0 320 170" width="100%" role="img" aria-label="Curva potencia-tensión del string"></svg><strong id="res" role="status"></strong></div><p id="warn" class="warnbox bad" role="status" hidden></p>
${[['n','Módulos en serie',10,34,28],['g','Irradiancia · W/m²',100,1000,900],['tc','Temperatura de célula · °C',-10,70,45],['sh','Módulos sombreados',0,20,0],['f','Luz que les llega · %',0,100,40]].map(([id,t,a,b,v])=>'<label>'+t+'<output id="o'+id+'">'+v+'</output><input type="range" id="r'+id+'" min="'+a+'" max="'+b+'" value="'+v+'"></label>').join('')}
<article id="q"></article><p class="note">Modelo didáctico de un módulo genérico (Voc 49 V, Isc 18 A a 25 °C; −0,27 %/°C), un diodo de bypass ideal por módulo. No sirve para diseñar: usa las hojas de datos reales.</p>`,4)
let seen=new Set()
function draw(){let [n,g,tc,sh,f]=['n','g','tc','sh','f'].map(k=>+$q('#r'+k).value);sh=Math.min(sh,n);['n','g','tc','sh','f'].forEach(k=>$q('#o'+k).value=$q('#r'+k).value)
let c=stringCurve(n,g/1000,tc,sh,f/100),clean=stringCurve(n,g/1000,tc,0,1),m=peak(c),mc=peak(clean)
$q('#mods').innerHTML=range(1,n).map(i=>'<i class="'+(i<=sh?'sh':'')+'" style="'+(i<=sh?'opacity:'+(.25+f/150):'')+'"></i>').join('')
let X=v=>30+v/1750*282,top=Math.max(mc[0]*mc[1],1),Y=p=>140-p/top*120,line=(cv,col,d)=>'<polyline fill="none" stroke="'+col+'" stroke-width="2.5" '+(d?'stroke-dasharray="4 4"':'')+' points="'+cv.pts.map(([V,I])=>X(V).toFixed(1)+','+Y(V*I).toFixed(1)).join(' ')+'"/>'
$q('#pv').innerHTML='<path d="M30 10V140H314" stroke="#7f97c9" fill="none"/>'+[500,1000,1500].map(v=>'<text x="'+X(v)+'" y="155" fill="#b3c1de" font-size="11" text-anchor="middle">'+v+' V</text>').join('')+'<rect x="'+X(500)+'" y="10" width="'+(X(1500)-X(500))+'" height="130" fill="#ffa14a" opacity=".08"/><path d="M'+X(1500)+' 10V140" stroke="#ff8f85" stroke-width="2"/>'+line(clean,'#7f97c9',true)+line(c,'#ffa14a')+'<circle cx="'+X(m[0])+'" cy="'+Y(m[0]*m[1])+'" r="5" fill="#7cc4ff"/><text x="34" y="20" fill="white" font-size="11">kW (discontinua: sin sombra)</text>'
let loss=100*(1-m[0]*m[1]/(mc[0]*mc[1]))
$q('#res').textContent='Máximo '+num(+(m[0]*m[1]/1000).toFixed(1))+' kW a '+num(+m[0].toFixed(0))+' V · Voc '+num(+c.pts.at(-1)[0].toFixed(0))+' V'+(sh?' · pérdida '+num(+loss.toFixed(0))+' %':'')
let w=$q('#warn');w.hidden=clean.voc<=1500&&m[0]>=500;w.textContent=clean.voc>1500?'Diseño inadmisible: la tensión en vacío ('+num(+clean.voc.toFixed(0))+' V) supera los 1.500 V máximos del SG350HX. El frío sube la Voc.':'El punto de máxima potencia queda por debajo de los 500 V del rango MPPT.'
if(clean.voc>1500)seen.add('frio');if(sh&&loss>5)seen.add('sombra');if(tc>=60)seen.add('calor');v7.strings=[...new Set([...v7.strings,...seen])];saveV7()}
$a('input').forEach(e=>e.oninput=draw);draw()
ask($q('#q'),['Con los mismos módulos, ¿qué mañana exige vigilar la tensión máxima?',['La fría y soleada, con el string en vacío','Al bajar la temperatura de célula sube la Voc. Pruébalo con −10 °C y 30 módulos.'],['La calurosa a mediodía','El calor reduce la tensión.'],['La nublada y cálida','Menos luz y más temperatura no son el peor caso de tensión.']])}

/* ---------- Fallos en el unifilar ---------- */
const nodes=['Strings','Cable CC','SG350HX','Cuadro BT','Trafo T1','Celda Q1','Red 20 kV']
const faults=[
['Un MPPT entrega la mitad que los demás desde las 11:00 y se recupera a las 14:00. El resto del inversor, normal.',0,'Sombra o suciedad en los strings de ese seguidor','Corriente baja en una entrada, repetida a la misma hora.','No puedes afirmar sombra sin ver el lugar o comparar varios días.','Compara con un MPPT de la misma orientación.'],
['Antes de arrancar, el inversor informa de aislamiento bajo. Más tarde conecta.',1,'Aislamiento degradado en el lado de continua','Riso baja y conexión inhibida.','La señal global no distingue módulo, conector o cable.','Comprobación por ramal por personal autorizado.'],
['Todos los inversores del centro dejan de exportar a la vez. El relé registra función 51 y Q1 abre. La red sigue a 20 kV.',5,'Algo provocó sobrecorriente vista por la celda; hay que mirar aguas abajo de su medida','Orden de disparo, posición abierta y potencia cero.','No sabes si el defecto está en T1, el cuadro BT o el cable.','Oscilografía y protecciones antes de reponer.'],
['Todos los centros pierden tensión de red en el mismo segundo. No hay disparo por sobrecorriente en tus celdas.',6,'Origen común aguas arriba: red o punto de conexión','Subtensión simultánea en todos los equipos.','No sabes la causa dentro de la red.','Registro del contador de frontera y aviso al operador de red.'],
['Un inversor muestra 0 kW y datos congelados, pero el contador de su salida sigue acumulando energía.',2,'Fallo de comunicación o de dato, no necesariamente de potencia','Marca de tiempo antigua y energía que sigue subiendo.','Que el inversor esté sano en todo lo demás.','Revisa hora de la última muestra y enlace de datos.']]
function faultsPage(){setRoute('faltas');let n=0
function show(){let [sym,at,what,log,no,next]=faults[n]
page(`${link('Ruta','')}<h1>¿Dónde mirarías primero?</h1><p><b>Caso ${n+1} de ${faults.length}.</b> ${sym}</p><div class="oneline">${nodes.map((t,i)=>'<button data-n="'+i+'"><i></i>'+t+'</button>').join('')}</div><p class="fb" role="status"></p><div id="sol"></div><p class="note">Modelo didáctico. Qué protección actúa en una planta real depende de su estudio de coordinación y sus ajustes.</p>`)
$a('[data-n]').forEach(b=>b.onclick=()=>{let i=+b.dataset.n
if(i!==at){b.classList.add('bad');$q('.fb').textContent=nodes[i]+': '+(i<at?'el alcance o la señal apuntan más hacia la red que este punto.':'un problema aquí produciría otro alcance o señales distintas. Busca más cerca de los paneles.');return}
b.classList.add('good');$q('.fb').textContent='Sí, empieza aquí.';if(!v7.faults.includes(n)){v7.faults.push(n);saveV7()}
$q('#sol').innerHTML='<article><h3>'+what+'</h3><p><b>El registro muestra:</b> '+log+'</p><p><b>No puedes concluir:</b> '+no+'</p><p><b>Siguiente evidencia:</b> '+next+'</p></article><button class="cta">'+(n<faults.length-1?'Siguiente caso':'Volver al primero')+'</button>';$q('#sol button').onclick=()=>{n=(n+1)%faults.length;show()};$q('#sol').scrollIntoView({block:'nearest'})})}
show()}

/* ---------- Dentro del SG350HX ---------- */
const chain=['Strings','12 MPPT','Bus CC','Conversión','Filtro y salida CA','Red 800 V']
const scen=[
['Día normal',[100,100,100,100,100,100],[['Potencia DC','estable'],['Potencia AC','algo menor que DC'],['Consigna','sin limitar']],'Referencia. Sin ella no puedes decir que algo ha cambiado.'],
['Nube',[35,35,100,35,35,100],[['Irradiancia','baja'],['Corriente string','baja en todas las entradas'],['Potencia vecina','baja igual']],'Si el vecino cae igual y la irradiancia también, el equipo sigue al recurso.'],
['Consigna del PPC',[100,55,100,55,55,100],[['Consigna','baja'],['Irradiancia','estable'],['Potencia','sigue a la consigna']],'El MPPT se aparta del máximo a propósito. No es avería. Pregunta quién dio la orden.'],
['Límite térmico',[100,75,100,75,75,100],[['Temperatura','alta'],['Estado','limitación térmica'],['Consigna','sin cambios']],'Confirma el modo registrado. Una orden de ventilador no prueba que gire.'],
['Aislamiento bajo',[100,0,0,0,0,100],[['Riso','baja'],['Estado','espera antes de conectar'],['Potencia','0 kW']],'No exporta aunque haya luz. Localizar exige medidas autorizadas.'],
['Red ausente',[100,0,0,0,0,0],[['Tensión AC','fuera de condiciones'],['Potencia','0 kW'],['Vecinos','paran a la vez']],'Los strings siguen teniendo tensión: 0 kW no significa sin peligro.']]
function inside(){setRoute('sg350')
page(`${link('Ruta','')}<h1>Dentro del SG350HX</h1><p>Elige una situación. Primero piensa qué bloque cambia.</p><div class="chips" id="sc">${scen.map((s,i)=>'<button data-i="'+i+'">'+s[0]+'</button>').join('')}</div><div class="figure"><div class="flow7" id="fl"></div></div><div id="sig"></div>
<article><h3>Datos del equipo base</h3><dl>${[['Salida aparente máx.','352 kVA a 30 °C · 320 a 40 °C · 295 a 50 °C'],['Corriente CA máx.','254 A'],['Tensión CA nominal','800 V trifásica'],['MPPT','12 (opción 14 o 16)'],['Tensión CC máx.','1.500 V'],['Rango MPP','500–1.500 V; potencia nominal 860–1.300 V']].map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl><p class="note">Según la <a target="_blank" rel="noopener" href="https://vietnam.sungrowpower.com/upload/file/20211119/DS_SG350HX_VN.pdf">hoja de datos SG350HX (2021)</a>. Verifica variante, versión y mercado del equipo instalado.</p></article><article id="q"></article>${link('Practicar en el laboratorio','laboratorio','cta')}`,4)
function show(i){let [name,flow,sig,why]=scen[i]
$a('#sc button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
$q('#fl').innerHTML=chain.map((t,j)=>'<div class="blk '+(flow[j]===0?'off':flow[j]<100?'low':'')+'"><span>'+t+'</span><i style="--w:'+flow[j]+'%"></i></div>').join('')
$q('#sig').innerHTML='<article><h3>Qué verías</h3><dl>'+sig.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')+'</dl><p>'+why+'</p></article>'
if(i&&!v7.sg.includes(i)){v7.sg.push(i);saveV7()}}
$a('#sc button').forEach((b,i)=>b.onclick=()=>show(i));show(0)
ask($q('#q'),['Irradiancia estable, potencia 180 kW clavados y consigna 180 kW. ¿Qué es?',['Sigue una orden externa; falta saber su motivo','La potencia coincide con la consigna.'],['Avería de un MPPT','Una entrada averiada no haría coincidir la potencia total con la consigna.'],['Limitación térmica','No hay temperatura ni estado que lo indiquen.']])}

/* ---------- Leer un registro ---------- */
const logRows=[['10:00','290','291','1520,4'],['10:05','291','290','1544,6'],['10:10','182','290','1559,8'],['10:15','—','291','—'],['10:20','180','290','1589,9'],['10:25','288','289','1613,9']]
const logQ=[
['¿En qué muestra diverge por primera vez INV-04 de INV-05?',['10:10 UTC','Es la primera en la que INV-04 cae y el vecino no.'],['10:00 UTC','1 kW de diferencia es comparable al resto de muestras.'],['10:15 UTC','Ahí falta el dato; la divergencia ya había empezado.']],
['Planta en España en enero. ¿Qué hora local son las 10:10 UTC?',['11:10','En invierno la península va a UTC+1.'],['09:10','Has restado en lugar de sumar.'],['12:10','UTC+2 corresponde al horario de verano.']],
['A las 10:15 hay un guion. ¿Qué potencia tuvo INV-04?',['No se sabe con este registro','Un hueco no es un cero.'],['0 kW','Eso sería una lectura; aquí no la hay.'],['181 kW','Interpolar inventa un dato.']],
['¿Cuánta energía marca el contador entre las 10:10 y las 10:20?',['30,1 kWh','1.589,9 − 1.559,8. El contador recupera el total del hueco.'],['15,1 kWh','Son dos intervalos, no uno.'],['180 kWh','180 es potencia en kW, no energía del tramo.']],
['¿La energía del tramo es compatible con unos 180 kW sostenidos?',['Sí: 180 kW durante 1/6 h son 30 kWh','Coincide con los 30,1 kWh, sin reconstruir la curva punto a punto.'],['No: deberían ser 180 kWh','Eso exigiría una hora completa.'],['No puede contrastarse','El contador acumulado permite contrastar la media.']],
['¿Qué escribirías en el parte?',['INV-04 bajó a ~180 kW hacia las 10:10 UTC; causa sin confirmar. Pedir consigna, temperatura y eventos','Hecho, hora, comparación, límite y siguiente evidencia.'],['INV-04 averiado, sustituir','No hay evidencia de avería ni de componente.'],['Limitación del PPC','No hay ningún dato de consigna en la tabla.']]]
function logs(){setRoute('registros');let n=0
page(`${link('Ruta','')}<h1>Leer un registro</h1><p>Datos simulados. El contador acumula kWh de INV-04.</p><div class="tablewrap"><table><thead><tr><th>UTC</th><th>INV-04 kW</th><th>INV-05 kW</th><th>Contador kWh</th></tr></thead><tbody>${logRows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table></div><article id="q"></article>`)
function step_(){if(n===logQ.length){$q('#q').innerHTML='<h3>Seis lecturas defendidas</h3>'+link('Pasar al laboratorio','laboratorio','cta');return}
ask($q('#q'),logQ[n],()=>{n++;v7.logs=Math.max(v7.logs,n);saveV7();$q('#q').insertAdjacentHTML('beforeend','<button class="cta">Siguiente</button>');$q('#q').lastElementChild.onclick=step_})}
step_()}

/* ---------- Glosario ---------- */
const terms=`Aislamiento|Oposición a que la corriente vaya por donde no debe. Se expresa como resistencia.
BMS|Sistema que supervisa las celdas de una batería y comunica límites.
Bus CC|Enlace de continua entre etapas, con condensadores.
CA / CC|Corriente alterna cambia de sentido; continua lo mantiene.
Consigna|Valor que se ordena a un equipo, por ejemplo potencia máxima.
Cortocircuito|Camino de muy baja resistencia entre puntos a distinta tensión.
Corriente|Carga que pasa por segundo. Amperio (A).
Derating|Reducción de potencia por condiciones de funcionamiento.
EMS|Sistema que decide cuándo cargar y descargar.
Energía|Potencia acumulada en el tiempo. kWh.
Factor de potencia|Relación entre potencia activa y aparente.
IGBT / MOSFET|Semiconductores que actúan como interruptores controlados.
Irradiancia|Potencia solar por superficie. W/m².
MPPT|Seguidor que busca el punto de máxima potencia del campo.
PCS|Convertidor entre batería y red.
PE|Conductor de protección que une masas.
Potencia activa|La que transfiere energía útil. kW.
Potencia aparente|Tensión por corriente en alterna. kVA.
Potencia reactiva|Intercambio periódico de energía con campos. kvar.
PPC|Controlador de potencia de toda la planta.
Relé de protección|Vigila medidas y ordena el disparo cuando se cumple su criterio.
Riso|Resistencia de aislamiento estimada o medida.
SCADA|Sistema que recoge medidas y estados y envía órdenes.
Selectividad|Que actúe la protección más cercana al defecto, si el diseño lo permite.
SoC / SoH|Estado de carga y estado de salud de una batería.
SPD|Protector contra sobretensiones transitorias.
String|Cadena de módulos en serie.
Tensión|Diferencia de potencial entre dos puntos. Voltio (V).
Unifilar|Esquema que representa varias fases con una línea.
UTC|Hora de referencia común para alinear registros.`.split('\n').map(s=>s.split('|'))
function glossary(){setRoute('glosario')
page(`${link('Ruta','')}<h1>Glosario</h1><input type="search" id="s" placeholder="Buscar término" aria-label="Buscar término"><dl id="g"></dl>`)
let norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let draw=()=>{let k=norm($q('#s').value),hit=terms.filter(t=>norm(t.join(' ')).includes(k));$q('#g').innerHTML=hit.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')||'<dd>Sin resultados.</dd>'};$q('#s').oninput=draw;draw()}

/* ---------- Cada pantalla tiene dirección: recarga y «atrás» funcionan ---------- */
const base_={unit,lesson,review,sim,bank,single,lab,finalTest,exam}
unit=m=>{setRoute('modulo'+m);base_.unit(m)}
lesson=i=>{setRoute('leccion'+i);base_.lesson(i)}
review=()=>{setRoute('progreso');base_.review()
let n=levels();app.firstElementChild.insertAdjacentHTML('afterbegin','<article><h3>Ruta desde cero</h3>'+n.map(l=>'<p>'+l[0]+' · '+pct(l[2])+' %<span class="bar"><i style="width:'+pct(l[2])+'%"></i></span></p>').join('')+'</article>')}
sim=(n,i=-1)=>{setRoute('sim'+n);base_.sim(n,i);app.firstElementChild.insertAdjacentHTML('afterbegin','<div class="chips">'+[['Strings y sombra','strings'],['Dentro del SG350HX','sg350'],['Fallos en el unifilar','faltas'],['Símbolos','esquemas']].map(([a,h])=>link(a,h)).join('')+'</div>')}
bank=(m=-1)=>{setRoute('casos');base_.bank(m)}
single=i=>{setRoute('caso'+i);base_.single(i)}
lab=()=>{setRoute('laboratorio');base_.lab()}
finalTest=(i=0,p=0,m=[])=>{if(i===0)setRoute('final');base_.finalTest(i,p,m)}
const extra={seguridad:safetyRules,esquemas:schemes,strings,faltas:faultsPage,sg350:inside,registros:logs,glosario:glossary,progreso:()=>review(),casos:()=>bank(),laboratorio:()=>lab(),final:()=>finalTest()}
const baseNavigate=navigate
navigate=()=>{let h=location.hash.slice(1),m
if(extra[h])extra[h]()
else if(m=h.match(/^modulo([0-9])$/))unit(+m[1])
else if(m=h.match(/^leccion([12]?\d)$/))lesson(+m[1])
else if(m=h.match(/^caso([12]?\d)$/))single(+m[1])
else if(m=h.match(/^sim([0-6])$/))sim(+m[1])
else baseNavigate()}
