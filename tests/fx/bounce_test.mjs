// 튕김·박힘·잘림 시험: 연습 로봇 앞에서 여러 방향으로 베고, 무슨 일이 일어났는지·칼이 멈췄는지 기록
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'bnc'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:800,height:500} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
const CFG0={dirs:JSON.parse(process.env.DIRS||'[[0,0],[0,-1],[0,1],[0,0],[0,-1],[0,1],[0,0],[0,-1],[0,0],[0,1]]'), walk:+(process.env.WALK||0)};
const r=await page.evaluate((CFG)=>{ const T=window.__T, V=T.V, log=[]; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1}); for(let i=0;i<110;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<20;i++) T.frame(1/60);
  const M=T.motion, D=T.dummy; log.push('거리 '+Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z).toFixed(2));
  const dirs=CFG.dirs, walkIn=CFG.walk;
  for(const dir of dirs){ T.core.st=100; T.ctl.atkQ={x:dir[0],y:dir[1]}; let ev=null, end=null, pl0=T.dummy?T.dummy.plates.filter(p=>p.parent&&p.userData.kind==='plate').length:0;
    let cuts=0; if(walkIn&&T.dummy){ const Dp=T.dummy.motion.p; T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); for(let i=0;i<20;i++) T.frame(1/60);   // 연습 로봇 쪽을 보고
      if(Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z)>0.75){ Object.assign(T.ctl,{my:1}); for(let i=0;i<60&&Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z)>0.7;i++){ T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.frame(1/60); } Object.assign(T.ctl,{my:0}); for(let i=0;i<15;i++) T.frame(1/60); }
      T.core.st=100; T.ctl.atkQ={x:dir[0],y:dir[1]}; }
    for(let f=0;f<60;f++){ const A0=M.atk; T.frame(1/60); const A=M.atk||A0; if(A&&A.bn&&!ev) ev=`f${f} 막힘(u=${A.bn.u.toFixed(2)})`; if(A&&A.cut) cuts=A.cut.size; if(!M.atk&&A0&&end===null) end=f; }
    const Dd=T.dummy, pl=Dd?Dd.plates.filter(p=>p.parent&&p.userData.kind==='plate').length:0, nk=Dd?Object.values(Dd.nodes).filter(n=>n.userData.nicks).map(n=>n.name+':'+n.userData.nicks).join(','):'';
    const Dq=T.dummy?T.dummy.motion.p:null; log.push(`${JSON.stringify(dir)} 거리 ${Dq?Math.hypot(M.p.x-Dq.x,M.p.z-Dq.z).toFixed(2):'-'} 잘림 ${cuts} · ${ev||'안 막힘'} · 끝 f${end} · 장갑 ${pl0}→${pl} · 칼자국 [${nk}] · 연습로봇 ${Dd?Dd.motion.mode:'-'} · 몸통 조각 ${T.physics.bodies.length}`); }
  return log; },CFG0);
console.log(r.join('\n')); console.log('errors',errs.length); await browser.close();
