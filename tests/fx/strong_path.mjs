// 강공격 칼 자리 비교: 놓은 뒤 TS초들에 칼자루·칼끝 (내 몸 기준: x 오른쪽+, y 위, z 앞) · 내 몸 위치 · 연습 로봇과 거리
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', HOLD=+(process.env.HOLD||1.6), TS=(process.env.TS||'0.09,0.12,0.15,0.18,0.22').split(',').map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({HOLD,TS})=>{ const T=window.__T, V=T.V; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startPractice(); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); const M=T.motion, D=T.dummy;
  T.ctl.my=1; for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>1.05;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); } T.ctl.my=0; for(let i=0;i<30;i++) T.frame(1/60);
  T.hittable=()=>[]; const p0=M.p.clone(), y0=M.yaw, loc=p=>{ const d=p.clone().sub(p0), c=Math.cos(y0), s=Math.sin(y0); return [ -(d.x*c-d.z*s), p.y, d.x*s+d.z*c].map(x=>x.toFixed(2)).join(','); };
  T.ctl.chg=true; for(let i=0;i<Math.round(HOLD*60);i++) T.frame(1/60); T.ctl.chg=false; T.ctl.chgRel=true; const out=[]; let t=0;
  for(const ts of TS){ while(t<ts-1e-6){ T.frame(1/60); t+=1/60; } const K=T.robot.katana; K.g.updateMatrixWorld(true); const a=new V(0,0,0).applyMatrix4(K.g.matrixWorld), b=new V(0,0.95,0).applyMatrix4(K.g.matrixWorld);
    out.push(`${ts.toFixed(2)}: 칼자루 ${loc(a)} 칼끝 ${loc(b)} · 몸 ${loc(M.p)} · 허리돌림 ${(T.robot.nodes.hips.rotation.y*57.3).toFixed(0)}° · 거리 ${Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z).toFixed(2)} · 잘림 ${M.atk&&M.atk.cut?[...M.atk.cut].map(n=>n.name):'-'}`); }
  return out.join('\n'); },{HOLD,TS});
console.log(r); await browser.close();
