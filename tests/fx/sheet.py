from PIL import Image, ImageDraw, ImageFont
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; FR='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
f=lambda s,b=True: ImageFont.truetype(FB if b else FR, s, index=1)
H=360; GW=285; FW=420; LW=170
def cell(path,kind):
    im=Image.open(path).convert('RGB')
    if kind=='g': im=im.crop((430,90,850,620)).resize((GW,H),Image.LANCZOS)
    else: im=im.crop((300,0,1140,720)).resize((FW,H),Image.LANCZOS)
    return im
cols=[('g','2.300','게임 화면(뒤) · 내려벨 때'),('g','2.360','게임 화면(뒤) · 팍'),('f','2.280','앞에서 · 내려베는 중'),('f','2.345','앞에서 · 팍!'),('f','2.450','앞에서 · 흩어짐')]
info={'A':('에너지 검기','초승달 파란 띠\n속도선이 흐르고\n꼬리부터 흩어짐'),'B':('번개','옅은 띠 위로\n파란 번개가 지직\n팍 할 때 사방으로'),'C':('홀로그램 잔상','칼 모양 홀로그램이\n부채꼴로 남았다가\n지직거리며 꺼짐'),'D':('빛 입자','파란 빛 가루가\n쏟아져 흩날리다\n반짝이며 사라짐')}
W=LW+2*GW+3*FW; TH=64; CH=38; RH=H+6; ER=H+6; FT=46
Ht=TH+CH+4*RH+46+ER+FT
S=Image.new('RGB',(W,Ht),(14,15,19)); d=ImageDraw.Draw(S)
d.text((18,12),'⑰ 파란 이펙트 대안 4가지 — 같은 뽑기를 같은 순간에 찍음 (불똥은 지금처럼 주황)',font=f(30),fill=(240,240,245))
x=LW
for k,t,lab in cols:
    w=GW if k=='g' else FW; d.text((x+10,TH+6),lab,font=f(20),fill=(200,205,215)); x+=w
y=TH+CH
for s in 'ABCD':
    nm,ds=info[s]
    d.text((16,y+10),s,font=f(64),fill=(110,170,255)); d.text((16,y+92),nm,font=f(26),fill=(240,240,245))
    d.multiline_text((16,y+136),ds,font=f(17,False),fill=(170,175,185),spacing=6)
    x=LW
    for k,t,lab in cols:
        im=cell(f'fxsheet/{s}_t{t}_c{0 if k=="g" else 1}.jpg',k); S.paste(im,(x,y)); x+=im.width
    y+=RH
# 불똥 색 비교
d.text((18,y+8),'불똥 색 비교 — 지금(주황)  vs  파랑으로 바꾸면',font=f(24),fill=(240,240,245)); y+=46
d.text((16,y+10),'불똥',font=f(30),fill=(255,170,90)); d.multiline_text((16,y+56),'왼쪽 둘: 주황(지금)\n오른쪽 둘: 파랑',font=f(17,False),fill=(170,175,185),spacing=6)
x=LW
for p,k in [('fxsheet/A_t2.345_c1.jpg','f'),('fxsheet_blue/A_t2.345_c1.jpg','f'),('fxsheet/B_t2.360_c1.jpg','f'),('fxsheet_blue/B_t2.360_c1.jpg','f')]:
    im=cell(p,k); S.paste(im,(x,y)); x+=im.width
lab=[('A · 주황(지금)',LW),('A · 파랑',LW+FW),('B · 주황(지금)',LW+2*FW),('B · 파랑',LW+3*FW)]
for t,xx in lab: d.rectangle((xx+8,y+8,xx+8+len(t)*15+20,y+40),fill=(0,0,0)); d.text((xx+16,y+10),t,font=f(19),fill=(255,255,255))
y+=ER
d.text((18,y+8),'직접 눌러 보기: 「로봇 · 칼 이펙트 고르기」 페이지 — A~D 바꾸기 · 불똥 주황/파랑 · 4배 느리게 · 카메라 뒤/옆/앞 · 다시 뽑기',font=f(20,False),fill=(170,175,185))
S.save('/home/claude/robot/17_blue_fx_options.png'); print(S.size)
