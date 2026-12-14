from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; ft=lambda n: ImageFont.truetype(F,n,index=1)
BG=(21,23,28); cw,ch=286,308; LW=150
rows=[('보내준 자세','옆에서',[f'userpose_run/p0{i}_c0.jpg' for i in range(1,5)],['1번 (평소)','2번','3번','4번 (뛰는 동안)']),
      ('게임','옆에서',[f'runframes/{t}_c0.jpg' for t in ['walk','n1','n2','n3']],['걷기 = 1번','1/3 지점','2/3 지점','끝 = 4번']),
      ('보내준 자세','뒤에서',[f'userpose_run/p0{i}_c1.jpg' for i in range(1,5)],['1번 (평소)','2번','3번','4번 (뛰는 동안)']),
      ('게임','뒤에서',[f'runframes/{t}_c1.jpg' for t in ['walk','n1','n2','n3']],['걷기 = 1번','1/3 지점','2/3 지점','끝 = 4번'])]
W=LW+4*cw; H=64+len(rows)*(ch+6)+70
im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
d.text((14,12),'⑲ 칼 들고 뛰는 자세 — 보내준 1→2→3→4번(상체만)을 이어서',font=ft(28),fill=(235,238,242))
for r,(a,b,files,labs) in enumerate(rows):
    y=64+r*(ch+6)
    d.text((14,y+ch//2-34),a,font=ft(22),fill=(110,170,255) if a=='게임' else (255,205,90)); d.text((14,y+ch//2),b,font=ft(18),fill=(190,195,205))
    for i,(f,l) in enumerate(zip(files,labs)):
        x=LW+i*cw; c=Image.open(f).convert('RGB').resize((cw,ch),Image.LANCZOS); im.paste(c,(x,y))
        d.rectangle([x,y+ch-30,x+cw,y+ch],fill=(0,0,0)); d.text((x+8,y+ch-28),l,font=ft(17),fill=(255,255,255))
y=64+len(rows)*(ch+6)+6
d.text((14,y),'약 0.4초에 1→4번으로 멈칫 없이 이어지고, 멈추면 같은 길로 되돌아옴 · 다리와 걸음은 그대로',font=ft(18),fill=(170,190,215))
d.text((14,y+30),'칼 든 오른팔은 끝까지 쭉 펴면 멈출 때 팔꿈치가 툭 굽어서 15°쯤만 살짝 굽혀 둠',font=ft(18),fill=(170,190,215))
im.save('19_run_pose.png'); print(im.size)
