"""Relee OM_Academy.apk con código aparte del que lo construye: ZIP, firma v2, DEX (índices, orden, registros, saltos), manifiesto y recursos."""
import struct,hashlib,zlib,zipfile,sys,pathlib
from cryptography import x509
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes,serialization
P=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else pathlib.Path(__file__).resolve().parents[1]/'OM_Academy.apk');b=P.read_bytes();n=0
def ok(c,t):
    global n;n+=1
    if not c:print('FALLA',t);sys.exit(1)
u16=lambda d,o:struct.unpack_from('<H',d,o)[0];u32=lambda d,o:struct.unpack_from('<I',d,o)[0]
z=zipfile.ZipFile(P);ok(z.testzip() is None,'zip')
for i in z.infolist():
    if i.compress_type==0:o=i.header_offset;ok((o+30+u16(b,o+26)+u16(b,o+28))%4==0,'alineación '+i.filename)
ok(z.getinfo('resources.arsc').compress_type==0,'arsc sin comprimir')
# firma
eo=b.rindex(b'PK\5\6');cd=u32(b,eo+16);ok(b[cd-16:cd]==b'APK Sig Block 42','bloque de firma');sz=struct.unpack_from('<Q',b,cd-24)[0];st=cd-sz-8;ok(struct.unpack_from('<Q',b,st)[0]==sz,'tamaños del bloque');ok((cd-st)%4096==0,'bloque alineado')
q=st+8;v2=None
while q<cd-24:
    l,i=struct.unpack_from('<QI',b,q)
    if i==0x7109871a:v2=b[q+12:q+8+l]
    q+=8+l
ok(q==cd-24 and v2,'pares')
def lps(d):
    r=[];o=0
    while o<len(d):l=u32(d,o);ok(o+4+l<=len(d),'longitud');r.append(d[o+4:o+4+l]);o+=4+l
    return r
sg=lps(lps(v2)[0])[0];sd,sigs,pub=lps(sg);dg,certs,at=lps(sd);sig=lps(sigs)[0];ok(u32(sig,0)==0x103,'algoritmo')
key=serialization.load_der_public_key(pub);key.verify(lps(sig[4:])[0],sd,padding.PKCS1v15(),hashes.SHA256());c=x509.load_der_x509_certificate(lps(certs)[0])
ok(c.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)==pub,'certificado')
e=bytearray(b[eo:]);struct.pack_into('<I',e,16,st);h=[]
for s in (b[:st],b[cd:eo],bytes(e)):
    for i in range(0,len(s),1048576):k=s[i:i+1048576];h.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(k))+k).digest())
ok(hashlib.sha256(b'Z'+struct.pack('<I',len(h))+b''.join(h)).digest()==lps(lps(dg)[0][4:])[0],'resumen del contenido')
# dex
d=z.read('classes.dex');ok(d[:8]==b'dex\n035\0','magia');ok(u32(d,8)==zlib.adler32(d[12:]),'adler');ok(d[12:32]==hashlib.sha1(d[32:]).digest(),'sha1');ok(u32(d,32)==len(d),'tamaño')
def ul(o):
    r=s=0
    while 1:
        x=d[o];o+=1;r|=(x&127)<<s;s+=7
        if x<128:return r,o
H=[u32(d,56+4*i) for i in range(14)];S=[]
for i in range(H[0]):
    o=u32(d,H[1]+4*i);l,o=ul(o);e_=d.index(b'\0',o);S.append(d[o:e_].decode());ok(len(S[-1])==l,'cadena')
ok(S==sorted(set(S)),'cadenas ordenadas');T=[u32(d,H[3]+4*i) for i in range(H[2])];ok(T==sorted(set(T)),'tipos');ty=[S[t] for t in T];PR=[]
for i in range(H[4]):
    a,r,p=struct.unpack_from('<III',d,H[5]+12*i);ps=[u16(d,p+4+2*k) for k in range(u32(d,p))] if p else [];ok(p%4==0,'lista');PR.append((r,ps));sh=''.join('L' if ty[x][0] in 'L[' else ty[x] for x in [r]+ps);ok(S[a]==sh,'shorty')
ok(PR==sorted(PR),'protos')
FI=[struct.unpack_from('<HHI',d,H[7]+8*i) for i in range(H[6])];ME=[struct.unpack_from('<HHI',d,H[9]+8*i) for i in range(H[8])];ok(ME==sorted(ME,key=lambda m:(m[0],m[2],m[1])),'métodos');ok(FI==sorted(FI,key=lambda m:(m[0],m[2],m[1])),'campos')
mo=u32(d,52);mp=[struct.unpack_from('<HHII',d,mo+4+12*i) for i in range(u32(d,mo))];ok([m[3] for m in mp]==sorted(m[3] for m in mp),'mapa')
OP={0x0a:1,0x0c:1,0x0e:1,0x0f:1,0x12:1,0x14:3,0x1a:2,0x22:2,0x38:2,0x54:2,0x5b:2,0x6e:3,0x6f:3,0x70:3,0x71:3};names=[]
for i in range(H[10]):
    ci,ac,su,_,sf,_,cdx,_=struct.unpack_from('<8I',d,H[11]+32*i);o=cdx;cnt=[]
    for _ in range(4):x,o=ul(o);cnt.append(x)
    for _ in range(cnt[1]):_,o=ul(o);_,o=ul(o)
    for g in (2,3):
        idx=0
        for _ in range(cnt[g]):
            x,o=ul(o);idx+=x;acc,o=ul(o);co,o=ul(o);m=ME[idx];ok(m[0]==ci,'método propio');nm=S[m[2]];names.append(ty[ci]+nm);ok(co%4==0,'código');regs,ins,outs,tr,_,sz=struct.unpack_from('<HHHHII',d,co);ok(ins==1+len(PR[m[1]][1]),'entradas '+nm);ok((nm=='<init>')==bool(acc&0x10000),'constructor')
            pc=0;starts=set();j=[];c0=co+16;last=0;kind={regs-ins:ty[ci],**{regs-ins+1+k:ty[t] for k,t in enumerate(PR[m[1]][1])}};res=None
            while pc<sz:
                starts.add(pc);w=c0+2*pc;op=d[w];ok(op in OP,'opcode');A=d[w+1]
                if op in(0x6e,0x6f,0x70,0x71):
                    k=A>>4;r=[(u16(d,w+4)>>(4*q))&15 for q in range(min(k,4))];mm=ME[u16(d,w+2)];pp=PR[mm[1]][1];ok(k==len(pp)+(op!=0x71),'argumentos');ok(k<=outs,'salidas');ok(all(x<regs for x in r),'registros');want=([] if op==0x71 else [ty[mm[0]]])+[ty[t] for t in pp]
                    for x,t in zip(r,want):ok(x in kind,'registro sin valor');ok((t in 'ZI')==(kind[x] in 'ZI'),f'tipo {t} {kind[x]} en {nm}')
                    res=ty[PR[mm[1]][0]]
                elif op in(0x0a,0x0c):ok(last in(0x6e,0x6f,0x70,0x71) and (res=='Z')==(op==0x0a),'resultado');kind[A]=res
                elif op==0x1a:ok(u16(d,w+2)<len(S),'cadena');kind[A]='Ljava/lang/String;'
                elif op==0x22:kind[A]=ty[u16(d,w+2)]
                elif op==0x14:kind[A]='I'
                elif op==0x12:kind[A&15]='I'
                elif op==0x54:f=FI[u16(d,w+2)];ok(kind[A>>4]==ty[f[0]],'objeto');kind[A&15]=ty[f[1]]
                elif op==0x5b:f=FI[u16(d,w+2)];ok(kind[A>>4]==ty[f[0]] and kind[A&15]==ty[f[1]],'campo')
                elif op==0x38:j.append(pc+struct.unpack_from('<h',d,w+2)[0])
                last=op;pc+=OP[op]
            ok(pc==sz and last in(0x0e,0x0f),'final');ok(all(x in starts for x in j),'saltos')
# axml
def cadenas(x,o):
    c,_,f,s=struct.unpack_from('<IIII',x,o+8);r=[]
    for i in range(c):
        q=o+s+u32(x,o+28+4*i)
        if f&256:l=x[q+1];r.append(x[q+2:q+2+l].decode())
        else:l=u16(x,q);r.append(x[q+2:q+2+2*l].decode('utf-16-le'))
    return r
def axml(x):
    ok(u16(x,0)==3 and u32(x,4)==len(x),'axml');o=8;out=[];dep=0
    while o<len(x):
        t,hs,s=struct.unpack_from('<HHI',x,o)
        if t==1:L=cadenas(x,o)
        elif t==0x180:ids=[u32(x,o+8+4*i) for i in range((s-8)//4)];ok(ids==sorted(ids),'ids')
        elif t==0x102:
            dep+=1;nm=u32(x,o+20);k=u16(x,o+28);at={};pv=0
            for i in range(k):
                a=o+36+20*i;ns,an,raw=struct.unpack_from('<III',x,a);ty_=x[a+15];v=u32(x,a+16)
                if ns!=0xffffffff:ok(ids[an]>pv,'orden de atributos');pv=ids[an]
                at[L[an]]=L[v] if ty_==3 else v
            out.append((L[nm],at));ok(s==36+20*k,'elemento')
        elif t==0x103:dep-=1
        o+=s
    ok(o==len(x) and dep==0,'cierre');return out
M=axml(z.read('AndroidManifest.xml'));g=dict((k,a) for k,a in M);ok('L'+g['activity']['name'].replace('.','/')+';<init>' in names,'actividad existe en el código');ok(g['manifest']['package'] in g['activity']['name'],'paquete')
# recursos
r=z.read('resources.arsc');ok(u16(r,0)==2 and u32(r,4)==len(r),'tabla');G=cadenas(r,12);pk=12+u32(r,16);ok(u16(r,pk)==0x200 and pk+u32(r,pk+4)==len(r) and u32(r,pk+8)==127,'paquete de recursos');o=pk+288;tab={}
while o<len(r):
    t,hs,s=struct.unpack_from('<HHI',r,o)
    if t==0x201:
        k=u32(r,o+12);es=u32(r,o+16);dens=u16(r,o+20+14);sdk=u16(r,o+20+24)
        for i in range(k):
            x=u32(r,o+hs+4*i)
            if x!=0xffffffff:a=o+es+x;tab.setdefault(0x7f010000+i,{})[(dens,sdk)]=G[u32(r,a+12)]
    o+=s
ok(o==len(r),'fin de recursos');[ok(f in z.namelist(),f) for v in tab.values() for f in v.values()];ok(g['application']['icon'] in tab and (0xfffe,26) in tab[g['application']['icon']],'icono')
for _,a in axml(z.read('res/icono.xml')):
    if a:ok(a['drawable'] in tab,'capas del icono')
ok(all('assets/'+f in z.namelist() for f in ('index.html','edicion0.js','base_index.js','base_lab.js','noticias.js','movil.css')),'contenido web')
print(n,'comprobaciones del instalador, sin fallos.',g['manifest']['package'],g['manifest']['versionName'],'Android API',g['uses-sdk']['minSdkVersion'],'a',g['uses-sdk']['targetSdkVersion']);print('Huella SHA-256 del certificado:',c.fingerprint(hashes.SHA256()).hex())
