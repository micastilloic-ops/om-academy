"""Orden de la plataforma: menú, enlace para volver, unidades plegables y que no quede ninguna pantalla sin entrada."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
B=pathlib.Path(__file__).resolve().parents[1];U='http://127.0.0.1:8791/index.html';bad=[];ok=0
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t)
HIJAS={'planta':(1,'practicar'),'equipos':(0,''),'misiones':(1,'practicar'),'laboratorio':(1,'practicar'),'casos':(1,'practicar'),'biblioteca':(1,'practicar'),'campo':(1,'practicar'),'final':(1,'practicar'),'planta3d':(1,'practicar'),'dron3d':(1,'practicar'),'m-medir':(1,'misiones'),'metodo':(1,'misiones'),'e-rele':(0,'equipos'),'eq-rele':(0,'e-rele'),'v3-inversor':(0,'e-inversor'),'v3-modulo':(0,'e-modulo'),'eq-termografia':(0,'e-termografia'),'inv-dentro':(0,'e-inversor'),'sim2':(0,'equipos'),'strings':(0,'equipos'),'caso3':(1,'casos'),'modulo2':(1,'biblioteca'),'leccion4':(1,'biblioteca'),'paso3':(1,'biblioteca'),'inicio':(1,'biblioteca'),'alarmas':(2,'guias'),'a-39':(2,'alarmas'),'traslado':(3,'progreso'),'vega':(0,''),'buscar':(0,''),'formulas':(0,''),'glosario':(0,''),'temario':(0,''),'apuntes-3':(0,'')}
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8791','--bind','127.0.0.1','-d',str(B/'dist')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch()
            for w in (360,1280):
                x=await b.new_context(viewport={'width':w,'height':800});await x.route('https://**',lambda r:r.abort());pg=await x.new_page();er=[];pg.on('pageerror',lambda e:er.append(e.message));ev=pg.evaluate
                async def go(h): await ev(f"location.hash='{h}'");await pg.wait_for_timeout(60)
                await pg.goto(U);await pg.wait_for_selector('.blocks')
                c(await pg.locator('header nav button:visible').count()==5,f'cinco pestañas {w}')
                for n,h in ((1,'practicar'),(2,'guias'),(5,'noticias'),(3,'progreso'),(0,'')):
                    await pg.click(f'header nav button[data-n="{n}"]');await pg.wait_for_timeout(60)
                    c(await ev("location.hash.slice(1)")==h and await ev("document.querySelector('nav .on').dataset.n")==str(n) and await ev("document.querySelector('#volver').hidden"),f'pestaña {h} {w}')
                for h,(n,pa) in HIJAS.items():
                    await go(h);s=await ev("[document.querySelector('nav .on')?.dataset.n,document.querySelector('#volver a')?.getAttribute('href'),document.querySelectorAll('#app .jump[href=\"'+(document.querySelector('#volver a')?.getAttribute('href'))+'\"]').length,document.documentElement.scrollWidth<=innerWidth,document.querySelector('#app').innerText.length>40]")
                    c(s[0]==str(n) and s[1]=='#'+pa and s[3] and s[4],f'{h} {w} {s}')
                    await pg.click('#volver a');await pg.wait_for_timeout(40);c(await ev('location.hash.slice(1)')==pa,f'volver {h} {w}')
                await go('l-'+await ev('LES[0].id'));c(w>740 or not await pg.locator('#volver').is_visible(),f'lección sin enlace {w}')
                # desde las cinco pestañas se llega a todo
                vis=await ev("""async()=>{let vistas=new Set(),cola=['','practicar','guias','noticias','progreso'],esp=f=>new Promise(r=>setTimeout(r,f));
while(cola.length){let h=cola.shift();if(vistas.has(h))continue;vistas.add(h);if(/^(l-|apuntes|prueba|a-|g-|m-|inc-|v3-|eq-|caso\\d|reto|final|practica$|planta3d|dron3d|repaso|paso|leccion)/.test(h))continue;location.hash=h;await esp(25);
document.querySelectorAll('#app a[href^="#"]').forEach(a=>cola.push(a.getAttribute('href').slice(1)));document.querySelectorAll('#app button[onclick]').forEach(b=>{let m=/^(unit|lesson|single|sim|lab|bank|review)\\((\\d*)/.exec(b.getAttribute('onclick'));if(m)cola.push({unit:'modulo',lesson:'leccion',single:'caso',sim:'sim',lab:'laboratorio',bank:'casos',review:'progreso'}[m[1]]+m[2])})}return[...vistas]}""")
                todo=await ev("[...LES.map(l=>'l-'+l.id),...UNITS.map(u=>'l-u'+u.i),...UNITS.map(u=>'apuntes-'+u.i),...FICHAS.map(f=>'e-'+f.id),...EQ.map(e=>'eq-'+e.id),...E3.map(e=>'v3-'+e.id),...MISSIONS.map(m=>'m-'+m.id),...INC.map(i=>'inc-'+i.id),...GU.map(g=>'g-'+g.id),...data.map((d,i)=>'leccion'+i),...field.map((d,i)=>'caso'+i)]")
                falta=[t for t in todo+list(HIJAS) if t not in vis]
                c(not falta,f'sin entrada {w}: {falta}')
                await go('');c(await pg.locator('.eqs a').count()==9,f'equipos en Aprende {w}')
                for f in await ev("FICHAS.map(f=>f.id)"):
                    await go('e-'+f);s=await ev("[document.querySelectorAll('.pieza').length,[...document.querySelectorAll('.pieza summary')].every(x=>x.querySelector('b').textContent&&x.querySelector('small').textContent.length>10),app.textContent.includes('undefined'),document.documentElement.scrollWidth<=innerWidth]");c(s[0]>=5 and s[1] and not s[2] and s[3],f'ficha {f} {w} {s}')
                await pg.click('.pieza summary >> nth=0');c('Si falla' in await pg.inner_text('.pieza >> nth=0'),f'pieza se abre {w}')
                await go('');await ev("document.querySelector('[data-k=b3]>summary').click()");await go('temario');await go('');c(await ev("document.querySelector('[data-k=b3]').open"),f'recuerda lo abierto {w}')
                await ev("state.miss=[2];state.field={4:false};A.done[LES[0].id]=1");await go('progreso');t=await ev("app.textContent");c('Para repasar' in t and 'Teoría: ' in t and 'Caso: ' in t and '1 de 127' in t and 'undefined' not in t and 'NaN' not in t,f'progreso {w}')
                await ev("document.querySelectorAll('.pfila').forEach(d=>d.open=true)");c(await ev("document.documentElement.scrollWidth<=innerWidth"),f'progreso ancho {w}')
                await pg.screenshot(path=f'/tmp/w/prog{w}.png',full_page=True) if pathlib.Path('/tmp/w').exists() else None
                c(not er,er[:3]);await x.close()
            await b.close()
    finally: srv.kill()
    print(ok,'comprobaciones;',len(bad),'fallos',bad);sys.exit(bool(bad))
asyncio.run(main())
