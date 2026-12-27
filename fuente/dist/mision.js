'use strict';
/* v8 · Ruta única por misiones: predecir → manipular → entender → aplicar (casos nuevos) → investigar → explicar. Repaso a 2, 7 y 30 días. */
const M=load('omM8',{m:{},field:{}}),saveM=()=>store('omM8',M)
const DAY=864e5,GAPS=[2,7,30],now=()=>Date.now()+(+window.omClockOffset||0)
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[R(0,a.length-1)],es=v=>Number(v.toFixed(2)).toLocaleString('es-ES',{useGrouping:'always'})
const N=(q,ans,hint,why)=>({t:'n',q,ans,hint,why}),C=(q,opts,hint)=>({t:'c',q,opts,hint})
const box=(x,y,w,t,c='#1c3461')=>`<rect x="${x}" y="${y}" width="${w}" height="34" rx="7" fill="${c}" stroke="#7f97c9"/><text x="${x+w/2}" y="${y+22}" text-anchor="middle">${t}</text>`
const svg=(h,body,label)=>`<svg class="mv" viewBox="0 0 300 ${h}" width="100%" role="img" aria-label="${label}">${body}</svg>`
const meter=(y,label,v,max,unit,col='#ffa14a')=>`<text x="0" y="${y}">${label}</text><text x="300" y="${y}" text-anchor="end" font-weight="700">${es(v)} ${unit}</text><rect x="0" y="${y+6}" width="300" height="12" rx="6" fill="#1c3461"/><rect x="0" y="${y+6}" width="${Math.max(0,Math.min(1,v/max))*300}" height="12" rx="6" fill="${col}"/>`
const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')

const MISSIONS=[
{id:'medir',zone:0,title:'¿Dos pantallas, dos potencias?',story:'Te llaman: «INV-04 marca 3.600 en una pantalla y 3,6 en otra. ¿Está roto?»',
 predict:C('¿Qué crees que pasa?',[['Es la misma potencia en unidades distintas','W y kW miden lo mismo a distinta escala.'],['Una pantalla mide mal','Antes de culpar a un equipo mira las unidades.'],['El inversor produce mil veces menos en una','El equipo es uno; cambia la escala del número.']]),
 lab:{goal:'Haz que la pantalla en kW marque 3,6.',c:[['w','Pantalla A · W',0,8000,100,1000]],ok:v=>v.w===3600,
  draw:v=>svg(100,meter(14,'Pantalla A',v.w,8000,'W')+meter(62,'Pantalla B',v.w/1000,8,'kW','#7cc4ff'),'Las dos pantallas suben a la vez')},
 idea:['La barra no cambia al cambiar de unidad','kilo significa mil. 1 kW = 1.000 W. Antes de comparar dos datos exige la misma señal, el mismo equipo, la misma hora y la misma unidad.','kW = W ÷ 1.000'],
 gen:[()=>{let w=R(12,95)*100;return N(`INV-05 marca ${es(w)} W. ¿Cuántos kW son?`,w/1000,'Divide entre 1.000.',`${es(w)} ÷ 1.000 = ${es(w/1000)} kW.`)},
  ()=>{let n=R(3,9),s=pick([5,10,15]);return N(`Hay una muestra a las 08:00 y después cada ${s} min hasta las ${time(480+n*s)} incluida. ¿Cuántas muestras esperas?`,n+1,'Cuenta las marcas, no los huecos entre ellas.',`${n} intervalos, ${n+1} muestras.`)},
  ()=>C('En el registro, la potencia de las 10:15 está vacía. ¿Qué pones en el informe?',[['Sin dato a las 10:15','Un hueco no dice cuánto se producía.'],['0 kW a las 10:15','Cero es una medida; un hueco es ausencia de medida.'],['La media de las muestras vecinas','Eso inventa un dato.']],'¿Alguien midió algo a esa hora?')],
 teach:['Un compañero nuevo quiere abrir una avería porque dos pantallas no coinciden. Explícale qué comprobar.',['Unidad (W, kW, MW)','Misma hora y mismo equipo','Un hueco no es un cero']],
 field:'Localizar en un SCADA real la unidad y la hora (UTC o local) de una señal'},
{id:'circuito',zone:1,title:'Hay tensión, pero no corriente',story:'El string de INV-04 marca tensión alta y 0 A. Hace sol.',
 predict:C('¿Puede un string tener tensión sin que circule corriente?',[['Sí, si el camino está abierto','La tensión es diferencia entre dos puntos; la corriente necesita un camino cerrado.'],['No, sin corriente no hay tensión','Un enchufe sin nada conectado tiene tensión.'],['Solo si el medidor está roto','Es el comportamiento normal de un circuito abierto.']]),
 lab:{goal:'Con al menos un 60 % de luz, consigue 0 A.',c:[['k','Camino · 0 abierto, 1 cerrado',0,1,1,1],['l','Luz · %',0,100,5,80]],ok:v=>v.k===0&&v.l>=60,
  draw:v=>{let I=v.k?12*v.l/100:0,U=v.l?(v.k?800:960):0;return svg(170,box(0,8,80,'String')+box(220,8,80,'Inversor')+`<path d="M80 18H135M165 ${v.k?18:2}L135 18M165 18H220M220 34H80" stroke="#7cc4ff" stroke-width="3" fill="none" ${I?'class="flow"':''}/>`+meter(75,'Tensión',U,1000,'V','#7cc4ff')+meter(125,'Corriente',I,12,'A'),'Circuito con interruptor')}},
 idea:['Abierto no significa sin peligro','Con el camino abierto la corriente es 0, pero el string iluminado mantiene tensión, incluso algo mayor que produciendo. «0 A» y «0 kW» nunca demuestran que puedas tocar. Cifras del modelo, ficticias.','I = carga ÷ tiempo'],
 gen:[()=>{let i=R(3,12),t=R(2,8);return N(`Pasan ${i*t} C en ${t} s. ¿Cuántos amperios son?`,i,'Carga dividida entre tiempo.',`${i*t} ÷ ${t} = ${i} A.`)},
  ()=>{let a=R(20,60),b=R(1,19);return N(`El punto A está a ${b} V y el B a ${a} V respecto a la misma referencia. ¿Cuánto vale A − B en V? Incluye el signo.`,b-a,'Resta en el orden pedido.',`${b} − ${a} = ${b-a} V.`)},
  ()=>C('Un inversor está parado: 0 A en todas las entradas, a pleno sol. ¿Qué puedes afirmar sobre la seguridad?',[['Nada: las entradas pueden seguir en tensión','Solo verificar la ausencia de tensión, por personal autorizado, lo demuestra.'],['Es seguro porque no hay corriente','El peligro de la tensión sigue aunque no circule corriente.'],['Es seguro porque el inversor está parado','Parar el inversor no apaga los paneles.']],'¿Qué hacen los paneles cuando les da el sol?')],
 teach:['Explica con tus palabras por qué «0 A» no significa «sin tensión».',['La corriente necesita camino cerrado','La tensión puede existir con el camino abierto','La ausencia de tensión se verifica, no se deduce']],
 field:'Ver con un tutor cómo se verifica ausencia de tensión y con qué instrumento'},
{id:'seguridad',zone:3,title:'Antes de abrir el armario',story:'Hay que sustituir un componente. La planta te pide que empieces ya.',
 predict:C('¿Qué es lo primero?',[['Desconectar todas las fuentes','Después se bloquea, se verifica, se pone a tierra y se delimita.'],['Comprobar que el SCADA marca 0 kW','Una pantalla no corta nada.'],['Ponerse los guantes y abrir','El equipo de protección no sustituye a dejar sin tensión.']]),
 lab:{goal:'Toca las cinco etapas en orden.',order:gold.map(g=>g[0])},
 idea:['Las cinco etapas, en este orden','Son las del RD 614/2001 (Anexo II). La puesta a tierra y en cortocircuito es obligatoria en alta tensión. Solo las ejecuta quien está autorizado o cualificado para ese trabajo, con el procedimiento de la empresa.','Desconectar → bloquear → verificar → tierra → delimitar'],
 gen:[()=>{let i=R(0,3);return C(`¿Qué etapa va justo después de «${gold[i][0]}»?`,[[gold[i+1][0],gold[i+1][1]],...gold.map((g,j)=>[g[0],'Esa va en otro momento de la secuencia.',j]).filter(g=>g[2]!==i&&g[2]!==i+1).slice(0,2)],'Recorre la secuencia desde el principio.')},
  ()=>C('Planta FV con batería. Has abierto la celda de red. ¿Basta?',[['No: campo FV y batería siguen siendo fuentes','Hay que desconectar todas las fuentes.'],['Sí, sin red no hay energía','Los paneles y la batería no dependen de la red.'],['Sí, si el inversor muestra espera','Un estado no es un corte verificado.']],'Cuenta las fuentes de energía.'),
  ()=>C('El compañero dice: «Lo he desconectado yo, no hace falta comprobar». ¿Qué haces?',[['No se empieza sin verificar la ausencia de tensión','La verificación es una etapa obligatoria.'],['Confiar, tiene experiencia','La experiencia no detecta una realimentación.'],['Tocar brevemente para confirmar','Nunca se comprueba con el cuerpo.']],'¿Qué etapa se quiere saltar?')],
 teach:['Te meten prisa para saltarte una etapa. Escribe qué contestas y por qué.',['Las cinco etapas en orden','Verificar siempre, no suponer','Solo personal autorizado, con procedimiento']],
 field:'Presenciar un descargo completo y nombrar cada etapa'},
{id:'energia',zone:2,title:'¿Cuánto se dejó de producir?',story:'El cliente pregunta cuánta energía se perdió durante una parada.',
 predict:C('Un equipo de 300 kW para hora y media, con sol constante. ¿Qué pierde?',[['450 kWh, si habría producido 300 kW todo el rato','Energía es potencia por tiempo.'],['300 kW','kW es un ritmo, no una cantidad acumulada.'],['200 kWh','Has dividido; se multiplica por las horas.']]),
 lab:{goal:'Dibuja un rectángulo de 450 kWh.',c:[['p','Potencia · kW',0,300,25,100],['h','Duración · h',0,4,.25,1]],ok:v=>v.p*v.h===450,
  draw:v=>svg(160,`<path d="M20 5V130H295" stroke="#7f97c9" fill="none"/><rect x="21" y="${130-v.p*.4}" width="${v.h*65}" height="${v.p*.4}" fill="#ffa14a" opacity=".75"/><text x="25" y="150">${es(v.h)} h</text><text x="295" y="150" text-anchor="end" font-weight="700">${es(v.p*v.h)} kWh</text><text x="290" y="16" text-anchor="end">${es(v.p)} kW</text>`,'Área bajo la potencia')},
 idea:['La energía es el área','kW dice a qué ritmo; kWh cuánto se ha acumulado. Si la potencia cambia, suma rectángulos. Una pérdida real exige estimar qué se habría producido, con un equipo comparable.','kWh = kW × horas'],
 gen:[()=>{let p=R(4,12)*25,m=pick([30,45,90,120]);return N(`${p} kW constantes durante ${m} minutos. ¿Cuántos kWh?`,p*m/60,'Pasa los minutos a horas.',`${p} × ${es(m/60)} = ${es(p*m/60)} kWh.`)},
  ()=>{let a=R(100,900),d=R(20,200);return N(`El contador pasa de ${a} a ${a+d} kWh en una hora. ¿Cuál fue la potencia media en kW?`,d,'Energía del tramo dividida entre horas.',`${d} kWh en 1 h son ${d} kW de media.`)},
  ()=>{let v=R(6,11)*100,i=R(4,12);return N(`Un string trabaja a ${v} V y ${i} A. ¿Cuántos kW entrega?`,v*i/1000,'V × A da vatios.',`${v} × ${i} = ${es(v*i)} W = ${es(v*i/1000)} kW.`)}],
 teach:['Explica al cliente la diferencia entre kW y kWh y qué necesitas para estimar la pérdida.',['kW es ritmo; kWh, acumulado','Energía = potencia × tiempo','Referencia: equipo comparable o recurso']],
 field:'Calcular la energía de una parada real con un contador y contrastarla con el SCADA'},
{id:'string',zone:0,title:'Monta el string',story:'Antes de buscar fallos en el campo tienes que saber qué tensión y corriente esperar.',
 predict:C('Añades módulos en serie. ¿Qué sube?',[['La tensión','En serie se suman tensiones y la corriente es la misma.'],['La corriente','La corriente sube al unir ramas en paralelo.'],['Las dos igual','Depende de cómo se conecten.']]),
 lab:{goal:'Llega a 1.120 V y 24 A.',c:[['n','Módulos en serie',10,30,1,15],['s','Strings en paralelo',1,2,1,1]],ok:v=>v.n===28&&v.s===2,
  draw:v=>svg(130,Array.from({length:v.s},(_,r)=>Array.from({length:v.n},(_,i)=>`<rect x="${i*10}" y="${r*26}" width="8" height="20" fill="#5ea2df"/>`).join('')).join('')+meter(70,'Tensión',v.n*40,1200,'V','#7cc4ff')+meter(112,'Corriente',v.s*12,24,'A'),'Módulos en serie y paralelo')},
 idea:['Serie suma voltios; paralelo suma amperios','Cada módulo del modelo da 40 V y 12 A. Con frío la tensión en vacío sube: el diseño real comprueba el máximo del inversor (1.500 V en el SG350HX base).','V = n × 40 · I = ramas × 12'],
 gen:[()=>{let n=R(16,30),v=pick([38,40,42]);return N(`${n} módulos en serie de ${v} V cada uno. ¿Cuántos voltios?`,n*v,'En serie se suman.',`${n} × ${v} = ${es(n*v)} V.`)},
  ()=>{let i=R(9,13);return N(`Dos strings iguales en paralelo, ${i} A cada uno. ¿Corriente total en A?`,2*i,'En paralelo se suman corrientes.',`2 × ${i} = ${2*i} A.`)},
  ()=>C('Dos strings de la misma orientación: uno da la mitad de corriente cada tarde y se recupera. ¿Qué miras primero?',[['Sombras a esa hora','El patrón horario apunta a algo geométrico, por confirmar.'],['Sustituir el inversor','El otro string funciona en el mismo equipo.'],['La red de media tensión','Afectaría a todo, no a un string.']],'¿Qué cambia cada tarde?')],
 teach:['Explica por qué alargar un string tiene un límite.',['En serie se suman tensiones','El frío sube la tensión en vacío','El inversor tiene una tensión máxima']],
 field:'Identificar en un plano real los strings de un MPPT y comprobarlos sobre el terreno'},
{id:'aislamiento',zone:1,title:'INV-04 no arranca',story:'07:05. INV-05 produce. INV-04 sigue en espera y avisa de aislamiento bajo. Ha llovido.',
 predict:C('¿Qué sabes ya?',[['El equipo ve aislamiento bajo; no sé dónde','El aviso es del conjunto de continua.'],['Hay un conector mojado','Es una hipótesis sin comprobar.'],['El inversor está averiado','Está haciendo lo que debe: no conectar.']]),
 lab:{goal:'Baja el aislamiento del conjunto de 200 kΩ con la rama A sana (2.000 kΩ).',c:[['a','Aislamiento rama A · kΩ',100,2000,50,2000],['b','Aislamiento rama B · kΩ',100,2000,50,2000]],ok:v=>v.a===2000&&v.a*v.b/(v.a+v.b)<200,
  draw:v=>{let g=v.a*v.b/(v.a+v.b);return svg(160,meter(14,'Rama A (no la ves)',v.a,2000,'kΩ','#e6ecfb')+meter(62,'Rama B (no la ves)',v.b,2000,'kΩ','#e6ecfb')+meter(125,'Lo que ve el inversor',g,1000,'kΩ',g<200?'#ff8f85':'#ffa14a'),'El conjunto es menor que cada rama')}},
 idea:['Un número global no señala el sitio','Las fugas en paralelo se combinan: el conjunto es menor que la menor. Para localizar hace falta medir por ramas, y lo hace personal autorizado. Umbrales del ejercicio, ficticios.','1/R = 1/Ra + 1/Rb'],
 gen:[()=>{let r=pick([100,200,400,500]);return N(`Modelo ideal: 100 V sobre ${r} kΩ. ¿Cuántos mA de fuga?`,100/r,'V entre kΩ da mA.',`100 ÷ ${r} = ${es(100/r)} mA.`)},
  ()=>{let r=pick([200,400,600,800]);return N(`Dos caminos de fuga de ${r} kΩ cada uno en paralelo. ¿Resistencia del conjunto en kΩ?`,r/2,'Dos caminos iguales dejan pasar el doble.',`${r} ÷ 2 = ${r/2} kΩ.`)},
  ()=>C('El aviso desaparece a las 07:30, con el sol. ¿Cierras el ticket?',[['No: sigue sin localizarse y puede volver','Recuperarse no explica la causa.'],['Sí, ya produce','El defecto puede reaparecer la próxima mañana húmeda.'],['Sí, era humedad','La coincidencia no lo demuestra.']],'¿Sabes por qué pasó?')],
 dx:{budget:120,ev:[['Eventos del inversor',5,'07:00 espera. 07:05 aislamiento bajo, conexión inhibida. 07:30 en red.',1],['Riso de dos mañanas',10,'Baja al amanecer y se recupera, dos días seguidos.',1],['Meteorología',5,'Lluvia nocturna, humedad 94 %.',0],['Medida por ramas (cuadrilla)',90,'Anomalía en la rama B. No se identifica cable, conector ni módulo.',1],['Energía mensual',20,'Sin cambios apreciables. No separa ramas.',0]],
  q:'¿Qué escribes en el informe?',c:[['Anomalía de aislamiento en la rama B; elemento sin identificar','Afirma lo que se midió y deja claro lo pendiente.'],['Conector de la rama B mojado: sustituir','Nadie ha identificado el elemento.'],['Sensor de Riso averiado','La medida por ramas confirma una anomalía real.']]},
 teach:['Redacta el mensaje al cliente: qué se vio, qué se sabe y qué falta.',['Lectura con hora','Alcance: rama B, sin elemento identificado','Siguiente comprobación y quién la hace']],
 field:'Acompañar una medida de aislamiento por personal autorizado y anotar condiciones'},
{id:'limite',zone:2,title:'La potencia se queda clavada',story:'Sol estable. INV-04 se queda en 180 kW y el cliente habla de avería.',
 predict:C('Una potencia plana con sol, ¿qué sugiere?',[['Un límite: hay que saber cuál','Puede ser consigna, temperatura u otro.'],['Un MPPT averiado','Una entrada menos no suele dejar la potencia clavada en una cifra redonda.'],['Falta de sol','El enunciado dice que la irradiancia es estable.']]),
 lab:{goal:'Consigue 180 kW por consigna, con el equipo templado (45 °C o menos).',c:[['sp','Consigna · kW',100,350,10,350],['t','Temperatura · °C',25,65,1,35]],ok:v=>v.sp===180&&v.t<=45,
  draw:v=>{let th=v.t>45?350-(v.t-45)*10:350,p=Math.min(300,v.sp,th),why=p===v.sp&&v.sp<300?'la consigna':p===th&&th<300?'la temperatura':'el sol disponible';return svg(175,meter(14,'Sol disponible',300,350,'kW','#ffd56b')+meter(58,'Consigna',v.sp,350,'kW','#e6ecfb')+meter(102,'Límite térmico ficticio',th,350,'kW','#ff8f85')+meter(146,'Potencia',p,350,'kW')+`<text x="0" y="175">Manda ${why}</text>`,'La menor de tres limitaciones manda')}},
 idea:['Manda el límite más bajo','La potencia es la menor entre lo que da el sol y lo que permiten consigna y equipo. Para saber cuál manda, cruza consigna recibida, temperatura y estado a la misma hora. La curva térmica de este modelo es inventada.','P = mín(sol, consigna, límite del equipo)'],
 gen:[()=>{let a=R(20,30)*10,b=R(12,30)*10,c=R(15,35)*10;return N(`Sol: ${a} kW. Consigna: ${b} kW. Límite térmico: ${c} kW. ¿Potencia esperada en kW?`,Math.min(a,b,c),'Gana el más pequeño.',`El menor es ${Math.min(a,b,c)} kW.`)},
  ()=>C('El PPC dice que ordenó 200 kW y el inversor marca 200 kW. ¿Qué falta saber?',[['Por qué dio esa orden','La potencia sigue la consigna; su motivo está aguas arriba.'],['Qué módulo está roto','Nada indica un módulo roto.'],['Nada, está averiado','Obedecer una orden no es avería.']],'El equipo obedece. ¿A qué?'),
  ()=>C('Baja la potencia al subir la temperatura y no tienes la consigna. ¿Conclusión?',[['Térmico plausible; falta consigna y modo registrado','Proporcional a lo que se ve.'],['Ventilador roto','No hay ninguna medida del ventilador.'],['Orden del PPC','No tienes la consigna.']],'¿Qué dato no tienes?')],
 dx:{budget:60,ev:[['Consigna recibida',5,'180 kW desde las 12:25 UTC.',1],['Histórico del PPC',10,'Orden individual de 180 kW a INV-04, confirmada por el equipo.',1],['Temperaturas',5,'Iguales a las de INV-05.',0],['Visita para revisar ventiladores',45,'Ventiladores girando.',0]],
  q:'¿Qué concluyes?',c:[['Sigue una orden del PPC; falta el motivo','Consigna y PPC lo sostienen.'],['Derating térmico','Las temperaturas son como las del vecino.'],['Avería de ventilación','La visita no encontró nada y no hacía falta.']]},
 teach:['Explica al cliente por qué no es una avería y qué queda por aclarar.',['Consigna igual a la potencia','Comparación con temperatura o vecino','Pendiente: motivo de la orden']],
 field:'Seguir con un tutor una consigna desde el PPC hasta el inversor'},
{id:'mt',zone:3,title:'Se abre Q1',story:'La rama del transformador T1 deja de exportar. Operación escribe: «trafo averiado».',
 predict:C('Que se abra el interruptor, ¿demuestra que el transformador está roto?',[['No: demuestra que se cortó ahí','La falta puede estar en otro punto que la corriente atraviesa.'],['Sí, si se abrió su celda','La celda protege algo más que el interior del transformador.'],['Sí, siempre','Una protección actúa para evitar daños por muchas causas.']]),
 lab:{goal:'Ajusta la potencia hasta tener 8 A en el lado de 20 kV.',c:[['p','Potencia · kW',35,320,1,120]],ok:v=>Math.abs(v.p/(Math.sqrt(3)*20)-8)<.15,
  draw:v=>svg(170,box(0,0,62,'INV')+box(80,0,62,'T1')+box(160,0,62,'Q1')+box(240,0,60,'Red')+'<path d="M62 17H80M142 17H160M222 17H240" stroke="#ffa14a" stroke-width="3" class="flow"/>'+meter(65,'Corriente a 800 V',v.p/(Math.sqrt(3)*.8),250,'A','#7cc4ff')+meter(125,'Corriente a 20 kV',v.p/(Math.sqrt(3)*20),250,'A'),'El transformador reduce la corriente')},
 idea:['Más tensión, menos corriente','El transformador eleva de 800 V a 20 kV: 25 veces más tensión, 25 veces menos corriente. Modelo trifásico ideal. El relé mide, decide y ordena; el interruptor corta.','I = P ÷ (√3 × V × cos φ)'],
 gen:[()=>{let i=R(4,10)*25;return N(`En el lado de 800 V circulan ${i} A. ¿Cuántos A a 20 kV (modelo ideal)?`,i/25,'La relación de tensiones es 25.',`${i} ÷ 25 = ${i/25} A.`)},
  ()=>C('El relé registra función 51 y después Q1 abierto. ¿Qué significa 51?',[['Sobreintensidad temporizada','La corriente superó su criterio durante un tiempo.'],['Diferencial de transformador','Esa función se identifica como 87.'],['Subtensión','Esa función se identifica como 27.']],'Tiene que ver con la corriente y el tiempo.'),
  ()=>C('Todos los centros pierden tensión a la vez y ninguna celda disparó por sobrecorriente. ¿Dónde miras?',[['Aguas arriba: punto de conexión y red','El alcance común señala un elemento compartido.'],['Los strings','No explican la pérdida de tensión en MT.'],['El transformador de un solo centro','No afectaría a todos.']],'¿Qué comparten todos?')],
 dx:{budget:90,ev:[['Registro del relé',5,'11:42:08,100 función 51, orden de disparo.',1],['Posición de Q1',2,'11:42:08,165 abierto.',1],['Tensión de red',3,'Se mantiene a 20 kV.',0],['Oscilografía y diferencial',30,'No se han recibido archivos.',1],['Reponer Q1 para probar',5,'No se hace: reponer sin diagnóstico puede agravar el daño.',0]],
  q:'¿Qué respondes a Operación?',c:[['Disparo confirmado; origen sin localizar; no reponer sin análisis','Separa el disparo de la avería.'],['Transformador averiado, pedir repuesto','No hay ninguna prueba de daño interno.'],['Falsa alarma, reponer','Hubo sobrecorriente y no se conoce su origen.']]},
 teach:['Explica la diferencia entre un disparo y un transformador averiado.',['El disparo es la actuación de una protección','El origen puede estar fuera de T1','Se piden registros e inspección antes de reponer']],
 field:'Leer con un tutor un evento real de un relé de MT y su zona de protección'}]
const ZONES=['Campo FV','Continua','Inversor','Centro de MT']

/* ---------- estado ---------- */
const st=id=>M.m[id]??={step:0,misses:0,hints:0,level:0,due:0,note:'',checks:[]}
const status=id=>{let s=M.m[id];if(!s)return'Nueva';if(s.level>1)return'Consolidada';if(s.level===1)return'Dominada';return s.done?'Practicada':s.step?'En curso':'Nueva'}
const dueList=()=>MISSIONS.filter(m=>{let s=M.m[m.id];return s&&s.level>0&&s.level<4&&s.due<=now()})
const nextMission=()=>MISSIONS.find(m=>!M.m[m.id]?.done)||MISSIONS.find(m=>!M.m[m.id]?.level)

/* ---------- inicio ---------- */
function academy(){setRoute('misiones')
let due=dueList(),next=nextMission(),mastered=MISSIONS.filter(m=>M.m[m.id]?.level).length
view(0,`<div class="read v7 m8"><div class="plant"><div class="tag">Las Encinas · tu planta</div><h1>Aprende resolviendo</h1><p>${mastered} de ${MISSIONS.length} misiones dominadas</p><div class="zones">${ZONES.map((z,i)=>`<button data-z="${i}"><b>${['▦','∥','⊞','⊚'][i]}</b>${z}<small>${MISSIONS.filter(m=>m.zone===i&&M.m[m.id]?.level).length}/${MISSIONS.filter(m=>m.zone===i).length}</small></button>`).join('<i></i>')}</div></div>
${due.length?`<article class="due"><h3>Toca repasar · ${due.length}</h3><p>Un caso nuevo de cada tema. Recordarlo ahora es lo que lo fija.</p>${link('Empezar el repaso','repaso','cta')}</article>`:''}
${next?`<article><div class="tag">Siguiente paso</div><h2>${next.title}</h2><p>${next.story}</p>${link(M.m[next.id]?.step?'Continuar':'Empezar misión','m-'+next.id,'cta')}</article>`:`<article><h2>Las 8 misiones están dominadas</h2><p>Sigue con los repasos, el laboratorio y la práctica supervisada.</p></article>`}
<h2>Ruta</h2><ol class="path">${MISSIONS.map((m,i)=>`<li class="${M.m[m.id]?.level?'done':m===next?'now':''}" data-zone="${m.zone}"><span class="node">${M.m[m.id]?.level?'✓':i+1}</span><a href="#m-${m.id}"><b>${m.title}</b><small>${ZONES[m.zone]} · ${status(m.id)}</small></a></li>`).join('')}</ol>
<div class="chips">${link('Biblioteca y simuladores','biblioteca')}${link('Laboratorio','laboratorio')}${link('Práctica en campo','campo')}${link('Cómo funciona','metodo')}</div>
<p class="note">No habilita para trabajar en instalaciones: exige formación acreditada o experiencia, práctica supervisada y autorización de la empresa.</p></div>`)
$a('[data-z]').forEach(b=>b.onclick=()=>$q(`.path li[data-zone="${b.dataset.z}"]`)?.scrollIntoView({block:'center'}))}
function method(){setRoute('metodo');page(`${link('Volver','misiones')}<h1>Cómo funciona</h1><ol class="steps">${['<b>Predices</b><small>Sin nota. Sirve para que notes qué creías.</small>','<b>Manipulas</b><small>Cumples un objetivo tocando el modelo.</small>','<b>Aplicas</b><small>Tres casos con datos nuevos cada vez.</small>','<b>Investigas</b><small>En algunas misiones, cada prueba cuesta tiempo.</small>','<b>Explicas</b><small>Lo escribes y lo contrastas. Un tutor puede revisarlo.</small>','<b>Repasas</b><small>A los 2, 7 y 30 días.</small>'].map(x=>'<li>'+x+'</li>').join('')}</ol><article><h3>Qué significa cada estado</h3><p><b>Dominada:</b> todos los casos a la primera y sin pista. <b>Consolidada:</b> además superaste un repaso días después.</p></article>`)}

/* ---------- retos ---------- */
function challenge_(host,c,done){let first=true,hinted=false
host.innerHTML=`<h2>${c.q}</h2>${c.t==='n'?'<form><input id="ans" type="text" inputmode="text" autocomplete="off" aria-label="Respuesta numérica" placeholder="Número sin unidad"><button class="cta">Comprobar</button></form>':'<div class="opts"></div>'}${c.hint?'<button class="hintb">Pedir pista</button>':''}<p class="fb" role="status"></p>`
let fb=host.querySelector('.fb'),finish=()=>{host.querySelectorAll('button,input').forEach(e=>e.disabled=true);host.insertAdjacentHTML('beforeend','<button class="cta next">Continuar</button>');host.querySelector('.next').onclick=()=>done(first&&!hinted,hinted)}
let h=host.querySelector('.hintb');if(h)h.onclick=()=>{hinted=true;fb.textContent=c.hint;h.disabled=true}
if(c.t==='n'){host.querySelector('form').onsubmit=e=>{e.preventDefault();let raw=host.querySelector('#ans').value.trim().replace('−','-').replace(/^(-?[1-9]\d{0,2})\.(\d{3})$/,'$1$2').replace(',','.'),v=Number(raw)
if(!raw||!Number.isFinite(v)){fb.textContent='Escribe solo el número.';return}
if(Math.abs(v-c.ans)<.001){fb.textContent='Correcto. '+c.why;finish()}else{first=false;fb.textContent=(Math.abs(v-c.ans*1000)<.001?'Mil veces mayor: revisa la unidad. ':Math.abs(v+c.ans)<.001?'Has invertido el signo. ':'Todavía no. ')+c.hint}}}
else shuffle(c.opts.map((o,i)=>({t:o[0],w:o[1],ok:i===0}))).forEach(o=>{let b=document.createElement('button');b.className='opt';b.textContent=o.t;b.dataset.ok=o.ok?1:0;host.querySelector('.opts').appendChild(b);b.onclick=()=>{b.classList.add(o.ok?'good':'bad');fb.textContent=(o.ok?'Correcto. ':'No. ')+o.w;if(o.ok)finish();else{first=false;b.disabled=true}}})}

/* ---------- misión ---------- */
const stepsOf=m=>['Predice','Manipula','Entiende','Aplica',...(m.dx?['Investiga']:[]),'Explica']
function mission(id){let m=MISSIONS.find(x=>x.id===id);if(!m)return academy();setRoute('m-'+id)
let s=st(id),names=stepsOf(m);if(s.step>=names.length)return result(m)
let name=names[s.step],go=()=>{s.step++;saveM();mission(id)}
view(0,`<div class="read v7 m8">${link('Misiones','misiones')}<div class="dots" aria-label="Paso ${s.step+1} de ${names.length}">${names.map((n,i)=>`<i class="${i<s.step?'d':i===s.step?'n':''}"></i>`).join('')}</div><div class="tag">${m.title} · ${name}</div><section id="body"></section></div>`)
let body=$q('#body'),cont=(label='Continuar')=>{body.insertAdjacentHTML('beforeend',`<button class="cta next">${label}</button>`);body.querySelector('.next').onclick=go}
if(name==='Predice'){body.innerHTML=`<p class="story">${m.story}</p><article id="pr"></article>`
let p=m.predict,host=$q('#pr');host.innerHTML='<h2>'+p.q+'</h2>'+shuffle(p.opts.map((o,i)=>i)).map(i=>`<button class="opt" data-i="${i}">${p.opts[i][0]}</button>`).join('')+'<p class="fb" role="status"></p>'
host.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{let i=+b.dataset.i;s.predicted=i===0;saveM();host.querySelectorAll('[data-i]').forEach(x=>{x.disabled=true;if(x.dataset.i==='0')x.classList.add('good')});if(i)b.classList.add('bad');host.querySelector('.fb').textContent=(i?'Buen punto de partida para revisar. '+p.opts[i][1]+' ':'')+p.opts[0][1];cont('Comprobarlo con el modelo')})}
else if(name==='Manipula'){let l=m.lab
if(l.order){let n=0;body.innerHTML=`<p><b>${l.goal}</b></p><ol class="steps" id="got"></ol><div id="pool">${shuffle(l.order.map((_,i)=>i)).map(i=>`<button class="opt" data-i="${i}">${l.order[i]}</button>`).join('')}</div><p class="fb" role="status"></p>`
$a('#pool button').forEach(b=>b.onclick=()=>{if(+b.dataset.i!==n){$q('.fb').textContent='Esa todavía no. Piensa qué tiene que estar asegurado antes.';return}b.remove();$q('#got').insertAdjacentHTML('beforeend','<li>'+l.order[n]+'</li>');$q('.fb').textContent=gold[n][1];if(++n===l.order.length)cont()})}
else{body.innerHTML=`<p><b>Objetivo:</b> ${l.goal}</p><div class="figure"><div id="draw"></div></div>${l.c.map(([k,t,a,b,st_,v])=>`<label>${t}<output id="o-${k}"></output><input type="range" id="c-${k}" min="${a}" max="${b}" step="${st_}" value="${v}"></label>`).join('')}<p class="fb" role="status"></p>`
let reached=false,draw=()=>{let v={};l.c.forEach(([k])=>{v[k]=+$q('#c-'+k).value;$q('#o-'+k).value=es(v[k])});$q('#draw').innerHTML=l.draw(v);if(!reached&&l.ok(v)){reached=true;$q('.fb').textContent='Objetivo conseguido. Fíjate en qué ha cambiado.';cont()}}
$a('input[type=range]').forEach(e=>e.oninput=draw);draw()}}
else if(name==='Entiende'){body.innerHTML=`<article><h2>${m.idea[0]}</h2><p class="formula">${m.idea[2]}</p><p>${m.idea[1]}</p></article>`;cont('Aplicarlo a casos nuevos')}
else if(name==='Aplica'){let k=0;s.misses=0;s.hints=0
let one=()=>{if(k===m.gen.length)return go();body.innerHTML=`<p class="note">Caso ${k+1} de ${m.gen.length}</p><article id="ch"></article>`;challenge_($q('#ch'),m.gen[k](),(clean,h)=>{if(!clean)s.misses++;if(h)s.hints++;k++;saveM();one();window.scrollTo(0,0)})};one()}
else if(name==='Investiga'){let d=m.dx,spent=0,keys=new Set(),need=d.ev.filter(e=>e[3]).length
body.innerHTML=`<p class="story">${m.story}</p><p>Tienes <b>${d.budget} minutos</b>. Pide solo lo que necesitas.</p><p class="clock" role="status"></p><div id="evs">${d.ev.map((e,i)=>`<button class="opt ev" data-i="${i}">${e[0]} <small>${e[1]} min</small></button>`).join('')}</div><article id="concl"></article>`
let clock=()=>$q('.clock').textContent='Usados '+spent+' de '+d.budget+' min';clock()
$a('.ev').forEach(b=>b.onclick=()=>{let i=+b.dataset.i,e=d.ev[i];if(spent+e[1]>d.budget){$q('.clock').textContent='No te queda tiempo para eso. Usados '+spent+' de '+d.budget+' min';if(!$q('#retry')){$q('#evs').insertAdjacentHTML('beforeend','<button id="retry">Volver a empezar la investigación (cuenta como fallo)</button>');$q('#retry').onclick=()=>{s.dxWeak=true;saveM();mission(id)}}return}spent+=e[1];if(e[3])keys.add(i);b.disabled=true;b.insertAdjacentHTML('afterend','<p class="evi">'+e[2]+'</p>');clock()})
let host=$q('#concl');host.innerHTML='<h2>'+d.q+'</h2>'+shuffle(d.c.map((o,i)=>i)).map(i=>`<button class="opt" data-c="${i}">${d.c[i][0]}</button>`).join('')+'<p class="fb" role="status"></p>'
host.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{let i=+b.dataset.c,fb=host.querySelector('.fb')
if(i){s.misses++;saveM();b.classList.add('bad');b.disabled=true;fb.textContent='No. '+d.c[i][1];return}
if(keys.size<need){s.dxWeak=true;fb.textContent='La frase es correcta, pero aún no tienes las pruebas para firmarla. Pide las que faltan.';return}
b.classList.add('good');fb.textContent='Correcto. '+d.c[0][1]+' Has usado '+spent+' min.';host.querySelectorAll('button').forEach(x=>x.disabled=true);if(s.dxWeak)s.misses++;delete s.dxWeak;saveM();cont()})}
else{body.innerHTML=`<article><h2>${m.teach[0]}</h2><textarea id="note" rows="5" aria-label="Tu explicación"></textarea><button class="cta" id="cmp">Comparar con los puntos clave</button><p class="fb" role="status"></p><div id="keys"></div></article>`
let ta=$q('#note');ta.value=s.note;ta.oninput=()=>{s.note=ta.value;saveM()}
$q('#cmp').onclick=()=>{if(ta.value.trim().length<30){$q('.fb').textContent='Escribe al menos una frase completa (30 caracteres).';return}$q('.fb').textContent='Marca solo lo que de verdad has escrito. No se corrige automáticamente.';$q('#cmp').hidden=true
$q('#keys').innerHTML=m.teach[1].map((t,i)=>`<label class="choice"><input type="checkbox" data-k="${i}" ${s.checks[i]?'checked':''}> ${t}</label>`).join('')+'<button class="cta" id="end">Terminar misión</button>'
$a('[data-k]').forEach(c=>c.onchange=()=>{s.checks[+c.dataset.k]=c.checked;saveM()})
$q('#end').onclick=()=>{s.done=true;if(!s.misses&&!s.level){s.level=1;s.due=now()+GAPS[0]*DAY}go()}}}
window.scrollTo(0,0)}
function result(m){let s=st(m.id),i=MISSIONS.indexOf(m),nx=MISSIONS[i+1]
view(0,`<div class="read v7 m8">${link('Misiones','misiones')}<h1>${s.level?'Misión dominada':'Misión practicada'}</h1><p>${s.level?'Todo a la primera. Volveré a preguntártelo con otros datos a partir de '+new Date(s.due).toLocaleDateString('es-ES')+'.':'Has terminado, con '+s.misses+(s.misses===1?' caso fallado':' casos fallados')+' o con pista. Para dominarla, repite los casos: los datos cambian.'}</p>
<article><h3>Tu explicación</h3><p id="mine"></p><button id="copy">Copiar para mi tutor</button></article><p><b>Para llevarlo a campo:</b> ${m.field}.</p><div class="chips">${s.level?'':'<button class="cta" id="again">Repetir casos</button>'}${nx?link('Siguiente misión','m-'+nx.id,s.level?'cta':''):link('Ver las misiones','misiones')}<button id="redo">Rehacer desde el principio</button></div></div>`)
$q('#mine').textContent=s.note
$q('#copy').onclick=async e=>{let t='O&M Academy · '+m.title+'\n'+s.note+'\nPuntos que marco como cubiertos: '+m.teach[1].filter((_,i)=>s.checks[i]).join('; ');try{await navigator.clipboard.writeText(t);e.target.textContent='Copiado'}catch{let r=document.createRange();r.selectNodeContents($q('#mine'));getSelection().removeAllRanges();getSelection().addRange(r);e.target.textContent='Texto seleccionado'}}
let a=$q('#again');if(a)a.onclick=()=>{s.step=3;saveM();mission(m.id)}
$q('#redo').onclick=()=>{s.step=0;saveM();mission(m.id)}}

/* ---------- repaso y campo ---------- */
function reviewDue(){setRoute('repaso');let list=dueList(),k=0,good=0
page(`${link('Misiones','misiones')}<h1>Repaso</h1><p class="note" id="pos"></p><article id="ch"></article>`)
let one=()=>{if(k===list.length){$q('#pos').textContent='';$q('#ch').innerHTML=list.length?`<h2>${good} de ${list.length} recordados</h2><p>Lo fallado vuelve en 2 días.</p>`+link('Volver a misiones','misiones','cta'):'<h2>Hoy no toca repasar nada</h2>'+link('Volver a misiones','misiones','cta');return}
let m=list[k],s=st(m.id);$q('#pos').textContent=(k+1)+' de '+list.length+' · '+m.title
challenge_($q('#ch'),pick(m.gen)(),clean=>{if(clean){good++;s.level++;s.due=now()+GAPS[Math.min(s.level-1,GAPS.length-1)]*DAY}else{s.level=1;s.due=now()+GAPS[0]*DAY}saveM();k++;one()})};one()}
function fieldPage(){setRoute('campo');page(`${link('Misiones','misiones')}<h1>Práctica en campo</h1><p>Lo que una pantalla no enseña. Se hace con un tutor autorizado. Marcarlo aquí es un registro personal, no una certificación.</p>${MISSIONS.map(m=>`<label class="choice"><input type="checkbox" data-f="${m.id}" ${M.field[m.id]?'checked':''}> ${m.field}</label>`).join('')}`)
$a('[data-f]').forEach(c=>c.onchange=()=>{M.field[c.dataset.f]=c.checked;saveM()})}

/* ---------- encaje con lo anterior ---------- */
const library=home
/* library() fija la ruta '' al pintarse: se anula mientras pinta para no crear entradas de historial extra */
let biblioteca
biblioteca=function(){let keep=setRoute;setRoute=()=>{};library();setRoute=keep;setRoute('biblioteca');app.insertAdjacentHTML('afterbegin','<div class="chips">'+link('← Aprende','')+'</div>');let h=$q('.hero h1');if(h)h.textContent='Biblioteca y simuladores';if($q('#art'))art()}
home=academy
const prevReview=review
review=()=>{prevReview();app.firstElementChild.insertAdjacentHTML('afterbegin','<article><h3>Misiones</h3>'+MISSIONS.map(m=>'<p><a href="#m-'+m.id+'">'+m.title+'</a> · '+status(m.id)+'</p>').join('')+'</article>')}
const prevNavigate=navigate
navigate=()=>{let h=location.hash.slice(1)
if(h==='misiones')academy();else if(h==='biblioteca')biblioteca();else if(h==='metodo')method();else if(h==='repaso')reviewDue();else if(h==='campo')fieldPage();else if(h.startsWith('m-'))mission(h.slice(2));else prevNavigate()}
