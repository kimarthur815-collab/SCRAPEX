// 막기 영상: (1) 계속 막기 (2) 딱 맞춰 막기 = 패리 (3) 스테미나가 바닥나면 가드 깨짐 (4) AI도 막음 — 옆 카메라 + 게임 화면
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'blkfilm', every=+(process.argv[3]||2), FILE=process.env.FILE||'robot.html'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('hard'); for(let i=0;i<60*3.2;i++) T.frame(1/60);
  const D=T.dummy; D.ai.P={...D.ai.P, block:0, evade:0, rest:0}; window.__S={ph:0, f:0, prev:null, pb:null, ev:[], cam:null}; });
const PH=[[0,'계속 막기: 상대 칼이 지나갈 자리에 칼을 미리 놓음'],[360,'딱 맞춰 막기 = 패리: 벤 쪽이 크게 휘청'],[700,'스테미나가 바닥나면 가드가 깨져 휘청'],[960,'AI도 막음 (어려움: 빨리 막아서 패리도)']];
const TOTAL=1300; let idx=0; const labels=[];
for(let f=0; f<TOTAL; f+=every){
  const r=await page.evaluate(([f,every,TOTAL])=>{ const T=window.__T, S=window.__S, V=T.V, M=T.motion, D=T.dummy, G=T.GAME;
    for(let i=0;i<every;i++){ const g=f+i, Dp=D.motion.p, A=D.motion.atk; T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.ctl.mx=0; T.ctl.my=0;
      if(G.state!=='fight'){ T.frame(1/60); continue; }
      if(g<360){ T.ctl.blk=true; }
      else if(g<700){ if(A&&A!==S.prev){ S.prev=A; T.ctl.blk=false; S.pb=T.CLOCK.now+0.1; } if(S.pb&&T.CLOCK.now>=S.pb){ T.ctl.blk=true; if(T.CLOCK.now>S.pb+0.4){ T.ctl.blk=false; S.pb=null; } } }
      else if(g<960){ T.ctl.blk=true; if(g===700) T.core.st=20; if(A&&A!==S.prev){ S.prev=A; if(T.core.st>25) T.core.st=12; } }
      else { T.ctl.blk=false; if(g===960){ D.ai.P={...D.ai.P, block:1, bReact:0.03, rate:0, combo:1}; D.ai.cool=99; } if(g%50===10&&!M.atk){ T.core.st=100; T.ctl.atkQ={x:0,y:(g/50|0)%2?0:-1}; } }
      T.frame(1/60); }
    const R=T.robot, cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov;
    const mid=R.motion.p.clone().lerp(D.motion.p,0.5); if(!S.cam) S.cam=mid.clone(); S.cam.lerp(mid,0.08);
    const c=S.cam, yaw=M.yaw, sx=Math.cos(yaw), sz=-Math.sin(yaw);
    cam.position.set(c.x-sx*2.5, 1.45, c.z-sz*2.5); cam.fov=42; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(c.x,1.1,c.z); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const gimg=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    return {s,g:gimg,st:`f${f} ${G.state} 막기${M.blkW.toFixed(1)} st${T.core.st.toFixed(0)} AI휘청${D.motion.stun>T.CLOCK.now?1:0} 나휘청${M.stun>T.CLOCK.now?1:0} AI막기${D.motion.blkW.toFixed(1)}`}; },[f,every,TOTAL]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  labels.push(PH.filter(p=>p[0]<=f).pop()[1]); if(f%60===0) console.log(r.st); idx++;
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels));
console.log('frames',idx,'errors',errs.length); await browser.close();
