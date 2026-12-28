'use strict';
/* v21 · El progreso no se pierde: copia en la cuenta (versión web), código para pasarlo de un sitio a otro y aviso de dónde está guardado.
   Regla: al juntar dos copias solo se suma. Una lección hecha en cualquiera de ellas queda hecha. */
const Progreso=(()=>{
const NK='omNube',VIVO={omA9:()=>A,omM8:()=>M,omP9:()=>P,omE10:()=>E,omD3:()=>D3,omV7:()=>v7,omVega:()=>VG,omCur:()=>CUR,encinas3:()=>learn,omStudies:()=>state}
const vale=k=>k in VIVO||/^lab(Draft_)?[A-Z]$/.test(k),obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},copia=x=>JSON.parse(JSON.stringify(x))
/* n = copia más reciente, v = la otra */
function une(n,v,k=''){if(n==null)return v;if(v==null)return n
if(k==='due'||k==='weak'||k==='casco'||k==='gaf'||k==='last'||k==='ult')return n
if(typeof n==='number'&&typeof v==='number')return Math.max(n,v)
if(typeof n==='boolean'&&typeof v==='boolean')return n||v
if(Array.isArray(n)&&Array.isArray(v))return [...n,...v].every(x=>typeof x!=='object')?[...new Set([...v,...n])]:n.length>=v.length?n:v
if(obj(n)&&obj(v)){let o={...v,...n};for(let c in n)if(c in v)o[c]=k==='srs'?n[c]:k==='l'?(n[c].t>=v[c].t?n[c]:v[c]):une(n[c],v[c],c);return o}
return n}
function uneClave(k,n,v){let o=une(n,v)
if(k==='omVega'&&n&&v&&n.dia!==v.dia){let r=n.dia>v.dia?n:v;for(let c of['dia','c','hechos'])o[c]=r[c]}
if(k==='omStudies'&&n&&v)o.miss=n.miss
if(k==='omA9'&&n&&v&&obj(o.done)&&Array.isArray(o.days))o.days=[...o.days].sort()
return o}
function foto(){let o={};for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(vale(k))o[k]=localStorage.getItem(k)}return o}
const lista=s=>JSON.stringify(Object.keys(s).sort().map(k=>[k,s[k]]))
function sumaFotos(n,v){let o={};for(let k of new Set([...Object.keys(n),...Object.keys(v)])){if(!vale(k))continue
let a=n[k],b=v[k];if(a==null||b==null){o[k]=a??b;continue}
if(k in VIVO){let x=null,y=null;try{x=JSON.parse(a)}catch{}try{y=JSON.parse(b)}catch{}x=obj(x)?x:null;y=obj(y)?y:null;if(x||y)o[k]=JSON.stringify(uneClave(k,x,y))}
else o[k]=/^lab[A-Z]$/.test(k)&&b.includes('Resuelto')&&!a.includes('Resuelto')?b:a}return o}
/* escribe en el dispositivo y en los objetos que ya usa la página */
function aplica(s){let cambia=false;for(let k in s){if(!vale(k)||typeof s[k]!=='string'||localStorage.getItem(k)===s[k])continue
if(k in VIVO){let x=null;try{x=JSON.parse(s[k])}catch{}if(!obj(x))continue;Object.assign(VIVO[k](),x)}
try{localStorage.setItem(k,s[k])}catch{}cambia=true}return cambia}
const hechas=()=>LES.filter(l=>A.done[l.id]).length
function repinta(){let h=location.hash.slice(1);if(document.documentElement.classList.contains('enfoque')||document.documentElement.classList.contains('sol-open'))return;if(h===''||h==='vega'||h==='progreso'){let y=scrollY;h==='progreso'?review():navigate();scrollTo(0,y)}}
/* ---- copia en la cuenta ---- */
let doc=null,estado=location.protocol==='file:'?'app':'mira',subida='',cola=false,t=0,nuevo=!lee(NK),fallos=0,cuando=0
const APPL=location.protocol==='file:'
const texto=()=>({app:'Guardado en este móvil. Se conserva al actualizar la app, pero se borra si la desinstalas: guarda antes el código.',mira:'Buscando tu copia…',ok:'Guardado en tu cuenta'+(cuando?' a las '+new Date(cuando).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):'')+'. Se recupera en cualquier dispositivo donde abras este curso con tu cuenta.',local:'Guardado solo en este navegador: ahora no se puede hacer la copia en tu cuenta. Guarda el código para no perderlo.'})[estado]
const pon=e=>{estado=e;let x=document.querySelector('#prog-est');if(x)x.textContent=texto();let f=document.querySelector('footer');if(f)f.textContent=f.textContent.replace(/El progreso se guarda.*$/,e==='ok'?'El progreso se guarda en tu cuenta.':APPL?'El progreso se guarda en este móvil.':'El progreso se guarda en este navegador.')}
const plazo=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('plazo')),ms))])
async function sincroniza(){if(!doc)return;if(cola==='va'){cola='otra';return}cola='va'
try{let s=await plazo(doc.get(),15000);if(s.metadata?.fromCache)throw Error('sin respuesta')
let r=s.exists?s.data():null,mio=foto(),suyo=r&&obj(r.k)?r.k:{},mt=nuevo?0:(lee(NK)?.t||0),reciente=mt>=(r?.t||0),junto=reciente?sumaFotos(mio,suyo):sumaFotos(suyo,mio)
let ahora=foto();if(lista(ahora)!==lista(mio))junto=sumaFotos(ahora,junto)
let antes=hechas(),c=aplica(junto);if(lista(junto)!==lista(suyo)){let T=Date.now();await plazo(doc.set({v:1,t:T,k:copia(junto)}),15000);localStorage.setItem(NK,JSON.stringify({t:T}))}else localStorage.setItem(NK,JSON.stringify({t:r?.t||0}))
nuevo=false;fallos=0;subida=lista(junto);cuando=Date.now();pon('ok');if(c&&(hechas()!==antes||nuevo_pintar))repinta();nuevo_pintar=false}
catch{fallos++;pon('local');if(fallos<6)setTimeout(sincroniza,Math.min(6e4,4000*2**fallos))}
let otra=cola==='otra';cola=false;if(otra)avisa()}
let nuevo_pintar=true
function avisa(){if(!doc)return;clearTimeout(t);t=setTimeout(()=>{if(lista(foto())!==subida)sincroniza()},2500)}
{const g=store;store=(k,v)=>{g(k,v);if(vale(k)){if(!nuevo)try{localStorage.setItem(NK,JSON.stringify({t:Date.now()}))}catch{}avisa()}}}
addEventListener('visibilitychange',()=>{if(!doc)return;clearTimeout(t);if(document.hidden){if(lista(foto())!==subida)sincroniza()}else sincroniza()});addEventListener('online',()=>{fallos=0;sincroniza()})
async function arranca(){if(APPL||!window.claude?.use){if(!APPL)pon('local');return}
try{let[db,u]=await Promise.all([claude.use('db'),claude.use('user')]),id=db&&u?await u.id():null;if(!id){pon('local');return}
doc=db.collection('data/users/'+id).doc('progreso');await sincroniza()}catch{pon('local')}}
/* ---- código para llevarlo de la app a la web, o a otro móvil ---- */
const b64=s=>{let b=new TextEncoder().encode(s),r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(r)}
const db64=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))
const codigo=()=>'OMA1.'+b64(JSON.stringify(foto()))
function recupera(c){c=c.replace(/\s/g,'');if(!c.startsWith('OMA1.'))throw Error('formato');let s=JSON.parse(db64(c.slice(5)));if(!obj(s)||!Object.keys(s).some(vale))throw Error('formato')
let limpio={};for(let k in s)if(vale(k)&&typeof s[k]==='string'&&s[k].length<4e5)limpio[k]=s[k]
if(limpio.omA9){let a=JSON.parse(limpio.omA9);if(!obj(a?.done)||!Array.isArray(a.days)||!Number.isFinite(a.xp))throw Error('formato')}
let antes=hechas();aplica(sumaFotos(foto(),limpio));avisa();return hechas()-antes}
{const rv=review;review=()=>{rv();let c=document.createElement('article');c.className='pcopia';c.innerHTML=`<h3>Tu progreso está a salvo</h3><p id="prog-est" role="status"></p><details><summary>Pasarlo a otro dispositivo</summary><p>Copia el código aquí y pégalo en el otro sitio (la app o la web). Se suma a lo que haya: no borra nada.</p><button class="go" id="pcop">Copiar mi código</button><label for="pcod">Código</label><textarea id="pcod" rows="3" autocomplete="off" spellcheck="false" placeholder="Pega aquí el código del otro dispositivo"></textarea><button id="prec">Recuperar progreso</button><p class="note" id="pmsg" role="status"></p></details>`
let h=app.firstElementChild.querySelector('h1');h?h.after(c):app.firstElementChild.prepend(c);pon(estado);if(estado==='local')c.querySelector('h3').textContent='Tu progreso'
let m=c.querySelector('#pmsg'),a=c.querySelector('#pcod');c.querySelector('#pcop').onclick=async()=>{let x=codigo();try{await navigator.clipboard.writeText(x);m.textContent='Código copiado.'}catch{a.value=x;a.focus();a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}m.textContent=ok?'Código copiado.':'Está seleccionado: cópialo a mano.'}}
c.querySelector('#prec').onclick=()=>{try{let n=recupera(a.value);review();document.querySelector('.pcopia details').open=true;document.querySelector('#pmsg').textContent=n?(n===1?'Recuperada 1 lección.':'Recuperadas '+n+' lecciones.'):'Hecho. Ya tenías todas esas lecciones.'}catch{m.textContent='Ese código no es válido o está incompleto. No se ha cambiado nada.'}}}}
if(location.hash==='#progreso')review()
arranca()
return{une,uneClave,sumaFotos,foto,codigo,recupera,sincroniza,get estado(){return estado}}})()
