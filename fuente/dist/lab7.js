'use strict';
/* v7: el trabajo del laboratorio sobrevive a la recarga (solo en este navegador) y navegación rápida en móvil */
(()=>{
const KEY=id=>'labDraft_'+id, fields=['hyp','reason','pending','owner','action']
const read=id=>{try{return JSON.parse(localStorage.getItem(KEY(id)))}catch{return null}}
function saveDraft(){try{localStorage.setItem(KEY(c.id),JSON.stringify({requested:[...requested],keys,chosen:[...chosen],idx,marked,pins:[...pins],cites:[...cites],f:Object.fromEntries(fields.map(k=>[k,$(k).value]))}));localStorage.setItem('labLast',c.id)}catch{}}
function restore(){let d=read(c.id);if(!d)return;try{requested=new Set(d.requested);keys=d.keys;chosen=new Set(d.chosen);idx=d.idx;marked=d.marked
pins.clear();d.pins.forEach(([k,v])=>pins.set(k,Object.freeze(v)));cites.clear();d.cites.forEach(k=>cites.add(k))
fields.forEach(k=>$(k).value=d.f[k]);$('marked').textContent=marked==null?'Sin instante marcado':'Marcado: '+date(rows[marked].timestamp)
renderEvidence();renderLab(true);refreshCites()}catch{localStorage.removeItem(KEY(c.id))}}
$('caseSelect').onchange=()=>{reset();restore()}
$('reset').onclick=()=>{try{localStorage.removeItem(KEY(c.id))}catch{}reset()}
if(!new URLSearchParams(location.search||window.labGoQ||'').get('case')){let l=localStorage.getItem('labLast');if(configs.some(x=>x.id===l)&&l!==c.id){$('caseSelect').value=l;reset()}}
restore()
let t;const later=()=>{clearTimeout(t);t=setTimeout(saveDraft,120)};$('lab').addEventListener('input',later);$('lab').addEventListener('change',later);$('lab').addEventListener('click',later);addEventListener('pagehide',saveDraft)
/* barra de pasos */
const targets=[['Señales',$('charts').closest('.panel')],['Eventos',$('events').closest('.panel')],['Evidencias',$('evidence').closest('.panel')],['Diagnóstico',$('hyp').closest('.panel')]]
const bar=document.createElement('div');bar.className='labbar';targets.forEach(([n,el])=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>el.scrollIntoView({block:'start'});bar.appendChild(b)});$('lab').appendChild(bar)
const css=document.createElement('style');css.textContent='.labbar{position:sticky;bottom:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#101820f2;padding:8px 0 calc(8px + env(safe-area-inset-bottom));z-index:6}.labbar button{min-height:46px;font-size:13px;padding:4px}button,select,nav a{min-height:44px}nav a{display:inline-flex;align-items:center}.why{display:block;margin:4px 0 8px 18px}';document.head.appendChild(css)
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;renderLab(false);if(imported.length)renderImport(false)}})
const nav=document.querySelector('header nav');const a=document.createElement('a');a.href='index.html#sg350';a.textContent='Dentro del SG350HX';nav.appendChild(a)
/* En la versión publicada el navegador puede bloquear descargas: se copia además el CSV */
const dl=download;let saver=null;window.claude?.use?.('downloads').then(d=>saver=d,()=>{})
const say=t=>{let m=$('dlMsg');if(!m){m=document.createElement('p');m.id='dlMsg';m.className='hint';m.setAttribute('role','status');$('downloadDemo').closest('.toolbar').after(m)}m.textContent=t}
download=(name,content)=>{if(!saver){dl(name,content);return}saver.save({filename:name,data:content}).then(()=>say('Archivo guardado: '+name),e=>say(e?.code==='declined'?'Descarga cancelada.':'No se ha podido guardar aquí. Usa la copia del ZIP en tu ordenador.'))}
})();
