# 공격 영상: [실제 속도 ×2] + [4배 느리게], 왼쪽 큰 화면 + 오른쪽 게임 화면(뒤)
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess
src,outmp4,title,sub,lab0,cx=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5],int(sys.argv[6])
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(26),f(22),f(18)
tags={'real':'실제 속도','slow':'4배 느리게'}
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
rows=[l.split() for l in open(f'{src}/list.txt',encoding='utf-8')]
seq=[r for r in rows if r[1]=='real']*2+[r for r in rows if r[1]=='slow']; seq+=[seq[-1]]*12
for i,(nm,tag) in enumerate(seq):
    s=Image.open(f'{src}/{nm}_s.jpg').crop((cx-340,0,cx+340,540))
    g=Image.open(f'{src}/{nm}_g.jpg').crop((300,0,660,540))
    C=Image.new('RGB',(1048,600),(14,15,19)); C.paste(s,(0,60)); C.paste(g,(688,60))
    d=ImageDraw.Draw(C)
    d.text((16,14),title,font=F1,fill=(110,170,255)); tw0=d.textlength(title,font=F1); d.text((16+tw0+14,17),sub,font=F2,fill=(235,238,242))
    t=tags[tag]; tw=d.textlength(t,font=F2); d.text((1048-16-tw,17),t,font=F2,fill=(255,200,120) if tag=='slow' else (200,205,215))
    for x,tt in [(8,lab0),(696,'게임 화면(뒤)')]:
        w=d.textlength(tt,font=F3); d.rectangle((x,600-34,x+w+16,600-8),fill=(0,0,0)); d.text((x+8,600-33),tt,font=F3,fill=(230,230,235))
    C.save(f'{out}/{i:04d}.jpg',quality=92)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(len(seq))
