# 이펙트 고르기 페이지: 게임 파일에 고르기 패널만 얹는다 (게임 코드는 그대로)
src=open('/home/claude/robot/robot.html',encoding='utf-8').read()
def rep(a,b):
    global src; n=src.count(a); assert n==1,(n,a[:60]); src=src.replace(a,b)
rep('<title>로봇 · 2단계 움직임</title>','<title>로봇 · 칼 이펙트 고르기</title>')
i=src.index('<meta name="claude:search"'); j=src.index('>',i)+1
src=src[:i]+'<meta name="claude:search" content="로봇 칼싸움 게임에서 칼을 뽑아 내려벨 때 나오는 파란 이펙트 대안 넷(에너지 검기, 번개, 홀로그램 잔상, 빛 입자)을 직접 눌러 비교하는 화면. 불똥 색(주황/파랑), 4배 느리게 보기, 카메라 방향을 바꿔 가며 다시 뽑아 볼 수 있다.">'+src[j:]
rep('</style>','''#top,#viewSw,#camSw,#heads{display:none!important}
#fxPanel{position:fixed;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:center;gap:6px;z-index:5;width:max-content;max-width:calc(100vw - 12px)}
#fxPanel .row{padding:4px;gap:3px}
#fxSt button{font-size:14px;padding:9px 12px;min-height:40px}
#fxSt button b{font-weight:750;margin-right:4px}
#fxOpt{align-items:center}
#fxOpt span{font-size:12px;color:var(--dim);padding:0 3px 0 7px}
#fxOpt button{padding:7px 10px;min-height:34px}
#fxOpt #fxAgain{background:rgba(70,140,255,.28);color:#fff;font-weight:650;margin-left:4px}
#fxDesc{font-size:12.5px;color:var(--dim);text-shadow:0 1px 3px #000;text-align:center;pointer-events:none;max-width:92vw}
@media (max-width:520px){ #fxSt button{font-size:13px;padding:8px 8px} #fxOpt span{padding:0 2px 0 5px} #fxOpt button{padding:6px 8px} }
</style>''')
rep('<div id="toast"></div>','''<div id="toast"></div>
<div id="fxPanel">
 <div class="row" id="fxSt"><button data-s="A" class="on"><b>A</b>에너지 검기</button><button data-s="B"><b>B</b>번개</button><button data-s="C"><b>C</b>홀로그램 잔상</button><button data-s="D"><b>D</b>빛 입자</button></div>
 <div class="row sub" id="fxOpt"><span>불똥</span><button data-e="hot" class="on">주황</button><button data-e="blue">파랑</button><span>속도</span><button data-sp="1" class="on">보통</button><button data-sp="0.25">4배 느리게</button><span>카메라</span><button data-c="0" class="on">뒤</button><button data-c="1">옆</button><button data-c="2">앞</button><button id="fxAgain">다시 뽑기 ↻</button></div>
 <div id="fxDesc"></div>
</div>''')
rep("if(!TEST){ renderer.setAnimationLoop(()=>frame(clock.getDelta())); }",
'''// ---- 이펙트 고르기 패널 ----
const FXPICK={speed:1, desc:{A:'초승달 모양 파란 에너지 띠 · 안에 가는 속도선이 흐르고 꼬리부터 흩어짐',B:'옅은 띠 위로 파란 번개가 궤적과 칼을 타고 지직 · 팍 할 때 사방으로 튐',C:'지나간 자리마다 칼 모양 파란 홀로그램이 부채꼴로 남았다가 꺼짐',D:'칼날에서 파란 빛 가루가 쏟아져 흩날리다 반짝이며 사라짐'}};
const fxAgain=()=>{ resetAll(); };
function fxSync(){ document.querySelectorAll('#fxSt button').forEach(b=>b.classList.toggle('on',b.dataset.s===FX.style)); document.querySelectorAll('#fxOpt [data-e]').forEach(b=>b.classList.toggle('on',b.dataset.e===FX.ember));
  document.querySelectorAll('#fxOpt [data-sp]').forEach(b=>b.classList.toggle('on',+b.dataset.sp===FXPICK.speed)); document.querySelectorAll('#fxOpt [data-c]').forEach(b=>b.classList.toggle('on',+b.dataset.c===camIdx));
  document.getElementById('fxDesc').textContent=FXPICK.desc[FX.style]+(FXPICK.speed<1?' — 4배 느리게':''); }
document.querySelectorAll('#fxSt button').forEach(b=>b.onclick=()=>{ FX.style=b.dataset.s; fxSync(); fxAgain(); });
document.querySelectorAll('#fxOpt [data-e]').forEach(b=>b.onclick=()=>{ FX.ember=b.dataset.e; fxSync(); fxAgain(); });
document.querySelectorAll('#fxOpt [data-sp]').forEach(b=>b.onclick=()=>{ FXPICK.speed=+b.dataset.sp; fxSync(); fxAgain(); });
document.querySelectorAll('#fxOpt [data-c]').forEach(b=>b.onclick=()=>{ camIdx=+b.dataset.c; fxSync(); });
document.getElementById('fxAgain').onclick=fxAgain;
fxSync();
if(!TEST){ renderer.setAnimationLoop(()=>frame(clock.getDelta()*FXPICK.speed)); }''')
rep("window.__T={ ready:true,","window.__T={ FXPICK, fxAgain, ready:true,")
open('/home/claude/robot/fxpick/index.html','w',encoding='utf-8').write(src)
print('built', len(src))
