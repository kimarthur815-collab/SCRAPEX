// 떨어진 조각 수에 따른 한 프레임 계산 시간 (ms, 그리기 빼고): 조각을 복제해 N개로 만들고 1m 높이에서 떨어뜨림
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, P=T.physics, out=[]; T.setRender(false); C.hold=true; T.setDummy(true); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60);
  const D=T.dummy; T.cutDummy('forearmL',-0.05,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]); for(let i=0;i<60;i++) T.frame(1/60);
  const src=P.bodies[P.bodies.length-1], pts=src.shape.verts||[];
  const time=n=>{ for(let i=0;i<60;i++) T.frame(1/60); const t0=performance.now(); for(let i=0;i<60;i++) T.frame(1/60); return (performance.now()-t0)/60; };
  const base=time(); out.push(`조각 ${P.bodies.length}개: ${base.toFixed(1)}ms`);
  for(const N of [20,40,80]){ let g=0; while(P.bodies.length<N&&g++<N*2){ const o=src.obj.clone(true); T.scene?T.scene.add(o):src.obj.parent.add(o); o.position.set(D.motion.p.x+(Math.random()-0.5)*1.6,1+Math.random(),D.motion.p.z+1.2+(Math.random()-0.5)*1.6); P.add(o,src.pts,new T.V(0.12,0.12,0.3),new T.V(0,0,0),new T.V(1,2,0)); }
    for(const b of P.bodies){ b.asleep=false; b.obj.position.y=0.6+Math.random()*0.8; }
    out.push(`${N}개 넣음 → 남은 조각 ${P.bodies.length}개 · 가라앉는 중 ${P.sink.length} (떨어지는 중): ${time().toFixed(1)}ms · 그 뒤 ${(()=>{ for(let i=0;i<240;i++) T.frame(1/60); return P.sink.length; })()}개 남음`); }
  return out; });
console.log(r.join(' · ')); console.log('errors',errs.length, errs[0]||''); await browser.close();
