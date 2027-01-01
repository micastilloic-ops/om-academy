'use strict';
/* v25 · Orden: portada de «Practica» y página de progreso. El menú y los enlaces de volver están en SITIOS (main.js) */
const OIC={turno:'M3 12h4l3-8 4 16 3-8h4',mision:'M5 21V4h13l-3 4 3 4H5',lab:'M4 3v17h17M7 15l4-5 3 3 5-7',caso:'M6 3h9l4 4v14H6zM9 11h7M9 15h7',equipo:'M12 2l9 5v10l-9 5-9-5V7zM12 12l9-5M12 12v10M12 12L3 7',reto:'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 10v4M9 3h6',examen:'M8 4h8v3H8zM8 5H5v16h14V5h-3M8.500 14l2.500 2.500 4.500-5',libro:'M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1zM12 6v14',campo:'M12 3l8 3v6q-1 6-8 9-7-3-8-9V6zM9 12l2 2 4-4'}
const suma_=a=>a.reduce((x,y)=>x+y,0)
/* lo que llevas de cada cosa: [hecho, total] */
const LLEVO={
 lecciones:()=>[LES.filter(l=>A.done[l.id]).length,LES.length],
 turno:()=>[INC.filter(c=>P.solved[c.id]).length,INC.length],
 misiones:()=>[MISSIONS.filter(m=>M.m[m.id]?.level).length,MISSIONS.length],
 lab:()=>[labsOk(),6],
 casos:()=>[Object.values(state.field||{}).filter(Boolean).length,30],
 equipos:()=>[suma_(EQ.map(e=>eqDone(e.id))),suma_(EQ.map(e=>e.goals.length))],
 tresd:()=>[suma_(E3.map(e=>d3n('quiz',e.id)+d3n('heat',e.id))),suma_(E3.map(e=>e.parts.length+e.faults.length))],
 biblioteca:()=>[state.passed.length+learn.passed.length,51]}
const ofila=([ic,h,t,d,k])=>{let v=k&&LLEVO[k]();return`<a href="#${h}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${OIC[ic]}"/></svg><span><b>${t}</b><small>${d}</small></span>${v?`<em aria-label="${v[0]} de ${v[1]}">${v[0]}/${v[1]}</em>`:''}</a>`}
const promo3=`<a class="p3" href="#planta3d"><svg viewBox="0 0 330 170" aria-hidden="true">${[0,1,2].map(r=>[0,1,2,3].map(c=>`<path d="M${40+c*66-r*16} ${70+r*32}l22-20h44l-22 20z" fill="#2f5fb0" stroke="#bcd3ff"/><path d="M${40+c*66-r*16} ${70+r*32}v5h44v-5" fill="#16305f"/>`).join('')).join('')}<circle cx="282" cy="28" r="15" fill="#ffc74a"/></svg><span><b>La planta en 3D</b><small>Recorre Las Encinas, mira su temperatura desde un dron y entra en cada equipo.</small></span></a>`
function practiceHome(){setRoute('practicar')
let sec=(t,d,f)=>`<section><h2>${t}</h2><p>${d}</p><div class="olis">${f.map(ofila).join('')}</div></section>`
view(1,`<div class="read duo orden"><h1>Practica</h1>
${sec('Resuelve averías','Casos simulados, de más cortos a más largos.',[['caso','casos','Casos de campo','Una situación, un dato y una decisión','casos'],['turno','planta','Turno en la planta','Tres incidencias seguidas en la sala de control','turno'],['mision','misiones','Misiones','Un problema, de principio a fin','misiones'],['lab','laboratorio','Laboratorio','Lee registros de un inversor y defiende tu diagnóstico','lab']])}
<section><h2>Conoce los equipos</h2><p>Tócalos sin riesgo.</p>${promo3}<div class="olis">${ofila(['equipo','equipos','Equipos','Ocho simuladores y cinco equipos abiertos en 3D','equipos'])}</div></section>
${sec('Ponte a prueba','Para saber cómo vas.',[['reto','reto','Reto de 60 segundos',VG.best?'Tu récord: '+VG.best+' puntos':'Preguntas rápidas con Vega'],['examen','final','Examen final',state.result?'Última evaluación: '+state.result:'Diez situaciones']])}
${sec('Para ampliar','Material de apoyo.',[['libro','biblioteca','Biblioteca','Lecciones y ejercicios del primer curso','biblioteca'],['campo','campo','Práctica en campo','Qué hacer con una persona autorizada delante']])}</div>`)}
/* progreso: un resumen que se abre por partes */
function review(){setRoute('progreso')
let li=(h,t,x)=>`<p><a href="#${h}">${t}</a><span>${x}</span></p>`
let parte=(k,t,cuerpo)=>{let[a,b]=LLEVO[k]();return`<details class="pfila"><summary><b>${t}</b><em>${a} de ${b}</em><span class="bar"><i style="width:${100*a/b}%"></i></span></summary><div>${cuerpo}</div></details>`}
let fallos=[...(state.finalMiss||[]).map(m=>btn('Examen: '+modules[m],'single('+(m*3+1)+')','opt')),...Object.keys(state.field||{}).filter(i=>!state.field[i]).map(i=>btn('Caso: '+field[i][0],'single('+i+')','opt')),...state.miss.map(i=>btn('Teoría: '+data[i][0],'single('+i+')','opt'))]
view(3,`<div class="read orden"><h1>Tu progreso</h1><div class="stats"><span>${ico('fire')}<b>${streak()}</b> días seguidos</span><span>${ico('star')}<b>${A.xp}</b> puntos</span></div>
<div class="pres">${parte('lecciones','Lecciones',BLOCKS.map(([n],b)=>{let us=UNITS.filter(u=>u.b===b);return li('',n,suma_(us.map(unitDone))+' de '+suma_(us.map(u=>u.lessons.length)))}).join(''))}
${parte('turno','Turno en la planta',(P.best?`<p>Tu mejor turno: ${P.best} de 9 estrellas.</p>`:'')+INC.map((c,i)=>li('inc-'+c.id,P.solved[c.id]?c.alarm:'Incidencia '+(i+1),P.solved[c.id]?'★'.repeat(P.solved[c.id]):'Pendiente')).join(''))}
${parte('misiones','Misiones',MISSIONS.map(m=>li('m-'+m.id,m.title,status(m.id))).join(''))}
${parte('equipos','Equipos',EQ.map(e=>li('eq-'+e.id,e.name,eqDone(e.id)+' de '+e.goals.length)).join(''))}
${parte('tresd','Retos en 3D',E3.map(e=>li('v3-'+e.id,e.name,`${d3n('quiz',e.id)} de ${e.parts.length} piezas, ${d3n('heat',e.id)} de ${e.faults.length} averías`)).join('')+li('dron3d','Inspecciones con dron',(D3.insp.done||0)+' completas'))}
${parte('lab','Laboratorio',['A','B','C','D','E','F'].map(k=>li('laboratorio','Caso '+k,esc_(localStorage['lab'+k]||'Pendiente'))).join(''))}
${parte('casos','Casos de campo',modules.map((t,m)=>li('casos',t,[0,1,2].filter(j=>state.field?.[3*m+j]).length+' de 3')).join(''))}
${parte('biblioteca','Biblioteca',levels().map(l=>`<p>${l[0]}<span>${pct(l[2])} %</span></p>`).join('')+li('inicio','Las Encinas',learn.passed.length+' de 21. '+(learn.grade||'Prueba pendiente'))+li('humedad','Dos mañanas en espera',learn.wetResult||'Pendiente')+li('mt','Transformador',learn.mt?.passed?'Superado':'Pendiente')+li('disparo','Disparo de Q1',(learn.trip?.grade??0)+' de 3')+modules.map((t,m)=>li('modulo'+m,t,count(m)+' de 3')).join(''))}</div>
${fallos.length?`<h2>Para repasar</h2>${fallos.join('')}`:''}
<article><h3>Examen final</h3><p>Última evaluación: ${state.result||'pendiente'}</p>${link('Hacer el examen','final','cta')}</article></div>`);nbsp(app)}
const esc_=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
{const before=navigate;navigate=()=>{location.hash==='#practicar'?practiceHome():before()}}
