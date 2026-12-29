import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8768/';R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
SOL={'medir':{'w':3600},'circuito':{'k':0,'l':80},'energia':{'p':300,'h':1.5},'string':{'n':28,'s':2},'aislamiento':{'a':2000,'b':200},'limite':{'sp':180,'t':35},'mt':{'p':277}}
async def solve(pg):
    if await pg.locator('#ans').count():
        ans=await pg.evaluate("window.__c.ans");await pg.fill('#ans',str(ans).replace('.',','));await pg.click('#ch form button')
    else: await pg.click('#ch button[data-ok="1"]')
    await pg.click('#ch .next')
async def mission(pg,m,shots=None):
    await pg.evaluate(f"location.hash='m-{m}'");await pg.wait_for_timeout(50)
    await pg.click('#pr button[data-i="0"]');await pg.click('#body .next')
    if m=='seguridad':
        for i in range(5): await pg.click(f'#pool button[data-i="{i}"]')
    else:
        for k,v in SOL[m].items():
            await pg.evaluate(f"(()=>{{let e=document.querySelector('#c-{k}');e.value={v};e.dispatchEvent(new Event('input'))}})()")
    if shots: await pg.screenshot(path=f'/tmp/v8_{m}.png')
    await pg.click('#body .next');await pg.click('#body .next')
    for i in range(3): await solve(pg)
    if await pg.locator('.ev').count():
        await pg.click('#concl button[data-c="0"]');ok(m+': sin pruebas no deja firmar','aún no tienes' in await pg.text_content('#concl .fb'))
        for i in ([0,1,3]): 
            await pg.click(f'.ev[data-i="{i}"]')
        if m=='limite': pass
        await pg.click('#concl button[data-c="0"]');await pg.click('#body .next')
    await pg.fill('#note','Explico lo que he visto, con hora, alcance y lo que falta.');await pg.click('#cmp');await pg.check('[data-k="0"]');await pg.click('#end')
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate;print('---',w)
        await pg.goto(U+'index.html#misiones')
        await ev("(()=>{let o=challenge_;challenge_=(h,c,d)=>{window.__c=c;o(h,c,d)}})()")
        ok('las misiones siguen disponibles','Aprende resolviendo' in await ev('app.textContent'))
        if w==360: await pg.screenshot(path='/tmp/v8_home.png')
        for m in ['medir','circuito','seguridad','energia','string','aislamiento','limite','mt']:
            await mission(pg,m,shots=w==360)
            t=await ev('app.textContent')
            # la conclusión sin pruebas penaliza el dominio
            exp='Misión practicada' if m in ('aislamiento','limite','mt') else 'Misión dominada'
            ok(f'{m}: completa ({exp})',exp in t,t[:120])
            ok(f'{m}: sin desbordamiento',await ev('document.documentElement.scrollWidth')<=w)
        for m,v,k in (('rack',{'o':1000,'l':50},(0,1,2)),('celda',{'m':3.45,'d':150},(0,1,2)),('frio',{'k':36,'q':120},(0,1,2)),('gas',None,())):
            await ev(f"location.hash='m-{m}'");await pg.wait_for_timeout(50);await pg.click('#pr button[data-i="0"]');await pg.click('#body .next')
            if v:
                for a,b_ in v.items(): await ev(f"(()=>{{let e=document.querySelector('#c-{a}');e.value={b_};e.dispatchEvent(new Event('input'))}})()")
            else:
                for i in range(4): await pg.click(f'#pool button[data-i="{i}"]')
            ok(m+': objetivo alcanzable',await pg.locator('#body .next').count()==1)
            if w==390: await pg.screenshot(path=f'/tmp/b_{m}.png')
            await pg.click('#body .next');await pg.click('#body .next')
            for i in range(3): await solve(pg)
            if k:
                await pg.click('#concl button[data-c="0"]');ok(m+': pide pruebas','aún no tienes' in await pg.text_content('#concl .fb'))
                for i in k: await pg.click(f'.ev[data-i="{i}"]')
                await pg.click('#concl button[data-c="0"]');await pg.click('#body .next')
            await pg.fill('#note','Explico lo que he visto, con hora, alcance y lo que falta.');await pg.click('#cmp');await pg.check('[data-k="0"]');await pg.click('#end');t=await ev('app.textContent')
            ok(m+': completa',('Misión practicada' if k else 'Misión dominada') in t,t[:100]);ok(m+': sin desbordamiento',await ev('document.documentElement.scrollWidth')<=w)
        await ev("(()=>{delete M.m.gas;saveM()})()");await ev("location.hash='misiones'");await pg.wait_for_timeout(50)
        ok('5 dominadas','5 de 12' in await ev('app.textContent'))
        await ev('window.omClockOffset=3*864e5');await ev("location.hash='repaso'");await pg.wait_for_timeout(50)
        for i in range(5): await solve(pg)
        ok('repaso consolida',await ev("Object.values(M.m).filter(s=>s.level===2).length")==5)
        await ev("window.omClockOffset=0");await ev("location.hash='m-medir'");await pg.click('#redo');await pg.click('#pr button[data-i="1"]');await pg.click('#body .next');await pg.reload();await pg.wait_for_timeout(100)
        ok('recarga conserva el paso','Manipula' in await ev('app.textContent'))
        await ev("location.hash='biblioteca'");await pg.wait_for_timeout(80);ok('biblioteca conserva módulos','Biblioteca de módulos' in await ev('app.textContent') and await ev('location.hash')=='#biblioteca')
        await pg.go_back();await pg.wait_for_timeout(80);ok('atrás desde biblioteca','Manipula' in await ev('app.textContent'))
        ok('sin errores',not errs,errs[:3]);await b.close()
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8768','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in [(360,780),(390,844),(1280,850)]: await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
