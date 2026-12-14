# 영상 합치기 (한 화면): 위에 제목·설명, 화면 안에 게임 배너(재기불능 3·2·1 / 승리)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, shutil, sys, subprocess, json
src,outmp4,title=sys.argv[1],sys.argv[2],sys.argv[3]
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; f=lambda s: ImageFont.truetype(FB,s,index=1)
F1,F2,FBn,FSm=f(26),f(21),f(46),f(18)
L=json.load(open(f'{src}/labels.json')); B=json.load(open(f'{src}/banners.json')); n=len(L)
out=src+'_c'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
def col(c):
    c=c.strip()
    if c.startswith('rgb'): return tuple(int(x) for x in c[c.index('(')+1:c.index(')')].split(',')[:3])
    c=c.lstrip('#'); c=''.join(ch*2 for ch in c) if len(c)==3 else c; return tuple(int(c[i:i+2],16) for i in (0,2,4))
k=0
for i in range(n):
    s=Image.open(f'{src}/{i:04d}_s.jpg').convert('RGB')
    if B[i]:
        b=B[i]; cx,cy=480,int(540*0.32); sh=Image.new('L',(960,540),0); ds=ImageDraw.Draw(sh)
        w=ds.textlength(b['t'],font=FBn); ds.text((cx-w/2,cy-40),b['t'],font=FBn,fill=200)
        if b['sub']: w2=ds.textlength(b['sub'],font=FSm); ds.text((cx-w2/2,cy+22),b['sub'],font=FSm,fill=200)
        sh=sh.filter(ImageFilter.GaussianBlur(8)); s.paste((0,0,0),(0,3),sh.point(lambda v:int(v*0.8)))
        d=ImageDraw.Draw(s); c=col(b['col']); d.text((cx-w/2,cy-40),b['t'],font=FBn,fill=c)
        if b['sub']: d.text((cx-w2/2,cy+22),b['sub'],font=FSm,fill=tuple(int(v*0.9) for v in c))
    C=Image.new('RGB',(960,600),(14,15,19)); C.paste(s,(0,60)); d=ImageDraw.Draw(C)
    d.text((16,14),title,font=F1,fill=(110,170,255)); w1=d.textlength(title,font=F1); d.text((16+w1+14,18),L[i],font=F2,fill=(235,238,242))
    C.save(f'{out}/{k:04d}.jpg',quality=90); k+=1
for _ in range(12): C.save(f'{out}/{k:04d}.jpg',quality=90); k+=1
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{out}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',outmp4],check=True)
print(k)
