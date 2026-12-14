# 칼자국 영상: (1) 실제 게임 — 앞쪽 비스듬히 + 게임 화면  (2) 가까이 — 칼이 박혀 찢기고 식는 모습 (실제 속도 → 4배 느리게)
from PIL import Image, ImageDraw, ImageFont
import os, shutil, sys, subprocess
A,B,outmp4=sys.argv[1],sys.argv[2],sys.argv[3]
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,F3=f(26),f(22),f(18)
out='gash_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
def frame(img,tag,lab=None,right=None):
    C=Image.new('RGB',(1048,600),(14,15,19))
    if right is None: C.paste(img,(44,60))
    else: C.paste(img,(0,60)); C.paste(right,(688,60))
    d=ImageDraw.Draw(C)
    t1='칼자국'; d.text((16,14),t1,font=F1,fill=(110,170,255)); w1=d.textlength(t1,font=F1)
    d.text((16+w1+14,17),'검은 부분에 칼이 박히면 길게 찢어지고 전선이 나옴',font=F2,fill=(235,238,242))
    tw=d.textlength(tag,font=F2); d.text((1048-16-tw,17),tag,font=F2,fill=(255,200,120) if '느리게' in tag else (200,205,215))
    if lab:
        w=d.textlength(lab,font=F2); x=524 if right is None else 340; d.rectangle((x-w/2-12,72,x+w/2+12,108),fill=(0,0,0)); d.text((x-w/2,76),lab,font=F2,fill=(255,220,140))
    return C
seq=[]
# (1) 실제 게임 0~180
for i in range(0,180):
    s=Image.open(f'{A}/{i:04d}_s.jpg').crop((140,0,820,540)); g=Image.open(f'{A}/{i:04d}_g.jpg').crop((300,0,660,540))
    seq.append(frame(s,'실제 속도','실제 게임: 장갑은 튕기고, 검은 부분엔 박힘',g))
# (2) 가까이
fs=sorted(os.listdir(B)); im=lambda n: Image.open(f'{B}/{n}')
real=[n for k,n in enumerate(fs) if n.endswith('_2.jpg') or (n.endswith('_1.jpg') and k%2==0)]
for n in real: seq.append(frame(im(n),'실제 속도','가까이 (장갑을 다 뗀 연습 로봇)'))
for n in [x for x in fs if x.endswith('_1.jpg')][8:34]:
    for _ in range(2): seq.append(frame(im(n),'4배 느리게','칼이 박혀 멈춤 → 찢김이 달아오름'))
for n in [x for x in fs if x.endswith('_2.jpg')][::1]: seq.append(frame(im(n),'실제 속도','식으면서 찢긴 자국과 전선이 남음'))
seq+= [seq[-1]]*15
for k,C in enumerate(seq): C.save(f'{out}/{k:04d}.jpg',quality=92)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(len(seq))
