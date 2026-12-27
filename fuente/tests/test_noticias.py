"""La revista con una base de datos simulada: edición, filtros, escapado, sin conexión, propietario y portada."""
import asyncio,subprocess,time,pathlib,json,sys
from playwright.async_api import async_playwright
B=pathlib.Path(__file__).resolve().parents[1];ED=json.loads((B/'revista/2026-12-27.json').read_text());bad=[];ok=0
EVIL={"fecha":"2026-12-26","items":[{"cat":"<img src=x onerror=window.PWN=1>","t":"<script>window.PWN=1</script>","r":"\"><svg onload=window.PWN=1>","por":"x","f":"<b>f</b>","url":"javascript:window.PWN=1","les":"no-existe"}],"num":{"v":"<i>1</i>","t":"t","url":"https://a.b/\"onclick=x"}}
MOCK="""(()=>{const D=%s,OWN=%s;window.SAVED=null;const snap=(d,i)=>({id:String(i),exists:!!d,data:()=>d,metadata:{}});
const db={collection:()=>({orderBy(){return this},limit(){return this},onSnapshot(f){setTimeout(()=>f({docs:D.map(snap),empty:!D.length,size:D.length,metadata:{fromCache:false}}),20);return()=>{}}}),doc:p=>({get:async()=>snap(null,0),set:async v=>{window.SAVED=[p,v]}})};
window.claude={use:async n=>n==='db'?db:n==='user'?{isOwner:async()=>OWN}:null}})()"""
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t)
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8782','--bind','127.0.0.1','-d',str(B/'dist')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);U='http://127.0.0.1:8782/index.html'
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (390,820,1280):
            for own in (True,False):
                x=await b.new_context(viewport={'width':w,'height':900});pg=await x.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
                await pg.add_init_script(MOCK%(json.dumps([ED,EVIL]).replace('</','<\\/'),'true' if own else 'false'))
                await pg.goto(U);await pg.wait_for_selector('.nhome');c(ED['items'][0]['t'] in await pg.inner_text('.nhome'),'portada')
                await pg.click('nav button[data-n="5"]');await pg.wait_for_selector('.nlead');c(await pg.evaluate("location.hash==='#noticias'&&document.querySelector('nav .on').dataset.n==='5'"),'ruta')
                c(await pg.locator('.nst').count()==len(ED['items'])-1,'piezas');c(await pg.locator('.nles').count()==len(ED['items'])+1,'enlaces a lecciones')
                c(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),f'ancho {w}')
                c(await pg.evaluate("[...document.querySelectorAll('.mag button,.mag a,nav button')].filter(e=>e.offsetParent||e.closest('.mag')).every(e=>e.getBoundingClientRect().height>=43)"),f'botones {w}')
                c(await pg.evaluate("[...document.querySelectorAll('nav button')].every(e=>e.scrollWidth<=e.clientWidth+1)"),f'menú {w}')
                if w!=820 and own: await pg.screenshot(path=f'/tmp/news{w}.png',full_page=True)
                c((await pg.locator('.ntem').count())==int(own),'preferencias solo propietario')
                if own:
                    await pg.click('[data-t="Baterías"]');await pg.wait_for_timeout(60);c(await pg.evaluate("SAVED&&SAVED[0]==='revista/ajustes'&&SAVED[1].temas[0]==='Baterías'"),'guardar tema')
                await pg.click('[data-c="Baterías"]');c(await pg.locator('.nlead').count()==1 and await pg.locator('.nst').count()==0,'filtro');await pg.click('[data-c=""]')
                await pg.click('[data-e="1"]');await pg.wait_for_timeout(80);c(await pg.evaluate("!window.PWN&&!document.querySelector('.mag script,.mag img,.mag [onload],.mag [onclick]')&&!document.querySelector('.mag .nsrc')"),'escapado')
                c(not er,er[:2]);await x.close()
        pg=await b.new_page();await pg.goto(U+'#noticias');await pg.wait_for_selector('.nempty');c('versión en línea' in await pg.inner_text('.mag'),'sin conexión')
        c(await pg.evaluate(f"{json.dumps([i['les'] for i in ED['items']])}.every(x=>findL(x))&&{json.dumps([i['cat'] for i in ED['items']])}.every(x=>TEMAS.includes(x))"),'datos');await b.close()
    srv.kill();print(ok,'comprobaciones;',len(bad),'fallos',bad);sys.exit(bool(bad))
asyncio.run(main())
