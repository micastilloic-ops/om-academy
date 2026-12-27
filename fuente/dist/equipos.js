'use strict';
/* v10 · Taller de equipos: ocho simuladores con objetivos. Modelos didácticos; las cifras ficticias se indican en cada equipo. */
const E=load('omE10',{done:{}}),saveE=()=>store('omE10',E)
const f0=v=>Math.round(v).toLocaleString('es-ES',{useGrouping:'always'}),f1=v=>(Math.round(v*10)/10).toLocaleString('es-ES',{useGrouping:'always'})
const tx=(x,y,t,c='',a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`
const rc=(x,y,w,h,c,r=6,x_='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}" ${x_}/>`
const ln=(d,c='wire')=>`<path d="${d}" class="${c}"/>`
const hit=(act,label,inner)=>`<g class="hit" data-act="${act}" tabindex="0" role="button" aria-label="${label}">${inner}</g>`
/* Controles: {k,t,min,max,step,u} deslizador · {k,t,opt:[[valor,texto]]} selector */
const EQ=[
/* ───────── Multímetro ───────── */
{id:'multimetro',name:'Multímetro',use:'Medir tensión y resistencia sin equivocarte de función',h:250,
 init:()=>({sc:'toma',fn:'off',r:'L',n:'N',tip:'r',seen:{}}),
 pts:{toma:{L:[60,'L',230],N:[150,'N',1],PE:[240,'PE',0]},string:{'+':[60,'+'],'−':[150,'−'],PE:[240,'PE']},fus:{A:[45,'F1 ent.'],B:[115,'F1 sal.'],C:[185,'F2 ent.'],D:[255,'F2 sal.']}},
 controls:[{k:'sc',t:'Qué vas a medir',opt:[['toma','Toma 230 V'],['string','String FV'],['fus','Fusibles sueltos']]},{k:'fn',t:'Rueda del multímetro',opt:[['off','Off'],['dc','V continua'],['ac','V alterna'],['ohm','Ω'],['amp','A']]},{k:'tip',t:'Punta que mueves al tocar un punto',opt:[['r','Roja (+)'],['n','Negra (COM)']]}],
 changed:(s,k)=>{if(k==='sc'){let p=Object.keys(EQ[0].pts[s.sc]);s.r=p[0];s.n=p[1]}},
 act:(s,a)=>{s[s.tip]=a;s.tip=s.tip==='r'?'n':'r'},
 read(s){let {sc,fn,r,n}=s;if(fn==='off')return['— —','Apagado. Elige la función antes de tocar nada con las puntas.','dim']
  if(r===n)return[fn==='ohm'?'0,0 Ω':'0,0 V','Las dos puntas están en el mismo punto: no mides ninguna diferencia.','dim']
  if(sc==='fus'){let pair=[r,n].sort().join('');if(fn==='ohm')return pair==='AB'?['0,1 Ω','F1 conduce: el fusible está bien.','ok']:pair==='CD'?['OL','OL significa resistencia fuera de rango: F2 está abierto, fundido.','ok']:['OL','Son dos fusibles distintos. Mide entre los extremos del mismo.','dim'];return['0,0','Los fusibles están fuera del circuito y sin tensión. Para saber si conducen se usa Ω.','dim']}
  if(fn==='ohm')return['¡ERROR!','Has puesto Ω sobre un circuito con tensión. Puede dañar el equipo y herirte. La resistencia se mide solo sin tensión y verificada.','bad']
  if(fn==='amp')return['¡ARCO!','En amperios el multímetro es casi un puente. Entre dos puntos con tensión provoca un cortocircuito.','bad']
  if(sc==='toma'){let P=EQ[0].pts.toma,v=Math.abs(P[r][2]-P[n][2]);return fn==='ac'?[f0(v)+' V~',v>200?'Tensión de fase de una toma europea: unos 230 V eficaces.':'Entre neutro y tierra suele quedar una tensión pequeña.','ok']:['0,0 V⎓','Marca cero y la toma TIENE tensión: es alterna y estás en continua. Un cero solo vale con la función correcta y el equipo comprobado.','bad']}
  if(fn==='ac')return['0,0 V~','El string está a más de mil voltios. La función de alterna no los ve.','bad']
  if(r==='PE'||n==='PE')return['fluctúa','El campo está aislado de tierra. Entre polo y tierra la lectura depende del aislamiento y no es estable.','dim']
  return[(r==='+'?'':'−')+'1.120 V⎓',r==='+'?'28 módulos de unos 40 V en serie. Exige instrumento y puntas para 1.500 V en continua.':'El signo menos avisa de que las puntas están al revés: la roja está en el polo negativo.','ok']},
 scene(s){let P=this.pts[s.sc],[v,,c]=this.read(s),fn=['off','dc','ac','ohm','amp'],ang=-80+40*fn.indexOf(s.fn)
  let col={toma:'Cuadro de servicios auxiliares',string:'Caja de strings, a pleno sol',fus:'Banco de trabajo'}[s.sc]
  let xr=P[s.r]?.[0]??60,xn=P[s.n]?.[0]??150
  return tx(12,20,col,'sm','start')+rc(12,30,276,64,'case',10)+Object.entries(P).map(([k,[x,t]])=>hit(k,'Punto '+t,`<circle cx="${x}" cy="58" r="15" class="term"/>`+tx(x+21,48,t,'sm','start'))).join('')+(s.sc==='fus'?ln('M60 58H100M200 58H240','orange'):'')
  +`<path d="M${xr-3} 58C${xr-3} 130 120 110 128 232" class="lead red"/><path d="M${xn+3} 58C${xn+3} 130 180 110 172 232" class="lead black"/><circle cx="${xr-3}" cy="58" r="6" fill="#ff5d4d" pointer-events="none"/><circle cx="${xn+3}" cy="58" r="6" pointer-events="none" fill="#05080f" stroke="#fff"/>`
  +rc(85,104,130,142,'meter',14)+rc(96,112,108,34,'lcd '+(c==='bad'?'alarm':''),5)+tx(150,136,v,'digits')
  +`<circle cx="150" cy="212" r="24" class="dial"/><g style="transform:rotate(${ang}deg);transform-origin:150px 212px;transition:transform .25s"><path d="M150 212V192" class="pointer"/></g>`+['Off','V⎓','V~','Ω','A'].map((t,i)=>{let a=(-80+40*i-90)*rad;return tx(150+43*Math.cos(a),(i===2?170:216)+(i===2?0:36*Math.sin(a)),t,'dialt')}).join('')},
 goals:[['Mide la tensión entre fase y neutro',s=>s.sc==='toma'&&s.fn==='ac'&&[s.r,s.n].sort().join('')==='LN'],['Consigue un 0 V engañoso en un circuito con tensión',s=>s.sc==='toma'&&s.fn==='dc'&&s.r!==s.n||s.sc==='string'&&s.fn==='ac'&&s.r!==s.n],['Lee la tensión del string con la polaridad correcta',s=>s.sc==='string'&&s.fn==='dc'&&s.r==='+'&&s.n==='−'],['Encuentra el fusible fundido',s=>s.sc==='fus'&&s.fn==='ohm'&&[s.r,s.n].sort().join('')==='CD']],
 q:['El multímetro marca 0 V. ¿Cuándo puedes fiarte?',['Si la función es correcta y el instrumento se comprobó antes y después en una fuente conocida','Así descartas función equivocada, puntas rotas y pila agotada.'],['Siempre: cero es cero','Acabas de ver dos ceros con tensión presente.'],['Si el inversor está parado','Parar el inversor no quita la tensión de los strings.']],
 note:'Simulación. Medir en tensión es un trabajo con riesgo eléctrico: solo personal autorizado o cualificado, con instrumento de categoría y tensión adecuadas.'},
/* ───────── Termografía ───────── */
{id:'termografia',name:'Cámara térmica',use:'Encontrar puntos calientes y saber qué patrón ves',h:230,
 init:()=>{let f=shuffle(['cell','third','mod','ok','ok','dirt']);return{g:850,all:0,x:150,y:110,sel:-1,f,found:{},cells:f.map(()=>R(0,59)),third:R(0,2)}},
 controls:[{k:'g',t:'Irradiancia',min:200,max:1000,step:50,u:'W/m²'},{k:'all',t:'Vista',opt:[[0,'Mover la cámara'],[1,'Imagen térmica completa']]}],
 name_:{cell:'Punto caliente en una celda',third:'Un tercio del módulo caliente',mod:'Módulo entero más caliente',dirt:'Zona inferior templada',ok:'Sin anomalía'},
 heat(s,i,c){let k=s.g/1000,col=c%6,row=Math.floor(c/6),t=s.f[i],h=.18+.05*((c*7+i*3)%5)/5
  if(t==='cell'&&c===s.cells[i])h+=.85*k;if(t==='third'&&Math.floor(col/2)===s.third)h+=.36*k;if(t==='mod')h+=.24*k;if(t==='dirt'&&row>7)h+=.17*k*((col*3+row)%4)/2;return clamp(h,0,1)},
 iron(h){let st=[[10,22,60],[70,30,120],[190,50,90],[255,138,31],[255,240,170]],p=h*4,i=Math.min(3,Math.floor(p)),f=p-i;return'rgb('+[0,1,2].map(j=>Math.round(st[i][j]+(st[i+1][j]-st[i][j])*f)).join(',')+')'},
 scene(s){let mod=(i,th)=>{let x=10+(i%3)*96,y=10+Math.floor(i/3)*106,o='';for(let c=0;c<60;c++)o+=`<rect x="${x+(c%6)*14.6}" y="${y+Math.floor(c/6)*9.8}" width="14" height="9.2" fill="${th?this.iron(this.heat(s,i,c)):'#2d5fa3'}"/>`;return o}
  let sel=i=>{let x=10+(i%3)*96,y=10+Math.floor(i/3)*106;return`<g class="hit" data-act="${i}" tabindex="0" role="button" aria-label="Módulo ${i+1}"><rect x="${x-2}" y="${y-2}" width="92" height="102" rx="3" fill="#fff0" stroke="${s.sel===i?'#ff8a1f':'#6f8cc4'}" stroke-width="${s.sel===i?3:1}"/></g>`}
  return[0,1,2,3,4,5].map(i=>mod(i,0)).join('')+`<defs><clipPath id="lens">${s.all?'<rect width="300" height="230"/>':`<circle id="lensC" cx="${s.x}" cy="${s.y}" r="46"/>`}</clipPath></defs><g clip-path="url(#lens)"><rect width="300" height="230" fill="#0a163c"/>${[0,1,2,3,4,5].map(i=>mod(i,1)).join('')}</g>`+(s.all?'':`<circle id="lensR" cx="${s.x}" cy="${s.y}" r="46" fill="none" stroke="#ff8a1f" stroke-width="3"/>`)+[0,1,2,3,4,5].map(sel).join('')},
 pointer(s,x,y,svgEl){if(+s.all)return;s.x=x;s.y=y;['lensC','lensR'].forEach(id=>{let e=svgEl.querySelector('#'+id);if(e){e.setAttribute('cx',x);e.setAttribute('cy',y)}})},
 act:(s,a)=>{s.sel=+a},
 read(s){if(s.g<600)return['Poco contraste','Con menos de 600 W/m² en el plano del módulo las diferencias se apagan y puedes dar por sano un módulo que no lo está. Espera más sol.','bad'];if(s.sel<0)return['Busca','Arrastra el visor sobre los módulos. Toca uno para clasificar lo que ves.','dim'];let t=s.f[s.sel];return['Módulo '+(s.sel+1),s.found[s.sel]?this.name_[t]+'. '+{cell:'Una celda disipa en lugar de generar: sombra, rotura o defecto. Se confirma de cerca.',third:'Una subcadena de celdas está puenteada por su diodo de bypass.',mod:'No entrega energía, así que la convierte en calor: posible circuito abierto o desconexión.',dirt:'Compatible con suciedad acumulada en el borde. Se confirma mirando el módulo.',ok:'Temperatura uniforme.'}[t]:'¿Qué patrón ves? Clasifícalo abajo.','ok']},
 extra(s,host,upd){if(s.sel<0||s.g<600||s.found[s.sel]){host.innerHTML='';return}host.innerHTML='<p class="ctl-t">Clasifica el módulo '+(s.sel+1)+'</p><div class="seg wrap">'+Object.entries(this.name_).map(([k,t])=>`<button data-cl="${k}">${t}</button>`).join('')+'</div>';host.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{if(b.dataset.cl===s.f[s.sel]){s.found[s.sel]=1;upd()}else{b.classList.add('bad');b.disabled=true}})},
 goals:[['Comprueba qué pasa con poca irradiancia',s=>s.g<600],['Encuentra la celda caliente',s=>s.f.some((t,i)=>t==='cell'&&s.found[i])],['Encuentra la subcadena puenteada',s=>s.f.some((t,i)=>t==='third'&&s.found[i])],['Encuentra el módulo que no entrega energía',s=>s.f.some((t,i)=>t==='mod'&&s.found[i])]],
 q:['Ves un tercio del módulo más caliente. ¿Qué escribes?',['Patrón compatible con subcadena puenteada; confirmar con inspección y curva I-V','La imagen orienta; otra medida confirma.'],['Módulo a sustituir','Una sombra temporal da el mismo patrón.'],['Módulo sano','Hay una diferencia clara respecto a sus vecinos.']],
 note:'Imagen generada, sin temperaturas reales. La referencia de 600 W/m² procede de la práctica habitual de IEC 62446-3; consulta la norma y tu procedimiento.'},
/* ───────── Inversor ───────── */
{id:'inversor',name:'Inversor SG350HX',use:'Arrancarlo, limitarlo y entender por qué se para',h:250,live:1,
 init:()=>({sun:700,dc:0,ac:1,riso:900,sp:350,amb:25,t:0,T:30,st:'Apagado',p:0}),
 controls:[{k:'sun',t:'Irradiancia',min:0,max:1000,step:50,u:'W/m²'},{k:'dc',t:'Seccionador de continua',opt:[[0,'Abierto'],[1,'Cerrado']]},{k:'ac',t:'Red de 800 V',opt:[[1,'Presente'],[0,'Ausente']]},{k:'riso',t:'Aislamiento del campo',min:20,max:1000,step:20,u:'kΩ'},{k:'sp',t:'Consigna de potencia',min:0,max:350,step:10,u:'kW'},{k:'amb',t:'Temperatura ambiente',min:10,max:55,step:1,u:'°C'}],
 tick(s,dt){let vdc=s.sun>=50?1100:0,avail=.35*s.sun,lim=s.T>75?Math.max(120,350-12*(s.T-75)):350
  if(!s.dc||!vdc){s.st=s.dc?'Sin sol':'Apagado';s.t=0;s.p=0}
  else if(!s.ac){s.st='Sin red';s.t=0;s.p=0}
  else if(s.riso<100&&s.p<1){s.st='Aislamiento bajo';s.t=0;s.p=0}
  else if(s.t<4){s.t+=dt;s.st='Comprobando';s.p=0}
  else{let P=Math.min(avail,s.sp,lim);s.p+=(P-s.p)*Math.min(1,dt*2.5);s.st=P===avail?'En red':P===+s.sp?'Limitado por consigna':'Limitado por temperatura'}
  s.T+=((+s.amb+48*Math.pow(s.p/350,1.4))-s.T)*Math.min(1,dt*.5)},
 read(s){return[s.st,{Apagado:'El seccionador de continua está abierto. Los strings siguen teniendo tensión aguas arriba.','Sin sol':'No hay tensión suficiente en el campo para despertar al equipo.','Sin red':'No puede inyectar sin red. Fíjate: potencia 0 y casi 1.100 V en continua.','Aislamiento bajo':'Mide el aislamiento antes de conectar. Está por debajo del umbral ficticio de 100 kΩ y se queda en espera.',Comprobando:'Mide aislamiento y se sincroniza con la red en tensión, frecuencia y fase.','En red':'Entrega todo lo que da el sol.','Limitado por consigna':'Hay más sol del que se le permite entregar. Obedece una orden: no es avería.','Limitado por temperatura':'Está caliente y baja potencia para protegerse.'}[s.st],/bajo|Sin red/.test(s.st)?'bad':/Limit/.test(s.st)?'dim':'ok']},
 scene(s){let on=s.p>1,vdc=s.sun>=50?1100-(on?60:0):0,led=on?(/Limit/.test(s.st)?'#ffd34f':'#7cc4ff'):/bajo|Sin red/.test(s.st)?'#ff5d4d':s.st==='Comprobando'?'#ffd34f':'#50658f'
  return `<circle cx="28" cy="28" r="${7+s.sun/90}" class="sun" opacity="${.25+s.sun/1400}"/>`+[0,1].map(i=>panel(8+i*38,56)).join('')
  +ln('M44 106V206H84',s.dc&&on?'flow':'wire')+tx(44,232,f0(vdc)+' V⎓','sm')
  +rc(84,18,150,196,'case',12)+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>rc(94+i*11.2,24,6,10,'vent',2)).join('')
  +rc(100,44,118,58,'lcd',6)+tx(159,68,f1(s.p)+' kW','digits')+tx(159,90,s.st,'xs')
  +`<circle cx="112" cy="122" r="7" fill="${led}"/>`+tx(126,126,'Estado','sm','start')+tx(222,126,f0(s.T)+' °C',s.T>75?'sm warn':'sm','end')
  +[130,188].map(x=>`<circle cx="${x}" cy="160" r="22" class="dial"/><g class="${s.T>40?'spin':''}" style="transform-origin:${x}px 160px"><path d="M${x} 160l0-18M${x} 160l16 9M${x} 160l-16 9" class="blade"/></g>`).join('')+tx(159,204,'Refrigeración','xs')
  +ln('M234 130H250',on?'flow':'wire')+rc(250,104,46,52,'node',8)+tx(273,126,'Red','sm')+tx(273,143,s.ac?'800 V':'0 V',s.ac?'xs':'xs warn')+tx(268,186,f0(s.p*1000/(Math.sqrt(3)*800))+' A','sm')},
 goals:[['Ponlo en red',s=>s.p>50],['Haz que entregue unos 200 kW por consigna, con sol de sobra',s=>Math.abs(s.p-200)<4&&s.st==='Limitado por consigna'],['Provoca una limitación por temperatura',s=>s.st==='Limitado por temperatura'],['Déjalo en espera por aislamiento bajo',s=>s.st==='Aislamiento bajo'],['Consigue 0 kW con más de 1.000 V en continua y sin red',s=>s.st==='Sin red']],
 q:['El inversor marca 0 kW y la red ha caído. ¿Puedes desconectar un conector del string?',['No: hay unos 1.100 V en continua y abrir en carga o con tensión puede causar un arco','Se actúa con procedimiento, sin corriente y con personal autorizado.'],['Sí, 0 kW es 0 V','Lo has visto en el simulador: la tensión sigue ahí.'],['Sí, si es rápido','La velocidad no elimina el arco.']],
 note:'Secuencia simplificada. Umbral de aislamiento, curva térmica y tiempos son ficticios; los reales están en el manual de cada variante.'},
/* ───────── Celda MT ───────── */
{id:'celda',name:'Celda de media tensión',use:'Maniobrar en orden y entender los enclavamientos',h:262,
 init:()=>({q:1,s:1,t:0,bt:1,ver:0,msg:'',blocked:0,did:{}}),
 controls:[{k:'bt',t:'Lado de 800 V (inversores)',opt:[[1,'Conectado'],[0,'Desconectado y bloqueado']]}],
 changed:s=>{s.ver=0;s.msg=''},live_(s){return s.q&&s.s||s.bt},
 act(s,a){let no=m=>{s.msg=m;s.blocked++}
  s.msg=''
  if(a==='q'){if(!s.q&&s.t)return no('Enclavado: no se cierra el interruptor con la tierra puesta.');s.q=s.q?0:1;s.ver=0}
  if(a==='s'){if(s.q)return no('Enclavado: el seccionador no corta corriente. Abre antes el interruptor.');if(s.t)return no('Enclavado: retira la puesta a tierra antes de cerrar el seccionador.');s.s=s.s?0:1;s.ver=0}
  if(a==='v'){if(this.live_(s)){s.ver=0;s.msg='El detector avisa: hay tensión en el cable'+(s.q&&s.s?'.':'. Llega desde el lado de 800 V.')+' No sigas.';s.did.back=!(s.q&&s.s)||s.did.back}else{s.ver=1;s.msg='Ausencia de tensión verificada en las tres fases.'}}
  if(a==='t'){if(s.t){s.t=0;s.did.un=1;return}if(s.s)return no('Enclavado: el seccionador está cerrado. Pondrías a tierra la red.');if(!s.ver)return no('Falta verificar la ausencia de tensión. El enclavamiento no comprueba lo que llega por el otro lado.');s.t=1;s.did.earth=1}},
 read(s){let live=this.live_(s);return[s.t?'A tierra':s.q&&s.s?'En servicio':live?'Cable con tensión':'Sin tensión',s.msg||(s.t?'La rama está en descargo en este modelo: abierta, seccionada, verificada y a tierra. Faltaría delimitar y señalizar.':s.q&&s.s?'La energía sale hacia la red. Toca los aparatos del esquema para maniobrar.':live?'Has abierto por el lado de la red, pero los inversores siguen conectados: el cable puede tener tensión.':'Abierto por los dos lados. Falta verificar antes de poner a tierra.'),s.msg&&/Enclav|Falta|avisa/.test(s.msg)?'bad':s.t||s.ver?'ok':'dim']},
 scene(s){let up=1,mid=s.s,cab=this.live_(s)||(s.q&&s.s),c=v=>v?'live':'dead',blade=(on,x,y)=>`<g style="transform:rotate(${on?0:-38}deg);transform-origin:${x}px ${y+34}px;transition:transform .3s"><path d="M${x} ${y+34}V${y}" class="blade2"/></g><circle cx="${x}" cy="${y}" r="4" class="dot"/><circle cx="${x}" cy="${y+34}" r="4" class="dot"/>`
  return ln('M40 22H210','live bus')+tx(218,27,'Red 20 kV','sm','start')+ln('M100 22V46','live')
  +hit('s','Seccionador '+(s.s?'cerrado':'abierto'),rc(60,40,150,48,'zone')+blade(s.s,100,46)+tx(122,61,'Seccionador','sm','start')+tx(122,77,s.s?'cerrado':'abierto','xs','start'))
  +ln('M100 80V104',c(s.s||(s.q&&cab)))
  +hit('q','Interruptor Q1 '+(s.q?'cerrado':'abierto'),rc(60,98,150,48,'zone')+blade(s.q,100,104)+tx(122,119,'Interruptor Q1','sm','start')+tx(122,135,s.q?'cerrado':'abierto','xs','start'))
  +ln('M100 138V196',c(cab))+ln('M100 164H40V172',c(cab))
  +hit('t','Puesta a tierra '+(s.t?'cerrada':'abierta'),rc(8,166,72,62,'zone')+blade(s.t,40,172)+ln('M28 210H52M33 215H47M37 220H43','wire'))+tx(44,244,'Tierra '+(s.t?'puesta':'quitada'),'xs')
  +hit('v','Verificar ausencia de tensión',rc(122,156,166,34,'btn'+(s.ver?' on':''),8)+tx(205,178,s.ver?'Verificado':'Verificar tensión','sm'))
  +`<circle cx="100" cy="208" r="12" class="coil"/><circle cx="100" cy="224" r="12" class="coil"/>`+ln('M100 236V256',c(s.bt))+tx(120,220,'T1','sm','start')+tx(120,254,s.bt?'800 V conectado':'800 V bloqueado','xs','start')},
 goals:[['Intenta abrir el seccionador en servicio y mira qué lo impide',s=>s.blocked>0&&s.q&&s.s],['Descubre tensión que llega por el otro lado',s=>s.did.back],['Deja la rama abierta, verificada y a tierra',s=>s.t&&!s.q&&!s.s&&!s.bt],['Devuélvela al servicio en orden',s=>s.did.earth&&s.did.un&&s.q&&s.s&&!s.t]],
 q:['¿Por qué se abre el interruptor antes que el seccionador?',['El interruptor sabe cortar corriente; el seccionador solo separa y lo deja visible','Abrir un seccionador en carga puede crear un arco sostenido.'],['Por costumbre','Hay una razón física: el arco.'],['Porque está más cerca','La posición no decide el orden.']],
 note:'Celda genérica: el orden, los enclavamientos y la posición de cada aparato cambian según fabricante y esquema. Nunca sustituye al procedimiento de descargo.'},
/* ───────── Relé ───────── */
{id:'rele',name:'Relé de sobreintensidad',use:'Ajustar una curva 50/51 y coordinarla',h:250,live:1,
 init:()=>({is:300,k:.6,i50:4000,f:1000,run:0,t:0,res:'',did:{}}),
 controls:[{k:'is',t:'Umbral 51 (Is)',min:50,max:400,step:10,u:'A'},{k:'k',t:'Multiplicador de tiempo',min:.05,max:1,step:.05,u:''},{k:'i50',t:'Umbral instantáneo 50',min:1000,max:5000,step:100,u:'A'},{k:'f',t:'Corriente de la prueba',min:100,max:5000,step:50,u:'A'}],
 T(I,is,k){return I>is?.14*k/(Math.pow(I/is,.02)-1):Infinity},
 time(s,I=s.f){return I>=s.i50?.05:this.T(I,s.is,s.k)},down(I){return I>=2500?.05:this.T(I,100,.1)},
 changed:s=>{s.run=0;s.res=''},
 extra(s,host,upd){if(host.firstChild)return;host.innerHTML='<button class="go">Inyectar corriente de prueba</button>';host.firstChild.onclick=()=>{s.run=1;s.t=0;s.res='';upd()}},
 tick(s,dt){if(!s.run)return;s.t+=dt;let t=this.time(s);if(s.t>=t){s.t=t;s.run=0;s.res='trip'}else if(s.t>6){s.run=0;s.res='no'}if(!s.run)s.did[s.f+'|'+s.res]=1},
 read(s){let t=this.time(s),d=this.down(+s.f);if(s.run)return[f1(s.t)+' s','El relé cuenta mientras la corriente supera su umbral.','dim']
  if(s.res==='trip')return['Disparo en '+t.toFixed(2).replace('.',',')+' s',(s.f>=s.i50?'Ha actuado la función 50, sin espera. ':'Ha actuado la función 51: cuanto mayor es la corriente, antes dispara. ')+(isFinite(d)?'La protección de aguas abajo habría tardado '+d.toFixed(2).replace('.',',')+' s: margen de '+(t-d).toFixed(2).replace('.',',')+' s.':''),'ok']
  if(s.res==='no')return['No dispara',s.f<=s.is?'La corriente no supera el umbral. Con carga normal es justo lo que quieres.':'Aún no ha llegado su tiempo de disparo ('+t.toFixed(1).replace('.',',')+' s).','dim']
  return['Listo','La línea naranja es tu relé; la azul, la protección que está aguas abajo. La tuya debe quedar por encima, con margen.','dim']},
 scene(s){let X=I=>42+(Math.log10(I)-1.7)/(3.7-1.7)*246,Y=t=>18+(2-Math.log10(t))/(2+1.5)*200,path=(fn,c)=>{let d='',pen='M';for(let e=1.7;e<=3.701;e+=.01){let I=10**e,t=fn(I);if(t>100||!isFinite(t))continue;d+=pen+X(I).toFixed(1)+' '+Y(t).toFixed(1);pen='L'}return ln(d,c)}
  let g='';[100,1000,5000].forEach(I=>g+=ln(`M${X(I)} 18V218`,'axis')+tx(X(I)-(I===5000?10:0),234,f0(I)+' A','xs'));[.1,1,10,100].forEach(t=>g+=ln(`M42 ${Y(t)}H288`,'axis')+tx(38,Y(t)+4,t.toLocaleString('es-ES')+' s','xs','end'))
  let t=this.time(s),y=s.run?Y(Math.max(.032,s.t)):isFinite(t)&&t<=100?Y(t):null
  return g+path(I=>this.down(I),'curveB')+path(I=>this.time(s,I),'curveA')+ln(`M${X(+s.f)} 18V218`,'probe')+(y!=null?`<circle cx="${X(+s.f)}" cy="${y}" r="6" class="${s.res==='trip'?'ping':'sun'}"/>`:'')},
 goals:[['Comprueba que 200 A de carga no disparan',s=>s.did['200|no']&&s.is>=200],['Consigue que 1.000 A disparen en menos de 1,2 s y al menos 0,3 s después que aguas abajo',s=>{let e=EQ.find(x=>x.id==='rele');return s.did['1000|trip']&&s.f==1000&&e.time(s)<1.2&&e.time(s)-e.down(1000)>=.3}],['Haz actuar el instantáneo',s=>s.res==='trip'&&s.f>=s.i50]],
 q:['Ajustas tu relé más rápido que el de aguas abajo. ¿Qué pasa con una falta allí?',['Disparas toda la rama cuando bastaba con aislar un tramo','Has perdido selectividad.'],['Nada, más rápido siempre es mejor','Más rápido puede ser más energía perdida.'],['El relé de aguas abajo se avería','Solo se queda sin actuar.']],
 note:'Curva normal inversa IEC: t = k × 0,14 / ((I/Is)^0,02 − 1). Ajustes ficticios: los reales salen de un estudio de coordinación.'},
/* ───────── Transformador ───────── */
{id:'trafo',name:'Transformador',use:'Ver pérdidas, rendimiento y temperatura con la carga',h:240,
 init:()=>({x:60,amb:25,fan:1}),
 controls:[{k:'x',t:'Carga',min:0,max:130,step:1,u:'%'},{k:'amb',t:'Temperatura ambiente',min:0,max:45,step:1,u:'°C'},{k:'fan',t:'Radiadores',opt:[[1,'Limpios'],[0,'Obstruidos']]}],
 calc(s){let x=s.x/100,P0=3,Pk=28,cu=Pk*x*x,out=3150*x,loss=P0+cu,T=+s.amb+(+s.fan?55:78)*Math.pow((1+Pk/P0*x*x)/(1+Pk/P0),.8);return{P0,cu,out,loss,eff:out?100*out/(out+loss):0,T}},
 read(s){let c=this.calc(s);return[c.T>=105?'Disparo por temperatura':c.T>=95?'Alarma de temperatura':s.x==0?'En vacío':'Rendimiento '+c.eff.toFixed(2).replace('.',',')+' %',c.T>=95?'El aceite está demasiado caliente. El calor envejece el aislamiento: baja carga o recupera la refrigeración.':s.x==0?'Sin carga sigue consumiendo: el hierro se magnetiza 50 veces por segundo mientras haya tensión.':'Las pérdidas del hierro son fijas; las del cobre crecen con el cuadrado de la corriente. A doble carga, cuatro veces más.',c.T>=95?'bad':'ok']},
 scene(s){let c=this.calc(s),h=clamp((c.T-20)/90,0,1),col=`rgb(${Math.round(60+195*h)},${Math.round(110+10*h)},${Math.round(190-160*h)})`
  return rc(70,52,100,126,'case',8)+`<rect x="80" y="${70}" width="80" height="100" rx="4" fill="${col}" opacity=".85"/><circle cx="108" cy="120" r="22" class="coil" /><circle cx="132" cy="120" r="22" class="coil"/>`
  +[0,1,2,3].map(i=>rc(46+i*6,66,3,100,+s.fan?'fin':'fin off',1)+rc(173+i*6,66,3,100,+s.fan?'fin':'fin off',1)).join('')+[88,120,152].map(x=>rc(x-4,30,8,24,'bush',3)).join('')+tx(120,20,'20 kV','sm')+tx(120,196,'800 V','sm')
  +rc(214,52,14,126,'zone',7)+`<rect x="216" y="${54+122*(1-h)}" width="10" height="${122*h}" rx="5" fill="${c.T>=95?'#ff5d4d':'#ff8a1f'}"/>`+tx(221,196,f0(c.T)+' °C','sm')
  +tx(262,70,'Hierro','xs')+tx(262,86,f1(c.P0)+' kW','sm')+tx(262,112,'Cobre','xs')+tx(262,128,f1(c.cu)+' kW','sm')+tx(262,154,'Entrega','xs')+tx(262,170,f0(c.out)+' kW','sm')
  +`<rect x="12" y="212" width="276" height="10" rx="5" fill="#20376a"/><rect x="12" y="212" width="${276*clamp(c.P0/31,0,1)}" height="10" fill="#7cc4ff"/><rect x="${12+276*c.P0/31}" y="212" width="${276*clamp(c.cu/50,0,.9)}" height="10" fill="#ff8a1f"/>`+tx(12,236,'Azul: hierro. Naranja: cobre.','xs','start')},
 goals:[['Encuentra la carga de mejor rendimiento',s=>s.x>=30&&s.x<=36],['Mide lo que pierde en vacío',s=>s.x==0],['Haz saltar la alarma sin pasar del 100 % de carga',s=>s.x<=100&&EQ.find(e=>e.id==='trafo').calc(s).T>=95],['Entrega al menos 2.800 kW a 40 °C sin alarma',s=>s.amb>=40&&s.x>=89&&EQ.find(e=>e.id==='trafo').calc(s).T<95]],
 q:['La carga sube del 50 % al 100 %. ¿Qué hacen las pérdidas en el cobre?',['Se multiplican por cuatro','Dependen del cuadrado de la corriente.'],['Se duplican','Eso sería una relación lineal; aquí es cuadrática.'],['No cambian','Las que no cambian con la carga son las del hierro.']],
 note:'Transformador ficticio de 3.150 kVA con factor de potencia 1. Pérdidas, alarma a 95 °C y disparo a 105 °C son valores de ejercicio.'},
/* ───────── Batería ───────── */
{id:'bateria',name:'Batería PowerTitan 2.0',use:'Cargar, descargar y entender al BMS',h:252,live:1,
 init:()=>({p:0,soc:55,cool:1,im:0,T:26,stop:'',did:{}}),
 controls:[{k:'p',t:'Potencia (− carga, + descarga)',min:-2500,max:2500,step:100,u:'kW'},{k:'cool',t:'Refrigeración líquida',opt:[[1,'En marcha'],[0,'Parada']]},{k:'im',t:'Celdas',opt:[[0,'Equilibradas'],[1,'Una celda débil']]}],
 v(s,soc=s.soc){let x=clamp(soc/100,0,1);return 3.28+.06*(x-.5)-.55*Math.exp(-x*18)+.2*Math.exp(-(1-x)*25)-(s.stop?0:s.p)/2500*.04},
 weak(s){return this.v(s,s.im==1?s.soc-14:s.soc)},
 changed:(s,k)=>{if(k!=='cool')s.stop=''},
 tick(s,dt){let P=s.stop?0:+s.p;if(P>0&&(this.weak(s)<=2.85||s.soc<=1))s.stop='baja';if(P<0&&(s.soc>=99))s.stop='alta';if(s.T>=50)s.stop='temp'
  P=s.stop?0:P;s.soc=clamp(s.soc-P/5015*100*dt/60*1.5*2,0,100);s.T+=(25+(+s.cool?9:38)*Math.pow(Math.abs(P)/2500,2)-s.T)*Math.min(1,dt*.25)
  if(s.stop==='baja'&&s.im==1&&s.soc>8)s.did.weak=1},
 read(s){let e=s.soc/100*5015;if(s.stop==='baja')return['BMS detiene la descarga',s.im==1&&s.soc>8?'Queda un '+f0(s.soc)+' % en el conjunto, pero la celda débil ha llegado a su mínimo. En serie manda la peor.':'Las celdas han llegado a su tensión mínima.','bad'];if(s.stop==='alta')return['BMS detiene la carga','Está llena. Seguir cargando dañaría las celdas.','bad'];if(s.stop==='temp')return['BMS detiene por temperatura','Demasiado calor. La refrigeración no es un accesorio: protege la vida y la seguridad del sistema.','bad']
  return[+s.p>0?'Descargando':+s.p<0?'Cargando':'En reposo',+s.p?'A este ritmo '+(+s.p>0?'se vaciaría en ':'se llenaría en ')+f1((+s.p>0?e:5015-e)/Math.abs(s.p))+' h. El tiempo va acelerado: 1 segundo son 3 minutos.':'Guarda '+f0(e)+' kWh ideales de 5.015.','ok']},
 scene(s){let v=this.v(s),w=this.weak(s),V=v*416,on=!s.stop&&+s.p,hue=h=>`rgb(${Math.round(45+210*h)},${Math.round(95+43*h)},${Math.round(165-134*h)})`,h=clamp((s.T-24)/26,0,1),o=''
  for(let c=0;c<12;c++)for(let r=0;r<8;r++){let bad=s.im==1&&c===7&&r===4;o+=`<rect x="${22+c*17.5}" y="${46+r*12.5}" width="15.5" height="10.5" rx="1.5" fill="${bad?'#ff5d4d':hue(clamp(h+((c*5+r*3)%7)/60,0,1))}"/>`}
  return rc(10,24,228,136,'case',6)+tx(16,39,'12 cadenas en paralelo, 416 celdas en serie','xs','start')+o+ln('M238 92H262',on?(+s.p>0?'flow':'flow back'):'wire')+rc(256,68,40,48,'node',8)+tx(276,97,'PCS','sm')
  +rc(10,170,286,24,'zone',6)+`<rect x="12" y="172" width="${282*s.soc/100}" height="20" rx="5" fill="${s.soc<10?'#ff5d4d':'#ff8a1f'}"/>`+tx(153,187,'SoC '+f1(s.soc)+' %','sm')
  +tx(44,214,'Tensión','xs')+tx(44,232,f0(V)+' V','sm')+tx(120,214,'Celda mínima','xs')+tx(120,232,w.toFixed(2).replace('.',',')+' V',w<3?'sm warn':'sm')+tx(196,214,'Corriente','xs')+tx(196,232,f0(on?Math.abs(s.p)*1000/V:0)+' A','sm')+tx(264,214,'Celdas','xs')+tx(264,232,f0(s.T)+' °C',s.T>42?'sm warn':'sm')},
 goals:[['Descarga a plena potencia: 2.500 kW',s=>+s.p===2500&&!s.stop&&s.T>28],['Haz que el BMS pare con carga todavía dentro',s=>s.did.weak],['Llénala hasta que el BMS corte la carga',s=>s.stop==='alta'],['Provoca una parada por temperatura',s=>s.stop==='temp']],
 q:['La batería se para con un 20 % de SoC. ¿Primera hipótesis?',['Una celda ha llegado a su límite antes que las demás; mirar tensión mínima y dispersión','En serie, la celda más débil limita al conjunto.'],['El PCS está roto','El BMS ha dado la orden; empieza por su motivo.'],['Se ha acabado la energía','Queda un 20 %: algo impide usarlo.']],
 note:'Configuración 416S12P, 3,2 V y 314 Ah, 5.015 kWh y 1.123,2 a 1.497,6 V según hoja de datos de Sungrow. Curva de celda, temperaturas, límites del BMS y dibujo de módulos son didácticos.'},
/* ───────── Seguidor ───────── */
{id:'seguidor',name:'Seguidor solar',use:'Orientar las filas, evitar sombras y protegerse del viento',h:230,
 init:()=>({h:10,m:'man',a:0,wind:0,did:{}}),
 controls:[{k:'h',t:'Hora solar',min:6.5,max:17.5,step:.25,u:'h'},{k:'m',t:'Modo',opt:[['man','Manual'],['auto','Automático'],['stow','Defensa']]},{k:'a',t:'Ángulo manual',min:-55,max:55,step:1,u:'°'},{k:'wind',t:'Viento',min:0,max:100,step:5,u:'km/h'}],
 G:.4,calc(s){let th=(s.h-12)*15,c=Math.cos(th*rad),bt=0,a;if(s.m==='stow')a=0;else if(s.m==='auto'){a=clamp(th,-55,55);if(c<this.G*Math.cos((a-th)*rad)-1e-9){a=th-Math.sign(th)*Math.acos(clamp(c/this.G,-1,1))/rad;bt=1}}else a=+s.a
  let ci=Math.cos((th-a)*rad),sh=ci>0?Math.max(0,1-c/(this.G*ci)):0;return{th,a,bt,sh:sh<.005?0:sh,p:Math.max(0,ci)*(1-sh)}},
 read(s){let c=this.calc(s);if(s.wind>=60&&Math.abs(c.a)>10)return['Peligro por viento','Inclinado, el módulo hace de vela. Con viento fuerte se lleva a la posición de defensa del fabricante.','bad'];return[c.sh?'Sombra entre filas':c.bt?'Retroceso (backtracking)':'Aprovecha '+f0(c.p*100)+' %',c.sh?'Una fila tapa el '+f0(c.sh*100)+' % de la siguiente. Con el sol bajo hay que inclinar menos.':c.bt?'El sistema se aparta del sol a propósito para que las filas no se den sombra.':'El sol incide a '+f0(Math.abs(c.th-c.a))+'° de la perpendicular del módulo.',c.sh?'dim':'ok']},
 scene(s){let c=this.calc(s),sx=150+Math.sin(c.th*rad)*128,sy=150-Math.cos(c.th*rad)*122,g=clamp(Math.cos(c.th*rad)*1.6,0,1),o=`<rect width="300" height="230" fill="rgb(${Math.round(120-95*g)},${Math.round(62+18*g)},${Math.round(70+80*g)})"/><path d="M0 178H300V230H0z" fill="#0d1c40"/>`
  o+=`<path d="M22 150A128 122 0 0 1 278 150" class="axis"/><circle cx="${sx}" cy="${sy}" r="13" class="sun"/>`
  for(let i=0;i<4;i++){let x=36+i*76,L=30.4/2*1.0;o+=`<path d="M${x} 178V148" class="post"/><g style="transform:rotate(${c.a}deg);transform-origin:${x}px 148px;transition:transform .3s"><rect x="${x-15.2}" y="145" width="30.4" height="6" rx="1.5" class="${c.sh?'pvshade':'pv'}"/></g>`}
  let d=[Math.sin(c.th*rad),-Math.cos(c.th*rad)];for(let i=0;i<4;i++){let x=36+i*76;o+=`<path d="M${x+d[0]*46} ${148+d[1]*46}L${x+d[0]*18} ${148+d[1]*18}" class="ray"/>`}
  if(s.wind>0)for(let i=0;i<3;i++)o+=`<path d="M8 ${186+i*11}h${14+s.wind*.7}" class="gust"/>`
  return o+tx(292,196,'Módulo a '+f0(c.a)+'°','sm','end')+tx(292,214,'Captación '+f0(c.p*100)+' %','sm','end')},
 goals:[['A las 10:00, oriéntalo a mano con menos de 5° de error',s=>s.m==='man'&&s.h==10&&Math.abs(+s.a+30)<5],['A primera hora, provoca sombra entre filas',s=>s.h<=8&&EQ.find(e=>e.id==='seguidor').calc(s).sh>0],['Deja que el automático la evite a esa hora',s=>s.m==='auto'&&s.h<=7.5&&EQ.find(e=>e.id==='seguidor').calc(s).bt],['Con 60 km/h o más, ponlo a salvo',s=>s.wind>=60&&s.m==='stow']],
 q:['A las 7:30 el seguidor no apunta al sol. ¿Está averiado?',['No necesariamente: puede estar en retroceso para evitar sombras','Compara con la consigna de ángulo y con los seguidores vecinos.'],['Sí, siempre debe mirar al sol','Con sol bajo, eso daría sombra a la fila de atrás.'],['Sí, falla el motor','El motor puede estar cumpliendo la orden.']],
 note:'Geometría simplificada en un plano, filas con ocupación de 0,4 y tope de ±55°. El umbral de viento y la posición de defensa los fija cada fabricante.'}]
const EQI={multimetro:'M7 3h10v18H7zM9 6h6v4H9zM12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4',termografia:'M4 5h12v9H4zM16 8l5-2v7l-5-2M8 14v6h4v-6',inversor:'M4 4h16v16H4zM4 20L20 4M7 8h4M14 16q1.500-3 3 0',celda:'M12 2v5M12 17v5M12 17L6 8M9 7h6',rele:'M4 3v17h17M6 6q2 10 14 11',trafo:'M14 12a5.500 5.500 0 1 1-11 0 5.500 5.500 0 1 1 11 0M21 12a5.500 5.500 0 1 1-11 0 5.500 5.500 0 1 1 11 0',bateria:'M3 7h16v10H3zM21 10v4M7 10v4M11 10v4M15 10v4',seguidor:'M4 14L20 6M12 10v10M8 20h8'}
const eqDone=id=>(E.done[id]||[]).length,eqOf=id=>EQ.find(e=>e.id===id)
function eqCard(e){let n=eqDone(e.id),t=e.goals.length;return `<a class="eqcard" href="#eq-${e.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${EQI[e.id]}"/></svg><b>${e.name}</b><small>${e.use}</small><span class="bar" aria-label="${n} de ${t} objetivos"><i style="width:${100*n/t}%"></i></span></a>`}
function equipHome(){setRoute('equipos');let n=EQ.reduce((a,e)=>a+eqDone(e.id),0),t=EQ.reduce((a,e)=>a+e.goals.length,0)
view(4,`<div class="wide"><h1>Taller de equipos</h1><p class="lead">Toca, equivócate y mira qué pasa. Aquí un error no cuesta nada. Llevas ${n} de ${t} objetivos.</p><div class="eqgrid">${EQ.map(eqCard).join('')}</div><h2>Modelos para entender conceptos</h2><div class="chips">${[['Circuito de continua','sim0'],['Trifásica','sim1'],['Curva solar','sim2'],['PWM','sim3'],['Strings y sombra','strings'],['Dentro del SG350HX','sg350'],['Del inversor a la red','mt'],['Fallos en el unifilar','faltas'],['Símbolos eléctricos','esquemas']].map(([a,h])=>link(a,h)).join('')}</div></div>`)}
let eqTimer=0
function equip(id){let e=eqOf(id);if(!e)return equipHome();setRoute('eq-'+id);clearInterval(eqTimer)
let s=e.init(),got=new Set(E.done[id]||[]),i=EQ.indexOf(e)
view(4,`<div class="bench"><div class="benchtop">${link('Equipos','equipos')}<h1>${e.name}</h1></div><div class="stage"><svg id="scene" class="pic" viewBox="0 0 300 ${e.h}" width="100%" role="group" aria-label="Simulador: ${e.name}"></svg><div id="say" role="status"></div></div><div class="desk"><div id="ctl">${e.controls.map(c=>c.opt?`<p class="ctl-t" id="t-${c.k}">${c.t}</p><div class="seg ${c.opt.length>3?'wrap':''}" role="group" aria-labelledby="t-${c.k}">${c.opt.map(([v,t])=>`<button data-k="${c.k}" data-v="${v}">${t}</button>`).join('')}</div>`:`<label>${c.t}<output id="o-${c.k}"></output><input type="range" id="c-${c.k}" min="${c.min}" max="${c.max}" step="${c.step}"></label>`).join('')}</div><div id="extra"></div><h2>Objetivos</h2><ul class="goals">${e.goals.map((g,j)=>`<li data-g="${j}">${g[0]}</li>`).join('')}</ul><article id="eqq"></article><p class="note">${e.note}</p>${link('Siguiente equipo: '+EQ[(i+1)%EQ.length].name,'eq-'+EQ[(i+1)%EQ.length].id,'cta')}</div></div>`)
let svgEl=$q('#scene'),lastSay='',drag=false
const paint=()=>{let act=document.activeElement?.dataset?.act,inside=svgEl.contains(document.activeElement);svgEl.innerHTML=e.scene(s);if(inside&&act!=null)svgEl.querySelector(`[data-act="${act}"]`)?.focus()
let r=e.read(s),say='<b>'+r[0]+'</b><p>'+r[1]+'</p>';if(say!==lastSay){lastSay=say;$q('#say').innerHTML=say;$q('#say').className=r[2]}
e.controls.forEach(c=>{if(c.opt)$a(`[data-k="${c.k}"]`).forEach(b=>b.setAttribute('aria-pressed',String(s[c.k])===b.dataset.v));else{$q('#o-'+c.k).value=Number(s[c.k]).toLocaleString('es-ES',{useGrouping:'always'})+(c.u?' '+c.u:'')}})
e.goals.forEach((g,j)=>{if(!got.has(j)&&g[1](s)){got.add(j);E.done[id]=[...got];saveE();A.xp+=10;saveA()}$q(`[data-g="${j}"]`).classList.toggle('done',got.has(j))})}
const upd=()=>{if(e.extra)e.extra(s,$q('#extra'),upd);paint()}
e.controls.forEach(c=>{if(c.opt)$a(`[data-k="${c.k}"]`).forEach(b=>b.onclick=()=>{s[c.k]=typeof c.opt[0][0]==='number'?+b.dataset.v:b.dataset.v;e.changed&&e.changed(s,c.k);upd()});else{let el=$q('#c-'+c.k);el.value=s[c.k];el.oninput=()=>{s[c.k]=+el.value;e.changed&&e.changed(s,c.k);upd()}}})
let act=t=>{let h=t.closest?.('[data-act]');if(h&&e.act){e.act(s,h.dataset.act);upd()}}
svgEl.addEventListener('click',ev=>act(ev.target));svgEl.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();act(ev.target)}})
if(e.pointer){svgEl.style.touchAction='none';let mv=ev=>{let b=svgEl.getBoundingClientRect();e.pointer(s,(ev.clientX-b.left)/b.width*300,(ev.clientY-b.top)/b.height*e.h,svgEl)};svgEl.addEventListener('pointermove',mv);svgEl.addEventListener('pointerdown',mv)}
ask($q('#eqq'),e.q)
window.eqState=s;window.eqUpd=upd;upd()
if(e.live){let last=performance.now();eqTimer=setInterval(()=>{if(!svgEl.isConnected)return clearInterval(eqTimer);let n=performance.now(),dt=Math.min(.3,(n-last)/1000);last=n;e.tick(s,dt);paint()},100)}}
{const before=navigate
navigate=()=>{let h=location.hash.slice(1);if(h==='equipos')equipHome();else if(h.startsWith('eq-'))equip(h.slice(3));else before()}
const rev=review;review=()=>{rev();app.firstElementChild.insertAdjacentHTML('afterbegin','<h1>Tu progreso</h1><article><h3>Equipos</h3>'+EQ.map(e=>`<p><a href="#eq-${e.id}">${e.name}</a> ${eqDone(e.id)} de ${e.goals.length} objetivos</p>`).join('')+'</article>')}}

