"""Actualización de la app: extrae el APK, sirve un repositorio simulado y comprueba aplicación, firma, retroceso, recuperación, progreso y noticias."""
import asyncio,pathlib,sys,json,zipfile,tempfile,shutil,hashlib,re
from playwright.async_api import async_playwright
B=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(B/'publicar'));import empaquetar as E
T=pathlib.Path(tempfile.mkdtemp());zipfile.ZipFile(B/'OM_Academy.apk').extractall(T);A=T/'assets';bad=[];ok=0
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t);print('FALLO',t)
def rep(v,cambia=None):
    r=T/f'r{v}';E.D=T/f'd{v}';shutil.copytree(B/'dist',E.D,dirs_exist_ok=True)
    if cambia: cambia(E.D)
    E.main(v,r);return {'app/'+f.name:f.read_text() for f in (r/'app').iterdir()}
marca=lambda m:lambda d:(d/'consulta.js').write_text((d/'consulta.js').read_text()+f"\nwindow.MARCA='{m}'\n")
ED=json.loads((B/'revista/2026-12-27.json').read_text())
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--disable-web-security','--allow-file-access-from-files']);U=(A/'index.html').as_uri();R={}
        async def nueva():
            x=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
            async def h(r):
                k=r.request.url.split('/main/')[-1].split('?')[0]
                if k in R: await r.fulfill(status=200,body=R[k],headers={'access-control-allow-origin':'*'})
                else: await r.abort()
            await x.route(re.compile('^https?://'),h);pg=await x.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(e.message));return pg
        pg=await nueva();await pg.goto(U);await pg.wait_for_selector('.blocks');c(await pg.evaluate("OMV===16&&NATIVO===16&&!window.MARCA&&LES.length>120"),'arranque instalado')
        c(await pg.evaluate("OMact.sha256(new TextEncoder().encode('ñ€abc'.repeat(300)))")==hashlib.sha256(('ñ€abc'*300).encode()).hexdigest() and await pg.evaluate("OMact.sha256(new Uint8Array(0))")==hashlib.sha256(b'').hexdigest(),'SHA-256')
        await pg.evaluate("A.xp=77;A.done['mat1']={};saveA()")
        # actualización normal
        R.update(rep(17,marca('diecisiete')));await pg.evaluate("localStorage.removeItem('omPaqVisto')");await pg.reload();await pg.wait_for_function("window.MARCA==='diecisiete'",timeout=15000);await pg.wait_for_selector('.blocks')
        c(await pg.evaluate("OMV===17&&A.xp===77&&!!A.done.mat1"),'se aplica sola y conserva el progreso');await pg.wait_for_timeout(900);c(await pg.evaluate("localStorage.omPaqIntento")=='0','arranque confirmado')
        await pg.evaluate("location.hash='progreso'");await pg.wait_for_selector('#vact');c('Novedades' in await pg.inner_text('.veract') and 'Versión 17' in await pg.inner_text('.veract'),'versión visible');await pg.click('#vact');await pg.wait_for_function("/última versión/.test(document.querySelector('#verapp').textContent)");c(True,'al día')
        # en mitad de una lección no interrumpe
        R.update(rep(18,marca('dieciocho')));await pg.evaluate("location.hash='l-cc2'");await pg.wait_for_selector('.enfoque');await pg.evaluate("localStorage.removeItem('omPaqVisto');window.dispatchEvent(new Event('online'))");await pg.wait_for_selector('.actu');c(await pg.evaluate("MARCA==='diecisiete'&&!!document.querySelector('.play')"),'no interrumpe la lección')
        await pg.click('.actu button');await pg.wait_for_function("window.MARCA==='dieciocho'");c(await pg.evaluate("location.hash==='#l-cc2'&&!!document.querySelector('.play')"),'vuelve al mismo sitio')
        # laboratorio también se actualiza
        await pg.goto((A/'lab.html').as_uri());c(await pg.evaluate("OMV===18&&document.title.includes('Lab')&&!!document.querySelector('header')"),'laboratorio');await pg.goto(U);await pg.wait_for_selector('.blocks')
        async def prueba(txt,nombre):
            await pg.evaluate("location.hash='progreso'");await pg.wait_for_selector('#vact');await pg.click('#vact');await pg.wait_for_function("t=>document.querySelector('#verapp').textContent.includes(t)",arg=txt);c(await pg.evaluate("OMV===18&&JSON.parse(localStorage.omPaq).v===18"),nombre)
        g=rep(19,marca('x'));R.update(g);R['app/paquete.json']=g['app/paquete.json'].replace("MARCA='x'","MARCA='y'");await prueba('incompleta','contenido alterado')
        v=json.loads(g['app/version.json']);v['sha']=hashlib.sha256(R['app/paquete.json'].encode()).hexdigest();R['app/version.json']=json.dumps(v);await prueba('no es auténtica','huella cambiada sin firma')
        v=json.loads(g['app/version.json']);v['v']=99;R['app/version.json']=json.dumps(v);await prueba('no es auténtica','versión cambiada')
        v=json.loads(g['app/version.json']);v['firma']='0'*512;R['app/version.json']=json.dumps(v);await prueba('no es auténtica','firma nula')
        R.update({k:x for k,x in rep(17).items()});await prueba('última versión','no retrocede')
        E.NATIVO=99;R.update(rep(20));E.NATIVO=16;await prueba('se instala a mano','pide app nueva');R.clear();await prueba('No se ha podido','sin red')
        # versión defectuosa: tres arranques fallidos y vuelve
        R.update(rep(21,lambda d:(d/'data.js').write_text("throw Error('rota')")));await pg.evaluate("localStorage.removeItem('omPaqVisto')");await pg.click('#vact');await pg.wait_for_function("window.OMV===21")
        for _ in range(5):
            await pg.wait_for_timeout(900)
            if await pg.evaluate("OMV")==16: break
            await pg.reload()
        await pg.wait_for_selector('.blocks,#app *');c(await pg.evaluate("OMV===16&&LES.length>120&&A.xp===77&&JSON.parse(localStorage.omPaqMalas).includes(21)"),'recuperación');await pg.wait_for_timeout(1500);await pg.evaluate("localStorage.removeItem('omPaqVisto')");await pg.reload();await pg.wait_for_timeout(2500);c(await pg.evaluate("OMV")==16,'no repite la mala')
        # noticias resumidas
        e2={**ED,'fecha':'2026-12-28','items':[{**ED['items'][0],'t':'Edición nueva <b>x</b>'}]};R['noticias/ultimas.json']=json.dumps([e2,ED,{'fecha':'mal'}]);await pg.evaluate("location.hash='noticias'");await pg.wait_for_selector('#nre');await pg.click('#nre');await pg.wait_for_function("document.querySelector('.mag').innerText.includes('Edición nueva <b>x</b>')");c('En tu trabajo' in await pg.inner_text('.mag') and await pg.evaluate("REV.eds.length===2&&!REV.eds[0].rss"),'revista resumida')
        pg2=await nueva();await pg2.goto(U);await pg2.wait_for_selector('.blocks');c(await pg2.evaluate("document.compatMode==='CSS1Compat'&&!!document.querySelector('meta[name=viewport]')&&document.documentElement.scrollWidth<=innerWidth"),'documento sano');c(not pg2.er,pg2.er[:2]);await b.close()
    shutil.rmtree(T);print(ok,'comprobaciones;',len(bad),'fallos');sys.exit(bool(bad))
asyncio.run(main())
