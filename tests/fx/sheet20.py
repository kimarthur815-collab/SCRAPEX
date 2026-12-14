from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; ft=lambda n: ImageFont.truetype(F,n,index=1)
BG=(21,23,28); fw,fh=230,270
fr=['00','03','07','10','12','15','17','22','27']
L=['시작','팔 벌리며 듦','머리 위로 (준비)','내려치기','확!','팍: 낮추며 앞으로','손목 멈춤','돌아옴','끝 (0.45초)']
W=fw*9; im=Image.new('RGB',(W,64+2*(fh+6)+70),BG); d=ImageDraw.Draw(im)
d.text((14,12),'⑳ 한 손 약한 공격 ① 내려베기 (방향 없음 · ↓) — 온몸으로',font=ft(28),fill=(235,238,242))
for row in (0,1):
    y=64+row*(fh+6)
    for i,(f,l) in enumerate(zip(fr,L)):
        a=Image.open(f'atk20/d0_0_f{f}_c{row}.jpg').convert('RGB')
        if row==0: a=a.crop((300,0,760,540)).resize((fw,fh),Image.LANCZOS)
        else: a=a.crop((300,60,650,500)).resize((215,fh),Image.LANCZOS)
        x=i*fw; c=Image.new('RGB',(fw,fh),BG); c.paste(a,((fw-a.width)//2,0)); im.paste(c,(x,y))
        d.rectangle([x,y+fh-30,x+fw,y+fh],fill=(0,0,0)); d.text((x+8,y+fh-28),l,font=ft(16),fill=(255,255,255))
y=64+2*(fh+6)+8
d.text((14,y),'위: 옆에서 · 아래: 게임 화면(뒤)  —  준비: 허리 젖힘·어깨 오른쪽으로 틂·무게 뒤로·반대팔 들어 겨눔·고개 살짝 듦',font=ft(18),fill=(170,190,215))
d.text((14,y+28),'베기: 몸 숙임·무릎 굽혀 8cm 낮춤·무게 앞으로·어깨 왼쪽으로 돌림·반대팔 바깥·뒤로 당김·고개 끄덕 → 손목이 멈추며 칼끝이 살짝 더 갔다 돌아옴',font=ft(18),fill=(170,190,215))
im.save('20_attack_down.png'); print(im.size)
