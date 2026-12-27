"""Extrae todas las igualdades numéricas de explicaciones y ejercicios (40 variantes de los generados) y las recalcula aparte."""
import asyncio,subprocess,time,pathlib,sys,re,math
from playwright.async_api import async_playwright
D=str(pathlib.Path(__file__).resolve().parents[1]/'dist')
JS="""()=>{let out=[];const add=(w,t)=>out.push([w,t]);LES.forEach(l=>l.ex.forEach(e=>{if(e.gen){for(let i=0;i<40;i++){let g=e.gen();add(l.id+' '+e.q,g[2]);out.push([l.id+' '+e.q,null,g[0],g[1],g[2]])}}else{[e.x,e.why,...(e.ej||[]),e.ojo].filter(Boolean).forEach(t=>add(l.id,t));if(e.t==='n')out.push([l.id,null,e.q,e.a,e.why])}if(e.t==='c'&&new Set(e.opts).size!==e.opts.length)add('DUP',e.q);if(e.t==='m'&&new Set(e.pairs.map(p=>p[0])).size!==e.pairs.length)add('DUPM',e.q)}));return out}"""
def num(s): return float(s.replace('.','').replace(',','.')) if re.search(r'\.\d{3}(\D|$)',s) or ',' in s or '.' not in s else float(s)
N=r'\d[\d.]*(?:,\d+)?'
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8780','--bind','127.0.0.1','-d',D],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();await pg.goto('http://127.0.0.1:8780/index.html');rows=await pg.evaluate(JS);await b.close()
    srv.kill();n=0;bad=set();ans=set();na=0
    for r in rows:
        if r[1] is not None:
            if r[0].startswith('DUP'): bad.add(('DUP',r[1]));continue
            t=re.sub(r'('+N+r')²',lambda k:str(int(num(k[1])**2)),re.sub(r'<[^>]+>','',r[1]).replace('−','-'))
            # expresión = resultado (con unidades intermedias toleradas)
            for m in re.finditer(r'((?:[(]?\s*'+N+r'\s*%?\s*[)]?\s*[×÷+\-]\s*)+[(]?\s*'+N+r'\s*[)]?)\s*(?:[a-zA-ZΩ°µ²/%]*)\s*([=≈])\s*(-?'+N+')',t):
                ex,_,res=m.groups();e=re.sub(N,lambda k:repr(num(k[0].rstrip('.'))),ex).replace('×','*').replace('÷','/').replace('%','/100')
                if e.count('(')!=e.count(')'): e=e.replace('(','').replace(')','') if '(' not in ex or ')' not in ex else e
                try: v=eval(e)
                except Exception: continue
                pre=t[:m.start()].rstrip();post=t[m.end():].lstrip()
                if pre.lower().endswith('raíz de'): v=math.sqrt(v)
                if pre.rstrip('× ').endswith('½'): v/=2
                if pre.endswith('-'): v=eval('-'+e)
                if post[:1] in '-+×÷' and post[:1]: continue
                n+=1;x=num(res.rstrip('.'))
                if not any(math.isclose(v*k,x,rel_tol=.03 if _=='≈' else .006,abs_tol=.006) for k in (1,100,.01,1000,.001,1e6,1e-6)): bad.add((r[0],m[0]))
        else:
            na+=1;nums=[num(k.rstrip('.')) for k in re.findall(N,r[4].replace('−','-'))]
            if not any(math.isclose(abs(r[3]),x*k,rel_tol=.006,abs_tol=.006) for x in nums for k in (1,.001,1000)): ans.add((r[0],r[2],r[3],r[4]))
    print(n,'operaciones recalculadas;',na,'respuestas contrastadas con su explicación')
    for x in sorted(bad): print('REVISAR',x)
    for x in sorted(ans,key=str)[:40]: print('RESPUESTA',x)
    sys.exit(1 if bad or ans else 0)
asyncio.run(main())
