"""Alarmas: cobertura de todos los códigos del manual, búsqueda, strings, enlaces y pantalla."""
import asyncio,pathlib,sys
from playwright.async_api import async_playwright
U=(pathlib.Path(__file__).resolve().parents[1]/'dist'/'index.html').as_uri();bad=[];ok=0
R=lambda *a:[x for r in a for x in (range(r[0],r[1]+1) if isinstance(r,tuple) else [r])]
# lista independiente, copiada de la tabla del manual (Ver29)
MAN=R(2,3,14,15,4,5,8,9,10,12,13,17,28,29,208,212,(448,479),480,(532,547),(564,579),(548,563),(580,595),37,43,39,106,84,514,323,75,7,11,16,(19,25),(30,34),36,38,(40,42),(44,50),(52,58),(60,69),85,87,92,93,(100,105),(107,114),(116,124),(200,211),(248,255),(300,322),(324,328),(401,412),(600,603),605,608,612,616,620,(622,624),800,802,804,807,(1096,1122),681,59,(70,74),(76,83),89,(216,218),(220,233),(432,434),(500,513),(515,518),(635,640),648,900,901,910,911,996,(264,283),(332,363),(364,395),1470,(1548,1579),(1600,1615),(1632,1655),1616,127,128)
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (360,1280):
            x=await b.new_context(viewport={'width':w,'height':844});await x.route('https://**',lambda r:r.abort());pg=await x.new_page();er=[];pg.on('pageerror',lambda e:er.append(e.message));await pg.goto(U+'#alarmas');await pg.wait_for_selector('#alq')
            c(await pg.evaluate("l=>l.filter(c=>!alFind(c))",sorted(set(MAN)))==[],'códigos sin explicar');n=await pg.evaluate("Array.from({length:3000},(_,i)=>i).filter(c=>alFind(c))");c(sorted(set(n)-set(MAN)-{88})==[],('de más',sorted(set(n)-set(MAN))))
            c(await pg.evaluate("(()=>{let s=new Set(),d=[];AL.forEach(a=>(a.c||[]).forEach(c=>{s.has(c)&&d.push(c);s.add(c)}));return d})()")==[],'repetidos')
            r=await pg.evaluate("AL.flatMap(a=>[...['n','en','q','v','x'].filter(k=>!a[k]).map(k=>a.n+' '+k),...(a.p?.length&&a.m?.length?[]:[a.n]),...a.e.filter(l=>!findL(l)).map(l=>a.n+' '+l),...(a.g&&!GU.some(g=>g.id===a.g)?[a.n]:[]),...(AF[a.f]?[]:[a.n])])");c(r==[],r)
            c(await pg.evaluate("[strOf(448),strOf(479),strOf(564),strOf(595),strOf(227),strOf(39)].join('|')")=='Corresponde al string 1.|Corresponde al string 32.|Corresponde al string 17.|Corresponde al string 32.|Corresponde a la entrada PV12.|','string')
            for q,t in (('039','Aislamiento bajo'),('fallo 39','Aislamiento bajo'),('1548','entra en vez de salir'),('key stop','Key stop'),('ventilador','Ventilador averiado'),('aislamiento','Aislamiento bajo'),('spd','sobretensiones'),('308','Fallo del sistema')):
                await pg.fill('#alq',q);c(t in await pg.inner_text('#alr a >> nth=0') or t in await pg.inner_text('#alr'),q)
            await pg.fill('#alq','714');c('no está en la lista' in await pg.inner_text('#aln') and await pg.locator('#alr a').count()==0,'desconocido');await pg.fill('#alq','<img src=x>');c(await pg.locator('#alr img').count()==0,'escapado')
            await pg.fill('#alq','450');await pg.press('#alq','Enter');await pg.wait_for_selector('.atit');c('string 3' in (await pg.inner_text('.gui')).replace('\xa0',' '),'detalle con string')
            for h in await pg.evaluate("[...AL.map(a=>aurl(a).slice(1)),'a-308','a-996']"):
                await pg.evaluate(f"location.hash='{h}'");await pg.wait_for_timeout(15);c(await pg.evaluate("h=>location.hash==='#'+h&&document.documentElement.scrollWidth<=innerWidth&&!/undefined|NaN/.test(app.innerText)&&/No hagas esto/.test(app.innerText)",h),h)
            await pg.evaluate("location.hash='a-39'");await pg.click('.go');await pg.wait_for_selector('.gop');c('g-riso' in pg.url,'a la guía');await pg.evaluate("location.hash='guias'");await pg.click('.acta');await pg.wait_for_selector('#alq');c(await pg.locator('#alq').count()==1,'entrada');await pg.reload();await pg.wait_for_selector('#alq');c(not er,er[:2]);await x.close()
        await b.close()
    print(ok,'comprobaciones;',len(bad),'fallos',bad[:10]);sys.exit(bool(bad))
asyncio.run(main())
