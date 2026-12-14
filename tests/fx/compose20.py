from PIL import Image, ImageDraw, ImageFont
import os, shutil
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(26),f(22),f(18)
tags={'real':'실제 속도','slow':'4배 느리게'}
src='atkfilmD'; out='atkfilmD_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
rows=[l.split() for l in open(f'{src}/list.txt',encoding='utf-8')]
seq=[r for r in rows if r[1]=='real']*2+[r for r in rows if r[1]=='slow']
seq+= [seq[-1]]*12
for i,(nm,tag) in enumerate(seq):
    s=Image.open(f'{src}/{nm}_s.jpg').crop((180,0,860,540))
    g=Image.open(f'{src}/{nm}_g.jpg').crop((300,0,660,540))
    C=Image.new('RGB',(1048,600),(14,15,19)); C.paste(s,(0,60)); C.paste(g,(688,60))
    d=ImageDraw.Draw(C)
    d.text((16,14),'⑳ 내려베기',font=F1,fill=(110,170,255)); d.text((170,17),'방향 없음 · ↓   (H)',font=F2,fill=(235,238,242))
    t=tags[tag]; tw=d.textlength(t,font=F2); d.text((1048-16-tw,17),t,font=F2,fill=(255,200,120) if tag=='slow' else (200,205,215))
    for x,tt in [(8,'옆에서'),(696,'게임 화면(뒤)')]:
        w=d.textlength(tt,font=F3); d.rectangle((x,600-34,x+w+16,600-8),fill=(0,0,0)); d.text((x+8,600-33),tt,font=F3,fill=(230,230,235))
    C.save(f'{out}/{i:04d}.jpg',quality=92)
print(len(seq))
