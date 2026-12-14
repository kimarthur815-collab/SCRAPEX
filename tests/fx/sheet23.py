from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; ft=lambda n: ImageFont.truetype(F,n,index=1)
BG=(21,23,28); W=7*250
names=[('s0','처음 100%'),('s1','1번 벰 → 85%'),('s2','2번 → 70%'),('s3','3번 → 55%'),('s4','0.6초 쉬고 4번 → 약 46%'),('s5','6번 → 약 16%'),('w1','모자라면 못 벰: 빨갛게 깜빡')]
H=64+250+8+170+300+40
im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
d.text((14,12),'㉓ 쿨타임 · 스테미나 — 등 뒤 코어 링이 스테미나',font=ft(28),fill=(235,238,242))
y=64
for i,(n,l) in enumerate(names):
    a=Image.open(f'cdshots/{n}_c1.jpg').crop((150,40,490,380)).resize((250,250),Image.LANCZOS); im.paste(a,(i*250,y))
    d.rectangle([i*250,y+250-30,i*250+250,y+250],fill=(0,0,0)); d.text((i*250+8,y+250-29),l,font=ft(16),fill=(255,200,120) if n=='w1' else (255,255,255))
y+=258
for i,(n,l) in enumerate(names):
    a=Image.open(f'cdshots/{n}_c0.jpg').crop((180,60,460,340)).resize((250,170),Image.LANCZOS) if False else Image.open(f'cdshots/{n}_c0.jpg').crop((170,90,470,294)).resize((250,170),Image.LANCZOS)
    im.paste(a,(i*250,y))
y+=178
# 시간 막대: 벰 0.45 · 쉼 0.2 (3번째 뒤 0.6)
d.text((14,y+4),'H를 계속 누르고 있으면 (누른 건 기억했다가 쉬는 시간이 끝나자마자 벰)',font=ft(18),fill=(170,190,215))
x0,yb,sc=20,y+44,340   # 1초 = 340px
segs=[('벰',0.45,(60,120,230)),('쉼 0.2',0.2,(70,74,82)),('벰',0.45,(60,120,230)),('쉼 0.2',0.2,(70,74,82)),('벰',0.45,(60,120,230)),('쉼 0.6 (3번째 뒤)',0.6,(110,80,60)),('벰',0.45,(60,120,230)),('쉼 0.2',0.2,(70,74,82))]
x=x0; t=0
for lab,du,col in segs:
    w=du*sc; d.rounded_rectangle([x,yb,x+w-3,yb+46],radius=6,fill=col); tw=d.textlength(lab,font=ft(15)); 
    if tw<w-8: d.text((x+(w-3-tw)/2,yb+13),lab,font=ft(15),fill=(240,242,245))
    x+=w; t+=du
for k in range(0,int(t)+1): xx=x0+k*sc; d.line([xx,yb+50,xx,yb+58],fill=(150,155,165),width=2); d.text((xx-8,yb+60),f'{k}초',font=ft(14),fill=(150,155,165))
d.text((14,yb+92),'· 한 번에 코어 링 15% (쉬지 않고 베면 약 7번) · 안 베고 0.5초 지나면 차기 시작해 2초에 가득',font=ft(18),fill=(170,190,215))
d.text((14,yb+122),'· 15%보다 적으면 못 벰 → 링이 빨갛게 깜빡 · 베다 바닥나도 꺼지진 않음 (꺼지는 건 달리기·점프로 바닥날 때만)',font=ft(18),fill=(170,190,215))
d.text((14,yb+152),'· 0.5초 넘게 안 베면 다시 1번부터 셈 · 달리기·점프 뒤 회복도 똑같이 2초에 가득 (전엔 약 4.5초)',font=ft(18),fill=(170,190,215))
im=im.crop((0,0,W,yb+190)); im.save('23_cooldown_stamina.png'); print(im.size)
