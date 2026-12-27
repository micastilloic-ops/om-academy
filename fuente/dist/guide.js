const route=[0,1,12,2,13,14,3,4,5,6,7,8,9,10,11,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29]
const demos=`Tiempo en minutos|15|60|Al mantener 8 kW, ¿qué ocurre con la energía al duplicar el tiempo?|Energía|kWh|8*t/60
Corriente en A|1|20|Si duplicas la corriente en un contacto de 0,01 Ω, ¿se duplica el calor por segundo?|Pérdidas|W|t*t*.01
Tensión entre líneas en V|200|800|Para transportar 100 kW con cos φ 1, ¿sube o baja la corriente si elevas la tensión?|Corriente de línea|A|100000/(Math.sqrt(3)*t)
Módulos iguales en serie|1|24|Cada módulo aporta 40 V. ¿Qué magnitud crece al alargar la cadena?|Tensión|V|40*t
Tensión en V|0|1000|¿La tensión más alta produce siempre más potencia? Busca el máximo.|Potencia ilustrativa|kW|t*.012*(1-(t/1000)**12)
Irradiancia relativa en %|0|100|Si la corriente sigue la luz y la temperatura se mantiene, ¿qué hace la corriente?|Corriente ideal|A|t*.12
Tensión en V|0|1200|En un condensador de 2 mF, ¿qué pasa al duplicar la tensión?|Energía|J|t*t*.001
Órdenes por segundo|1|100|Si cada orden activa un pulso ideal, ¿qué cambia en dos segundos?|Pulsos previstos|pulsos|2*t
Tiempo activo en %|0|100|Si el interruptor alterna entre 0 y 600 V, ¿qué media esperas al 50 %?|Valor medio|V|t*6
MPPT utilizados de 12|0|12|Si usas menos seguidores, ¿cuántos canales instalados quedan libres?|Sin utilizar|canales|12-t
Tickets del equipo sustituido|0|10|Diez avisos comparten emplazamiento. ¿Cuántos corresponden al equipo nuevo?|Equipo nuevo|avisos|10-t
Módulos produciendo|0|4|Con 750 kW por módulo, ¿qué indica perder uno si el resto mantiene su salida?|Suma|kW|750*t
Aislamiento ideal en kΩ|10|1000|La tierra de protección conecta las masas accesibles para limitar diferencias de potencial peligrosas. Es distinta del aislamiento. En un modelo resistivo a 100 V, ¿cómo cambia la fuga al disminuir el aislamiento?|Fuga ideal|mA|100/t
Duración del impulso en ms|1|100|Una protección limita el efecto de un evento rápido. ¿Qué fracción de un segundo ocuparía el impulso en un registro promediado?|Fracción temporal|%|t/10
Ramas aisladas de 8|1|8|Una protección selectiva intenta separar solo el tramo afectado. ¿Qué cambia en el resto de la planta?|Ramas disponibles|ramas|8-t
Tensión secundaria en kV|1|40|Para un primario de 0,8 kV, ¿cómo cambia la relación de tensiones?|Relación|veces|t/.8
Posición de reloj|0|11|¿Cuántos grados horarios representa cada paso?|Ángulo horario|°|t*30
Adelanto de reloj en s|0|20|Una alarma indica las 12:00:30. ¿Qué segundo corresponde al reloj corregido?|Segundo corregido|s|30-t
Medida en MW|0|20|Con objetivo de 20 MW, ¿cómo cambia el error al crecer la salida?|Error|MW|20-t
Reactiva en kvar|0|100|Con 100 kVA disponibles, ¿qué queda para la activa?|Activa máxima|kW|Math.sqrt(10000-t*t)
Intervalo entre muestras en s|1|60|¿Cuántas oportunidades de observar un cambio tienes en un minuto?|Muestras por minuto|aprox.|60/t
Potencia de descarga en kW|500|2500|¿Cuánto duran 5 MWh ideales si reduces potencia?|Duración|h|5000/t
Límite del BMS en kW|0|2500|El EMS pide 2.000 kW y el PCS permite 1.600. ¿Cuándo deja de mandar el límite del BMS? Comprueba por separado si el contrato incluye el EMS.|Máximo despachable|kW|Math.min(1600,t)
Energía devuelta en kWh|0|5000|Si se cargan 5 MWh y se recupera el SoC inicial, ¿cómo cambia el rendimiento?|Rendimiento|%|t/50
Mitad positiva medida en V|400|800|El segundo canal mide 600 V respecto al punto medio. ¿Qué pasa al cruzar el reparto simétrico?|Diferencia|V|Math.abs(t-600)
Consigna en kW|0|350|Si el límite térmico simulado es 230 kW con recurso suficiente, ¿en qué punto deja de crecer la salida?|Potencia|kW|Math.min(t,230)
Cambios simultáneos|1|5|Si todos los cambios podrían haber influido, ¿cuántas explicaciones individuales quedan abiertas?|Candidatos|cambios|t
Horas de parada imputable|0|90|Con 90 h elegibles, ¿cómo afecta cada hora de parada?|Disponibilidad|%|100*(90-t)/90
Series únicas afectadas|0|40|Con 40 tickets en 200 equipos, ¿qué ocurre si varios pertenecen al mismo equipo?|Activos afectados|%|t/2
Coste total en miles de euros|0|100|Si vendes por 100.000 €, ¿qué margen queda al sumar costes?|Margen|%|100-t`.split('\n').map(s=>s.split('|'))
function demo(i){
let [name,min,max,predict,out,u]=demos[i],section=app.querySelector('article'),el=document.createElement('div')
el.className='figure';section.insertBefore(el,section.querySelector('p:not(.tag)'));el.innerHTML='<b>Haz una predicción</b><p>'+predict+'</p><label>'+name+'<output></output><input type="range" min="'+min+'" max="'+max+'" value="'+Math.round((+min + +max)/2)+'"></label><canvas width="600" height="135"></canvas><strong></strong><div><small style="color:#b3c1de">Modelo didáctico · mueve el control para comprobarlo.</small></div>'
let input=el.querySelector('input'),x=el.querySelector('canvas').getContext('2d'),fn=t=>[8*t/60,t*t*.01,100000/(Math.sqrt(3)*t),40*t,t*.012*(1-(t/1000)**12),t*.12,t*t*.001,2*t,t*6,12-t,10-t,750*t,100/t,t/10,8-t,t/.8,t*30,30-t,20-t,Math.sqrt(10000-t*t),60/t,5000/t,Math.min(1600,t),t/50,Math.abs(t-600),Math.min(t,230),t,100*(90-t)/90,t/2,100-t][i],format=v=>Number(v.toFixed(2)).toLocaleString('es-ES')
function draw(){let t=+input.value,vals=Array.from({length:501},(_,j)=>fn(+min+(max-min)*j/500)),top=Math.max(...vals)||1
el.querySelector('output').value=t;el.querySelector('strong').textContent=out+' · '+format(fn(t))+' '+u
x.clearRect(0,0,600,135);x.strokeStyle='#7f97c9';x.strokeRect(45,12,500,91);x.beginPath();vals.forEach((v,j)=>x.lineTo(45+j,103-91*v/top));x.strokeStyle='#ffa14a';x.lineWidth=3;x.stroke();x.fillStyle='#7cc4ff';x.beginPath();x.arc(45+500*(t-min)/(max-min),103-91*fn(t)/top,7,0,7);x.fill();x.font='20px system-ui';x.fillStyle='white';x.fillText(min,45,129);x.fillText(max,505,129)}
input.oninput=draw;draw()
let media=app.querySelectorAll('a[target]');media.forEach((a,j)=>{if(j<2)a.textContent=j?'Vídeo · observa cómo los pulsos forman la salida AC (primer minuto, EN)':'Vídeo · identifica la separación entre fases (primer minuto, EN)'})
}
function startRoute(){let i=route.find(n=>!done(n));lesson(i??0)}
const fresh=`Un contador registra 18 kWh en 45 minutos. ¿Cuál fue la potencia media?|24 kW|13,5 kW|18 kW|Divide 18 entre 0,75 horas.
Tres strings iguales en paralelo entregan 9 A cada uno a 700 V. ¿Qué potencia suman?|18,9 kW|6,3 kW|56,7 kW|Suma las tres corrientes y multiplica por la tensión común.
Un pulso de 900 V está activo un tercio del tiempo y el resto vale cero. ¿Cuál es la media?|300 V|600 V|900 V|La integral del pulso por periodo equivale a 900 dividido por tres.
Dos módulos entregan 500 kW y otros dos 400 kW. ¿Qué muestra el total de 1,8 MW por sí solo?|Solo la suma, sin reparto individual|Todos producen 450 kW|Existe un módulo parado|Múltiples repartos dan el mismo total.
Tras la lluvia cae Riso en tres equipos y no hay parte de campo. ¿Qué comunicas?|Patrón común pendiente de localizar|Tres conectores averiados|Fallo confirmado del sensor|La coincidencia no localiza el origen.
Una corriente de línea de 600 A pasa de 1 a 15 kV a igual potencia aparente trifásica. ¿Qué corriente ideal resulta?|40 A|90 A|9.000 A|Divide la corriente inicial entre 15.
La orden del PPC cambia pero la consigna recibida sigue congelada. ¿Qué falta contrastar?|Tiempo y calidad del enlace de control|Solo temperatura del IGBT|Únicamente la curva solar|Distingue orden enviada y recibida.
El EMS pide 2 MW, el PCS admite 1,2 MW y el BMS permite 1,7 MW. ¿Qué limita y quién revisa el EMS?|Limita el PCS y el alcance del EMS se comprueba en el contrato|Limita el BMS y siempre cubre el fabricante|Limita el EMS y siempre cubre el operador|La menor capacidad es 1,2 MW. La responsabilidad contractual se verifica aparte.
Dos canales respecto al punto medio miden 605 y 595 V. ¿Qué afirmación está sustentada?|Diferencia de 10 V sin causa determinada|Condensador defectuoso|Desequilibrio de 5 V entre mitades|Resta las dos magnitudes y evita atribuir causa sin evidencias.
Hay 48 horas elegibles y 6 de parada imputable. ¿Qué disponibilidad temporal resulta?|87,5 %|12,5 %|92 %|42 horas disponibles divididas entre 48.`.split('\n').map(s=>s.split('|'))
function finalTest(i=0,points=0,miss=[]){
if(i===fresh.length){state.result='Examen · '+points+'/10';state.finalMiss=miss;save();review();return}
let [q,a,b,c,why]=fresh[i],order=[a,b,c].sort(()=>Math.random()-.5)
view(3,'<div class="read"><article><p>Examen final · '+(i+1)+' de 10</p><h3>'+q+'</h3>'+order.map(t=>btn(t,'','opt')).join('')+'</article></div>')
let el=app.querySelector('article');el.querySelectorAll('button').forEach(b=>b.onclick=()=>{let ok=b.textContent===a;el.querySelectorAll('button').forEach(e=>e.disabled=true);el.insertAdjacentHTML('beforeend','<p>'+(ok?'Correcto. ':'Revisa el cálculo o la evidencia. ')+why+'</p><button class="cta">Continuar</button>');el.lastElementChild.onclick=()=>finalTest(i+1,points+Number(ok),ok?miss:[...miss,i])})}
