"""Construye OM_Academy.apk sin el SDK de Android: escribe DEX, AXML, resources.arsc y firma APK v2 según las especificaciones públicas de AOSP."""
import re,struct,hashlib,zlib,zipfile,io,sys,pathlib,json,shutil,datetime
from cryptography.hazmat.primitives.asymmetric import rsa,padding
from cryptography.hazmat.primitives import hashes,serialization
from cryptography import x509
from cryptography.x509.oid import NameOID
H=pathlib.Path(__file__).resolve().parent;B=H.parent
PKG='app.omacademy';VC=16;VN='16.0';MIN=24;TGT=34
# ---------------------------------------------------------------- DEX
def uleb(n):
    o=b''
    while 1:
        b=n&127;n>>=7
        if n:o+=bytes([b|128])
        else:return o+bytes([b])
class M: # método referido: clase, nombre, retorno, params
    def __init__(s,c,n,r,*p): s.c,s.n,s.r,s.p=c,n,r,tuple(p);s.k=(c,n,r,s.p)
class Dex:
    def __init__(s): s.S=set();s.T=set();s.P=set();s.F=set();s.Me=set();s.cls=[]
    def t(s,x): s.T.add(x);s.S.add(x)
    def meth(s,m):
        s.t(m.c);s.t(m.r);[s.t(p) for p in m.p];s.S.add(m.n);sh=''.join(('L' if x[0] in 'L[' else x) for x in (m.r,)+m.p);s.S.add(sh);s.P.add((m.r,m.p));s.Me.add(m.k)
    def field(s,f): [s.t(x) for x in (f[0],f[1])];s.S.add(f[2]);s.F.add(f) # clase,tipo,nombre
    def build(s):
        for c in s.cls:
            s.t(c['n']);s.t(c['s']);s.S.add(c['src'])
            for f in c['f']:s.field(f[0])
            for m in c['d']+c['v']:
                s.meth(m['m'])
                for op in m['code']:
                    for a in op[1:]:
                        if isinstance(a,M):s.meth(a)
                        elif isinstance(a,tuple) and a[0]=='str':s.S.add(a[1])
                        elif isinstance(a,tuple) and a[0]=='type':s.t(a[1])
                        elif isinstance(a,tuple) and a[0]=='field':s.field(a[1])
        S=sorted(s.S,key=lambda x:x.encode('utf-16-be'));si={x:i for i,x in enumerate(S)}
        T=sorted(s.T,key=lambda x:si[x]);ti={x:i for i,x in enumerate(T)}
        P=sorted(s.P,key=lambda p:(ti[p[0]],[ti[x] for x in p[1]]));pi={x:i for i,x in enumerate(P)}
        F=sorted(s.F,key=lambda f:(ti[f[0]],si[f[2]],ti[f[1]]));fi={x:i for i,x in enumerate(F)}
        Me=sorted(s.Me,key=lambda m:(ti[m[0]],si[m[1]],pi[(m[2],m[3])]));mi={x:i for i,x in enumerate(Me)}
        C=s.cls
        o_s=0x70;o_t=o_s+4*len(S);o_p=o_t+4*len(T);o_f=o_p+12*len(P);o_m=o_f+8*len(F);o_c=o_m+8*len(Me);o_d=o_c+32*len(C)
        data=bytearray();mp=[];off=lambda:o_d+len(data)
        def al():
            while off()%4:data.append(0)
        # código
        code={}
        al();start=off();n=0
        for c in C:
            for m in c['d']+c['v']:
                al();code[m['m'].k]=off();ins=s.asm(m['code'],si,ti,fi,mi);assert len(ins)%2==0
                data.extend(struct.pack('<HHHHII',m['regs'],m['ins'],m['outs'],0,0,len(ins)//2)+ins);n+=1
        mp.append((0x2001,n,start))
        # listas de tipos
        al();tl={};start=off()
        for p in P:
            if p[1] and p[1] not in tl:
                al();tl[p[1]]=off();data.extend(struct.pack('<I',len(p[1]))+b''.join(struct.pack('<H',ti[x]) for x in p[1]))
        if tl:mp.append((0x1001,len(tl),start))
        start=off();so=[]
        for x in S:so.append(off());data.extend(uleb(len(x.encode('utf-16-le'))//2)+x.encode('utf-8')+b'\0');assert x.isascii()
        mp.append((0x2002,len(S),start))
        start=off();cd={}
        for c in C:
            cd[c['n']]=off();b=uleb(0)+uleb(len(c['f']))+uleb(len(c['d']))+uleb(len(c['v']));pr=0
            for f,a in sorted(c['f'],key=lambda f:fi[f[0]]):b+=uleb(fi[f]-pr)+uleb(a);pr=fi[f]
            for g in ('d','v'):
                pr=0
                for m in sorted(c[g],key=lambda m:mi[m['m'].k]):i=mi[m['m'].k];b+=uleb(i-pr)+uleb(m['acc'])+uleb(code[m['m'].k]);pr=i
            data.extend(b)
        mp.append((0x2000,len(C),start));al();o_map=off()
        full=[(0,1,0),(1,len(S),o_s),(2,len(T),o_t),(3,len(P),o_p)]+([(4,len(F),o_f)] if F else [])+[(5,len(Me),o_m),(6,len(C),o_c)]+sorted(mp,key=lambda x:x[2])+[(0x1000,1,o_map)]
        data.extend(struct.pack('<I',len(full))+b''.join(struct.pack('<HHII',a,0,b,c) for a,b,c in full))
        ids=b''.join(struct.pack('<I',x) for x in so)+b''.join(struct.pack('<I',si[x]) for x in T)
        sh=lambda p:''.join(('L' if x[0] in 'L[' else x) for x in (p[0],)+p[1])
        ids+=b''.join(struct.pack('<III',si[sh(p)],ti[p[0]],tl.get(p[1],0)) for p in P)
        ids+=b''.join(struct.pack('<HHI',ti[f[0]],ti[f[1]],si[f[2]]) for f in F)+b''.join(struct.pack('<HHI',ti[m[0]],pi[(m[2],m[3])],si[m[1]]) for m in Me)
        ids+=b''.join(struct.pack('<8I',ti[c['n']],c['acc'],ti[c['s']],0,si[c['src']],0,cd[c['n']],0) for c in C)
        size=o_d+len(data);assert 0x70+len(ids)==o_d
        rest=struct.pack('<IIIIII',size,0x70,0x12345678,0,0,o_map)+struct.pack('<14I',len(S),o_s,len(T),o_t,len(P),o_p,len(F),o_f if F else 0,len(Me),o_m,len(C),o_c,len(data),o_d)+ids+bytes(data)
        sig=hashlib.sha1(rest).digest();return b'dex\n035\0'+struct.pack('<I',zlib.adler32(sig+rest)&0xffffffff)+sig+rest
    def asm(s,ops,si,ti,fi,mi):
        # dos pasadas para los saltos
        sz={'invoke':3,'mro':1,'mr':1,'str':2,'c4':1,'c32':3,'new':2,'iput':2,'iget':2,'ifeqz':2,'retv':1,'ret':1,'label':0}
        pc=0;lab={}
        for o in ops:
            if o[0]=='label':lab[o[1]]=pc
            pc+=sz[o[0].split('-')[0]]
        out=b'';pc=0
        for o in ops:
            k=o[0]
            if k.startswith('invoke'):
                op={'virtual':0x6e,'super':0x6f,'direct':0x70,'static':0x71}[k[7:]];r=list(o[2:]);n=len(r);assert n<=5 and all(x<16 for x in r);g=r[4] if n==5 else 0;r=(r+[0]*5)[:4]
                need=sum(2 if p in 'JD' else 1 for p in o[1].p)+(0 if op==0x71 else 1);assert n==need,(o[1].k,n,need)
                out+=bytes([op,(n<<4)|g])+struct.pack('<H',mi[o[1].k])+struct.pack('<H',r[0]|r[1]<<4|r[2]<<8|r[3]<<12)
            elif k=='mro':out+=bytes([0x0c,o[1]])
            elif k=='mr':out+=bytes([0x0a,o[1]])
            elif k=='str':out+=bytes([0x1a,o[1]])+struct.pack('<H',si[o[2][1]])
            elif k=='c4':out+=bytes([0x12,(o[2]&15)<<4|o[1]])
            elif k=='c32':out+=bytes([0x14,o[1]])+struct.pack('<I',o[2]&0xffffffff)
            elif k=='new':out+=bytes([0x22,o[1]])+struct.pack('<H',ti[o[2][1]])
            elif k in('iput','iget'):out+=bytes([0x5b if k=='iput' else 0x54,o[2]<<4|o[1]])+struct.pack('<H',fi[o[3][1]])
            elif k=='ifeqz':out+=bytes([0x38,o[1]])+struct.pack('<h',lab[o[2]]-pc)
            elif k=='retv':out+=b'\x0e\0'
            elif k=='ret':out+=bytes([0x0f,o[1]])
            pc+=sz[k.split('-')[0]]
        return out
def dex():
    A='Lapp/omacademy/MainActivity;';C='Lapp/omacademy/Enlaces;';ACT='Landroid/app/Activity;';W='Landroid/webkit/WebView;';WS='Landroid/webkit/WebSettings;';WC='Landroid/webkit/WebViewClient;';CC='Landroid/webkit/WebChromeClient;';CX='Landroid/content/Context;';BU='Landroid/os/Bundle;';STR='Ljava/lang/String;';WI='Landroid/view/Window;';IN='Landroid/content/Intent;';UR='Landroid/net/Uri;'
    fw=('field',(A,W,'web'));fa=('field',(C,ACT,'act'));V='V';d=Dex()
    I=lambda k,m,*r:('invoke-'+k,m)+r
    sets=[I('virtual',M(WS,n,V,'Z'),1,2) for n in ('setJavaScriptEnabled','setDomStorageEnabled','setAllowUniversalAccessFromFileURLs')]
    # onCreate: v0 web, v1 ajustes/ventana, v2 valor, v3 cliente, v4 this, v5 bundle
    on=[I('super',M(ACT,'onCreate',V,BU),4,5),
        I('virtual',M(ACT,'getWindow',WI),4),('mro',1),('c32',2,-0x80000000),I('virtual',M(WI,'addFlags',V,'I'),1,2),('c32',2,0xFF07102A),I('virtual',M(WI,'setStatusBarColor',V,'I'),1,2),I('virtual',M(WI,'setNavigationBarColor',V,'I'),1,2),
        ('new',0,('type',W)),I('direct',M(W,'<init>',V,CX),0,4),('iput',0,4,fw),
        I('virtual',M(W,'getSettings',WS),0),('mro',1),('c4',2,1),*sets,('c4',2,0),I('virtual',M(WS,'setAllowFileAccess',V,'Z'),1,2),
        ('c32',2,0xFF0A1633),I('virtual',M(W,'setBackgroundColor',V,'I'),0,2),
        ('new',3,('type',C)),I('direct',M(C,'<init>',V,ACT),3,4),I('virtual',M(W,'setWebViewClient',V,WC),0,3),
        ('new',3,('type',CC)),I('direct',M(CC,'<init>',V),3),I('virtual',M(W,'setWebChromeClient',V,CC),0,3),
        I('virtual',M(ACT,'setContentView',V,'Landroid/view/View;'),4,0),('str',2,('str','file:///android_asset/index.html')),I('virtual',M(W,'loadUrl',V,STR),0,2),('retv',)]
    back=[('iget',0,2,fw),I('virtual',M(W,'canGoBack','Z'),0),('mr',1),('ifeqz',1,'x'),I('virtual',M(W,'goBack',V),0),('retv',),('label','x'),I('super',M(ACT,'onBackPressed',V),2),('retv',)]
    # Enlaces: lo que empieza por http se abre en el navegador del teléfono
    sh=[('str',0,('str','http')),I('virtual',M(STR,'startsWith','Z',STR),5,0),('mr',0),('ifeqz',0,'no'),
        ('new',0,('type',IN)),('str',1,('str','android.intent.action.VIEW')),I('static',M(UR,'parse',UR,STR),5),('mro',2),I('direct',M(IN,'<init>',V,STR,UR),0,1,2),
        ('iget',1,3,fa),I('virtual',M(ACT,'startActivity',V,IN),1,0),('c4',0,1),('ret',0),('label','no'),('c4',0,0),('ret',0)]
    d.cls=[dict(n=A,s=ACT,acc=1,src='MainActivity.java',f=[(fw[1],2)],d=[dict(m=M(A,'<init>',V),acc=0x10001,regs=1,ins=1,outs=1,code=[I('direct',M(ACT,'<init>',V),0),('retv',)])],
             v=[dict(m=M(A,'onCreate',V,BU),acc=4,regs=6,ins=2,outs=2,code=on),dict(m=M(A,'onBackPressed',V),acc=1,regs=3,ins=1,outs=1,code=back)]),
           dict(n=C,s=WC,acc=0,src='Enlaces.java',f=[(fa[1],0x12)],d=[dict(m=M(C,'<init>',V,ACT),acc=0x10000,regs=2,ins=2,outs=1,code=[I('direct',M(WC,'<init>',V),0),('iput',1,0,fa),('retv',)])],
             v=[dict(m=M(C,'shouldOverrideUrlLoading','Z',W,STR),acc=1,regs=6,ins=3,outs=3,code=sh)])]
    return d.build()
# ---------------------------------------------------------------- AXML y arsc
def pool(L,utf8=False):
    off=[];d=b''
    for s in L:
        off.append(len(d))
        if utf8:e=s.encode();ln=lambda n:bytes([n]) if n<128 else bytes([n>>8|128,n&255]);d+=ln(len(s))+ln(len(e))+e+b'\0'
        else:d+=struct.pack('<H',len(s))+s.encode('utf-16-le')+b'\0\0'
    d+=b'\0'*(-len(d)%4);h=28+4*len(L);return struct.pack('<HHIIIIII',1,28,h+len(d),len(L),0,256 if utf8 else 0,h,0)+b''.join(struct.pack('<I',o) for o in off)+d
NS='http://schemas.android.com/apk/res/android'
AT=dict(theme=0x01010000,label=0x01010001,icon=0x01010002,name=0x01010003,exported=0x01010010,launchMode=0x0101001d,configChanges=0x0101001f,drawable=0x01010199,minSdkVersion=0x0101020c,versionCode=0x0101021b,versionName=0x0101021c,windowSoftInputMode=0x0101022b,targetSdkVersion=0x01010270,allowBackup=0x01010280,hardwareAccelerated=0x010102d3,roundIcon=0x0101052c)
def axml(tree):
    """tree=(etiqueta,{attr:valor},[hijos]); valor: str | ('ref',n) | ('int',n) | ('hex',n) | bool; atributos sin espacio de nombres con '@'"""
    used=set();strs=[]
    def scan(n):
        used.update(k for k in n[1] if k[0]!='@');strs.append(n[0])
        for k,v in n[1].items():
            if k[0]=='@':strs.append(k[1:])
            if isinstance(v,str):strs.append(v)
        [scan(c) for c in n[2]]
    scan(tree);A=sorted(used,key=lambda k:AT[k]);L=A+[x for x in dict.fromkeys(['android',NS]+strs) if x not in A];ix={x:i for i,x in enumerate(L)};N=0xffffffff;out=b''
    def node(n):
        nonlocal out
        its=sorted(n[1].items(),key=lambda kv:(kv[0][0]=='@',AT.get(kv[0],0)));a=b''
        for k,v in its:
            raw=N
            if isinstance(v,bool):t,d=0x12,0xffffffff if v else 0
            elif isinstance(v,str):raw=ix[v];t,d=3,raw
            else:t,d={'ref':1,'int':0x10,'hex':0x11}[v[0]],v[1]
            a+=struct.pack('<IIIHBBI',N if k[0]=='@' else ix[NS],ix[k.lstrip('@')],raw,8,0,t,d)
        out+=struct.pack('<HHIIIIIHHHHHH',0x102,16,36+len(a),1,N,N,ix[n[0]],20,20,len(its),0,0,0)+a
        [node(c) for c in n[2]];out+=struct.pack('<HHIIIII',0x103,16,24,1,N,N,ix[n[0]])
    node(tree);ns=lambda t:struct.pack('<HHIIIII',t,16,24,1,N,ix['android'],ix[NS])
    body=pool(L)+struct.pack('<HHI',0x180,8,8+4*len(A))+b''.join(struct.pack('<I',AT[a]) for a in A)+ns(0x100)+out+ns(0x101);return struct.pack('<HHI',3,8,8+len(body))+body
def arsc(entries):
    """entries: [(nombre,{config:(archivo)})], config: (densidad,sdk)"""
    files=[f for _,c in entries for f in c.values()];g=pool(files,True);gi={f:i for i,f in enumerate(files)};keys=pool([n for n,_ in entries],True);types=pool(['mipmap'],True);n=len(entries)
    spec=struct.pack('<HHIBBHI',0x202,16,16+4*n,1,0,0,n)+b''.join(struct.pack('<I',(0x100 if len(c)>1 else 0)|(0x400 if any(k[1] for k in c) else 0)) for _,c in entries)
    ty=b''
    for cfg in sorted({k for _,c in entries for k in c}):
        dens,sdk=cfg;conf=struct.pack('<IHHHHBBHBBBBHHHH',64,0,0,0,0,0,0,dens,0,0,0,0,0,0,sdk,0);conf+=b'\0'*(64-len(conf));offs=b'';ent=b''
        for i,(_,c) in enumerate(entries):
            if cfg in c:offs+=struct.pack('<I',len(ent));ent+=struct.pack('<HHI',8,0,i)+struct.pack('<HBBI',8,0,3,gi[c[cfg]])
            else:offs+=struct.pack('<I',0xffffffff)
        hs=20+64;ty+=struct.pack('<HHIBBHII',0x201,hs,hs+len(offs)+len(ent),1,0,0,n,hs+len(offs))+conf+offs+ent
    hp=288;name=PKG.encode('utf-16-le').ljust(256,b'\0');body=types+keys+spec+ty
    pk=struct.pack('<HHII',0x200,hp,hp+len(body),0x7f)+name+struct.pack('<IIIII',hp,0,hp+len(types),0,0)+body;assert len(name)+32==hp
    return struct.pack('<HHII',2,12,12+len(g)+len(pk),1)+g+pk
# ---------------------------------------------------------------- firma APK v2
def llave():
    k=H/'clave_firma.pem'
    if not k.exists():
        key=rsa.generate_private_key(65537,2048);n=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'O&M Academy')]);t=datetime.datetime(2026,1,1)
        c=x509.CertificateBuilder().subject_name(n).issuer_name(n).public_key(key.public_key()).serial_number(1).not_valid_before(t).not_valid_after(t.replace(year=2056)).sign(key,hashes.SHA256())
        k.write_bytes(key.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption())+c.public_bytes(serialization.Encoding.PEM))
    b=k.read_bytes();return serialization.load_pem_private_key(b,None),x509.load_pem_x509_certificate(b[b.index(b'-----BEGIN CERT'):])
lp=lambda b:struct.pack('<I',len(b))+b
def resumen(secs):
    ds=[]
    for s in secs:
        for i in range(0,len(s),1<<20):c=s[i:i+(1<<20)];ds.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(c))+c).digest())
    return hashlib.sha256(b'\x5a'+struct.pack('<I',len(ds))+b''.join(ds)).digest()
def firmar(z):
    e=z.rindex(b'PK\5\6');cd=struct.unpack_from('<I',z,e+16)[0];body,cen,eo=z[:cd],z[cd:e],bytearray(z[e:]);key,cert=llave()
    dig=resumen([body,cen,bytes(eo)]);der=cert.public_bytes(serialization.Encoding.DER);pub=key.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    sd=lp(lp(struct.pack('<I',0x0103)+lp(dig)))+lp(lp(der))+lp(b'')
    sig=key.sign(sd,padding.PKCS1v15(),hashes.SHA256());signer=lp(sd)+lp(lp(struct.pack('<I',0x0103)+lp(sig)))+lp(pub);v2=lp(lp(signer))
    pair=struct.pack('<QI',4+len(v2),0x7109871a)+v2;tot=8+len(pair)+8+16
    pad=-tot%4096;pad+=4096 if pad<12 else 0 # bloque de relleno, como apksigner
    pair+=struct.pack('<QI',pad-8,0x42726577)+b'\0'*(pad-12);size=len(pair)+24
    blk=struct.pack('<Q',size)+pair+struct.pack('<Q',size)+b'APK Sig Block 42';struct.pack_into('<I',eo,16,cd+len(blk));return body+blk+cen+bytes(eo)
# ---------------------------------------------------------------- montaje
ARR='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><script src="edicion0.js"></script><script src="__BASE__"></script><script>(function(){window.NATIVO=__V__;window.OMV=__V__;var L=localStorage,h=null;try{var p=JSON.parse(L.getItem('omPaq')||'null');if(p){var n=+(L.getItem('omPaqIntento')||0);if(!(p.v>window.OMV)||n>=3){if(n>=3){var m=JSON.parse(L.getItem('omPaqMalas')||'[]');m.push(p.v);L.setItem('omPaqMalas',JSON.stringify(m.slice(-10)))}L.removeItem('omPaq');L.removeItem('omPaqIntento')}else{if('__PAG__'==='index.html')L.setItem('omPaqIntento',n+1);h=p.pag['__PAG__'];h=h&&h.slice(h.indexOf('<title>'))}}}catch(e){h=null;try{L.removeItem('omPaq')}catch(_){}}document.write(h||window.OMbase);window.OMbase=null})()</script>'''
def main():
    web=H/'web';shutil.rmtree(web,ignore_errors=True);shutil.copytree(B/'dist',web)
    sys.path.insert(0,str(B/'publicar'));import empaquetar as E
    (web/'actualiza.js').write_text(E.lee('actualiza.js'))
    ed=sorted((B/'revista').glob('*.json'))[-1].read_text();(web/'edicion0.js').write_text('window.ED0='+json.dumps(json.loads(ed),ensure_ascii=False).replace('<','\\u003c')+'\n')
    # cada página arranca con un lanzador: usa el paquete descargado si es más nuevo; si falla tres veces seguidas, vuelve a lo instalado
    for n in ('index.html','lab.html'):
        h=(web/n).read_text();base=h[re.search(r'<title>',h).start():]
        (web/('base_'+n.replace('.html','.js'))).write_text('window.OMbase='+json.dumps(base,ensure_ascii=False).replace('</','<\\/')+'\n')
        (web/n).write_text(ARR.replace('__PAG__',n).replace('__BASE__','base_'+n.replace('.html','.js')).replace('__V__',str(VC)))
    R=lambda i:('ref',0x7f010000+i)
    man=('manifest',{'versionCode':('int',VC),'versionName':VN,'@package':PKG},[('uses-sdk',{'minSdkVersion':('int',MIN),'targetSdkVersion':('int',TGT)},[]),('uses-permission',{'name':'android.permission.INTERNET'},[]),('uses-permission',{'name':'android.permission.VIBRATE'},[]),
        ('application',{'theme':('ref',0x01030006),'label':'O&M Academy','icon':R(0),'allowBackup':True,'hardwareAccelerated':True},[
          ('activity',{'name':PKG+'.MainActivity','exported':True,'launchMode':('int',1),'configChanges':('hex',0x40000000|0x1fb0|0x80),'windowSoftInputMode':('hex',0x10)},[('intent-filter',{},[('action',{'name':'android.intent.action.MAIN'},[]),('category',{'name':'android.intent.category.LAUNCHER'},[])])])])])
    ico=('adaptive-icon',{},[('background',{'drawable':R(1)},[]),('foreground',{'drawable':R(2)},[])])
    F=[('AndroidManifest.xml',axml(man)),('classes.dex',dex()),('resources.arsc',arsc([('icono',{(640,0):'res/icono.png',(0xfffe,26):'res/icono.xml'}),('fondo',{(640,0):'res/fondo.png'}),('frente',{(640,0):'res/frente.png'})])),('res/icono.xml',axml(ico))]
    F+=[(f'res/{n}.png',(H/f'{n}.png').read_bytes()) for n in('icono','fondo','frente')]+[('assets/'+p.relative_to(web).as_posix(),p.read_bytes()) for p in sorted(web.rglob('*')) if p.is_file()]
    bio=io.BytesIO();z=zipfile.ZipFile(bio,'w')
    for n,b in F:
        i=zipfile.ZipInfo(n,(2026,1,1,0,0,0));st=n.endswith(('.arsc','.png'));i.compress_type=0 if st else 8;i.external_attr=0o644<<16
        if st:
            k=-(bio.tell()+30+len(n))%4
            i.extra=struct.pack('<HH',0xd935,k)+b'\0'*k if k else b''
        z.writestr(i,b)
    z.close();out=B/'OM_Academy.apk';out.write_bytes(firmar(bio.getvalue()));print(out,out.stat().st_size)
if __name__=='__main__':main()
