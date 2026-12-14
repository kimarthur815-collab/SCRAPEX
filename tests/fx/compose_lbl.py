# 영상 합치기: 옆 카메라 + 게임 화면, 단계마다 설명 (제목은 인자로)
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess, json
src,outmp4,title=sys.argv[1],sys.argv[2],sys.argv[3]
INSET=json.loads(sys.argv[4]) if len(sys.argv)>4 else None   # [끝 프레임, x0,y0,x1,y1, 설명] 게임 화면 일부를 확대해서 붙임
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(26),f(21),f(18)
L=json.load(open(f'{src}/labels.json')); n=len(L)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
k=0
for i in range(n):
    s=Image.open(f'{src}/{i:04d}_s.jpg').crop((140,0,820,540)); g=Image.open(f'{src}/{i:04d}_g.jpg').crop((300,0,660,540))
    C=Image.new('RGB',(1048,600),(14,15,19)); C.paste(s,(0,60)); C.paste(g,(688,60)); d=ImageDraw.Draw(C)
    d.text((16,14),title,font=F1,fill=(110,170,255)); w1=d.textlength(title,font=F1); d.text((16+w1+14,18),L[i],font=F2,fill=(235,238,242))
    for x,tt in [(8,'옆에서 (흰색 = 나)'),(696,'게임 화면')]:
        w=d.textlength(tt,font=F3); d.rectangle((x,600-34,x+w+16,600-8),fill=(0,0,0)); d.text((x+8,600-33),tt,font=F3,fill=(230,230,235))
    if INSET and i<INSET[0]:
        x0,y0,x1,y1=INSET[1:5]; z=Image.open(f'{src}/{i:04d}_g.jpg').crop((x0,y0,x1,y1)).resize((170,170),Image.LANCZOS)
        X,Y=688+360-170-10,60+300; d.rectangle((X-3,Y-3,X+173,Y+173),fill=(110,170,255)); C.paste(z,(X,Y))
        w=d.textlength(INSET[5],font=F3); d.rectangle((X,Y-34,X+w+14,Y-6),fill=(0,0,0)); d.text((X+7,Y-33),INSET[5],font=F3,fill=(230,230,235))
    C.save(f'{out}/{k:04d}.jpg',quality=90); k+=1
for _ in range(12): C.save(f'{out}/{k:04d}.jpg',quality=90); k+=1
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(k)
