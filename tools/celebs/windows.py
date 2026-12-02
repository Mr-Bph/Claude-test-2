import os as _os
SET = _os.environ.get("SET", "")          # e.g. SET=xmas for the Christmas set
SFX = "_" + SET if SET else ""
TAG = SET.upper()
PRE = SET.upper() + "_" if SET else ""
import json
from PIL import Image, ImageDraw
m=json.load(open(f'celeb_meta2{SFX}.json'))
rows=[]
for c in m:
    im=Image.open(f"celeb_out/{c['slug']}.jpg"); W,H=im.size; parts=[]
    for k in ("eyes","mouth","forehead"):
        x,y,w,h=c["box"][k]; box=(max(0,x*W),max(0,y*H),min(W,(x+w)*W),min(H,(y+h)*H))
        p=im.crop(tuple(map(int,box))); p=p.resize((180,max(1,round(180*p.height/p.width)))); parts.append(p)
    row=Image.new("RGB",(600,90),"white"); d=ImageDraw.Draw(row)
    for i,p in enumerate(parts): row.paste(p.crop((0,0,180,min(90,p.height))),(i*185,0))
    d.text((556,5),c['slug'][:10],fill="black"); rows.append(row)
for part in range(0,len(rows),28):
    chunk=rows[part:part+28]; s=Image.new("RGB",(1210,14*92),"white")
    for i,r in enumerate(chunk): s.paste(r,((i//14)*605,(i%14)*92))
    s.save(f"win{SFX}_{part//28}.jpg",quality=85)
