'use strict';
/* v11 · Herramientas del curso: dibujos y tarjetas. X = explicación (o.ej ejemplo resuelto, o.ojo error típico) · S = gráfico que se mueve · NG = cálculo con datos nuevos cada vez */
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const X=(pic,q,x,o={})=>({t:'i',pic,q,x,...o})
const S=(q,ctl,draw,goal,ok,x)=>({t:'s',q,ctl,draw,goal,ok,x})
const NG=(key,gen)=>({t:'n',q:key,gen})
const rnd=(a,b,s=1)=>a+s*Math.floor(Math.random()*((b-a)/s+1))
const r2=v=>Math.round(v*100)/100
/* diagramas HTML: se adaptan solos al ancho */
const fl=(...a)=>`<div class="pic fx">${a.map(t=>`<span>${t}</span>`).join('<i></i>')}</div>`
const fo=(f,...l)=>`<div class="pic fo"><b>${f}</b>${l.length?`<ul>${l.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}</div>`
const br=(...r)=>{let m=Math.max(...r.map(a=>a[1]));return`<div class="pic br">${r.map(([t,v,s,c])=>`<p><span>${t}</span><b>${s}</b></p><i><u class="${c||''}" style="width:${Math.max(1.5,100*v/m)}%"></u></i>`).join('')}</div>`}
const tb=(h,...r)=>`<div class="pic tb"><table><thead><tr>${h.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${r.map(a=>`<tr>${a.map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const ca=(...a)=>`<div class="pic ca">${a.map(([t,x])=>`<div><b>${t}</b><p>${x}</p></div>`).join('')}</div>`
const ly=(...a)=>`<div class="pic ly">${a.map(([t,c])=>`<div style="background:${c}">${t}</div>`).join('')}</div>`
/* gráfica: x,y rangos · f curvas · pt puntos · v verticales · t textos */
const gr=o=>{let {x=[0,1],y=[0,1],f=[],pt=[],v=[],h=[],t=[],xl='',yl='',fill}=o,X_=a=>30+(a-x[0])/(x[1]-x[0])*258,Y_=b=>124-(b-y[0])/(y[1]-y[0])*106,c=['pha','phb','phc'],z=y[0]<0?Y_(0):124
let p=(fn,lo=x[0],hi=x[1])=>{let d='',pen=0;for(let i=0;i<=150;i++){let a=lo+(hi-lo)*i/150,b=fn(a);if(!Number.isFinite(b)||b>y[1]*1.02||b<y[0]-Math.abs(y[0])*.02-1e-9){pen=0;continue}d+=(pen?'L':'M')+X_(a).toFixed(1)+' '+Y_(b).toFixed(1);pen=1}return d}
return g(`<path d="M30 14V124M30 ${z}H292" class="wire"/>`+(fill?`<path class="fill" d="${p(fill[0],fill[1],fill[2])}L${X_(fill[2])} ${z}L${X_(fill[1])} ${z}z"/>`:'')+h.map(a=>`<path d="M30 ${Y_(a)}H290" class="axis"/>`).join('')+v.map(a=>`<path d="M${X_(a)} 14V124" class="probe"/>`).join('')+f.map((k,i)=>L(p(k),c[i%3])).join('')+pt.map(([a,b])=>`<circle cx="${X_(a)}" cy="${Y_(b)}" r="6" class="sun"/>`).join('')+t.map(([a,b,s,k])=>T(clamp(X_(a),30,270),Y_(b),s,k||'sm')).join('')+T(268,142,xl,'xs')+`<text x="34" y="12" class="xs">${yl}</text>`,'Gráfica: '+yl+' frente a '+xl,150)}
const zig='l5-9 10 18 10-18 10 18 5-9'
/* resistencias en serie o paralelo con sus textos */
const ser=(v,...r)=>{let n=r.length,w=190/n;return g(bx(6,55,56,v)+`<path class="wire" d="M34 55V24H${60}M34 95V128H282V24"/>`+r.map((t,i)=>{let x=62+i*w+(w-40)/2;return`<path class="wire" d="M${62+i*w} 24H${x}M${x+40} 24H${62+(i+1)*w}"/><path class="pha" d="M${x} 24${zig}"/>`+T(x+20,52,t,'sm')}).join('')+`<path class="wire" d="M252 24H282M60 24h2"/>`,'Circuito en serie')}
const par=(v,...r)=>{let n=r.length;return g(bx(6,55,56,v)+`<path class="wire" d="M34 55V20H${90+(n-1)*70}M34 95V130H${90+(n-1)*70}"/>`+r.map((t,i)=>`<path class="wire" d="M${90+i*70} 20V48M${90+i*70} 88V130"/><path class="pha" d="M${90+i*70} 48l-9 5 18 10-18 10 18 10-9 5"/>`+T(118+i*70,74,t,'sm')).join(''),'Circuito en paralelo')}
/* triángulo de potencias y fasores */
const tri=(P,Q,tP='P',tQ='Q',tS='S')=>{let k=Math.min(190/P,95/Math.max(Q,1)),w=P*k,h=Q*k;return g(`<path d="M40 125H${40+w}V${125-h}z" class="fill"/><path d="M40 125H${40+w}" class="pha"/><path d="M${40+w} 125V${125-h}" class="phb"/><path d="M40 125L${40+w} ${125-h}" class="phc"/>`+T(40+w/2,143,tP,'sm')+(w>150?`<text x="292" y="${Math.max(12,116-h)}" text-anchor="end" class="sm">${tQ}</text>`:`<text x="${46+w}" y="${128-h/2}" class="sm">${tQ}</text>`)+`<text x="${36+w/2}" y="${118-h/2}" text-anchor="end" class="sm">${tS}</text>`,'Triángulo de potencias')}
const fas=(...a)=>g(`<circle cx="150" cy="75" r="60" class="axis"/>`+a.map(([d,l,t],i)=>{let x=150+60*l*Math.cos(d*rad),y=75-60*l*Math.sin(d*rad);return L(`M150 75L${x} ${y}`,['pha','phb','phc'][i%3])+`<circle cx="${x}" cy="${y}" r="4" class="dot"/>`+T(clamp(x+(x>=150?24:-24),30,270),clamp(y+4,14,145),t,'sm')}).join(''),'Diagrama de fasores')
const sinp=(A,f,ph=0,n=1)=>'M'+Array.from({length:131},(_,i)=>(20+i*2)+' '+(75-A*Math.sin(i/130*2*Math.PI*f*n-ph*rad)).toFixed(1)).join('L')
const on=(...c)=>g(L('M20 75H285','axis')+c.map(([A,f,ph],i)=>L(sinp(A,f,ph),['pha','phb','phc'][i%3])).join(''),'Ondas')
/* curva I-V: g irradiancia 0-1, tc temperatura, s fracción sombreada */
const iv=(G,tc=25,sh=0,mark=1)=>{let voc=50*(1-.0027*(tc-25)),isc=14*G,I=v=>{let k=v/voc;if(sh){let v1=voc*(1-1/3);if(v<v1*.985)return isc*(1-Math.pow(v/v1,14));return Math.max(0,isc*(1-sh)*(1-Math.pow(k,14)))}return isc*(1-Math.pow(k,14))},J=v=>sh?Math.max(I(v),isc*(1-sh)*(1-Math.pow(v/voc,14))):I(v),m=[0,0];for(let v=0;v<=voc;v+=.2)if(v*J(v)>m[0]*m[1])m=[v,J(v)]
return gr({x:[0,60],y:[0,16],f:[v=>v<=voc?J(v):NaN,v=>v<=voc?v*J(v)/45:NaN],pt:mark?[m]:[],xl:'V',yl:'A (naranja) · W (azul)',t:mark?[[m[0]-15,Math.max(m[1]-3,1.2),r2(m[0]*m[1]).toFixed(0)+' W','big']]:[]})}
const tut=(...a)=>'<ol class="ej">'+a.map(t=>'<li>'+t+'</li>').join('')+'</ol>'
