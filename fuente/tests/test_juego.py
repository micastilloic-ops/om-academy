import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8770/';R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
async def step(pg,les,fail):
    e=await pg.evaluate("""(()=>{let e=curEx,b=document.querySelector('#ex');return{t:e.t,a:e.a,n:(e.pairs||e.items||[]).length,small:[...b.querySelectorAll('button')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height<43).length}})()""")
    if e['t']=='i': await pg.click('#ex > .go');return
    if e['t']=='s':
        # busca con los deslizadores hasta cumplir el reto
        ok_=await pg.evaluate("""(()=>{let e=curEx,I=e.ctl.map(c=>document.querySelector('#sc-'+c[0])),go=k=>{if(k===I.length)return false;let c=e.ctl[k];for(let v=c[2];v<=c[3]+1e-9;v+=c[4]){I[k].value=v;I[k].dispatchEvent(new Event('input'));if(document.querySelector('#won .go'))return true;if(go(k+1))return true}return false};return go(0)})()""")
        if not ok_: raise Exception('reto imposible en '+les)
        await pg.click('#won .go');return
    if e['t']=='v': await pg.click(f"#ex [data-v=\"{int(bool(e['a'])!=fail)}\"]")
    elif e['t']=='n': await pg.fill('#num',f"{e['a']+(7+abs(e['a']) if fail else 0):.6f}".replace('.',','));await pg.click('#ex form button')
    elif e['t']=='m':
        for i in range(e['n']): await pg.click(f'[data-l="{i}"]');await pg.click(f'[data-r="{i}"]')
    elif e['t']=='o':
        for i in range(e['n']): await pg.click(f'[data-o="{i}"]')
    else: await pg.click(f"#ex [data-ok=\"{0 if fail else 1}\"] >> nth=0")
    await pg.click('#foot .go')
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;print('---',w)
        await pg.goto(U+'index.html')
        ids=await ev('LES.map(l=>l.id)')
        over=[]
        for n,i in enumerate(ids):
            await ev(f"location.hash='l-{i}'");await pg.wait_for_timeout(40);failed=False
            for _ in range(30):
                if await pg.locator('.win').count(): break
                is_q=await pg.evaluate("['c','v','n'].includes(curEx.t)")
                fail=n==0 and not failed and is_q>0
                failed=failed or fail
                await step(pg,i,fail)
                if await ev('document.documentElement.scrollWidth')>w: over.append(i)
            ok(f'lección {i} completa',await pg.locator('.win').count())
            if n==0: ok('lo fallado vuelve y no cuenta como limpia',failed and not await ev("A.done[LES[0].id].clean"))
        ok('lecciones sin desbordamiento',not over,over)
        await ev("location.hash='practica'");await pg.wait_for_timeout(60);ok('el repaso trae lo fallado',await pg.locator('.play').count())
        for _ in range(30):
            if await pg.locator('.win').count(): break
            await step(pg,'repaso',False)
        ok('repaso termina',await pg.locator('.win').count())
        for u in (0,9,23):
            await ev(f"delete A.units[{u}];location.hash='prueba-{u}'");await pg.wait_for_timeout(60)
            for _ in range(20):
                if await pg.locator('.win').count(): break
                await step(pg,'prueba',False)
            ok(f'prueba de unidad {u+1} se supera',await ev(f'A.units[{u}]')==100)
        await ev("location.hash='prueba-3'");await pg.wait_for_timeout(60);n_=0
        for _ in range(20):
            if await pg.locator('.win').count(): break
            q=await ev("['c','v','n'].includes(curEx.t)");await step(pg,'prueba',bool(q))
        ok('prueba fallada no aprueba','Todavía no' in await ev('app.textContent') and not await ev('A.units[3]'))
        ok('racha y puntos',await ev('streak()===1&&A.xp>300'))
        await ev("location.hash=''");await pg.wait_for_timeout(50)
        if w==360: await pg.screenshot(path='/tmp/v9_home.png')
        for c in await ev('INC.map(c=>({id:c.id,need:c.need,safety:!!c.safety}))'):
            await ev(f"location.hash='inc-{c['id']}'");await pg.wait_for_timeout(60)
            if w==360 and c['id']=='riso': await pg.screenshot(path='/tmp/v9_inc.png')
            await pg.click('#decide');ok(c['id']+': no deja decidir sin pruebas','Te falta' in await pg.text_content('#act'))
            for k in c['need']: await pg.click(f'[data-k="{k}"]')
            await pg.click('#decide')
            if c['safety']: await pg.click('#act [data-s="1"]')
            await pg.click('#act [data-a="1"]');await pg.click('#act [data-a="0"]')
            ok(c['id']+': balance final',await pg.locator('.debrief').count() and await ev('document.documentElement.scrollWidth')<=w)
        await ev("location.hash='planta'");await pg.wait_for_timeout(50)
        if w==360: await pg.screenshot(path='/tmp/v9_plant.png')
        await pg.click('#start')
        for t in range(3):
            c=await ev('(()=>{let c=shift.list[shift.k];return{need:c.need,safety:!!c.safety}})()')
            for k in c['need']: await pg.click(f'[data-k="{k}"]')
            await pg.click('#decide')
            if c['safety']: await pg.click('#act [data-s="1"]')
            await pg.click('#act [data-a="0"]')
            if t<2: await pg.click('#nx')
        ok('turno perfecto 9 estrellas',await ev('P.best')==9,await ev('P.best'))
        await ev("location.hash='inc-q1'");await pg.wait_for_timeout(50);await pg.click('.hit[data-s="mt"]');ok('tocar el equipo da el dato','función 51' in await pg.text_content('#log'))
        await ev("location.hash=''");await pg.wait_for_timeout(50)
        for n,t in enumerate(['Lección','Sala de control']):
            await pg.click(f'header nav button >> nth={n}');await pg.wait_for_timeout(60)
        ok('navegación Planta','Sala de control' in await ev('app.textContent'))
        await pg.reload();await pg.wait_for_timeout(100);ok('recarga en la sala','Sala de control' in await ev('app.textContent'))
        ok('sin errores',not errs,errs[:3]);await b.close()
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8770','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in ([(360,780)] if "--rapido" in sys.argv else [(360,780),(390,844),(1280,850)]): await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
