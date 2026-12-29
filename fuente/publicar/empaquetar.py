"""Uso: python3 publicar/empaquetar.py VERSION carpeta_repositorio ["notas"]
Crea app/paquete.json (el curso en un archivo) y app/version.json (versión, huella y firma) para que las apps instaladas se actualicen solas."""
import re,json,hashlib,sys,pathlib
from cryptography.hazmat.primitives.asymmetric import rsa,padding
from cryptography.hazmat.primitives import hashes,serialization
B=pathlib.Path(__file__).resolve().parents[1];D=B/'dist';KEY=B/'publicar'/'clave_actualizaciones.pem'
NATIVO=16 # APK mínimo que necesita este contenido
def clave():
    if not KEY.exists():
        if '--clave-nueva' not in sys.argv:sys.exit('Falta publicar/clave_actualizaciones.pem. Una clave distinta no sirve: las apps instaladas rechazarían la actualización.')
        k=rsa.generate_private_key(65537,2048);KEY.write_bytes(k.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption()))
    return serialization.load_pem_private_key(KEY.read_bytes(),None)
modulo=lambda:format(clave().public_key().public_numbers().n,'0512x')
def lee(n):
    t=(D/n).read_text()
    if n=='actualiza.js':t=t.replace('__CLAVE__',modulo())
    return t
def pagina(n,v):
    h=(D/n).read_text()
    def js(m):
        t=lee(m[1]);assert '</script' not in t.lower() and '<!--' not in t,m[1];return '<script>'+t+'\n</script>'
    h=re.sub(r'<script src="([\w.]+)"></script>',js,h);h=re.sub(r'<link rel="stylesheet" href="([\w.]+\.css)">',lambda m:'<style>'+lee(m[1])+'</style>',h)
    assert not re.search(r'src="[\w.]+\.js"',h);return h.replace('<script>',f'<script>window.OMV={v};</script><script>',1)
def paquete(v): return json.dumps({'v':v,'pag':{n:pagina(n,v) for n in('index.html','lab.html')}},ensure_ascii=False,separators=(',',':'))
def main(v,repo,notas=''):
    p=paquete(v);sha=hashlib.sha256(p.encode()).hexdigest();s=clave().sign(f'om-academy|{v}|{NATIVO}|{sha}'.encode(),padding.PKCS1v15(),hashes.SHA256()).hex()
    a=pathlib.Path(repo)/'app';a.mkdir(parents=True,exist_ok=True)
    if (a/'paquete.json').exists() and '--clave-nueva' not in sys.argv:
        if modulo() not in (a/'paquete.json').read_text():sys.exit('Esta clave no es la que conocen las apps instaladas. No se ha publicado nada.')
    (a/'paquete.json').write_text(p);(a/'version.json').write_text(json.dumps(dict(v=v,nativo=NATIVO,sha=sha,firma=s,notas=notas),ensure_ascii=False)+'\n');print('versión',v,len(p)//1024,'KB',sha[:12])
if __name__=='__main__':main(int(sys.argv[1]),sys.argv[2],*[x for x in sys.argv[3:4] if x[:2]!='--'])
