'use strict';
/* v16 · Actualización de contenidos en la app instalada. Solo actúa dentro del APK (window.NATIVO). Acepta paquetes firmados y con versión superior */
{const REPO='https://raw.githubusercontent.com/micastilloic-ops/om-academy/main/',CLAVE='__CLAVE__',K='omPaq',H1=36e5
const NOVEDAD='Todo está más ordenado. En «Aprende» tienes cada equipo con sus piezas y lo que hace cada una. «Practica» reúne turnos, misiones y laboratorio. «Averías» es la ayuda para una avería real, con el buscador de códigos. Y en cada pantalla tienes arriba un enlace para volver.'
const V=()=>window.OMV||0
/* SHA-256 y comprobación RSA PKCS#1 v1.5 sin depender del navegador */
const sha256=m=>{let P=[],h=[],k=[],n=2,fr=x=>((x-Math.floor(x))*4294967296)|0;while(P.length<64){if(P.every(p=>n%p)){if(P.length<8)h.push(fr(Math.sqrt(n)));k.push(fr(Math.cbrt(n)));P.push(n)}n++}
let l=m.length,N=((l+72)>>6)<<6,b=new Uint8Array(N),d=new DataView(b.buffer),w=new Int32Array(64);b.set(m);b[l]=128;d.setUint32(N-8,Math.floor(l/536870912));d.setUint32(N-4,(l*8)>>>0);let r=(x,c)=>x>>>c|x<<32-c
for(let o=0;o<N;o+=64){for(let i=0;i<16;i++)w[i]=d.getInt32(o+i*4);for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=w[i-16]+(r(x,7)^r(x,18)^x>>>3)+w[i-7]+(r(y,17)^r(y,19)^y>>>10)|0}
let[a,B,c,D,e,f,g,q]=h;for(let i=0;i<64;i++){let t=q+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+k[i]+w[i]|0,u=(r(a,2)^r(a,13)^r(a,22))+(a&B^a&c^B&c)|0;q=g;g=f;f=e;e=D+t|0;D=c;c=B;B=a;a=t+u|0}
[a,B,c,D,e,f,g,q].forEach((x,i)=>h[i]=h[i]+x|0)}return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const u8=s=>new TextEncoder().encode(s)
const firmaOk=(msg,sig,n=CLAVE)=>{if(!/^[0-9a-f]{512}$/.test(sig)||!/^[0-9a-f]{512}$/.test(n))return false;let N=BigInt('0x'+n),s=BigInt('0x'+sig);if(s>=N)return false;let r=s;for(let i=0;i<16;i++)r=r*r%N;r=r*s%N
return r.toString(16).padStart(512,'0')==='0001'+'f'.repeat(404)+'003031300d060960864801650304020105000420'+sha256(u8(msg))}
const pide=u=>new Promise((ok,no)=>{let x=new XMLHttpRequest();x.open('GET',u+'?t='+Math.floor(Date.now()/6e4));x.timeout=60000;x.onload=()=>x.status===200?ok(x.responseText):no(Error(x.status));x.onerror=x.ontimeout=()=>no(Error('red'));x.send()})
const lee=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},pon=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const texto=(i,v,sha)=>`om-academy|${v}|${i}|${sha}`
async function busca(){let i=JSON.parse(await pide(REPO+'app/version.json')),malas=lee('omPaqMalas')||[]
pon('omPaqVisto',Date.now());if(!Number.isInteger(i.v)||i.v<=V()||malas.includes(i.v))return{v:V(),nueva:false}
if(!/^[0-9a-f]{64}$/.test(i.sha)||!firmaOk(texto(i.nativo,i.v,i.sha),i.firma))throw Error('firma')
if(i.nativo>window.NATIVO)return{v:i.v,nueva:false,apk:true}
let p=await pide(REPO+'app/paquete.json');if(sha256(u8(p))!==i.sha)throw Error('contenido')
let d=JSON.parse(p);if(d.v!==i.v||typeof d.pag?.['index.html']!=='string')throw Error('formato')
try{localStorage.setItem(K,p)}catch{throw Error('espacio')}pon('omPaqIntento',0);return{v:i.v,nueva:true,notas:i.notas||''}}
window.OMact={V,busca,firmaOk,sha256,texto}
if(window.NATIVO&&document.querySelector('#app')){let lista=null,t0=Date.now(),corre=false,estado='',root=document.documentElement
const libre=()=>!root.classList.contains('enfoque')&&!root.classList.contains('sol-open')&&!/^#(inc-|g-|prueba|practica|eq-|v3-|planta3d|dron3d|reto|vega|m-|buscar)/.test(location.hash)
const aplica=()=>location.reload()
const aviso=()=>{if(document.querySelector('.actu'))return;let a=document.createElement('div');a.className='actu';a.setAttribute('role','status');let p=document.createElement('p'),b=document.createElement('button');p.textContent='Hay contenido nuevo listo.';b.textContent='Aplicar';b.onclick=aplica;a.append(p,b);document.body.append(a);setTimeout(()=>a.remove(),12000)}
const pinta=()=>{let e=document.querySelector('#verapp');if(e)e.textContent=estado}
async function mira(f){if(corre)return;if(lista){if(f)aplica();return}if(!f&&Date.now()-(lee('omPaqVisto')||0)<H1){return}
corre=true;estado='Buscando…';pinta();try{let r=await busca();if(r.apk)estado='Hay una app nueva que se instala a mano. Pídesela a Claude o descárgala del repositorio.';else if(r.nueva){lista=r;estado='Versión '+r.v+' descargada. Se aplica al volver a abrir.';if(f||(Date.now()-t0<12000&&libre()))aplica();else aviso()}else estado='Tienes la última versión.'}
catch(e){estado={firma:'La descarga no es auténtica y se ha descartado.',contenido:'La descarga llegó incompleta. Se intentará más tarde.',espacio:'No hay espacio en el móvil para la actualización.'}[e.message]||'No se ha podido comprobar. Se intentará más tarde.'}corre=false;pinta()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(lista&&libre())aplica();else mira()});addEventListener('online',()=>mira())
{const rv=review;review=()=>{rv();app.firstElementChild.insertAdjacentHTML('beforeend',`<article class="veract"><h3>La app</h3><p>Versión ${V()}. Se actualiza sola al abrirla con internet.</p>${V()>16?`<p><b>Novedades.</b> ${NOVEDAD}</p>`:''}<p class="note" id="verapp" role="status">${estado}</p><button id="vact">Buscar actualización</button></article>`);document.querySelector('#vact').onclick=()=>mira(true)}}
if(location.hash==='#progreso')review()
/* arranque correcto: la portada tiene contenido y no hubo fallo grave */
setTimeout(()=>{if(document.querySelector('#app')?.children.length)pon('omPaqIntento',0)},700)
setTimeout(()=>mira(),1200)}}
