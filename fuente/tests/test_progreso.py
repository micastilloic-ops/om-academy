"""Paso de una versión a otra sin perder progreso. Uso: python3 tests/test_progreso.py paquete_anterior.json paquete_nuevo.json"""
import asyncio,json,sys,pathlib,tempfile
from playwright.async_api import async_playwright
R=[];T=pathlib.Path(tempfile.mkdtemp());f=T/'index.html'
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
P=[json.loads(pathlib.Path(x).read_text())['pag']['index.html'] for x in sys.argv[1:3]]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();cx=await b.new_context(viewport={'width':390,'height':844});g=await cx.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));ev=g.evaluate
        async def abre(n,h=''):
            f.write_text(P[n]);await g.goto('about:blank');await g.goto(f.as_uri()+h);await g.wait_for_timeout(700)
        await abre(0);print('de',await ev('OMV'))
        await ev("(()=>{LES.slice(0,5).forEach(l=>A.done[l.id]=1);A.xp=345;A.days.push(today());saveA();let e=LES[0].ex[0];remember(e,false);saveA();VG.est=12;VG.best=90;VG.casco=1;VG.gaf=true;vgs()})()")
        await ev("(()=>{gh.unshift({n:'Fallo de aislamiento, INV-04',d:'28 dic 2026, 10:00',t:'PARTE uno'});store('omG1h',gh)})()")
        antes=await ev("JSON.stringify([A.done,A.xp,A.days,A.srs,VG.est,VG.best,VG.casco,VG.gaf])")
        await abre(1);print('a',await ev('OMV'));des=await ev("JSON.stringify([A.done,A.xp,A.days,A.srs,VG.est,VG.best,VG.casco,VG.gaf])")
        ok('al actualizar se conserva todo',antes==des,(antes,des));ok('5 lecciones hechas',await ev('LES.filter(l=>A.done[l.id]).length')==5)
        ok('el parte guardado sigue',await ev("gh.length===1&&gh[0].t==='PARTE uno'"))
        id=await ev('LES[0].id');await abre(1,'#l-'+id);ok('la lección hecha avisa','Ya has completado' in await ev('app.innerText'))
        await abre(1,'#progreso');t=await ev('app.innerText');ok('Progreso dice dónde se guarda','Guardado en este móvil' in t,t[:300]);cod=await ev('Progreso.codigo()')
        # otro dispositivo
        c2=await b.new_context(viewport={'width':390,'height':844});g2=await c2.new_page();g2.on('pageerror',lambda e:er.append(str(e)));await g2.goto(f.as_uri()+'#progreso');await g2.wait_for_timeout(600)
        await g2.evaluate("A.done[LES[8].id]=1;saveA()");await g2.evaluate("(()=>{gh.unshift({at:Date.now(),n:'Otro',d:'29 dic 2026, 9:00',t:'PARTE dos'});store('omG1h',gh)})()");await g2.click('.pcopia summary');await g2.fill('#pcod',cod);await g2.click('#prec');ok('el código suma las dos copias',await g2.evaluate("LES.filter(l=>A.done[l.id]).length+'/'+A.xp+'/'+VG.est")=='6/345/12',await g2.text_content('#pmsg'))
        ok('los partes se suman',await g2.evaluate("gh.map(p=>p.t).join()")=='PARTE dos,PARTE uno');await g2.click('#prec');ok('sin duplicar',await g2.evaluate('gh.length')==2);ok('parte malicioso, inofensivo',await g2.evaluate("(()=>{gh=Progreso.unePartes([{n:'<img src=x onerror=window.PWN=1>',d:'x',t:'<b>y'},7,null,{n:1}],gh);guides();return gh.length===3&&!window.PWN&&!document.querySelector('.gui img')})()"));await g2.evaluate("location.hash='progreso'");await g2.wait_for_timeout(200);await g2.click('.pcopia summary')
        await g2.fill('#pcod',cod[:80]);await g2.click('#prec');ok('código roto: no toca nada','no es válido' in await g2.text_content('#pmsg') and await g2.evaluate('LES.filter(l=>A.done[l.id]).length')==6)
        await abre(1,'#traslado');t=await ev('app.innerText');ok('cambio de móvil','Instala la app en el móvil nuevo' in t and 'OM_Academy.apk' in t and 'Copiar mi código' in t);ok('ancho',await ev('document.documentElement.scrollWidth<=innerWidth'));await g.screenshot(path='/tmp/tras.png',full_page=True)
        await g.click('#tcod');await g.wait_for_timeout(200);ok('anota la copia',await ev("+localStorage.omCopia>0"));await abre(1,'');ok('sin aviso con copia reciente',not await g.locator('.copiaya').count());await ev("localStorage.omCopia=Date.now()-40*864e5");await abre(1,'');ok('avisa a los 30 días',await g.locator('.copiaya').count()==1)
        # a medias
        i=await ev("LES.findIndex(l=>!A.done[l.id]&&l.ex.length>3)");await ev(f"(()=>{{let l=LES[{i}];CUR.l[l.id]={{n:l.ex.length,h:hash(l.ex.map(e=>e.key).join()),q:l.ex.map((_,i)=>i).slice(2),s:2,g:2,w:[],t:Date.now()}};store('omCur',CUR)}})()")
        lid=await ev(f'LES[{i}].id');await abre(1);await abre(1,'#l-'+lid);ok('retoma la lección a medias','Sigues donde lo dejaste' in await ev('app.innerText'),(await ev('app.innerText'))[:300])
        ok('sin errores',not er,er);await b.close()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
