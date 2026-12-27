const bounds={lab:null,import:null},cites=new Set()
function scopeView(name,rs,set,i,pick){
let host=$(name+'Win'),[a,b]=bounds[name]||[0,rs.length-1],isLab=name==='lab'
if(i<a||i>b){a=0;b=rs.length-1;bounds[name]=null}
let str=j=>date(rs[j].timestamp).replace('.000','')
host.innerHTML='<small>Ventana UTC · '+esc(str(a))+' — '+esc(str(b))+'</small><div class="toolbar">'+['Inicio aquí','Fin aquí','Ampliar','Todo'].map(s=>'<button>'+s+'</button>').join('')+'</div><p class="hint">'+esc(str(i))+'<br>'+[...set].map(k=>esc(label(k))+' '+(rs[i][k]==null?'sin muestra':fmt(rs[i][k])+' '+esc(unit(k)))+(isCalc(k)?' (calculado)':'')).join(' · ')+'</p>'
host.querySelectorAll('button').forEach((el,j)=>el.onclick=()=>{let span=Math.max(1,Math.floor((b-a)/4));bounds[name]=[[i,b],[a,i],[Math.max(a,i-span),Math.min(b,i+span)],null][j];pick(i)})
if(!isLab)importNotes(host,rs[i],set);graphs(isLab?'charts':'importCharts',rs.slice(a,b+1),[...set],i-a,j=>pick(a+j))
let scrub=$(isLab?'scrub':'importScrub');scrub.min=a;scrub.max=b;scrub.value=i
let graph=$(isLab?'charts':'importCharts')

}
function refreshCites(){
let r=rows[marked];cites.clear();for(let pin of pins.values())if(pin.time===r?.timestamp||pin.key.startsWith('@'))cites.add(pin.key);$('citations').innerHTML='<div class="evcard">Cita las señales y documentos que sostienen tu conclusión.<p>'+(r?esc(date(r.timestamp)):'Marca primero un instante en el visor.')+'</p>'+(r?keys.map(k=>[k,label(k)+' · '+(r[k]==null?'sin muestra':fmt(r[k])+' '+unit(k))]).concat(c.extra.filter(e=>requested.has(e[0])&&!e[2].length).map(e=>['@'+e[0],e[1]])).map(([k,t])=>'<label><input type="checkbox" value="'+k+'" '+(cites.has(k)?'checked':'')+'>'+esc(t)+'</label>').join(''):'')+'</div>'
$('citations').insertAdjacentHTML('beforeend','<small>La nota usa las señales del instante marcado y los documentos citados. El traspaso conserva también las demás muestras.</small><div id="pins"></div>')
paintPins($('pins'),pins,()=>{$('result').hidden=true;refreshCites()})
$('citations').querySelectorAll('input').forEach(e=>e.onchange=()=>{
let k=e.value,doc=k.startsWith('@'),id=doc?k:r.timestamp+'|'+k
if(e.checked)pins.set(id,doc?Object.freeze({key:k,text:'Documento sin hora de medida · '+c.extra.find(a=>a[0]===k.slice(1))[1]}):frozen(r,k,'simulado'))
else pins.delete(id)
$('result').hidden=true;refreshCites()})
}
function assess(id,m,signals,hyp,action){
let r=rows[m],has=k=>signals.has(k)&&(k.startsWith('@')?requested.has(k.slice(1)):keys.includes(k)&&r[k]!=null),all=(...ks)=>ks.every(has),time=id==='A'?m%8>=1&&m%8<=5:m>=c.window[0]&&m<=c.window[1]
let gap=id==='E'&&m>=5&&m<=7&&signals.has('p_kw')&&r.p_kw==null
let symptom=(has('p_kw')&&has('peer_kw')&&r.p_kw<r.peer_kw)||gap
let [detail,confirm,finding,limit]={
A:[has('riso_kohm')&&has('rh_pct'),has('@field'),'El informe de campo localiza una anomalía de aislamiento en un ramal DC.','Queda por distinguir entre cable, conector y módulo.'],
B:[all('bus_pos_v','bus_neg_v','bus_v')&&Math.abs(r.bus_pos_v-r.bus_neg_v)>100,has('@quality'),'El registro independiente corrobora una diferencia entre semibuses.','Falta determinar el mecanismo y el componente.'],
C:[all('ia_a','ib_a','ic_a'),all('vab_v','vbc_v','vca_v'),'El registro muestra corrientes de fase desiguales con tensiones de línea similares.','El origen físico sigue pendiente de verificación.'],
D:[all('temp_c','temp_peer_c')&&r.temp_c>r.temp_peer_c,has('@mode'),'El estado registrado confirma limitación térmica.','Falta identificar la causa del calentamiento.'],
F:[all('setpoint_kw','irr_wm2')&&r.p_kw===r.setpoint_kw,has('@ppc'),'La reducción coincide con una consigna individual confirmada por el PPC.','Falta conocer el motivo de la orden.'],E:[has('@missing'),has('@scope'),'','Faltan registros independientes y validación del reloj.']
}[id]
if(id==='A'&&has('@field')&&has('riso_kohm'))detail=true;let supported=time&&symptom&&detail&&confirm&&id!=='E',expected=supported?c.answer:'unknown',match=hyp===expected,safe=action==='collect'
let points=(time?15:0)+(symptom?20:0)+(detail?20:0)+(match?25:0)+(safe?10:0)+(confirm||(!supported&&match&&id!=='E'&&detail)?10:0)
let ok=time&&symptom&&detail&&match&&safe&&(id!=='E'||confirm)
return {points,ok,confidence:supported&&match?'alta para el hallazgo, baja para la causa física':'baja para el origen',finding:supported&&match?finding+' '+limit:'Origen sin confirmar. '+(id==='E'?limit:'La evidencia citada no permite cerrar la causa física.'),checks:[time,symptom,detail,match,safe,confirm]}
}
$('submit').onclick=()=>{
let hyp=$('hyp').value,m=marked,action=$('action').value,why=$('reason').value.trim(),pending=$('pending').value.trim()
if(m==null||!hyp||!action||!why||!pending||!cites.size){$('formMsg').textContent='Marca una hora, cita evidencias y completa la hipótesis, el razonamiento, el dato pendiente y la actuación.';return}
let r=rows[m],a=assess(c.id,m,cites,hyp,action),stamp=date(r.timestamp),refs=[...pins.values()].map(p=>p.text).join('\n')
let observation=cites.has('p_kw')?(r.p_kw==null?'Falta la muestra de potencia.':'Potencia registrada de '+fmt(r.p_kw)+' kW. '):''
let client='SIMULACIÓN · '+stamp+'\n'+observation+' '+a.finding+' '+$('owner').value+' revisará las evidencias pendientes.'
let tech='SIMULACIÓN · '+c.name+' · '+stamp+'\nEvidencia citada · '+refs+'\nConclusión sustentada · '+a.finding+'\nConfianza · '+a.confidence+'\nInterpretación del alumno, sin verificar · '+why+'\nPendiente · '+pending+'\nResponsable · '+$('owner').value
if(bounds.lab)tech+='\nVentana · '+bounds.lab.map(j=>date(rows[j].timestamp)).join(' — ')
$('formMsg').textContent='';$('result').hidden=false
$('result').innerHTML='<div class="evcard"><h2>'+a.points+'/100 · '+(a.ok?'Argumentación respaldada':'Revisa tu conclusión')+'</h2>'+['Hora del incidente','Síntoma frente al vecino o hueco','Señales específicas o evidencia de ausencia','Conclusión proporcional a lo citado','Actuación prudente','Contraste independiente o documental'].map((t,j)=>'<p>'+(a.checks[j]?'✓ ':'○ ')+t+(a.checks[j]?'':'<br><small class="why">'+['El instante marcado está fuera del incidente. Busca en la gráfica o en los eventos cuándo diverge del vecino y marca ahí.','Cita la potencia del equipo y la de referencia en el mismo instante (o el hueco). Sin comparación no hay síntoma demostrado.','Faltan las señales propias de este mecanismo. Pide evidencias, marca un instante con muestra y cítalas.','Tu hipótesis afirma más, o algo distinto, de lo que sostienen las citas. Si no alcanzan, «origen sin confirmar» es correcto.','Cerrar o sustituir sin comprobar puede dejar el defecto activo y gastar un repuesto. Pide comprobación por personal autorizado.','Falta una segunda fuente (informe, validación o registro de estado) que confirme la señal.'][j]+'</small>')+'</p>').join('')+'<small>La nota evalúa las referencias seleccionadas. El texto libre requiere revisión humana. Una conclusión provisional bien justificada puede obtener la máxima nota.</small>'+[client,tech].map((s,j)=>'<h3 style="margin-top:20px">'+(j?'Traspaso técnico':'Actualización al cliente')+'</h3><div class="report">'+esc(s)+'</div><button data-copy="'+j+'">Copiar '+(j?'traspaso':'actualización')+'</button>').join('')+'<details style="margin-top:24px"><summary>Solución docente con todas las evidencias</summary><p>'+esc(c.explain)+'</p></details></div>'
$('result').querySelectorAll('[data-copy]').forEach((b,j)=>b.onclick=async()=>{try{await navigator.clipboard.writeText([client,tech][j]);b.textContent='Copiado'}catch{let range=document.createRange();range.selectNodeContents(b.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(range);b.textContent='Texto seleccionado · usa Copiar'}})
if(a.ok||!localStorage['lab'+c.id]?.includes('Resuelto'))localStorage['lab'+c.id]=a.points+'/100 · '+(a.ok?'Resuelto':'Revisar')
$('result').scrollIntoView({block:'start'})
}
$('lab').addEventListener('input',()=>{$('result').hidden=true})
$('lab').addEventListener('click',e=>{if(e.target.closest('[data-e],#mark'))$('result').hidden=true})
async function sheet(file){
let raw=await file.arrayBuffer(),v=new DataView(raw),p=raw.byteLength-22,dict={},total=0
while(p>=0&&v.getUint32(p,true)!==0x06054b50)p--
if(p<0)throw Error('Libro XLSX inválido')
let count=v.getUint16(p+10,true);p=v.getUint32(p+16,true)
for(let i=0;i<count;i++){
let n=v.getUint16(p+28,true),path=new TextDecoder().decode(raw.slice(p+46,p+46+n)),o=v.getUint32(p+42,true),len=v.getUint32(p+20,true),method=v.getUint16(p+10,true);p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)
if(!['xl/sharedStrings.xml','xl/worksheets/sheet1.xml'].includes(path))continue
o+=30+v.getUint16(o+26,true)+v.getUint16(o+28,true)
let stream=new Blob([raw.slice(o,o+len)]).stream();if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
let reader=stream.getReader(),chunks=[]
while(true){let {done,value}=await reader.read();if(done)break;total+=value.length;if(total>12000000)throw Error('Hoja demasiado grande');chunks.push(value)}
let xml=await new Blob(chunks).text();if(xml.includes('<!DOCTYPE'))throw Error('XML no admitido');dict[path]=new DOMParser().parseFromString(xml,'application/xml')}
let strings=Array.from(dict['xl/sharedStrings.xml']?.querySelectorAll('si')||[],e=>e.textContent),doc=dict['xl/worksheets/sheet1.xml'];if(!doc)throw Error('Falta sheet1.xml. Exporta la hoja a CSV.')
let rs=Array.from(doc.querySelectorAll('sheetData row'),(row,i)=>{let cells=[];for(let cell of row.querySelectorAll('c')){let k=[...cell.getAttribute('r').replace(/[0-9]/g,'')].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1;if(k>200)throw Error('Más de 201 columnas');let t=cell.getAttribute('t'),val=cell.querySelector('v')?.textContent??'';cells[k]=t==='s'?strings[+val]:t==='inlineStr'?cell.textContent:val}return cells})
return rs.map(r=>Array.from({length:rs[0].length},(_,i)=>r[i]??''))
}
let mapped=[],previewed=null,sourceName='INV sin identificar',sourceSep=','
function preview(lines){
if(lines.length<2||lines[0].length<2||lines[0].length>201)throw Error('Formato incompatible. Usa cabeceras, fecha y al menos una señal.')
let head=lines[0].map(t=>t.trim()),opts=['timestamp','event','status','provenance',...Object.keys(meta).filter(k=>!isCalc(k))]
mapped=lines;let aliases={fecha:'timestamp','fecha y hora':'timestamp',hora:'timestamp',time:'timestamp',datetime:'timestamp','potencia':'p_kw','potencia (kw)':'p_kw','potencia [kw]':'p_kw','bus voltage':'bus_v','array insulation resistance':'riso_kohm'}
$('mapping').innerHTML='<div class="evcard"><h3>Revisar antes de importar</h3><p>'+ (lines.length-1)+' registros · Verifica unidades y referencias. Las unidades conocidas se convierten al importar. Confirma cualquier unidad ausente.</p>'+head.map((h,i)=>{let key=aliases[h.toLowerCase()]||h;if(/^potencia( activa)?[ _(\[]/i.test(h))key='p_kw';return '<label>'+esc(h)+' · '+esc(lines.slice(1,3).map(r=>r[i]||'ausente').join(' / '))+'<select class="colmap"><option value="">Ignorar</option>'+opts.map(k=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+esc(label(k))+' '+esc(unit(k))+'</option>').join('')+'</select>'+origControl(h)+'</label>'}).join('')+'<label>Para fechas sin zona<select id="offset"><option value="">Exigir zona explícita</option><option>Z</option><option>+01:00</option><option>+02:00</option><option>-03:00</option></select></label><label>Equipo de este archivo<input id="equip" type="text" value="'+esc(sourceName)+'"></label><p id="audit"></p><button id="accept" class="primary">Importar registros</button> <button id="compare">Comparar potencia con el anterior</button></div>'
$('mapping').onchange=validate
$('accept').onclick=()=>{if(previewed){loadTable(previewed);$('mapping').innerHTML=''}}
$('compare').onclick=()=>{if(!previewed)return;let map=new Map(previewed.data.map(r=>[r.timestamp,r.p_kw])),hits=imported.filter(r=>map.get(r.timestamp)!=null).length;if(!hits){$('audit').textContent='Sin instantes comunes con potencia. No se interpola.';return}
let data=imported.map(r=>({...r,peer_kw:map.get(r.timestamp)??null,peerEquipment:previewed.data[0].equipment}));loadTable({data,ks:[...new Set(['p_kw','peer_kw',...iks])],src:'comparación no verificada · '+hits+' coincidencias UTC'});$('mapping').innerHTML=''}
validate()
}
function validate(){
previewed=null;$('accept').disabled=$('compare').disabled=true
try{
let h=Array.from(document.querySelectorAll('.colmap'),s=>s.value),z=$('offset').value
if(new Set(h.filter(Boolean)).size!==h.filter(Boolean).length)throw Error('Dos columnas apuntan a la misma señal. Ajusta el mapeo.');if(!h.includes('timestamp'))throw Error('Selecciona la columna de fecha y hora (timestamp).')
let quote=t=>'"'+String(t).replaceAll('"','""')+'"'
let units=[...document.querySelectorAll('.orig')],changes=[]
units.forEach((s,j)=>{s.hidden=s.previousElementSibling.hidden=!meta[h[j]]})
let factors=h.map((k,j)=>{let u=units[j].value,f=scaleFor(mapped[0][j],u,k);if(f!==1)changes.push(u+' → '+unit(k)+' (× '+f+')');return f})
let origs=[],csvText=[h.filter(Boolean).join(','),...mapped.slice(1).map((r,i)=>{
if(r.length!==h.length)throw Error('Fila '+(i+2)+' · número incorrecto de columnas')
return h.map((k,j)=>{if(!k)return null;let t=r[j].trim()
if(k==='timestamp'){if(/^\d{5}(\.\d+)?$/.test(t))t=new Date(Math.round((+t-25569)*86400000)).toISOString().slice(0,-1)
t=t.replace(/^(\d\d)\/(\d\d)\/(\d{4})/,'$3-$2-$1').replace(' ','T')
if(!/(Z|[+-]\d\d:\d\d)$/.test(t))t+=z
let day=t.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||!Number.isFinite(Date.parse(t))||!/(Z|[+-]\d\d:\d\d)$/.test(t))throw Error('Fila '+(i+2)+' · '+mapped[0][j]+' · fecha o zona inválida')}
else if(meta[k]){let raw=t,u=units[j].value;if(sourceSep!==';'&&/^-?[1-9]\d{0,2},\d{3}$/.test(t))throw Error('Fila '+(i+2)+' · «'+t+'» es ambiguo (¿millar o decimal?). Exporta con punto decimal o separador de columnas «;».');(origs[i]??={})[k]={raw,unit:u,header:mapped[0][j].trim()};t=t.replace(/^(\-?\d+),(\d+)$/,'$1.$2');if(factors[j]!==1&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(t))t=String(Number((Number(t)*factors[j]).toPrecision(12)))}return quote(t)}).filter(t=>t!=null).join(',')})].join('\n')
let parsed=parseCSV(csvText),rs=parsed.data,ds=rs.slice(1).map((r,i)=>(Date.parse(r.timestamp)-Date.parse(rs[i].timestamp))/1000).sort((a,b)=>a-b)
$('audit').textContent=(changes.length?changes.join(' · ')+' · ':'')+'UTC · '+rs[0].timestamp+' · Cadencia mediana '+(ds.length?ds[Math.floor(ds.length/2)]+' s':'indeterminada')+(new Set(ds).size>1?' (variable)':'')+' · '+parsed.ks.map(k=>label(k)+' '+unit(k)+' ('+rs.filter(r=>r[k]==null).length+' ausentes, '+rs.filter(r=>r[k]===0).length+' ceros)').join(' · ')
let col=h.filter(Boolean).indexOf('timestamp'),om=new Map(parseDelimited(csvText,',').slice(1).map((c,i)=>[new Date(c[col]).toISOString(),origs[i]])),eq=$('equip').value.trim()||'equipo sin identificar';rs.forEach(r=>{r.orig=om.get(r.timestamp);r.equipment=eq});
previewed=parsed;$('accept').disabled=false;$('compare').disabled=!(iks.includes('p_kw')&&parsed.ks.includes('p_kw'))
}catch(e){$('audit').textContent=e.message}
}
$('logFile').onchange=async()=>{
let f=$('logFile').files[0];if(!f)return;$('mapping').innerHTML='';$('importMsg').textContent='Revisando '+f.name;sourceName=f.name.replace(/\.[^.]+$/,'')
try{if(/\.zip$/i.test(f.name)){await zipPDF(f);return}if(/\.pdf$/i.test(f.name)){if(await f.slice(0,5).text()!=='%PDF-')throw Error('PDF inválido');openPDF(new Blob([f],{type:'application/pdf'}));return}
if(f.size>8000000||!/[.](csv|txt|tsv|xlsx)$/i.test(f.name))throw Error('Formato incompatible o archivo superior a 8 MB.')
let lines;if(/\.xlsx$/i.test(f.name)){sourceSep=',';lines=await sheet(f)}else{let t=(await f.text()).replace(/^\uFEFF/,''),first=t.split(/\r?\n/)[0];sourceSep=first.includes('\t')?'\t':first.includes(';')?';':',';lines=parseDelimited(t,sourceSep)}
preview(lines);$('importMsg').textContent=f.name+' · '+(imported.length?'La tabla inferior sigue mostrando el equipo anterior hasta confirmar.':'Confirma la correspondencia de las columnas.')
}catch(e){$('importMsg').textContent='No se ha importado. '+e.message}finally{$('logFile').value=''}}

$('edge').onclick=()=>{sourceName='EJEMPLO-01';sourceSep=',';preview([['Fecha','Potencia (kW)','bus_v','neg_ground_v'],['2026-01-10T07:00:00Z','0','1200','580'],['2026-01-10T07:05:00Z','','1200','610'],['2026-01-10T07:10:00Z','90','1200','600']].map((r,i)=>[...r,i?'simulated':'provenance']));$('importMsg').textContent='Ejemplo sintético · revisa la previsualización'}
