"""Vega en 3D, retrato de reserva, reto de 60 segundos, objetivos, estrellas y equipo."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8794/';R=[]
G=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
PIX="c=>{let x=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=0;for(let i=3;i<x.length;i+=16)n+=x[i]>0;return n/(x.length/16)}"
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=G);cx=await b.new_context(viewport={'width':w,'height':h});pg=await cx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));ev=pg.evaluate
        async def go(r,t=350): await ev(f"location.hash='{r}'");await pg.wait_for_timeout(t)
        print('---',w);await pg.goto(U+'index.html');await pg.wait_for_timeout(900)
        ok('3D en marcha',await ev('Vega.ok'),await ev('Vega_err'));await pg.locator('.vcard').scroll_into_view_if_needed();await pg.wait_for_timeout(500);ok('tarjeta en portada con dibujo',await pg.eval_on_selector('.vcard canvas',PIX)>.1)
        ok('tutora pintada en el botón',await pg.eval_on_selector('.sol-fab canvas',PIX)>.2)
        ok('no queda «Sol» visible','Soy Sol' not in await ev("document.body.innerText"))
        sets=await ev("(()=>{let r=[],d=today();for(let i=0;i<60;i++){VG.dia=new Date(Date.parse(d)+i*864e5).toISOString().slice(0,10);let t=window.vdia,n=Math.floor(Date.parse(VG.dia+'T12:00:00Z')/864e5);r.push([VOBJ[n%2],VOBJ[2+n%4],VOBJ[2+(n+1+n%2)%4]].map(o=>o&&o[0]))}VG.dia='';vhoy();return r})()")
        ok('60 días con tres objetivos distintos',all(len(set(s))==3 and None not in s for s in sets));ok('salen todos los objetivos',len({x for s in sets for x in s})==6)
        await go('vega',700);ok('cuerpo entero dibujado',await pg.eval_on_selector('#vesc canvas',PIX)>.08);ok('botón de chat oculto y botón propio',not await pg.is_visible('.sol-fab') and await pg.is_visible('#vpr'))
        a=await ev("document.querySelector('#vesc canvas').toDataURL()");bx=await pg.locator('#vesc').bounding_box();X=bx['x']+bx['width']/2;Y=bx['y']+bx['height']/2
        await pg.mouse.move(X,Y);await pg.mouse.down();await pg.mouse.move(X+90,Y,steps=6);await pg.mouse.up();await pg.wait_for_timeout(250);ok('se gira al arrastrar',a!=await ev("document.querySelector('#vesc canvas').toDataURL()") and await ev('VG.chocas')==0)
        await pg.click('#vch');ok('choca la mano',await ev('VG.chocas')==1 and await pg.locator('.conf').count()==1 and len(await pg.text_content('#vfr'))>3)
        await pg.focus('#vesc');await pg.keyboard.press('Enter');ok('se maneja con teclado',len(await pg.text_content('#vfr'))>3)
        ok('equipo bloqueado sin estrellas',await pg.locator('.vgear button:disabled').count()==4)
        await pg.click('#vpr');await pg.wait_for_timeout(200);ok('abre el chat',await pg.is_visible('.sol-panel'));await pg.click('.sol-x')
        await go('');ok('el confeti no se queda',await pg.locator('.conf').count()==0)
        # objetivos y estrellas
        e0=await ev('VG.est');await ev("(()=>{let o=vhoy()[0];for(let i=0;i<14;i++)dispatchEvent(new CustomEvent('om-answer',{detail:{ok:true,id:'x'}}))})()");ok('10 aciertos: una estrella y solo una',await ev('VG.est')==e0+1,await ev('VG'));ok('avisa',await pg.locator('.actu.ve').count()==1)
        # reto
        ok('banco suficiente sin lecciones',await ev('vbanco().length')>=24);await go('reto');await pg.click('#rgo');await pg.wait_for_timeout(150);ok('reto sin distracciones',not await pg.is_visible('.sol-fab') and not (w<740 and await pg.is_visible('header')))
        async def resp(bien):
            await ev("(bien=>{let t=document.querySelector('#rq').innerHTML,e=vbanco().find(e=>{let d=document.createElement('i');d.innerHTML=e.q;return d.innerHTML===t}),bs=[...document.querySelectorAll('#rop button')],tx=x=>x.textContent.replace(/\\u00a0/g,' '),d=document.createElement('i');d.innerHTML=e.t==='v'?(e.a?'Verdadero':'Falso'):e.opts[0];let i=bs.findIndex(x=>tx(x)===tx(d));(bien?bs[i]:bs[(i+1)%%bs.length]).click()})(%s)"%('true' if bien else 'false'))
        for _ in range(3): await resp(True);await pg.wait_for_timeout(480)
        ok('tres seguidas: 10+10+20',await pg.text_content('#rpt')=='40',await pg.text_content('#rpt'));ok('avisa del multiplicador','× 2' in await pg.text_content('#rco'))
        await resp(False);await ev("document.querySelectorAll('#rop button').forEach(b=>b.click())");ok('fallo: marca la buena, no suma y no admite doble toque',await pg.locator('.rop .si').count()==1 and await pg.locator('.rop .no').count()==1 and await ev('rt.n')==4 and await pg.text_content('#rpt')=='40')
        await pg.wait_for_timeout(1150);ok('ancho correcto',await ev('document.documentElement.scrollWidth')<=w);await pg.screenshot(path=f'/tmp/vega_reto_{w}.png')
        q=await ev('rt.q');await pg.wait_for_timeout(1000);ok('el reloj baja a su ritmo',.7<q-await ev('rt.q')<1.5)
        xp=await ev('A.xp');await ev('rt.q=.05');await pg.wait_for_timeout(500);t=await ev("app.innerText");ok('resultado y récord','3 aciertos de 4' in t.replace('\u00a0',' ') and '40' in t and await ev('VG.best')==40 and 'Récord' in t);ok('suma puntos y cuenta para la racha',await ev('A.xp')==xp+6 and await ev('A.days.includes(today())'));ok('repasa las falladas con enlace',await pg.locator('.rfal details').count()==1 and await pg.locator('.rfal a[href^="#l-"]').count()==1);ok('no mete en repaso lo no estudiado',await ev('Object.keys(A.srs).length')==0)
        await pg.click('#rgo');await go('planta');ok('salir a medias para el reto',await ev('rt===null') and not await ev("document.documentElement.classList.contains('solo')"))
        # equipo
        await ev('VG.est=12;vgs()');await go('vega');await pg.click('.vgear button >> nth=1');await pg.click('.vgear button >> nth=2');ok('se pone el equipo ganado',await ev('VG.casco')==1 and await ev('VG.gaf')==True)
        await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/vega_pag_{w}.png',full_page=True);ok('ancho correcto en su página',await ev('document.documentElement.scrollWidth')<=w)
        await pg.reload();await pg.wait_for_timeout(500);ok('se recuerda al volver, en #vega',await ev('VG.casco')==1 and await pg.locator('#vesc').count()==1)
        sm=await ev("[...document.querySelectorAll('.vpag button,.vpag .vb a')].filter(b=>b.getBoundingClientRect().height<44).length");ok('botones de 44 px',sm==0,sm)
        await go('a-039',300);ok('leer una alarma cuenta',(await ev('VG.c.al||0'))==1);await go('planta3d',500);ok('3D cuenta',(await ev('VG.c.tres||0'))>=1)
        ok('sin errores',not errs,errs[:3]);await cx.close()
        # sin WebGL y con movimiento reducido
        b2=await p.chromium.launch(args=['--disable-gpu','--disable-webgl','--disable-3d-apis']);cx=await b2.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');pg=await cx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto(U+'index.html#vega');await pg.wait_for_timeout(500)
        ok('sin WebGL: retrato y todo funciona',not await pg.evaluate('Vega.ok') and await pg.locator('#vesc svg').count()==1);await pg.click('#vch');ok('movimiento reducido: sin confeti',await pg.locator('.conf').count()==0 and not er,er);await pg.screenshot(path=f'/tmp/vega_sin_{w}.png');await b2.close();await b.close()
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8794','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in [(360,740),(1280,850)]: await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
