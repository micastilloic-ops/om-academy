"""Cumple los objetivos de los 8 equipos tocando la interfaz y audita el contraste de todas las pantallas."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8772/';R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
CON="""()=>{const lum=c=>{let a=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]},P=s=>{let m=s.match(/[\\d.]+/g).map(Number);return s.startsWith('color(')?[m[0]*255,m[1]*255,m[2]*255,m[3]??1]:[m[0],m[1],m[2],m[3]??1]};let out=[];
document.querySelectorAll('header *,main *').forEach(e=>{if(e.closest('svg,.cover,.hero')||!e.getClientRects().length)return;let t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');if(!t)return;let st=getComputedStyle(e),f=P(st.color),b=e,layers=[];while(b){let s=getComputedStyle(b);if(s.backgroundImage!=='none')return;let c=P(s.backgroundColor);if(c[3]>0)layers.push(c);if(c[3]===1)break;b=b.parentElement}let bg=[10,22,51];layers.reverse().forEach(c=>bg=bg.map((v,i)=>v*(1-c[3])+c[i]*c[3]));let a=lum(f),d=lum(bg),r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05),big=parseFloat(st.fontSize)>=24||parseFloat(st.fontSize)>=18.6&&+st.fontWeight>=700;if(r<(big?3:4.5))out.push(t.slice(0,30)+' '+r.toFixed(1)+' '+st.color+' '+bg.map(Math.round))});return [...new Set(out)].slice(0,4)}"""
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;print('---',w)
        await pg.goto(U+'index.html')
        async def go(r): await ev(f"location.hash='{r}'");await pg.wait_for_timeout(70)
        async def sel(k,v): await pg.locator(f'#ctl [data-k="{k}"][data-v="{v}"]').dispatch_event('click')
        async def sl(k,v): await ev(f"(()=>{{let e=document.querySelector('#c-{k}');e.value={v};e.dispatchEvent(new Event('input'))}})()")
        async def tap(a): await pg.locator(f'#scene [data-act="{a}"]').dispatch_event('click')
        async def wait(js,t=15000):
            try: await pg.wait_for_function(js,timeout=t)
            except Exception: pass
        async def done(k,n):
            await pg.wait_for_timeout(150);g=await ev(f"E.done['{k}']||[]");ok(f'{k}: {n} objetivos',len(g)==n,g);ok(f'{k}: sin desbordamiento',await ev('document.documentElement.scrollWidth')<=w)
        await go('eq-multimetro');await sel('fn','ac');await sel('fn','ohm');ok('Ω con tensión avisa','ERROR' in await pg.text_content('#say'));await sel('fn','dc');await sel('sc','string');ok('string 1.120 V','1.120' in await pg.text_content('#say'));await tap('−');await tap('+');ok('polaridad invertida','−1.120' in await pg.text_content('#say'))
        await sel('sc','fus');await sel('fn','ohm');await sel('tip','r');await tap('C');await tap('D');await done('multimetro',4)
        await go('eq-termografia');await sl('g',300);await sl('g',900);f=await ev('eqState.f')
        for i,t in enumerate(f):
            if t in('cell','third','mod'): await tap(i);await pg.locator(f'[data-cl="{t}"]').dispatch_event('click')
        await done('termografia',4)
        await go('eq-inversor');await sel('dc',1);await wait("eqState.p>200");ok('inversor en red','En red' in await pg.text_content('#say'));await sl('sp',200);await wait("Math.abs(eqState.p-200)<3&&eqState.st==='Limitado por consigna'");await pg.wait_for_timeout(150);await sl('sp',350);await sl('sun',1000);await sl('amb',55);await wait("eqState.st==='Limitado por temperatura'");await pg.wait_for_timeout(150)
        await sel('ac',0);await pg.wait_for_timeout(250);await sl('riso',60);await sel('ac',1);await pg.wait_for_timeout(250);await done('inversor',5)
        await go('eq-celda');await tap('s');ok('enclavamiento','no corta corriente' in await pg.text_content('#say'));await tap('q');await tap('s');await tap('v');ok('detecta retorno','lado de 800 V' in await pg.text_content('#say'));await tap('t');ok('tierra sin verificar bloqueada',not await ev('eqState.t'));await sel('bt',0);await tap('v');await tap('t');await tap('q');ok('no cierra con tierra',not await ev('eqState.q'));await tap('t');await tap('s');await tap('q');await done('celda',4)
        await go('eq-rele');await sl('f',200);await pg.locator('#extra button').dispatch_event('click');await wait('eqState.res',9000);await pg.wait_for_timeout(150);await sl('is',250);await sl('k',.2);await sl('f',1000);await pg.locator('#extra button').dispatch_event('click');await wait('eqState.res',4000);await pg.wait_for_timeout(150);await sl('f',4500);await pg.locator('#extra button').dispatch_event('click');await wait('eqState.res',4000);await done('rele',3)
        t=await ev("EQ.find(e=>e.id==='rele').T(1000,100,.1)");ok('curva IEC normal inversa',abs(t-.2971)<.001,t)
        await go('eq-trafo');await sl('x',33);await sl('x',0);await sl('amb',45);await sel('fan',0);await sl('x',95);await sel('fan',1);await sl('amb',40);await sl('x',92);await done('trafo',4)
        await go('eq-bateria');await sl('p',2500);await wait('eqState.T>28.2',9000);await pg.wait_for_timeout(150);await ev('eqState.soc=24');await sel('im',1);await wait("eqState.stop==='baja'");await pg.wait_for_timeout(150);await ev('eqState.soc=96');await sel('im',0);await sl('p',-2500);await wait("eqState.stop==='alta'");await pg.wait_for_timeout(150);await ev('eqState.soc=95');await sl('p',2500);await sel('cool',0);await wait("eqState.stop==='temp'",20000);await done('bateria',4)
        v=await ev("(()=>{let e=EQ.find(e=>e.id==='bateria');return [416*12*3.2*314/1000, e.v({p:0,stop:''},0)*416, e.v({p:0,stop:''},100)*416]})()");ok('batería dentro de la hoja de datos',abs(v[0]-5015)<2 and v[1]>=1120 and v[2]<=1497.6,v)
        await go('eq-seguidor');await sl('a',-30);await sl('h',7);await sl('a',-55);await sel('m','auto');ok('sin sombra en automático',await ev("EQ.find(e=>e.id==='seguidor').calc(eqState).sh===0"));await sl('wind',70);await sel('m','stow');await done('seguidor',4)
        await pg.locator('#eqq button[data-ok="1"]').dispatch_event('click');ok('pregunta final responde','Correcto' in await pg.text_content('#eqq .fb'))
        miss=[]
        for e in ['multimetro','termografia','celda']:
            await go('eq-'+e);await ev('window.scrollTo(0,0)');miss+=await ev("[...document.querySelectorAll('#scene .hit')].filter(h=>{let b=h.getBoundingClientRect(),t=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !h.contains(t)}).map(h=>h.getAttribute('aria-label'))")
        ok('las zonas del dibujo responden al dedo',not miss,miss)
        # repaso del día
        await ev("A.done['0.0']={};A.weak=[LES[0].ex[1].key];saveA()");await go('');await go('practica');ok('repaso del día abre',await pg.locator('.play').count());await go('')
        await pg.reload();ok('objetivos persisten',await ev("eqDone('celda')")==4)
        # navegación
        for i,t in enumerate(['','practicar','guias','noticias','progreso']):
            if not await pg.locator(f'header nav button >> nth={i}').is_visible(): continue
            await pg.click(f'header nav button >> nth={i}');await pg.wait_for_timeout(60)
            ok(f'nav {i}',await ev('location.hash.slice(1)')==t and await ev("[...document.querySelectorAll('header nav button')].findIndex(b=>b.classList.contains('on'))")==i,await ev('location.hash'))
        # contraste y objetivos táctiles en todas las pantallas
        ids=await ev('LES.map(l=>"l-"+l.id).concat(INC.map(c=>"inc-"+c.id),["temario"],UNITS.map(u=>"apuntes-"+u.i),EQ.map(e=>"eq-"+e.id),MISSIONS.map(m=>"m-"+m.id))');bad={};small={}
        for r in ['','practicar','guias','alarmas','vega','buscar','formulas','planta','planta3d','dron3d','v3-inversor','v3-bateria','equipos','misiones','biblioteca','laboratorio','progreso','casos','caso3','final','seguridad','esquemas','strings','faltas','sg350','registros','glosario','campo','metodo','mapa','inicio','mt','disparo','protecciones','humedad','salida','modulo3','leccion4','sim0','sim1','sim4','paso0','paso6','paso12','paso18']+ids:
            await go(r);c=await ev(CON)
            if c: bad[r]=c
            k=await ev("[...document.querySelectorAll('main button,main a.jump,main a.go')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).map(e=>e.textContent.slice(0,20))")
            if k: small[r]=k[:2]
        ok('contraste AA en todas las pantallas',not bad,bad);ok('botones de 44 px',not small,small)
        # paso al laboratorio
        await go('laboratorio');await pg.click('text=Potencia irregular');await pg.wait_for_url('**/lab.html**');ok('abre el caso C del laboratorio',await pg.input_value('#caseSelect')=='C')
        c=await ev(CON.replace("header *,main *","body *"));ok('contraste laboratorio',not c,c)
        ok('sin errores',not errs,errs[:3]);await b.close()
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8772','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in ([(360,780)] if '--rapido' in sys.argv else [(360,780),(390,844),(1280,850)]): await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
