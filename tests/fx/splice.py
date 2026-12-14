import sys
p='/home/claude/robot/robot.html'; src=open(p,encoding='utf-8').read().split('\n')
a=[i for i,l in enumerate(src) if l.startswith('// ---- 칼 이펙트 (대안을 고르는 중')][0]
b=[i for i,l in enumerate(src) if l.startswith('function makeKatana(){')][0]
code=open('/home/claude/robot/fx/fx_code.js',encoding='utf-8').read().rstrip('\n').split('\n')
out=src[:a]+code+src[b:]
open(p,'w',encoding='utf-8').write('\n'.join(out)); print('spliced',a+1,b+1,'->',len(code),'lines')
