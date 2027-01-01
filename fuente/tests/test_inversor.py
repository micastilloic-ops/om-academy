"""Guía «El inversor por dentro»: números, fichas, enlaces, foto y dibujo de reserva."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=pathlib.Path(__file__).resolve().parents[1]/'dist';U='http://127.0.0.1:8799/';R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i,flush=True)
async def main():
    s=subprocess.Popen(['python3','-m','http.server','8799','--bind','127.0.0.1','-d',str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch()
            for w,foto in((360,1),(390,0),(1280,1)):
                g=await b.new_page(viewport={'width':w,'height':844});er=[];g.on('pageerror',lambda e:er.append(str(e)));ev=g.evaluate
                if not foto: await g.route('**/sg350.jpg',lambda r:r.abort())
                await g.goto(U+'index.html');await ev("location.hash='inv-dentro'");await g.wait_for_timeout(500);print('---',w)
                ok('foto o dibujo',await g.locator('svg.sgi' if not foto or not (D/'sg350.jpg').exists() else 'img.sgi').count()==1)
                ok('sin desbordamiento',await ev('document.documentElement.scrollWidth<=innerWidth'))
                ok('todas las piezas en el recorrido',await ev("SG_.parts.every(p=>document.getElementById('sg-'+p.id))&&document.querySelectorAll('.sge details').length===SG_.parts.length"))
                for n in range(2,19):
                    await g.locator(f'[data-sg="{n}"]').first.click();t=await g.inner_text('#sgf h2')
                    if not t.startswith(f'{n}. '): ok('número',0,t)
                ok('números tocables',1);ok('en los números, solo piezas vistas',await ev("SGM.every(([n])=>SG_.parts.find(p=>p.num===n).vis>0)"))
                ok('enlaces a alarmas válidos',await ev("[...document.querySelectorAll('.sg a[href^=\\'#a-\\']')].every(a=>{let i=a.hash.slice(3);return/^\\d+$/.test(i)?alFind(+i):AL.find(x=>x.k&&slug(x.k)===i)})"))
                ok('lecciones válidas',await ev("SG_.parts.every(p=>findL(p.l)||p.l==='')"),await ev("SG_.parts.filter(p=>!findL(p.l)).map(p=>p.id+':'+p.l)"))
                await g.screenshot(path=f'/tmp/sg_{w}.png',full_page=False);await ev("location.hash='e-inversor'");await g.wait_for_timeout(150);ok('acceso desde la ficha',await g.locator('a[href="#inv-dentro"]').count()==1);ok('sin errores',not er,er[:2]);await g.close()
            await b.close()
    finally: s.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
