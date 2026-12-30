"""Vega en la app instalada: respuestas sin conexión y conversación con la API de Claude simulada. No prueba el servicio real."""
import asyncio,json,re,pathlib,sys
from playwright.async_api import async_playwright
D=pathlib.Path(__file__).resolve().parents[1]/'dist';R=[];K='sk-ant-prueba-'+'x'*30
def ok(n,c,i=''):
    R.append(bool(c));print('PASA ' if c else 'FALLA',n,'' if c else i)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--disable-web-security','--allow-file-access-from-files']);x=await b.new_context(viewport={'width':360,'height':740},has_touch=True);g=await x.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        await g.add_init_script('window.NATIVO=16;window.OMV=24');st={'m':'ok','n':[],'mod':'claude-sonnet-x'}
        async def h(r):
            u=r.request.url
            if 'api.anthropic.com' not in u: return await r.abort()
            st['n'].append((u,r.request.headers,r.request.post_data));H={'access-control-allow-origin':'*','content-type':'application/json'}
            err=lambda s,m='':r.fulfill(status=s,headers=H,body=json.dumps({'type':'error','error':{'message':m}}))
            if st['m']=='red':return await r.abort()
            if st['m']=='401':return await err(401)
            if 'models' in u:return await r.fulfill(status=200,headers=H,body=json.dumps({'data':[{'id':'claude-opus-x'},{'id':st['mod']}]}))
            if st['m']=='saldo':return await err(400,'Your credit balance is too low')
            if st['m']=='404' and json.loads(r.request.post_data)['model']!=st['mod']:return await err(404)
            ev=[{'type':'message_start'},{'type':'content_block_delta','delta':{'type':'thinking_delta','thinking':'zzz'}},{'type':'content_block_delta','delta':{'type':'text_delta','text':'El **área** real '}},{'type':'content_block_delta','delta':{'type':'text_delta','text':'es menor <img src=x onerror=window.PWN=1>'}},{'type':'message_delta','delta':{'stop_reason':'end_turn'}}]
            await r.fulfill(status=200,headers={**H,'content-type':'text/event-stream'},body=''.join(f"event: x\ndata: {json.dumps(e)}\n\n" for e in ev))
        await x.route(re.compile('^https?://'),h);await g.goto((D/'index.html').as_uri());await g.wait_for_timeout(500);await g.click('.sol-fab')
        async def q(t):
            await g.fill('#sol-q',t);await g.click('.sol-form .sol-send');await g.wait_for_timeout(350);return await g.locator('.sol-m.sol').last.inner_text()
        t=await q('¿Por qué sube la resistencia al bajar la superficie de contacto?');ok('responde a la duda sin conexión','menos superficie de contacto' in t and 'no puedo conversar' not in t,t)
        t=await q('ponme un ejemplo');ok('sigue con un ejemplo','80 W' in t,t)
        for a,z in {'por que se calienta un borne':'I² × R','que es el mppt':'MPPT','para que sirve la tierra':'tierra','key stop':'quién lo paró','que es la albedo':'lbedo','que es modbus':'odbus','que es el PR':'performance ratio'}.items(): t=await q(a);ok('sin conexión: '+a,z in t,t)
        t=await q('quién ganó el mundial');ok('no inventa y ofrece conectar','Esa no la tengo' in t and 'Conectar a Vega' in t,t);ok('nada sale sin clave',not st['n'])
        ids=await g.evaluate("(()=>{let u=new Set(LES.map(l=>l.id));return Charla.FAQ.filter(f=>f[1]&&!u.has(f[1])).map(f=>f[1])})()");ok('lecciones enlazadas existen',not ids,ids)
        await g.click('text=Conectar a Vega');await g.wait_for_timeout(100);await g.screenshot(path='/tmp/vega_con.png');await g.fill('#sol-k','hola');await g.click('.sol-con .sol-send');ok('rechaza lo que no es clave','no parece' in await g.inner_text('.sol-est'))
        st['m']='401';await g.fill('#sol-k',K);await g.click('.sol-con .sol-send');await g.wait_for_timeout(200);ok('clave no válida: no se guarda','no es válida' in await g.inner_text('.sol-est') and not await g.evaluate("localStorage.omVegaClave"))
        st['m']='ok';await g.click('.sol-con .sol-send');await g.wait_for_timeout(300);ok('conecta','¡Conectada!' in await g.inner_text('.sol-log'))
        t=await q('¿Y si está oxidado?');u,hd,pd=st['n'][-1];d=json.loads(pd);ok('conversa','El área real es menor' in t and 'zzz' not in t,t);ok('petición correcta',u.endswith('/v1/messages') and hd['x-api-key']==K and d['model']==st['mod'] and 'Eres Vega' in d['system'] and d['messages'][0]['role']=='user' and '<pantalla>' in d['messages'][-1]['content'],d)
        await q('¿Por qué?');d=json.loads(st['n'][-1][2]);ok('recuerda lo hablado',len(d['messages'])==3,d['messages']);ok('sin HTML ejecutado',not await g.evaluate('window.PWN'));await g.screenshot(path='/tmp/vega_chat.png')
        st['m']='404';st['mod']='claude-sonnet-y';t=await q('sigue');ok('cambia de modelo si se retira','El área' in t,t)
        for m,z in {'saldo':'no tiene saldo','red':'No hay conexión','401':'no es válida'}.items(): st['m']=m;t=await q('por qué se calienta un borne flojo');ok('fallo '+m+': avisa y contesta',z in t and 'I² × R' in t,t)
        ok('la clave no va en el progreso',K not in await g.evaluate("JSON.stringify(Object.entries(sessionStorage))+[...document.querySelectorAll('textarea,input')].map(e=>e.value).join()"))
        st['m']='ok';await g.reload();await g.wait_for_timeout(400);await g.click('.sol-fab');ok('sigue conectada al reabrir','El área' in await q('hola'))
        ok('sin desbordamiento',await g.evaluate('document.documentElement.scrollWidth')<=360)
        await g.click('text=Conexión');await g.click('text=Quitar la clave');ok('se puede quitar',not await g.evaluate("localStorage.omVegaClave"));ok('sin errores',not er,er[:3]);await b.close()
    print(sum(R),'/',len(R));sys.exit(0 if all(R) else 1)
asyncio.run(main())
