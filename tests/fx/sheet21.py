from PIL import Image, ImageDraw, ImageFont
import sys
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; ft=lambda n: ImageFont.truetype(F,n,index=1)
BG=(21,23,28)
d0,out,title,L,foot=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4].split('|'),sys.argv[5].split('|')
fr=['00','04','07','10','13','15','17','19','22','27']
fw,fh=200,240; rows=3
W=fw*len(fr); im=Image.new('RGB',(W,64+rows*(fh+6)+30+32*len(foot)),BG); d=ImageDraw.Draw(im)
d.text((14,12),title,font=ft(28),fill=(235,238,242))
crops=[(150,40,490,448),(150,40,490,448),(130,0,490,432)]
for row in range(rows):
    y=64+row*(fh+6)
    for i,(f,l) in enumerate(zip(fr,L)):
        a=Image.open(f'atk21/d{d0}_f{f}_c{row}.jpg').convert('RGB').crop(crops[row])
        a=a.resize((fw,int(fw*a.height/a.width)),Image.LANCZOS) if a.width/a.height>fw/fh else a.resize((int(fh*a.width/a.height),fh),Image.LANCZOS)
        x=i*fw; c=Image.new('RGB',(fw,fh),BG); c.paste(a,((fw-a.width)//2,(fh-a.height)//2)); im.paste(c,(x,y))
        d.rectangle([x,y+fh-28,x+fw,y+fh],fill=(0,0,0)); d.text((x+6,y+fh-27),l,font=ft(15),fill=(255,255,255))
y=64+rows*(fh+6)+6
for k,t in enumerate(foot): d.text((14,y+32*k),t,font=ft(18),fill=(170,190,215))
im.save(out); print(im.size)
