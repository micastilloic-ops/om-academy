"""3D: motor, selección real por píxel, retos completos de los 5 equipos e inspección con dron."""
import asyncio,subprocess,time,pathlib,sys
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist');U='http://127.0.0.1:8798/';R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i,flush=True)
SCAN="""(ids=>{let cv=v3.cv,W=cv.clientWidth,H=cv.clientHeight,f={};v3.draw();for(let y=6;y<H;y+=9)for(let x=6;x<W;x+=9){let r=v3.pick(x,y);if(r.id&&!f[r.id])f[r.id]=[x,y,r.t]}return f})()"""
async def run(w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=await b.new_page(viewport={'width':w,'height':h});errs=[];pg.set_default_timeout(20000)
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and 'TUNNEL' not in m.text and errs.append(m.text[:300]));ev=pg.evaluate;print('---',w)
        await pg.emulate_media(reduced_motion='reduce');await pg.goto(U+'index.html')
        async def go(r): await ev(f"location.hash='{r}'");await pg.wait_for_timeout(400)
        for e in await ev("E3.map(e=>({id:e.id,n:e.parts.length,p:e.parts.map(q=>q.id),f:e.faults.length}))"):
            i=e['id'];await go('v3-'+i);ok(i+': sin desbordamiento',await ev('document.documentElement.scrollWidth')<=w)
            await ev("s3.x=75;s3.xr=1;v3.build()");vis=set()
            for y,pi in ((.6,.3),(-.6,.4),(2.6,.3),(3.8,.3),(.6,-.8),(.3,1.2),(-1.5,.2)):
                await ev(f"v3.jump({{y:{y},p:{pi},d:v3.lim[1]*.62}});");vis|=set((await ev(SCAN)).keys())
            miss=[e['p'][k] for k in range(e['n']) if str(k+1) not in vis];ok(f'{i}: las {e["n"]} piezas se pueden tocar',not miss,miss)
            # reto de piezas completo con la lógica real
            await pg.locator('[data-act3="pie"]').dispatch_event('click')
            for k in range(e['n']):
                if k==0: await ev("v3.quiz(e3cur.parts.find(q=>q.id!==s3.quiz.id))")
                await ev("v3.quiz(s3.quiz)");
                if k<e['n']-1: await pg.locator('#nx3').dispatch_event('click')
            ok(i+': reto de piezas completo',await ev(f"d3n('quiz','{i}')")==e['n'])
            for k in range(e['f']):
                await (pg.locator('[data-act3="cal"]').dispatch_event('click') if k==0 else pg.locator('#hq3 .go').dispatch_event('click'));await pg.wait_for_timeout(250);await ev("v3.inertia(.1)")
                s=await ev(SCAN);pid=await ev("e3cur.parts.findIndex(q=>q.id===s3.fault.p)+1");nm=await ev('s3.fault.n')
                hot=await ev("(()=>{if(!v3.hot.length)return null;let q=v3.project(v3.hot[0]);if(!q)return 0;let best=0;for(let a=-24;a<=24;a+=6)for(let b=-24;b<=24;b+=6){let x=q[0]+a,y=q[1]+b;if(x<0||y<0||x>v3.cv.clientWidth||y>v3.cv.clientHeight)continue;let r=v3.pick(x,y);if(r.id===%d)best=Math.max(best,r.t)}return best})()"%pid)
                ok(f'{i} · {nm}: visible y tocable',str(pid) in s and (hot is None or hot>s3min(await ev('s3.a'),18)),(hot,str(pid) in s))
                x,y,_=s.get(str(pid),[5,5,0]);await ev(f"v3.onpick({{id:{pid},t:60}},{x},{y})");await pg.locator('#hq3 [data-ok="1"]').dispatch_event('click')
            ok(i+': averías resueltas',await ev(f"d3n('heat','{i}')")==e['f'])
        await go('v3-transformador')
        for q in ('#c3','#x3','#l3','#a3'): await ev(f"(()=>{{let e=document.querySelector('{q}');e.value=e.max*.6;e.dispatchEvent(new Event('input'))}})()")
        for k in (1,2,0): await pg.locator(f'[data-md="{k}"]').dispatch_event('click');await pg.wait_for_timeout(200)
        await pg.locator('#pl3 button >> nth=3').dispatch_event('click');ok('ficha de pieza','Si falla' in await pg.text_content('#inf3'));ok('Sol sabe qué pieza es','Núcleo' in await ev('solContext().text'))
        # gestos
        bx=await pg.locator('#cv3').bounding_box();y0=await ev('v3.cam.y');await pg.mouse.move(bx['x']+150,bx['y']+150);await pg.mouse.down();await pg.mouse.move(bx['x']+230,bx['y']+170,steps=4);await pg.mouse.up();ok('arrastrar gira',abs(await ev('v3.cam.y')-y0)>.2)
        d0=await ev('v3.cam.d');await pg.mouse.wheel(0,-200);await pg.wait_for_timeout(100);ok('rueda acerca',await ev('v3.cam.d')<d0)
        # planta
        await go('planta3d');ok('planta: 1.008 módulos',await ev("v3.objs.filter(o=>o.mat===1).length")==1008);await ev("v3.jump({t:[0,1,-19],y:0,p:1.2,d:26});");ids=[int(k) for k in (await ev(SCAN)).keys()];ok('se tocan módulos',sum(1<=k<=1008 for k in ids)>20)
        a=[]
        for hh in (7,12,17):
            await ev(f"(()=>{{let e=document.querySelector('#h3');e.value={hh};e.dispatchEvent(new Event('input'))}})()");a.append(await ev('s3.M.a'))
        ok('seguidores: este, plano, oeste',a[0]<-5 and abs(a[1])<1 and a[2]>5,a)
        sx=await ev("(()=>{let o=v3.objs.find(o=>o.mat===1).m,n=[o[4],o[5]],s=v3.sun;return n[0]*s[0]>0})()");ok('los módulos miran al sol',sx)
        await ev("document.querySelector('#w3').click()");ok('defensa por viento',await ev('s3.M.a')==0)
        await go('');await go('dron3d');F=await ev('s3.F')
        for i,f in enumerate(F):
            t=("p3.pos(...%s)"%f['m']) if 'm' in f else ("p3.inP(%d)"%f['b'] if f['k']=='inv' else "[p3.TX[0]+.9,2.95,p3.TX[2]+.5]")
            await ev(f"v3.jump({{t:{t},y:.2,p:{'1.2' if 'm' in f else '.5'},d:11}});;v3.draw()")
            r=await ev("(()=>{let q=v3.project(v3.cam.t),r=v3.pick(q[0],q[1]);v3.onpick(r,q[0],q[1]);return r})()");good=await pg.locator('#hq3 [data-ok="1"]').count();ok(f"dron: {f['k']} localizable tocando",good==1,r)
            if good: await pg.locator('#hq3 [data-ok="1"]').dispatch_event('click');await pg.locator('#hq3 .go').dispatch_event('click')
        ok('inspección completa',await ev('D3.insp.done')==1)
        await ev("document.querySelector('#fly3').click()");await pg.wait_for_timeout(1500);c1=await ev('v3.cam.t[2]');await pg.wait_for_timeout(700);ok('el dron vuela',await ev('v3.cam.t[2]')!=c1)
        await go('equipos');ok('portada con 3D',await pg.locator('.g3 a').count()==5 and await pg.locator('.p3').count()==1);ok('motor liberado al salir',not await ev('v3.alive'));await go('planta');ok('acceso desde Planta',await pg.locator('.p3').count()==1)
        ok('sin errores',not errs,errs[:3]);await b.close()
def s3min(a,d): return a+d
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8798','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for v in ([(390,760)] if '--rapido' in sys.argv else [(390,760),(1280,800)]): await run(*v)
    finally: srv.kill()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
