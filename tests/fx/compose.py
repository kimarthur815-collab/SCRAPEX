from PIL import Image, ImageDraw, ImageFont
import os
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(30),f(24),f(18)
names={'A':'에너지 검기','B':'번개','C':'홀로그램 잔상','D':'빛 입자'}
tags={'real':'실제 속도','slow':'4배 느리게','slowblue':'4배 느리게 · 불똥을 파랑으로 하면'}
os.makedirs('fxfilm_c',exist_ok=True)
rows=[l.split() for l in open('fxfilm/list.txt',encoding='utf-8')]
for nm,s,tag in rows:
    g=Image.open(f'fxfilm/{nm}_g.jpg').crop((322,68,638,465)).resize((430,540),Image.LANCZOS)
    fr=Image.open(f'fxfilm/{nm}_f.jpg').crop((225,0,855,540))
    C=Image.new('RGB',(1064,600),(14,15,19)); C.paste(g,(0,60)); C.paste(fr,(434,60))
    d=ImageDraw.Draw(C)
    d.text((16,10),s,font=F1,fill=(110,170,255)); d.text((48,13),names[s],font=F2,fill=(240,240,245))
    tw=d.textlength(tags[tag],font=F2); d.text((1064-16-tw,13),tags[tag],font=F2,fill=(255,200,120) if tag!='real' else (200,205,215))
    for x,t in [(8,'게임 화면(뒤)'),(442,'앞에서')]:
        w=d.textlength(t,font=F3); d.rectangle((x,600-34,x+w+16,600-8),fill=(0,0,0)); d.text((x+8,600-33),t,font=F3,fill=(230,230,235))
    C.save(f'fxfilm_c/{nm}.jpg',quality=92)
print(len(rows))
