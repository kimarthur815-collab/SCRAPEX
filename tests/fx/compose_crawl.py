# 다리 없이 기면서 베기 영상: 앞쪽 비스듬히 + 게임 화면, 실제 속도 → 잘리는 순간 4배 느리게
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess
src,outmp4=sys.argv[1],sys.argv[2]
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(26),f(22),f(18)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
def frame(i,tag,lab=None):
    s=Image.open(f'{src}/{i:04d}_s.jpg').crop((140,0,820,540)); g=Image.open(f'{src}/{i:04d}_g.jpg').crop((300,0,660,540))
    C=Image.new('RGB',(1048,600),(14,15,19)); C.paste(s,(0,60)); C.paste(g,(688,60)); d=ImageDraw.Draw(C)
    t1='팔로 기면서 베기'; d.text((16,14),t1,font=F1,fill=(110,170,255)); w1=d.textlength(t1,font=F1)
    d.text((16+w1+14,17),'왼손으로 버티고 몸을 일으켜 낮게 가로벰',font=F2,fill=(235,238,242))
    tw=d.textlength(tag,font=F2); d.text((1048-16-tw,17),tag,font=F2,fill=(255,200,120) if '느리게' in tag else (200,205,215))
    for x,tt in [(8,'앞쪽에서'),(696,'게임 화면')]:
        w=d.textlength(tt,font=F3); d.rectangle((x,600-34,x+w+16,600-8),fill=(0,0,0)); d.text((x+8,600-33),tt,font=F3,fill=(230,230,235))
    if lab:
        w=d.textlength(lab,font=F2); d.rectangle((340-w/2-12,72,340+w/2+12,108),fill=(0,0,0)); d.text((340-w/2,76),lab,font=F2,fill=(255,220,140))
    return C
seq=[(i,'실제 속도',None) for i in range(120,330)]
seq+=[(i,'4배 느리게','다리 높이를 가로벰 → 잘림') for i in range(186,206) for _ in range(4)]
seq+=[seq[-1]]*10
for k,(i,tag,lab) in enumerate(seq): frame(i,tag,lab).save(f'{out}/{k:04d}.jpg',quality=92)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(len(seq))
