"""En planta: recorre todos los caminos de las diez guías, permisos, calculadoras, parte, guardado y pantalla."""
import asyncio,pathlib,sys
from playwright.async_api import async_playwright
U=(pathlib.Path(__file__).resolve().parents[1]/'dist'/'index.html').as_uri();bad=[];ok=0
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (360,390,1280):
            x=await b.new_context(viewport={'width':w,'height':844});await x.route('https://**',lambda r:r.abort());pg=await x.new_page();er=[];pg.on('pageerror',lambda e:er.append(e.message));await pg.goto(U);await pg.wait_for_selector('.blocks')
            r=await pg.evaluate("""()=>{let o=[];if(GU.length!==10)o.push('n');for(let g of GU){let seen=new Set(),st=[g.i];while(st.length){let k=st.pop();if(seen.has(k))continue;seen.add(k);let q=g.q[k];if(!q){o.push(g.id+' falta '+k);continue}if(q.f){if(!['ok','av','no'].includes(q.f)||!q.h?.length)o.push(g.id+' fin '+k);if(q.g&&!GU.some(x=>x.id===q.g))o.push('g '+q.g)}else{if(![0,1,2].includes(q.w)||!q.o?.length)o.push(g.id+' nodo '+k);if(q.calc&&!GC[q.calc])o.push('calc');q.o.forEach(x=>st.push(x[1]))}}
              Object.keys(g.q).forEach(k=>seen.has(k)||o.push(g.id+' sin entrada '+k));/* todo nodo llega a un final */let ok=new Set(Object.keys(g.q).filter(k=>g.q[k].f)),n=-1;while(n!==ok.size){n=ok.size;for(let k in g.q)if(g.q[k].o?.some(x=>ok.has(x[1])))ok.add(k)}Object.keys(g.q).forEach(k=>ok.has(k)||o.push(g.id+' sin salida '+k));g.les.forEach(l=>findL(l)||o.push('lección '+l));g.src.forEach(s=>GSRC[s]||o.push('fuente '+s))}return o}""");c(not r,r)
            ids=await pg.evaluate("GU.map(g=>[g.id,Object.keys(g.q)])")
            for g,ks in ids:
                for k in ks:
                    for ok2 in ('false','true'):
                        await pg.evaluate(f"gs={{g:'{g}',at:Date.now(),p:[['{ks[0]}','x']],n:'{k}',v:{{}},eq:'',nota:'',ok2:{ok2}}};guide_('{g}')")
                        c(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth&&!/undefined|NaN|null/.test(app.innerText)&&[...document.querySelectorAll('.gui button')].every(e=>e.offsetHeight>=44)&&!document.documentElement.classList.contains('enfoque')"),f'{g}.{k} {w}')
                        if ok2=='false': c(await pg.evaluate(f"(GU.find(g=>g.id==='{g}').q['{k}'].w===2)===!!document.querySelector('[data-ok2]')"),f'permiso {g}.{k}')
            # recorrido real: aislamiento
            await pg.evaluate("gs=null;gsave();location.hash=''");await pg.click('header nav button[data-n="2"]');await pg.click('.glis a[href="#g-riso"]');await pg.fill('[data-v=riso]','45');await pg.fill('[data-v=umb]','<b>50</b>');await pg.click('[data-o="0"]');await pg.click('[data-o="1"]');await pg.click('[data-o="0"]')
            await pg.reload();await pg.wait_for_selector('.gop');c('¿Se tocó' in await pg.inner_text('.gui'),'sigue tras cerrar');await pg.click('[data-o="1"]');c(await pg.locator('[data-ok2]').count()==1,'pide autorización');await pg.click('[data-esc]');c('reservado' in await pg.inner_text('.gfin') and 'Riso medida: 45 kΩ' in (await pg.inner_text('#gpt')).replace('\xa0',' ') and '<b>50</b>' in await pg.inner_text('#gpt'),'parte sin autorización')
            await pg.click('#gb');await pg.click('[data-ok2]');await pg.click('[data-o="0"]');c('0,42 MΩ' in (await pg.inner_text('#gcr')).replace('\xa0',' '),'paralelo');await pg.click('[data-o="0"]')
            async def calc(v,t,n):
                for k,z in v.items(): await pg.fill(f'[data-c={k}]',z)
                c(t in await pg.inner_text('#gcr'),n+' '+await pg.inner_text('#gcr'))
            await calc({'p':'900','m':'450','o':'1350','n':'27'},'módulo 9 ','posición');await calc({'p':'100','m':'50'},'no es franco','no franco');await calc({'p':'-900','m':'-450','o':'1.350'},'módulo 9 ','signos y miles');await calc({'p':''},'','vacío')
            await pg.click('[data-o="0"]');await pg.click('[data-o="0"]');await pg.fill('#geq','INV-04 <img src=x>');await pg.fill('#gno','nota');t=await pg.inner_text('#gpt');c('INV-04 <img src=x>' in t and 'Defecto localizado' in t and 'NOTAS' in t and 'undefined' not in t,'parte');await pg.click('#gcp');await pg.wait_for_timeout(80);c(await pg.inner_text('#gcp')!='Copiar el parte','copiar');await pg.click('#gsv');c(await pg.locator('.cres').count()==1 and await pg.locator('.gui img').count()==0 and await pg.locator('.gseg').count()==0,'guardado y escapado')
            # key stop: nunca arranca sin confirmar que no hay nadie
            await pg.evaluate("location.hash='g-key'");await pg.click('[data-o="0"]');c('alguien trabajando' in await pg.inner_text('.gui'),'pregunta por personas');await pg.click('[data-o="1"]');c('No lo arranques' in await pg.inner_text('.gfin'),'para')
            c(await pg.evaluate("""()=>{let g=GU.find(x=>x.id==='key'),f=(k,s,v)=>{if(k==='arr')return s;if(v.has(k))return true;let q=g.q[k];return!q.o||q.o.every(o=>f(o[1],s||k==='gente',new Set([...v,k])))};return f(g.i,false,new Set())}"""),'todo camino al arranque pasa por la comprobación de personas');c(not er,er[:2]);await x.close()
        await b.close()
    print(ok,'comprobaciones;',len(bad),'fallos',bad[:12]);sys.exit(bool(bad))
asyncio.run(main())
