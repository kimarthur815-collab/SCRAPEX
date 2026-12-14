# 튕김·흠집·잘림 영상: 실제 속도 전체 + 중요한 장면 3배 느리게, 왼쪽 옆 카메라 + 오른쪽 게임 화면
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess
src,outmp4,cx=sys.argv[1],sys.argv[2],int(sys.argv[3])
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(26),f(22),f(18)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
n=len([x for x in os.listdir(src) if x.endswith('_s.jpg')])
seq=[(i,'real',None) for i in range(n)]
for a,b,lab in [(76,112,'장갑판: 칼이 튕기고 판이 떨어짐'),(124,140,'검은 부분 1번째: 칼이 멈추고 흠집'),(194,216,'2번째: 잘리고 칼이 계속 지나감')]:
    seq+=[(i,'slow',lab) for i in range(a,b) for _ in range(3)]
seq+=[seq[-1]]*10
for k,(i,tag,lab) in enumerate(seq):
    s=Image.open(f'{src}/{i:04d}_s.jpg').crop((cx-340,0,cx+340,540))
    g=Image.open(f'{src}/{i:04d}_g.jpg').crop((300,0,660,540))
    C=Image.new('RGB',(1048,600),(14,15,19)); C.paste(s,(0,60)); C.paste(g,(688,60))
    d=ImageDraw.Draw(C)
    t1='칼이 몸을 그냥 통과하지 않게'; d.text((16,14),t1,font=F1,fill=(110,170,255)); w1=d.textlength(t1,font=F1)
    d.text((16+w1+14,17),'장갑은 튕김 · 검은 부분은 2번에 잘림',font=F2,fill=(235,238,242))
    t='3배 느리게' if tag=='slow' else '실제 속도'; tw=d.textlength(t,font=F2); d.text((1048-16-tw,17),t,font=F2,fill=(255,200,120) if tag=='slow' else (200,205,215))
    for x,tt in [(8,'옆에서'),(696,'게임 화면')]:
        w=d.textlength(tt,font=F3); d.rectangle((x,600-34,x+w+16,600-8),fill=(0,0,0)); d.text((x+8,600-33),tt,font=F3,fill=(230,230,235))
    if lab:
        w=d.textlength(lab,font=F2); d.rectangle((340-w/2-12,72,340+w/2+12,108),fill=(0,0,0)); d.text((340-w/2,76),lab,font=F2,fill=(255,220,140))
    C.save(f'{out}/{k:04d}.jpg',quality=92)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(len(seq))
