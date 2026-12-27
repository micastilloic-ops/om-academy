"""Sol con un Claude simulado: comprueba qué contexto recibe, el flujo del chat y los fallos. No prueba las respuestas reales."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8790/';R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
MOCK="""window.calls=[];window.mode='ok';window.claude={use:async n=>{if(n!=='sample')return null;return (input,o)=>{calls.push(input);return new Promise((res,rej)=>{if(mode==='denied')return rej({code:'not_granted',message:''});if(mode==='limit')return rej({code:'rate_limited',message:''});let t='El **voltio** empuja.\\n- uno\\n- <img src=x onerror=window.pwn=1>',i=0,h=setInterval(()=>{i+=12;o.onText({text:t.slice(0,i),delta:''});if(i>=t.length&&mode!=='slow'){clearInterval(h);res({text:t,truncated:false})}},15);o.signal.addEventListener('abort',()=>{clearInterval(h);rej({code:'cancelled',text:t.slice(0,i)})})})}}}"""
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate
        await pg.add_init_script(MOCK);print('---',w);await pg.goto(U+'index.html')
        async def go(r): await ev(f"location.hash='{r}'");await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(1000);ok('saluda la primera vez',await pg.is_visible('.sol-tip'))
        for r in ['','l-mat1','planta','eq-bateria','inc-riso','misiones','temario']:
            await go(r);
            if not await pg.is_visible('.sol-fab'): ok('Sol visible en '+r,False)
        ok('Sol visible en toda la app',True)
        await go('l-in1');await pg.click('.sol-fab');ok('abre el chat con el tema','Cómo busca el MPPT' in await pg.text_content('.sol-head'))
        await pg.fill('#sol-q','¿Qué es eso?');await pg.press('#sol-q','Enter');await pg.wait_for_timeout(400)
        c=await ev('calls.at(-1)');last=c[-1]['content'];ok('recibe la explicación en pantalla','Perturbar y observar' in last and 'subir un monte con niebla' in last and last.endswith('¿Qué es eso?'),last[:300]);ok('recibe sus normas','no des la respuesta' in c[0]['content'])
        ok('respuesta con formato y sin HTML ejecutado',await pg.locator('.sol-m.sol b').count()>=1 and await pg.locator('.sol-m img').count()==0 and not await ev('window.pwn'))
        await pg.click('.sol-chips button >> nth=0');await pg.wait_for_timeout(400);ok('recuerda la conversación',len(await ev('calls.at(-1)'))==4)
        await pg.screenshot(path=f'/tmp/sol_chat_{w}.png');await pg.click('.sol-x');ok('se cierra',not await pg.is_visible('.sol-panel') and await pg.is_visible('.sol-fab'))
        # ejercicio sin contestar y fallado
        await go('l-ca2')
        for _ in range(20):
            if await ev("curEx.t")=='c': break
            t=await ev('curEx.t')
            if t=='i': await pg.click('#ex > .go')
            elif t=='s': await ev("(()=>{let e=curEx,c=e.ctl[0];for(let v=c[2];v<=c[3];v+=c[4]){let i=document.querySelector('#sc-'+c[0]);i.value=v;i.dispatchEvent(new Event('input'));if(document.querySelector('#won .go'))break}})()");await pg.click('#won .go')
            else: await ev("curEx.pairs.forEach((p,i)=>{document.querySelector(`[data-l='${i}']`).click();document.querySelector(`[data-r='${i}']`).click()})");await pg.click('#foot .go')
        x=await ev('solContext()');ok('ejercicio pendiente: ofrece pista y avisa de no revelar','TODAVÍA NO' in x['text'] and 'no la reveles' in x['text'] and 'Dame una pista' in x['chips'],x)
        await pg.click('#ex [data-ok="0"] >> nth=0');await pg.wait_for_timeout(150);x=await ev('solContext()');ok('tras fallar sabe qué contestó','YA ha contestado: mal («' in x['text'],x['text'][:400]);ok('se ofrece a ayudar',await pg.is_visible('.sol-tip'))
        go_=await ev("(()=>{let a=document.querySelector('#foot .go').getBoundingClientRect(),f=document.querySelector('.sol-fab').getBoundingClientRect();return !(a.right<f.left||a.left>f.right||a.bottom<f.top||a.top>f.bottom)})()");ok('Sol no tapa el botón Continuar',not go_)
        await pg.screenshot(path=f'/tmp/sol_tip_{w}.png');await pg.click('.sol-tip');await pg.wait_for_timeout(400);ok('pregunta sola por el fallo','¿Por qué está mal?' in (await ev('calls.at(-1)'))[-1]['content']);await pg.click('.sol-x')
        await go('prueba-3');ok('en la prueba no da pistas directas','PRUEBA' in (await ev('solContext()'))['text'])
        await go('eq-bateria');x=await ev('solContext()');ok('equipo: mandos, lectura y objetivos','En reposo' in x['text'] and '(pendiente)' in x['text'] and 'undefined' not in x['text'],x['text'])
        await go('inc-riso');ok('avería: no revela la decisión','aislamiento bajo' in (await ev('solContext()'))['text'].lower() and 'por ramas' not in (await ev('solContext()'))['text'])
        # parar, límite, sin permiso
        await ev("mode='slow'");await pg.click('.sol-fab');await pg.fill('#sol-q','larga');await pg.click('.sol-send');await pg.wait_for_timeout(200);await pg.click('.sol-send');await pg.wait_for_timeout(100);ok('se puede parar','(Parado.)' in await pg.text_content('.sol-log') and await pg.text_content('.sol-send')=='Enviar')
        await ev("mode='limit'");await pg.fill('#sol-q','¿Qué es un diodo?');await pg.click('.sol-send');await pg.wait_for_timeout(150);ok('límite: avisa y usa el curso','límite de uso' in await pg.text_content('.sol-log') and await pg.locator('.sol-go').count()>0)
        await ev("mode='denied'");await pg.fill('#sol-q','selectividad');await pg.click('.sol-send');await pg.wait_for_timeout(150);n=await ev('calls.length');await pg.fill('#sol-q','fusible');await pg.click('.sol-send');await pg.wait_for_timeout(150);ok('sin permiso no insiste',await ev('calls.length')==n and 'permiso' in await pg.text_content('.sol-log'))
        await pg.click('.sol-go >> nth=-1');await pg.wait_for_timeout(120);ok('enlace a la lección',(await ev('location.hash')).startswith('#l-') and not await pg.is_visible('.sol-panel'))
        ok('sin desbordamiento',await ev('document.documentElement.scrollWidth')<=w)
        await pg.goto(U+'lab.html?case=A');await pg.wait_for_timeout(200);ok('también en el laboratorio',await pg.is_visible('.sol-fab') and 'Laboratorio' in (await ev('solContext()'))['label'])
        await pg.click('.sol-fab');ok('conserva el chat al cambiar de página','larga' in await pg.text_content('.sol-log'));ok('sin errores',not errs,errs[:3])
        # sin Claude (copia local)
        c2=await b.new_context(viewport={'width':w,'height':h});p2=await c2.new_page();await p2.goto(U+'index.html');await p2.click('.sol-fab');await p2.fill('#sol-q','¿Qué es la tasa C de una batería?');await p2.click('.sol-send');await p2.wait_for_timeout(200);t=await p2.text_content('.sol-log');ok('sin Claude responde con el curso','Ah, kWh y tasa C' in t,t[-400:])
        await b.close()
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8790','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in [(360,780),(1280,850)]: await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
