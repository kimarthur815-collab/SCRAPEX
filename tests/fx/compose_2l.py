# 영상 합치기 (한 화면): 위 두 줄 — 1줄 제목(파랑) · 2줄 장면 설명(크게, 흰색). 폰에서도 읽히게 글자를 크게
#  python3 fx/compose_2l.py 프레임폴더 출력.mp4 "제목"
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess, json
src,outmp4,title=sys.argv[1],sys.argv[2],sys.argv[3]
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2=f(25),f(29)
L=json.load(open(f'{src}/labels.json')); n=len(L)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
HD=96
def fit(d,t,font,w):   # 너무 길면 글자 크기를 줄임
    s=font.size
    while d.textlength(t,font=font)>w and s>18: s-=1; font=f(s)
    return font
k=0
for i in range(n):
    s=Image.open(f'{src}/{i:04d}_s.jpg').convert('RGB')
    C=Image.new('RGB',(960,540+HD),(14,15,19)); C.paste(s,(0,HD)); d=ImageDraw.Draw(C)
    d.text((18,10),title,font=F1,fill=(110,170,255))
    ft=fit(d,L[i],F2,924); d.text((18,48),L[i],font=ft,fill=(240,242,246))
    C.save(f'{out}/{k:04d}.jpg',quality=90); k+=1
for _ in range(15): C.save(f'{out}/{k:04d}.jpg',quality=90); k+=1
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(k)
