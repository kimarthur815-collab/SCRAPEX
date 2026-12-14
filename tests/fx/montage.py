import sys,glob,os
from PIL import Image, ImageDraw, ImageFont
# usage: montage.py out.jpg cols scale crop(x0,y0,x1,y1 or -) files...
out=sys.argv[1]; cols=int(sys.argv[2]); sc=float(sys.argv[3]); crop=sys.argv[4]; files=sys.argv[5:]
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',18,index=1)
ims=[]
for f in files:
    im=Image.open(f).convert('RGB')
    if crop!='-': im=im.crop(tuple(int(v) for v in crop.split(',')))
    im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    d=ImageDraw.Draw(im); d.text((6,4),os.path.basename(f).rsplit('.',1)[0],font=F,fill=(255,255,0))
    ims.append(im)
w,h=ims[0].size; rows=(len(ims)+cols-1)//cols
M=Image.new('RGB',(w*cols,h*rows),(0,0,0))
for i,im in enumerate(ims): M.paste(im,((i%cols)*w,(i//cols)*h))
M.save(out,quality=90); print(M.size)
