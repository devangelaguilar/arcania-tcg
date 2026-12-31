"""Corta las láminas originales en una imagen por carta. Uso: python tools_art.py <carpeta con los PNG>"""
import sys,os,re,json,subprocess
import numpy as np
from PIL import Image
src=sys.argv[1];out='public/art'
ids=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import('./public/js/data.js').then(d=>console.log(JSON.stringify([d.CARDS.map(c=>c.id),d.HEROES.map(h=>h.id)])))"]))
cards,heroes=ids
os.makedirs(out+'/c',exist_ok=True);os.makedirs(out+'/h',exist_ok=True)
def cuts(a,n):  # líneas oscuras de separación cerca de cada n-ésimo
    L=len(a);r=[0]
    for i in range(1,n):
        c=L*i//n;w=L//13;k=np.arange(c-w,c+w);r.append(int(k[np.argmin([a[j]-(a[j-9:j-4].mean()+a[j+5:j+10].mean())/2 for j in k])]))
    return r+[L]
def grid(im,cols,rows):
    g=np.asarray(im.convert('L'),float);X,Y=cuts(g.mean(0),cols),cuts(g.mean(1),rows)
    for y in range(rows):
        for x in range(cols):yield im.crop((X[x]+5,Y[y]+5,X[x+1]-5,Y[y+1]-5))
for e in range(8):
    if os.path.exists(f'tools/laminas/a{e}.webp'):
        for i,p in enumerate(grid(Image.open(f'tools/laminas/a{e}.webp').convert('RGB'),3,2)):p.save(f'{out}/c/{cards[e*6+i]}.webp',quality=86)
    f=f'{src}/b{e}.png'
    if os.path.exists(f):
        for i,p in enumerate(grid(Image.open(f).convert('RGB'),3,3)):p.save(f'{out}/c/{cards[48+e*9+i]}.webp',quality=82)
    else:print('falta',f)
for i,p in enumerate(grid(Image.open(f'{src}/heroes.png').convert('RGB'),4,2)):p.save(f'{out}/h/{heroes[i]}.webp',quality=84)
for k in ['city','map','f0','f1','f2','f3','f4']:Image.open(f'{src}/{k}.png').convert('RGB').save(f'{out}/{k}.webp',quality=80)
