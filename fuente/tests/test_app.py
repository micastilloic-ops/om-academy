"""La app instalada: noticias por RSS desde file://, caché, sin red, contenido hostil y pantalla de móvil."""
import asyncio,pathlib,sys,json,datetime,email.utils as eu
from playwright.async_api import async_playwright
B=pathlib.Path(__file__).resolve().parents[1];D=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else B/'dist';bad=[];ok=0
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t)
now=datetime.datetime.now(datetime.timezone.utc);d=lambda h:eu.format_datetime(now-datetime.timedelta(hours=h))
it=lambda t,u,h,x='',s='':f'<item><title>{t}</title><link>{u}</link><pubDate>{d(h)}</pubDate><description><![CDATA[{x}]]></description>{s}</item>'
rss=lambda *i:'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>'+''.join(i)+'</channel></rss>'
R={'pv-magazine.es':rss(it('Sungrow presenta un inversor nuevo para plantas fotovoltaicas','https://www.pv-magazine.es/a/',2,'<p>El fabricante anuncia un equipo de 500 kW. Llegará en 2027.</p>'),it('Los vertidos fotovoltaicos crecen en España','https://www.pv-magazine.es/b/',5,'<p>La energía limitada sube.</p>'),it('Antigua de solar','https://www.pv-magazine.es/z/',900,'x')),
'ess-news':rss(it('Fire at battery storage site','https://www.ess-news.com/c/',3,'<img src=x onerror="window.PWN=1"><script>window.PWN=1</script>No injuries were reported.'),it('&lt;img src=x onerror=window.PWN=1&gt; battery storage','javascript:window.PWN=1',1,'x')),
'elperiodico':rss(it('Receta de turrón casero','https://elperiodicodelaenergia.com/n/',1,'dulce')),
'news.google':rss(it('Mantenimiento de plantas solares con drones - Medio X','https://news.google.com/rss/articles/1',4,'',"<source url='https://x.es'>Medio X</source>"),it('Los vertidos fotovoltaicos crecen en toda España - Otro','https://news.google.com/rss/articles/2',4,'',"<source url='https://x.es'>Otro</source>"))}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--disable-web-security','--allow-file-access-from-files']) # equivale a los permisos del WebView
        x=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=await x.new_page();er=[];pg.on('pageerror',lambda e:er.append(e.message));net={'on':True,'n':0}
        async def h(r):
            net['n']+=1
            k=next((k for k in R if k in r.request.url),None)
            if not net['on'] or not k: await r.abort()
            else: await r.fulfill(status=200,body=R[k],headers={'content-type':'application/rss+xml','access-control-allow-origin':'*'})
        await x.route(__import__('re').compile('^https?://(?!fonts)'),h);U=(D/'index.html').as_uri()
        await pg.goto(U+'#noticias');await pg.wait_for_function("REV.at>0");T=await pg.inner_text('.mag')
        c('Sungrow presenta' in T,'titular');c('No injuries were reported' in T,'extracto');c('turrón' not in T and 'Antigua' not in T,'filtro');c(T.count('vertidos fotovoltaicos crecen')==1,'duplicados');c('Medio X' in T and '- Medio X' not in T,'fuente '+repr(T[:900]))
        c(await pg.evaluate("!window.PWN&&!document.querySelector('.mag img,.mag script')&&[...document.querySelectorAll('.nsrc')].every(a=>a.href.startsWith('https://'))"),'escapado');c('Actualizada hoy' in T,'hora')
        c('Fuga térmica' in T and 'PPC' in T,'lecciones');c(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'ancho')
        await pg.click('[data-t="Baterías"]');c(await pg.evaluate("REV.temas[0]==='Baterías'"),'temas')
        n=net['n'];net['on']=False;await pg.reload();await pg.wait_for_selector('.nlead');await pg.wait_for_timeout(300);c('Sungrow presenta' in await pg.inner_text('.mag'),'caché sin red');c(await pg.evaluate("REV.temas[0]==='Baterías'"),'temas guardados')
        await pg.click('#nre');await pg.wait_for_function("REV.err");c('última edición guardada' in await pg.inner_text('.mag'),'aviso sin red')
        net['on']=True;await pg.evaluate("(()=>{let s=JSON.parse(localStorage.omNews1);s.at-=864e5;s.eds[0].fecha=nloc(s.at);localStorage.omNews1=JSON.stringify(s)})()");await pg.reload();await pg.wait_for_function("REV.eds?.length>=2&&Date.now()-REV.at<60000");c(await pg.evaluate("REV.eds[0].fecha===nloc(Date.now())"),'edición nueva al día siguiente')
        # lección: botón principal visible y nada tapado
        for w,hh in ((360,640),(390,844),(412,915)):
            await pg.set_viewport_size({'width':w,'height':hh})
            for l in ('l-cc2','l-ec1','l-av1','l-u24','l-u25'):
                await pg.evaluate("typeof CUR==='object'&&(CUR.l={})");await pg.evaluate(f"location.hash='{l}'");await pg.wait_for_selector('.enfoque #ex .go')
                c(await pg.evaluate("""()=>{let g=document.querySelector('#ex .go').getBoundingClientRect(),s=document.querySelector('.sol-fab').getBoundingClientRect();let e=document.elementFromPoint(g.x+g.width/2,g.y+g.height/2);return g.bottom<=innerHeight&&g.top>=0&&!!e?.closest('.go')&&(s.bottom<=g.top||s.left>=g.right)&&getComputedStyle(document.querySelector('header')).display==='none'&&document.documentElement.scrollWidth<=innerWidth}"""),f'{l} {w}')
            await pg.evaluate("location.hash='l-cc2'");await pg.wait_for_timeout(50);await pg.click('#ex .go');await pg.fill('#num','1');c(await pg.get_attribute('#num','inputmode')=='decimal','teclado');await pg.click('form .go');await pg.wait_for_timeout(300)
            c(await pg.evaluate("(()=>{let g=document.querySelector('#foot .go').getBoundingClientRect();return g.bottom<=innerHeight+1&&g.top>0})()"),f'hoja {w}')
            for r_ in ('','buscar','formulas','progreso','noticias','practicar','guias','planta','equipos'):
                await pg.evaluate(f"location.hash='{r_}'");await pg.wait_for_timeout(80);c(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.querySelector('header nav')).display!=='none'&&!document.documentElement.classList.contains('enfoque')&&[...document.querySelectorAll('nav button')].filter(b=>b.offsetParent).length===5"),f'ruta {r_} {w}')
        await pg.evaluate("location.hash='buscar'");await pg.fill('#cq','sobretension');c(await pg.locator('.cres').count()>0,'buscar sin tilde');await pg.fill('#cq','zzzz');c(await pg.locator('.cres').count()==0,'buscar vacío')
        await pg.evaluate("location.hash='formulas'");c(await pg.locator('.cf').count()>40,'formulario');c(not er,er[:3]);await b.close()
    print(ok,'comprobaciones;',len(bad),'fallos',bad);sys.exit(bool(bad))
asyncio.run(main())
