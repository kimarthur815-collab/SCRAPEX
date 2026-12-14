# 전/후 나란히 영상
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess, json
src,outmp4,title=sys.argv[1],sys.argv[2],sys.argv[3]
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(24),f(19),f(20)
L=json.load(open(f'{src}/labels.json')); n=len(L)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
for i in range(n):
    a=Image.open(f'{src}/{i:04d}_a.jpg').resize((512,432)); b=Image.open(f'{src}/{i:04d}_b.jpg').resize((512,432))
    C=Image.new('RGB',(1040,500),(14,15,19)); C.paste(a,(6,62)); C.paste(b,(522,62)); d=ImageDraw.Draw(C)
    d.text((12,8),title,font=F1,fill=(110,170,255)); d.text((12,36),L[i],font=F2,fill=(235,238,242))
    for x,t,col in [(14,'전',(255,120,110)),(530,'후',(120,230,140))]: d.rectangle((x,70,x+44,102),fill=(0,0,0)); d.text((x+10,72),t,font=F3,fill=col)
    C.save(f'{out}/{i:04d}.jpg',quality=90)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(n)
