const scales={'W':['kW',.001],'kW':['kW',1],'MW':['kW',1000],'mV':['V',.001],'V':['V',1],'kV':['V',1000],'mA':['A',.001],'A':['A',1],'kA':['A',1000],'Ω':['kΩ',.001],'kΩ':['kΩ',1],'MΩ':['kΩ',1000],'%':['%',1],'°C':['°C',1],'W/m²':['W/m²',1],'kW/m²':['W/m²',1000]}
function originalUnit(h){
h=h.trim()
if(Object.hasOwn(meta,h))return meta[h][1]
let u=h.match(/(?:\[([^\]]+)\]|\(([^)]+)\))\s*$/),s=u?(u[1]||u[2]).trim():h.split(/[ _]+/).pop()
s=s.replace(/ohms?$/i,'Ω').replace('Ω','Ω').replace('m2','m²')
let z=({kw:'kW',w:'W',v:'V',kv:'kV',a:'A',kohm:'kΩ','KΩ':'kΩ',pct:'%','°c':'°C'})[s]||s
if(s==='mΩ'||s==='mW')return s
return u||Object.hasOwn(scales,z)||/^(?:[mkMG]?(?:Wh|Hz|VA|var|VAr|F|J|A|V|W|Ω)|°F|K|s|ms|kwh|mwh|wh|rpm)$/i.test(s)?z:''
}
function scaleFor(h,u,k){
if(!meta[k])return 1
if(!u)throw Error(h+' · indica la unidad original antes de importar.')
if(!Object.hasOwn(scales,u)||scales[u][0]!==meta[k][1])throw Error(h+' · unidad incompatible o desconocida ('+u+'). '+label(k)+' requiere '+unit(k)+'.')
return scales[u][1]}
function origControl(h){
let u=originalUnit(h)
return '<small>Unidad original</small><select class="orig" '+(u?'disabled':'')+'>'+(u?'<option>'+esc(u)+'</option>':'<option value="">Confirmar unidad</option>'+Object.keys(scales).map(t=>'<option>'+t+'</option>').join(''))+'</select>'}
const pins=new Map(), importedPins=new Map()
function equipmentOf(r,k,src){if(/^(peer_kw|temp_peer_c)$/.test(k))return r.peerEquipment||(src==='simulado'&&!r.equipment?'INV-05 (referencia)':'equipo de referencia sin identificar');return r.equipment||(src==='simulado'?'INV-04':'equipo sin identificar')}
function frozen(r,k,src){let eq=equipmentOf(r,k,src),o=r.orig?.[k],v=r[k]??null
return Object.freeze({time:r.timestamp,key:k,source:src,equipment:eq,value:v,unit:unit(k),original:o||null,text:date(r.timestamp)+' · '+eq+' · '+label(k)+' · '+(v==null?'sin muestra':String(v).replace('.',',')+' '+unit(k))+(isCalc(k)?' · calculado':'')+(o?' · original «'+o.raw+'» '+o.unit+' (columna «'+o.header+'»)':'')+' · '+src})}
function paintPins(container,map,remove){
container.innerHTML=Array.from(map,([id,p])=>'<div class="evcard">'+esc(p.text)+' <button data-pin="'+esc(id)+'">Quitar</button></div>').join('')
container.querySelectorAll('button').forEach(b=>b.onclick=()=>{map.delete(b.dataset.pin);remove()})}
function importNotes(host,row,set){
let div=document.createElement('div');host.appendChild(div)
div.innerHTML='<div class="toolbar"><select aria-label="Señal para fijar">'+[...set].map(k=>'<option value="'+esc(k)+'">'+esc(label(k))+'</option>').join('')+'</select><button '+(!set.size?'disabled':'')+'>Fijar evidencia</button></div><div></div>'
let k=div.querySelector('select'),dest=div.lastElementChild,paint=()=>paintPins(dest,importedPins,paint)
div.querySelector('button').onclick=()=>{importedPins.set((row.equipment||'')+'|'+row.timestamp+'|'+k.value,frozen(row,k.value,source));paint()};paint()}
