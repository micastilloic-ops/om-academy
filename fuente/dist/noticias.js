'use strict';
/* v14 · La revista: ediciones diarias guardadas en la base de datos del artefacto (colección «ediciones»). Todo texto que llega se escapa y solo se enlazan direcciones https. */
const TEMAS=['España y mercado','Baterías','O&M y averías','Tecnología','Normativa','Seguridad','Sungrow y fabricantes','Empleo y formación']
const REV={eds:null,cur:0,st:'cargando',temas:null,ver:null,dueno:false,f:''}
const nx_=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),nurl=u=>/^https?:\/\/[^\s"'<>]+$/.test(u||'')?nx_(u):''
const nday=(f,o={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>{let d=new Date(f+'T12:00:00');return isNaN(d)?nx_(f):d.toLocaleDateString('es-ES',o)}
const nles=id=>{let l=id&&findL(id);return l?`<a class="nles" href="#l-${l.id}">Entiéndelo en el curso: ${l.title}</a>`:''}
/* ilustraciones propias, una por tema */
const nart=(t,i=0)=>{let k=Math.max(0,TEMAS.indexOf(t)),id='na'+k+'_'+i,sky=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1b40"/><stop offset=".6" stop-color="#2a4488"/><stop offset="1" stop-color="${['#ff8a1f','#3f6fc4','#d8662a','#4d8fe0','#7a5fa8','#ff5d4d','#ff8a1f','#6fb2ff'][k]}"/></linearGradient></defs><rect width="400" height="210" fill="url(#${id})"/>`,ground='<path d="M0 170H400V210H0z" fill="#07102a"/>',R=(x,y,w,h,f,r=4,s='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s}/>`
let body=[
()=>`<circle cx="300" cy="78" r="34" fill="#ffd9a0"/>`+[34,52,47,76,98,118].map((h,j)=>R(40+j*42,170-h,28,h,j===5?'#ff8a1f':'#13264a')).join('')+'<path d="M40 128l42-20 42 6 42-34 42-20 52-26" fill="none" stroke="#7cc4ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
()=>[0,1].map(j=>R(48+j*158,84,144,86,'#e8eefb',6)+[0,1,2,3].map(q=>R(58+j*158+q*32,96,26,62,'#13264a',3)+R(62+j*158+q*32,150-[44,36,28,40][q],18,[44,36,28,40][q],q===2?'#ff8a1f':'#7cc4ff',2)).join('')).join(''),
()=>`<path d="M60 160L110 60H340L300 160z" fill="#13264a" stroke="#9fc2ff" stroke-width="3"/>`+[1,2,3,4].map(j=>`<path d="M${60+j*48} 160L${110+j*46} 60" stroke="#5b84c8" stroke-width="2"/>`).join('')+'<path d="M94 93H327M77 126H314" stroke="#5b84c8" stroke-width="2"/><path d="M209 126l14-33h45l-13 33z" fill="#ff5d4d"/><circle cx="238" cy="109" r="30" fill="none" stroke="#fff" stroke-width="5"/><path d="M260 131l34 34" stroke="#fff" stroke-width="9" stroke-linecap="round"/>',
()=>R(130,40,140,120,'#13264a',14,'stroke="#9fc2ff" stroke-width="3"')+R(165,72,70,56,'#ff8a1f',8)+[0,1,2,3].map(j=>`<path d="M${150+j*33} 40V18M${150+j*33} 160v22M130 ${60+j*27}H92M270 ${60+j*27}h38" stroke="#7cc4ff" stroke-width="4" stroke-linecap="round"/>`).join(''),
()=>R(70,34,120,140,'#f2f5fd',6)+[0,1,2,3,4].map(j=>R(86,54+j*22,[88,70,88,60,76][j],7,j?'#9db1d8':'#ff8a1f',3)).join('')+'<path d="M300 170V50M262 78h76M270 100h60M300 50l-22 120M300 50l22 120" stroke="#07102a" stroke-width="5" fill="none"/><path d="M190 96q50 22 74-18" stroke="#07102a" stroke-width="3" fill="none"/>',
()=>'<path d="M200 26l74 26v50q0 50-74 82-74-32-74-82V52z" fill="#13264a" stroke="#fff" stroke-width="4"/><path d="M206 62l-34 50h26l-8 38 38-54h-27z" fill="#ff8a1f"/>',
()=>R(120,34,160,128,'#eef3ff',12)+R(138,52,60,34,'#13264a',5)+R(144,60,34,5,'#7cc4ff',2)+R(144,70,22,5,'#ff8a1f',2)+[0,1,2,3,4,5,6].map(j=>R(214+j*8,52,3,76,'#b9c8e6',1)).join('')+[0,1,2,3,4,5].map(j=>R(138+j*22,162,9,16,'#07102a',2)).join(''),
()=>'<path d="M200 52l110 40-110 40L90 92z" fill="#13264a" stroke="#fff" stroke-width="3"/><path d="M136 112v34q64 34 128 0v-34" fill="#1c3461" stroke="#fff" stroke-width="3"/><path d="M310 92v44" stroke="#ff8a1f" stroke-width="5"/><circle cx="310" cy="142" r="8" fill="#ff8a1f"/>'][k]()
return`<svg class="nart" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}${k===0||k===1?ground:''}${body}</svg>`}
const nmeta=a=>`<p class="nm"><b>${nx_(a.cat)}</b><span>${nx_(a.f)}${a.d?', '+nday(a.d,{day:'numeric',month:'long'}):''}</span></p>`
const nsrc=a=>nurl(a.url)?`<a class="nsrc" href="${nurl(a.url)}" target="_blank" rel="noopener noreferrer">Leer en ${nx_(a.f)}</a>`:''
const nstory=(a,i,lead)=>`<article class="${lead?'nlead':'nst'}">${nart(a.cat,i)}<div>${nmeta(a)}<h2>${nx_(a.t)}</h2>${a.r?`<p>${nx_(a.r)}</p>`:''}${a.por?`<p class="npor"><b>En tu trabajo.</b> ${nx_(a.por)}</p>`:''}<div class="nl">${nsrc(a)}${nles(a.les)}</div></div></article>`
function news(){view(5,`<div class="wide mag" id="mag"></div>`);if(!REV.boot)nboot();npaint()}
function npaint(){let m=$q('#mag');if(!m)return
let head=e=>`<header class="mast"><h1>La revista</h1><p>${e?nday(e.fecha):'Fotovoltaica, baterías y O&M'}</p></header>`
if(!REV.eds?.length){let off=REV.st==='sin';m.innerHTML=head()+`<div class="nempty">${nart('España y mercado')}<div><h2>${off?'La revista vive en la versión en línea':REV.st==='cargando'?'Abriendo la edición de hoy':'Todavía no hay ninguna edición'}</h2><p>${off?'Abre la academia desde Claude, con tu sesión iniciada, para leer la edición del día. El resto del curso funciona igual aquí.':REV.st==='cargando'?'Un momento.':'La primera aparecerá aquí en cuanto se prepare.'}</p></div></div>`;return}
let e=REV.eds[Math.min(REV.cur,REV.eds.length-1)],items=(e.items||[]).filter(a=>a&&a.t),cats=[...new Set(items.map(a=>a.cat))];if(REV.f&&!cats.includes(REV.f))REV.f=''
let list=REV.f?items.filter(a=>a.cat===REV.f):items,[lead,...rest]=list,old=Math.floor((Date.now()-new Date(e.fecha+'T06:00:00'))/864e5)
m.innerHTML=head(e)+(APP?`<div class="nup"><p role="status">${REV.load?'Buscando noticias nuevas…':REV.err||(REV.at?'Actualizada '+(nloc(REV.at)===nloc(Date.now())?'hoy':'el '+nday(nloc(REV.at),{day:'numeric',month:'long'}))+' a las '+new Date(REV.at).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):'')}</p><button id="nre" ${REV.load?'disabled':''}>Actualizar</button></div>`:'')+(!APP&&REV.cur===0&&old>=2?`<p class="nold">Esta es la última edición disponible. Tiene ${old} días: puede que la preparación diaria se haya parado.</p>`:'')+
`<div class="nf" role="group" aria-label="Filtrar por tema"><button aria-pressed="${!REV.f}" data-c="">Todo</button>${cats.map(c=>`<button aria-pressed="${REV.f===c}" data-c="${nx_(c)}">${nx_(c)}</button>`).join('')}</div>`+
(lead?nstory(lead,0,1):'')+(e.num?.v&&!REV.f?`<aside class="nnum"><b>${nx_(e.num.v)}</b><p>${nx_(e.num.t)} ${nurl(e.num.url)?`<a href="${nurl(e.num.url)}" target="_blank" rel="noopener noreferrer">${nx_(e.num.f||'Fuente')}</a>`:''}</p></aside>`:'')+
`<div class="ngrid">${rest.map((a,i)=>nstory(a,i+1)).join('')}</div>`+
(APP&&e.cl&&REV.cur===0&&!REV.f&&REV.vivo?.length?`<section class="nviv"><h2>Últimos titulares</h2>${REV.vivo.slice(0,8).map(a=>`<a href="${nurl(a.url)}" target="_blank" rel="noopener noreferrer"><b>${nx_(a.t)}</b><small>${nx_(a.f)}, ${nday(a.d,{day:'numeric',month:'long'})}</small></a>`).join('')}</section>`:'')+(e.pal?.p&&!REV.f?`<aside class="npal"><div><h2>${e.pal.dia?'Para aprender hoy: ':'La palabra: '}${nx_(e.pal.p)}</h2><p>${nx_(e.pal.x)}</p></div>${nles(e.pal.les)}</aside>`:'')+
`<p class="note">${e.rss?'Titulares y extractos de los medios enlazados, elegidos y ordenados por la app según el tema. Las clasificaciones automáticas pueden fallar.':'Resúmenes preparados por Claude a partir de las fuentes enlazadas. Pueden tener errores: antes de decidir algo, lee la noticia original.'}</p>`+
(REV.eds.length>1?`<section class="nold_"><h2>Ediciones anteriores</h2><div class="nf">${REV.eds.map((x,i)=>`<button aria-pressed="${i===REV.cur}" data-e="${i}">${nday(x.fecha,{day:'numeric',month:'short'})}${x.muestra?', de muestra':''}</button>`).join('')}</div></section>`:'')+
(REV.dueno?`<section class="ntem"><h2>Qué quieres leer más</h2><p>${APP?'La revista se reordena al momento.':'La próxima edición dará prioridad a lo que marques.'}</p><div class="nf">${TEMAS.map(t=>`<button aria-pressed="${REV.temas.includes(t)}" data-t="${nx_(t)}">${nx_(t)}</button>`).join('')}</div><p class="note" id="nmsg2" role="status"></p></section>`:'')
m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{REV.f=b.dataset.c;npaint();m.querySelector(`[data-c="${CSS.escape(REV.f)}"]`)?.focus()})
m.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{REV.cur=+b.dataset.e;REV.f='';npaint();scrollTo(0,0)})
let re=$q('#nre');if(re)re.onclick=()=>nrss(true)
m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>ntema(b.dataset.t))
nbsp(m)}
async function ntema(t){if(REV.busy)return;REV.busy=true;let prev=REV.temas;REV.temas=prev.includes(t)?prev.filter(x=>x!==t):[...prev,t];if(APP){if(REV.raw?.length)nedit();nsave();npaint();REV.busy=false;let o=$q('#nmsg2');if(o)o.textContent='Guardado.';m_focus(t);return}npaint();let msg='Guardado. Se notará en la próxima edición.'
try{await REV.db.doc('revista/ajustes').set({temas:REV.temas})}catch{REV.temas=prev;npaint();msg='No se ha podido guardar. Inténtalo otra vez.'}
REV.busy=false;let o=$q('#nmsg2');if(o)o.textContent=msg;m_focus(t)}
const m_focus=t=>document.querySelector(`[data-t="${CSS.escape(t)}"]`)?.focus()
async function nboot(){REV.boot=true;if(APP){nlocal();return}
let wait=setTimeout(()=>{if(!REV.eds){REV.st='sin';npaint()}},12000)
let use=n=>window.claude?.use?claude.use(n).catch(()=>null):Promise.resolve(null)
try{let db=REV.db=await use('db');if(!db){clearTimeout(wait);REV.st='sin';npaint();return}
db.collection('ediciones').orderBy('fecha','desc').limit(30).onSnapshot(s=>{if(s.empty&&s.metadata?.fromCache)return;clearTimeout(wait);REV.st='ok';REV.eds=s.docs.map(d=>d.data()).filter(d=>d&&/^\d{4}-\d\d-\d\d$/.test(d.fecha));npaint();nhome()},()=>{clearTimeout(wait);if(!REV.eds){REV.st='sin';npaint()}})
let u=await use('user');if(u&&await u.isOwner()){let s=await db.doc('revista/ajustes').get();REV.temas=s.exists&&Array.isArray(s.data().temas)?[...s.data().temas]:[];REV.dueno=true;npaint()}}catch{clearTimeout(wait);if(!REV.eds){REV.st='sin';npaint()}}}
/* ---- app instalada: lee los RSS de los medios desde el propio teléfono, sin pasar por Claude ---- */
const APP=location.protocol==='file:',RSSK='omNews1'
const FEEDS=[['pv magazine España','https://www.pv-magazine.es/feed/',2],['ESS News','https://www.ess-news.com/feed/',1],['pv magazine','https://www.pv-magazine.com/feed/',.5],['El Periódico de la Energía','https://elperiodicodelaenergia.com/feed/',1],['Energy-Storage.news','https://www.energy-storage.news/feed/',.5],
...['fotovoltaica','baterías almacenamiento energía BESS','Sungrow','mantenimiento planta solar fotovoltaica','incendio batería almacenamiento'].map(q=>['','https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:7d')+'&hl=es&gl=ES&ceid=ES:es',0])]
const KW=[['Sungrow y fabricantes',/sungrow|huawei|fusionsolar|\bsma\b|power electronics|ingeteam|trina|jinko|longi|ja solar|canadian solar|\bcatl\b|\bbyd\b|fluence|tesla megapack/i],['Seguridad',/incendi|\bfire\b|thermal runaway|fuga térmica|accident|explosi|\bsafety\b|seguridad laboral|electrocu/i],['Normativa',/\bboe\b|cnmc|miteco|real decreto|normativa|regulaci|regulat|código de red|grid code|directiva|licitaci|subasta/i],['O&M y averías',/o&m|mantenimiento|maintenance|degrada|avería|fallo|failure|repowering|limpieza|soiling|termograf|inspecci|inspection|defect/i],['Baterías',/bater|batter|bess|almacenam|storage|mwh|gwh/i],['Empleo y formación',/emple|formaci|curso|técnicos|\bjobs?\b|training/i],['Tecnología',/perovski|topcon|tandem|célula|\bcells?\b|eficiencia|efficiency|módulo|module|inversor|inverter|investigador|researchers/i]]
const REL=/fotovolta|solar|\bpv\b|bater|batter|bess|almacenamiento|storage|inversor|inverter|renovable|vertido|curtailment|sungrow|autoconsumo|red eléctrica|apagón/i
const LK=[['bs4',/incendi|\bfire\b|runaway|fuga térmica/i],['re3',/vertido|curtailment|restricciones técnicas/i],['ce6',/degrada|lid\b|letid|\buv\b/i],['ca_5',/limpieza|soiling|suciedad|granizo|hail|seguidor|tracker/i],['in4',/código de red|grid code|hueco|sobretensi|apagón|blackout/i],['bs2',/grid-forming|formador|\bpcs\b/i],['bs5',/subasta|arbitraje|capacity|ingresos|revenue|mercado de capacidad/i],['av1',/termograf|thermograph|dron|drone/i],['ce5',/topcon|perovski|tandem|\bhjt\b|back contact/i],['in5',/inversor|inverter/i],['tf1',/transformador|transformer/i],['ec2',/lcoe|coste|opex/i],['ec1',/precio|price|ppa/i],['mt3',/mantenimiento|maintenance|o&m/i],['bs1',/bater|batter|bess|storage|almacenamiento/i]]
const ntx=h=>{try{let b=new DOMParser().parseFromString(h||'','text/html').body;b.querySelectorAll('script,style').forEach(x=>x.remove());return b.textContent.replace(/\s+/g,' ').trim()}catch{return''}}
const ncut=(t,n)=>{t=t.replace(/(The post|La entrada) .*?(appeared first|se publicó primero|aparece primero).*$/i,'').replace(/\[?(…|&hellip;|\.\.\.)\]?\s*$/,'…').trim();if(t.length<=n)return t;let c=t.slice(0,n),i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('? '));return i>n*.45?c.slice(0,i+1):c.slice(0,c.lastIndexOf(' '))+'…'}
const nget=u=>new Promise((ok,no)=>{let x=new XMLHttpRequest();x.open('GET',u);x.timeout=15000;x.onload=()=>x.status>=200&&x.status<300&&x.responseText?ok(x.responseText):no(x.status);x.onerror=x.ontimeout=no;x.send()})
function nparse(xml,name,w){let d=new DOMParser().parseFromString(xml.trim(),'text/xml');if(d.querySelector('parsererror'))return[]
return[...d.querySelectorAll('item')].slice(0,30).map(i=>{let g=k=>i.getElementsByTagName(k)[0]?.textContent||'',src=ntx(g('source')),t=ntx(g('title')),dt=new Date(g('pubDate'));if(src&&t.endsWith(' - '+src))t=t.slice(0,-src.length-3)
let r=name?ncut(ntx(g('description')),300):'';if(cn(r).startsWith(cn(t).slice(0,40)))r='';let all=t+' '+r;return{t,r,f:name||src||'Google Noticias',url:g('link').trim(),ts:+dt,w,all}}).filter(a=>a.t&&nurl(a.url)&&a.ts>Date.now()-9*864e5&&a.ts<Date.now()+864e5&&REL.test(a.all))}
const nloc=t=>{let d=new Date(t),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function nrank(raw){let seen=[],out=[];for(let a of raw.map(a=>{let cat=(KW.find(k=>k[1].test(a.t))||KW.find(k=>k[1].test(a.all))||['España y mercado'])[0],es_=/\b(de|la|el|en|los|para)\b/i.test(a.t);return{...a,cat,s:a.w+(es_?1.5:0)+(a.r?1.5:0)-(Date.now()-a.ts)/864e5*1.1+(REV.temas?.includes(cat)?3:0)+(cat==='O&M y averías'||cat==='Seguridad'||/sungrow/i.test(a.all)?1.5:0)}}).sort((a,b)=>b.s-a.s)){let w=new Set(cn(a.t).split(/[^a-z0-9]+/).filter(x=>x.length>3));if(seen.some(s=>{let n=0;w.forEach(x=>s.has(x)&&n++);return n>=Math.max(3,Math.min(w.size,s.size)*.55)}))continue
seen.push(w);out.push(a)}
let n={},top=[],rest=[];out.forEach(a=>{n[a.cat]=(n[a.cat]||0)+1;(n[a.cat]<=(REV.temas?.includes(a.cat)?5:3)?top:rest).push(a)});top=[...top,...rest].slice(0,14);let k=top.findIndex(a=>a.r);if(k>0)top.unshift(...top.splice(k,1))
return top.map(a=>({cat:a.cat,t:a.t,r:a.r,f:a.f,url:a.url,d:nloc(a.ts),les:(LK.find(l=>l[1].test(a.all))||[''])[0]}))}
const nsave=()=>{try{localStorage.setItem(RSSK,JSON.stringify({at:REV.at,eds:REV.eds.filter(e=>e.rss||e.cl).slice(0,7),temas:REV.temas,raw:REV.raw}))}catch{}}
/* ediciones resumidas por Claude, dejadas cada día en el repositorio público */
const NED='https://raw.githubusercontent.com/micastilloic-ops/om-academy/main/noticias/ultimas.json'
const nval=e=>e&&/^\d{4}-\d\d-\d\d$/.test(e.fecha)&&Array.isArray(e.items)&&e.items.some(a=>a&&a.t)
const njunta=l=>{let m=new Map();l.filter(nval).forEach(e=>{let g=x=>x.muestra?0:x.rss?1:2,o=m.get(e.fecha);if(!o||g(e)>g(o))m.set(e.fecha,e)});return[...m.values()].sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,8)}
/* una explicación del curso distinta cada día */
function ndia(f){let c=CIDX.filter(c=>c.e.t==='i'&&c.e.x&&c.e.x.length>60),n=Math.floor(new Date(f+'T12:00:00')/864e5),x=c[(n*37)%c.length];return{p:ntx(x.e.q),x:ntx(x.e.x),les:x.l.id,dia:1}}
function nedit(){let f=nloc(Date.now()),live=nrank(REV.raw||[]);REV.vivo=live;REV.eds=njunta([...(REV.eds||[]).filter(x=>!(x.rss&&x.fecha===f)),...(live.length?[{fecha:f,rss:1,items:live,pal:ndia(f)}]:[])]);REV.cur=0}
async function nrss(force){if(REV.load)return;if(!force&&REV.at&&Date.now()-REV.at<3*36e5&&nloc(REV.at)===nloc(Date.now()))return
REV.load=true;REV.err='';npaint();let bien=false;try{let l=JSON.parse(await nget(NED+'?t='+Math.floor(Date.now()/6e5)));if(Array.isArray(l)&&l.some(nval)){REV.eds=njunta([...l.map(e=>({...e,rss:0,cl:1})),...(REV.eds||[]).filter(e=>!e.muestra)]);bien=true}}catch{}
let got=await Promise.allSettled(FEEDS.map(([n,u,w])=>nget(u).then(x=>nparse(x,n,w)))),raw=got.flatMap(g=>g.status==='fulfilled'?g.value:[]);REV.load=false
if(raw.length>=3){REV.raw=raw.sort((a,b)=>b.ts-a.ts).slice(0,120);REV.at=Date.now();nedit();nsave()}else if(bien){REV.at=Date.now();REV.cur=0;nsave()}else REV.err=navigator.onLine===false?'Sin conexión. Ves la última edición guardada.':'Los medios no responden ahora. Ves la última edición guardada.'
REV.st=REV.eds?.length?'ok':'sin';npaint();nhome()}
function nlocal(){REV.dueno=true;REV.temas=[];try{let s=JSON.parse(localStorage.getItem(RSSK)||'null');if(s){REV.at=s.at||0;REV.eds=(s.eds||[]).filter(e=>/^\d{4}-\d\d-\d\d$/.test(e?.fecha));REV.temas=(s.temas||[]).filter(t=>TEMAS.includes(t));REV.raw=s.raw||[];REV.vivo=REV.raw.length?nrank(REV.raw):[]}}catch{}
if(window.ED0){REV.eds=njunta([...(REV.eds||[]),{...window.ED0,muestra:1}])}if(REV.eds?.length)REV.st='ok';npaint();nhome();nrss()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)nrss()});addEventListener('online',()=>nrss())}
/* titular del día en la portada */
function nhome(){let b=document.querySelector('.fincurso');if(!b||!REV.eds?.length)return;document.querySelector('.nhome')?.remove();let e=REV.eds[0],a=e.items?.[0];if(!a)return
b.insertAdjacentHTML('beforebegin',`<a class="nhome" href="#noticias">${nart(a.cat,99)}<span><small>La revista, ${nday(e.fecha,{day:'numeric',month:'long'})}</small><b>${nx_(a.t)}</b></span></a>`)}
{const lh=learnHome;learnHome=()=>{lh();nhome()};home=()=>{learnHome()};const before=navigate;navigate=()=>{location.hash==='#noticias'?news():before()}}
const newsHome=()=>{setRoute('noticias');news()}
setTimeout(()=>{if(!REV.boot)nboot()})
