'use strict';
/* v15 · Comportamiento de app: modo concentrado en las lecciones, vibración, teclado numérico y vuelta al punto de lectura */
{const root=document.documentElement,buzz=p=>{try{navigator.vibrate?.(p)}catch{}}
const sync=()=>{let on=!!document.querySelector('#app .play,#app .win');root.classList.toggle('enfoque',on)
let n=document.querySelector('#num');if(n){let q=(document.querySelector('#pq')?.textContent||'')+(window.curEx?.q||''),neg=/signo/i.test(q)||(window.curEx?.a<0);n.inputMode=neg?'text':'decimal';n.setAttribute('enterkeyhint','done')}}
new MutationObserver(sync).observe(document.querySelector('#app'),{childList:true,subtree:true});sync()
addEventListener('om-answer',e=>buzz(e.detail.ok?18:[35,60,35]))
/* recuerda por dónde ibas en la portada, los apuntes y el temario */
const pos=new Map();let last=location.hash,t;addEventListener('scroll',()=>{clearTimeout(t);let h=location.hash;t=setTimeout(()=>{if(h===location.hash)pos.set(h,scrollY)},90)},{passive:true})
addEventListener('popstate',()=>{let h=location.hash;if(pos.get(h)>0)setTimeout(()=>scrollTo(0,pos.get(h)),30)})
/* deslizar hacia abajo cierra el chat de Sol */
let p=document.querySelector('.sol-head'),y0=null;if(p){p.addEventListener('touchstart',e=>y0=e.touches[0].clientY,{passive:true});p.addEventListener('touchend',e=>{if(y0!==null&&e.changedTouches[0].clientY-y0>60)document.querySelector('.sol-x').click();y0=null},{passive:true})}}
