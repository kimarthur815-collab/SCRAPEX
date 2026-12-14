# AI 대전 영상: 처음 화면 → 1라운드 (게임 화면 그대로) — 가운데는 2배 빠르게
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess
src,outmp4=sys.argv[1],sys.argv[2]; a,b=int(sys.argv[3]),int(sys.argv[4])   # a~b 구간을 2배 빠르게
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2=f(26),f(22)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
fs=sorted(os.listdir(src)); n=len(fs)
seq=[(i,'처음 화면','') for i in range(0,85)]+[(i,'1라운드 (보통) · 내 로봇도 AI가 조종','실제 속도') for i in range(85,a)]
seq+=[(i,'1라운드 (보통) · 내 로봇도 AI가 조종','2배 빠르게') for i in range(a,b,2)]
seq+=[(i,'코어가 두동강 → 무릎 꿇음 (느리게)','실제 속도') for i in range(b,n)]+[(n-1,'코어가 두동강 → 무릎 꿇음 (느리게)','')]*12
for k,(i,lab,tag) in enumerate(seq):
    im=Image.open(f'{src}/{fs[i]}'); C=Image.new('RGB',(960,600),(14,15,19)); C.paste(im,(0,60)); d=ImageDraw.Draw(C)
    t1='AI 대전'; d.text((16,14),t1,font=F1,fill=(110,170,255)); w1=d.textlength(t1,font=F1); d.text((16+w1+14,17),lab,font=F2,fill=(235,238,242))
    if tag: tw=d.textlength(tag,font=F2); d.text((960-16-tw,17),tag,font=F2,fill=(255,200,120) if '빠르게' in tag else (200,205,215))
    C.save(f'{out}/{k:04d}.jpg',quality=90)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(len(seq))
