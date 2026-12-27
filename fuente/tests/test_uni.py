"""Nivel universitario: abre las 24 lecciones, resuelve problemas y retos, comprueba fórmulas, ancho y redibujo."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');ok=0;bad=[]
def c(v,t):
    global ok
    if v: ok+=1
    else: bad.append(t)
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8781','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w in (390,1280):
            pg=await b.new_page(viewport={'width':w,'height':844});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
            await pg.goto('http://127.0.0.1:8781/index.html')
            c(await pg.evaluate('ULES.length===26&&UG.length===26&&UNI.length===26'),'24 lecciones')
            r=await pg.evaluate("""()=>{let o=[],K=new Set();ALL.forEach(l=>l.ex.forEach(e=>{if(K.has(e.key))o.push('clave '+e.key+' '+e.q);K.add(e.key)}));
            UNI.forEach((u,i)=>{u.ex.forEach(e=>{
              if(e.t==='p')for(let k=0;k<200;k++){let P=e.mk();P.p.forEach(s=>{if(!Number.isFinite(s[1])||/NaN|undefined|Infinity/.test(s.join()+P.x))o.push('U'+i+' '+s.join('|'))
                 let T=s[3]||Math.abs(s[1])*.006+.006,N=(s[2].match(/[-−]?\\d[\\d.]*(,\\d+)?/g)||[]).map(x=>Math.abs(+x.replace('−','-').replace(/\\.$/,'').replace(/\\./g,'').replace(',','.')));if(!N.some(x=>Math.abs(x-Math.abs(s[1]))<=T))o.push('resp U'+i+' '+s[0]+' '+s[1]+' '+s[2])})}
              if(e.t==='s'){let[c]=e.ctl,g=[];for(let k=0;k<=Math.round((c[3]-c[2])/c[4]);k++){let x=+(c[2]+k*c[4]).toFixed(3),v={[c[0]]:x};if(/NaN|undefined/.test(e.draw(v)))o.push('dibujo U'+i+' '+x);if(e.ok(v))g.push(x)}if(g.length!==1||g[0]===c[5])o.push('reto U'+i+' '+g)}
              if(e.t==='c'&&e.opts.length!==3)o.push('opts')})});return[...new Set(o)]}""")
            c(not r,r[:12])
            for i in range(26):
                await pg.evaluate(f"location.hash='l-u{i}'");await pg.wait_for_selector('.dem li')
                for _ in range(40):
                    t=await pg.evaluate("window.curEx?.t")
                    if await pg.query_selector('.win'): break
                    if t=='d':
                        n=await pg.evaluate("document.querySelectorAll('.dem li').length")
                        for _ in range(n): await pg.click('#dn')
                        continue_=1
                    elif t=='s':
                        await pg.evaluate("""()=>{let e=curEx,c=e.ctl[0],i=document.querySelector('#ex input');for(let k=0;k<=(c[3]-c[2])/c[4]+.01;k++){let x=+(c[2]+k*c[4]).toFixed(3);if(e.ok({[c[0]]:x})){i.value=x;i.dispatchEvent(new Event('input'))}}}""")
                        c(await pg.query_selector('#won .go'),f'u{i} reto');await pg.click('#won .go')
                    elif t=='p':
                        while await pg.query_selector('#num'):
                            a=await pg.evaluate("curEx.a");await pg.fill('#num',f'{a:.4f}'.replace('.',','));await pg.click('form .go')
                        c(await pg.query_selector('#foot.yes'),f'u{i} problema');await pg.click('#foot .go')
                    else:
                        await pg.click('[data-ok="1"]');await pg.click('#foot .go')
                    c(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),f'u{i} ancho')
                c(await pg.query_selector('.win'),f'u{i} fin')
                await pg.evaluate(f"location.hash='apuntes-{i}'");await pg.wait_for_selector('.unote')
                c(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth&&!/undefined|NaN|\\\\\\\\/.test(app.innerText)"),f'apuntes {i}')
            c(await pg.evaluate("Object.keys(A.done).filter(k=>/^u/.test(k)).length===26"),'progreso');c(not er,er[:3]);await pg.close()
        await b.close()
    srv.kill();print(ok,'comprobaciones;',len(bad),'fallos');[print('FALLO',x) for x in bad[:15]];sys.exit(bool(bad))
asyncio.run(main())
