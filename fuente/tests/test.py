"""Pruebas de la v7. Uso: python3 tests/test.py  (requiere playwright + chromium)"""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8767/';R=[]
def ok(name,cond,info=''):
    R.append(cond);print(('PASA ' if cond else 'FALLA'),name,'' if cond else info)
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and 'ERR_INTERNET' not in m.text and errs.append(m.text))
        ev=pg.evaluate;print(f'--- {w}px')
        await pg.goto(U+'index.html')
        LESIDS=await ev('LES.map(l=>l.id)');over=[]
        routes=['','practicar','guias','alarmas','misiones','planta','equipos','practica','temario','biblioteca','metodo','campo','repaso']+[f'm-{i}' for i in ['medir','circuito','seguridad','energia','string','aislamiento','limite','mt']]+[f'l-{u}' for u in LESIDS]+[f'apuntes-{i}' for i in range(24)]+[f'eq-{i}' for i in ['multimetro','termografia','inversor','celda','rele','trafo','bateria','seguidor']]+[f'inc-{i}' for i in ['celda','gas','sombra','riso','ppc','coms','termico','q1','nube']]+['inicio','mapa','mt','disparo','protecciones','humedad','salida','laboratorio','progreso','casos','caso4','final','seguridad','esquemas','strings','faltas','sg350','registros','glosario']+[f'paso{i}' for i in range(21)]+[f'modulo{i}' for i in range(10)]+[f'leccion{i}' for i in range(30)]+[f'sim{i}' for i in range(7)]
        for r in routes:
            await ev(f"location.hash='{r}'");await pg.wait_for_timeout(15)
            if await ev('document.documentElement.scrollWidth')>w or len(await ev('app.textContent'))<40: over.append(r)
        ok(f'{len(routes)} pantallas sin desbordamiento ni vacío',not over,over)
        await ev('lesson(7)');await pg.reload();ok('recarga en lección de módulo',await ev('location.hash')=='#leccion7' and 'Paso' in await ev('app.textContent'))
        await pg.goto(U+'index.html');await ev('unit(2)');await ev('lesson(6)');await pg.go_back();await pg.wait_for_timeout(80)
        ok('atrás vuelve al módulo','Electrónica' in await ev("app.querySelector('h2').textContent"))
        # humedad
        await ev("localStorage.clear()");await pg.reload();await pg.goto(U+'index.html#humedad')
        for d in (0,1):
            await pg.click(f'[data-day="{d}"]');await pg.click('[data-time="2"]');await pg.click('#keep')
        for i in (0,1,2): await pg.click(f'[data-evid="{i}"]')
        for q,k in enumerate([1,0,2,1]): await pg.check(f'input[name="w{q}"][value="{k}"]')
        await pg.fill('textarea >> nth=0','Riso bajo');await pg.fill('#lack','Lectura por rama')
        await pg.click('#evaluate');ok('sin lectura citada no evalúa','Guarda' in await pg.text_content('#feedback'))
        await pg.select_option('#quoteWet',index=1);await pg.click('#evaluate');t=await pg.text_content('#feedback')
        ok('sin informe no atribuye causa','4/4 · Sin parte' in t and 'Origen sin confirmar' in t and 'rama B' not in t,t[:200])
        ok('avisa de que el texto no se evalúa','no está evaluado' in t)
        await pg.click('[data-evid="3"]');await pg.check('input[name="w3"][value="1"]');await pg.fill('#lack','Cable, conector o módulo')
        await pg.click('#evaluate');t=await pg.text_content('#feedback');ok('con informe solo localiza el ramal','rama B' in t and 'cable, conector y módulo' in t)
        await pg.check('input[name="w0"][value="0"]');await pg.click('#evaluate');ok('feedback explica la opción elegida','Elegiste «Una conexión mojada»' in await pg.text_content('#feedback'))
        # mt y disparo
        await pg.goto(U+'index.html#mt')
        s,bt,mt=await ev('mtCalc(280,1)');ok('MT 280 kW: 202 A / 8,08 A',abs(bt-202.07)<.1 and abs(mt-8.083)<.01)
        rng=pg.locator('#mtBody input[type=range]');await rng.nth(0).fill('350');await rng.nth(1).fill('0.8')
        ok('MT avisa si supera el inversor','incoherente' in await pg.text_content('#rating'))
        await rng.nth(0).fill('280');await rng.nth(1).fill('1');ok('MT sin aviso en caso normal',await pg.is_hidden('#rating'))
        await pg.click('[data-tab="2"]');await pg.fill('form input','8 A');await pg.click('form button');ok('MT acepta "8 A"','Correcto' in await pg.text_content('#mtBody [role=status]'))
        await pg.goto(U+'index.html#disparo')
        for j in range(4): await pg.click(f'details[data-j="{j}"] summary')
        for q,k in enumerate([1,0,0]): await pg.check(f'input[name="t{q}"][value="{k}"]')
        await pg.click('#checkTrip');t=await pg.text_content('#tripScore');ok('disparo ≠ avería, con explicación','2/3' in t and 'no dónde nació' in t and 'ni puede confirmarse o descartarse' in t)
        # módulos nuevos
        await pg.goto(U+'index.html#seguridad')
        await pg.click('#pool button[data-i="2"]');ok('seguridad rechaza orden erróneo','Todavía no' in await pg.text_content('.fb'))
        for i in range(5): await pg.click(f'#pool button[data-i="{i}"]')
        ok('seguridad completada',await ev('v7.safety'))
        await pg.goto(U+'index.html#strings')
        await pg.locator('#rn').fill('34');await pg.locator('#rtc').fill('-10');ok('string frío avisa >1500 V','1.500' in await pg.text_content('#warn'))
        ok('dos picos con sombra',await ev("(()=>{let p=stringCurve(28,.9,45,8,.4).pts.map(a=>a[0]*a[1]);return p.filter((v,i)=>i>2&&i<p.length-3&&v>p[i-1]&&v>=p[i+1]).length})()")>=2)
        await pg.goto(U+'index.html#faltas')
        for i,n in enumerate([0,1,5,6,2]):
            await pg.click(f'#app [data-n="{n}"]');await pg.click('#sol button')
        ok('5 casos de fallo',await ev('v7.faults.length')==5)
        await pg.goto(U+'index.html#registros')
        for _ in range(6):
            await pg.click('#q button[data-ok="1"]');await pg.click('#q button.cta')
        ok('6 lecturas de registro',await ev('v7.logs')==6)
        for r in ['','strings','sg350','esquemas','mt']:
            await pg.goto(U+'index.html#'+r);await pg.reload();await pg.screenshot(path=f'/tmp/v7_{r or "home"}_{w}.png',full_page=True)
        # laboratorio
        await ev('localStorage.clear()');await pg.goto(U+'lab.html?case=A')
        await pg.click('#scrub');await ev("setIdx(2)");await pg.click('#mark')
        sync=await ev("[$('clock').textContent, $('dataTable').querySelector('.sel td').textContent, date(rows[idx].timestamp), $('labWin').querySelector('.hint').textContent]")
        ok('reloj, tabla y lectura sincronizados',sync[0]==sync[2]==sync[1] and sync[3].startswith('2026-01-10 07:10'),sync)
        await pg.click('#events button >> nth=1');ok('evento mueve cursor',await ev("rows[idx].event!=='' && $('dataTable').querySelector('.sel td').textContent===date(rows[idx].timestamp)"))
        await pg.click('[data-e="iso"]');await pg.locator('#citations input[value="riso_kohm"]').check();await pg.locator('#citations input[value="p_kw"]').check()
        pin=await ev('[...pins.values()].map(x=>x.text).join("|")');ok('evidencia con equipo, hora, valor, unidad','INV-04' in pin and '07:10' in pin and 'kΩ' in pin,pin)
        await pg.fill('#reason','Riso baja');await pg.wait_for_timeout(250);await pg.reload()
        ok('laboratorio sobrevive a recarga',await pg.input_value('#reason')=='Riso baja' and await ev('pins.size')==2 and await ev('marked')==2)
        ok('caso C coherente (P ≤ √3·V·Imedia)',await ev("(()=>{let r=makeRows(configs[2])[6];return r.p_kw<=Math.sqrt(3)*.8*(r.ia_a+r.ib_a+r.ic_a)/3+1&&r.p_kw>225})()"))
        px=await ev("(()=>{let s=document.querySelector('#charts svg');return [14*s.getBoundingClientRect().width/s.viewBox.baseVal.width, s.parentNode.scrollWidth-s.parentNode.clientWidth]})()")
        ok('gráfica legible sin scroll lateral',px[0]>=13 and px[1]<=1,px)
        # importación
        await pg.goto(U+'lab.html?page=import')
        await ev("sourceName='INV-07';preview([['timestamp','Tension (kV)'],['2026-01-10T07:00:00Z','0.28']])")
        await ev("document.querySelectorAll('.colmap')[1].value='bus_v';validate()");await pg.click('#accept');await pg.click('#importWin button:has-text("Fijar")')
        t=await ev('[...importedPins.values()][0].text');ok('pin conserva equipo y valor/unidad originales','INV-07' in t and '«0.28» kV' in t and '280 V' in t,t)
        await ev("sourceName='INV-08';preview([['timestamp','Tension (kV)'],['2026-01-10T07:00:00Z','0.57']])")
        await ev("document.querySelectorAll('.colmap')[1].value='bus_v';validate()");await pg.click('#accept');await pg.click('#importWin button:has-text("Fijar")')
        ok('cambiar de equipo conserva ambas evidencias',await ev('importedPins.size')==2)
        ok('sin ruido decimal','570 V' in await ev('[...importedPins.values()][1].text'))
        await ev("sourceSep=',';preview([['timestamp','Potencia (kW)'],['2026-01-10T07:00:00Z','1,200']])");ok('"1,200" ambiguo se rechaza','ambiguo' in await ev("$('audit').textContent"))
        await ev("preview([['timestamp','Potencia (kW)'],['2026-01-10T07:00:00Z','90']]);document.querySelectorAll('.colmap')[1].value='bus_v';validate()");ok('unidad incompatible se rechaza','incompatible' in await ev("$('audit').textContent"))
        await pg.screenshot(path=f'/tmp/v7_lab_{w}.png')
        await pg.goto(U+'index.html');await ev("localStorage.setItem('encinas3','{mal')");await pg.reload();ok('progreso corrupto no rompe',len(await ev('app.textContent'))>200)
        ok('sin errores de consola',not errs,errs[:3]);await b.close()
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8767','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in [(360,780),(390,844),(1280,850)]: await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
