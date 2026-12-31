"""Importa tus cartas: lee cartas/imagenes y cartas/cartas.csv, y prepara todo para el juego.
   Uso: npm run cartas   (necesita Python con Pillow: pip install pillow)"""
import csv,json,os,re,subprocess,sys,unicodedata
from PIL import Image,ImageOps
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
sys.stdout.reconfigure(encoding='utf-8')
IMG,ART='cartas/imagenes','public/art'
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip('-')
low=lambda s:slug(s or '')
os.makedirs(ART+'/t',exist_ok=True)
if not os.path.exists('public/js/custom.js'):open('public/js/custom.js','w',encoding='utf8').write('export default [];\n')
node=lambda code,inp=None:json.loads(subprocess.run(['node','--input-type=module','-e',code],input=inp,capture_output=True,text=True,encoding='utf8',check=True).stdout)
base=node("import {CARDS} from './public/js/data.js';import C from './public/js/custom.js';const m=new Set(C.map(c=>c.id));console.log(JSON.stringify(CARDS.filter(c=>!m.has(c.id)).map(c=>[c.id,c.name])))")
ids={i for i,_ in base};byname={slug(n):i for i,n in base}
ELS={low(e):e for e in ['Fuego','Agua','Naturaleza','Arcano','Luz','Oscuridad','Tierra','Electro']}
TYP={low(e):e for e in ['Criatura','Hechizo','Equipo','Trampa']}
RAR={'comun':0,'rara':1,'epica':2,'legendaria':3}
KWS={'provocacion':'provocacion','escudo':'escudo','robo-de-vida':'robo','robo':'robo','veneno':'veneno','congelacion':'congela','congela':'congela','prisa':'prisa'}
err=[];rows={}
if os.path.exists('cartas/cartas.csv'):
    t=open('cartas/cartas.csv',encoding='utf-8-sig',newline='').read()
    for r in csv.DictReader(t.splitlines(),delimiter=';' if t.split('\n')[0].count(';')>t.split('\n')[0].count(',') else ','):
        r={low(k):(v or '').strip() for k,v in r.items() if k}
        if r.get('imagen') and not r['imagen'].startswith('#'):rows[slug(os.path.splitext(r['imagen'])[0])]=r
def thumb(im,i):ImageOps.contain(im,(260,360) if im.height>im.width else (300,220)).save(f'{ART}/t/{i}.webp',quality=78)
cards=[];seen=set();rep=0
for f in sorted(os.listdir(IMG)):
    n,ext=os.path.splitext(f)
    if ext.lower() not in ('.png','.jpg','.jpeg','.webp'):continue
    i=slug(n)
    if not i:err.append(f'{f}: el nombre no tiene letras ni números');continue
    try:im=ImageOps.exif_transpose(Image.open(f'{IMG}/{f}')).convert('RGB')
    except Exception as e:err.append(f'{f}: no se pudo abrir ({e})');continue
    tgt=i if i in ids else byname.get(i,i);tall=im.height>im.width*1.1
    if tgt in seen:err.append(f'{f}: hay dos imágenes para la misma carta');continue
    seen.add(tgt)
    big=ImageOps.fit(im,(700,980)) if tall else ImageOps.fit(im,(768,512))
    big.save(f'{ART}/c/{tgt}.webp',quality=84);thumb(big,tgt)
    if tgt in ids:
        rep+=1
        if tall:err.append(f'{f}: es vertical y reemplaza una carta original; en el Taller ponle «Arte completo»')
        continue
    r=rows.pop(i,{});num=lambda k,d:int(re.sub(r'\D','',r.get(k,'')) or d)
    for k,m in (('elemento',ELS),('tipo',TYP),('rareza',RAR)):
        if r.get(k) and low(r[k]) not in m:err.append(f'{f}: {k} «{r[k]}» no existe; se usa el valor por defecto')
    kw=[]
    for w in re.split(r'[|/+,]',r.get('habilidades','')):
        if w.strip():
            if low(w) in KWS:kw.append(KWS[low(w)])
            else:err.append(f'{f}: habilidad «{w.strip()}» no existe')
    ty=TYP.get(low(r.get('tipo')),'Criatura');nm=r.get('nombre') or re.sub(r'[-_]+',' ',n).strip();nm=nm[0].upper()+nm[1:]
    face=low(r.get('formato')) or ('completa' if tall else 'marco')
    if face not in('marco','completa','limpia'):err.append(f'{f}: formato «{r["formato"]}» no existe');face='marco'
    cards.append(dict(id=i,name=nm,el=ELS.get(low(r.get('elemento')),'Arcano'),type=ty,cost=num('coste',3),rar=RAR.get(low(r.get('rareza')),0),atk=num('atq',3),deff=num('def',1),hp=num('pv',4),kw=kw,eq=dict(st=[1,1,1],kw=kw),trap=dict(on='attack',dmg=3),fx=dict(fh=3) if ty=='Hechizo' else {},face=face,desc=r.get('texto','')))
for k in rows:err.append(f'cartas.csv: la fila «{k}» no tiene imagen en {IMG}')
for c in cards:c['def']=c.pop('deff')
clean=node("import {cleanCard} from './public/js/data.js';let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.stringify(JSON.parse(s).map(c=>({id:c.id,...cleanCard(c)})))))",json.dumps(cards))
open('public/js/custom.js','w',encoding='utf8',newline='\n').write('/* Generado por «npm run cartas». No lo edites a mano. */\nexport default [\n'+''.join(' '+json.dumps(c,ensure_ascii=False)+',\n' for c in clean)+'];\n')
for i in ids:
    if not os.path.exists(f'{ART}/t/{i}.webp'):thumb(Image.open(f'{ART}/c/{i}.webp'),i)
lista=node("import {CARDS,RAR} from './public/js/data.js';console.log(JSON.stringify(CARDS.map(c=>[c.id,c.name,c.el,c.type,RAR[c.rar],c.cost])))")
open('cartas/LISTA.md','w',encoding='utf8',newline='\n').write('# Todas las cartas\n\nGenerado por `npm run cartas`. Para cambiar la ilustración de una carta, nombra tu imagen como aparece en «Archivo».\n\n| Archivo | Nombre | Elemento | Tipo | Rareza | Coste |\n|---|---|---|---|---|---|\n'+''.join('| '+' | '.join(map(str,r))+' |\n' for r in lista))
print(f'{len(clean)} cartas propias · {rep} ilustraciones reemplazadas')
for e in err:print('  aviso:',e)
