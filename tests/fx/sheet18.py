from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; ft=lambda n: ImageFont.truetype(F,n,index=1)
BG=(21,23,28); fw,fh=236,303
T=['1.400','1.950','2.220','2.280','2.335','2.370','2.420','2.500','2.800']
L=['천천히 고르게','머리 위로','빨라지기 시작','확!','팍 + 번개','번개 지직','꼬리부터 흩어짐','사라짐','한 손 자세']
W=fw*9; im=Image.new('RGB',(W,64+2*(fh+6)+44),BG); d=ImageDraw.Draw(im)
d.text((14,12),'⑱ 파란 에너지 검기 + 팍 할 때 파란 번개 살짝 (불똥은 뺌)',font=ft(28),fill=(235,238,242))
for row in (0,1):
    y=64+row*(fh+6)
    for i,(t,l) in enumerate(zip(T,L)):
        if row==0: a=Image.open('fx18f/A_t%s_c0.jpg'%t).convert('RGB').crop((420,90,864,660))
        else: a=Image.open('fx18/A_t%s_c0.jpg'%t).convert('RGB').crop((422,100,858,660))
        a=a.resize((fw,fh),Image.LANCZOS); x=i*fw; im.paste(a,(x,y))
        d.rectangle([x,y+fh-32,x+fw,y+fh],fill=(0,0,0)); d.text((x+8,y+fh-29),l,font=ft(17),fill=(255,255,255))
d.text((14,64+2*(fh+6)+8),'위: 앞에서 · 아래: 게임 화면(뒤)  —  궤적은 짙은 파랑~하늘색만 써서 하얗게 안 날아가고, 칼끝 길을 따라 화면을 향한 띠가 있어 뒤에서도 굵게 보임',font=ft(18),fill=(170,190,215))
im.save('18_energy_slash_lightning.png'); print(im.size)
