// 강공격 영상: (1) 꾹 눌러 모음 — 코어 링에 금빛 게이지 (앞에서 가까이) (2) 다 모아 벰 — 장갑판째로 여러 군데 (3) AI가 막아도 가드가 깨짐
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'stfilm', every=+(process.argv[3]||2), FILE=process.env.FILE||'robot.html'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startPractice(); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  const M=T.motion, D=T.dummy; T.ctl.my=1; for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>1.05;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); } T.ctl.my=0; for(let i=0;i<30;i++) T.frame(1/60);
  window.__S={cam:null, ph:0}; });
// 장면: [시작, 끝, 설명, 카메라]
const SC=[[0,130,'공격 키를 꾹: 두 손으로 칼을 세우고 모음 — 코어 링에 금빛 게이지 (1.5초면 가득)','ring'],[130,300,'놓으면 오른쪽 위 → 왼쪽 아래로 크게 — 장갑판째로, 여러 군데를 한 번에','side'],[300,330,'놓으면 오른쪽 위 → 왼쪽 아래로 크게 — 장갑판째로, 여러 군데를 한 번에','cut'],[330,560,'AI가 막아도: 덜 모으면 가드만 깨지고, 다 모으면 가드를 뚫고 벰','side2']];
let idx=0; const labels=[];
for(let f=0; f<560; f+=every){
  const sc=SC.find(x=>f>=x[0]&&f<x[1]);
  const r=await page.evaluate(([f,every,cm])=>{ const T=window.__T, S=window.__S, V=T.V;
    for(let i=0;i<every;i++){ const g=f+i, M=T.motion;
      if(g<130){ T.ctl.chg=g>=10; if(g===10) T.core.st=100; }
      else if(g<300){ if(g===130){ T.ctl.chg=false; T.ctl.chgRel=true; } }
      else if(g===330){ T.startMatch('hard'); for(let k=0;k<60*3.2;k++) T.frame(1/60); const D=T.dummy, M2=T.motion; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.crouch=false; c.blk=true; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); }; S.cam=null; T.ctl.my=1; for(let k=0;k<300&&Math.hypot(M2.p.x-D.motion.p.x,M2.p.z-D.motion.p.z)>0.98;k++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M2.p.x,D.motion.p.z-M2.p.z); T.frame(1/60); } T.ctl.my=0; for(let k=0;k<40;k++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M2.p.x,D.motion.p.z-M2.p.z); T.frame(1/60); } }   // 순간이동 대신 걸어가서 붙음 (발이 따라오지 못해 늘어지는 것 방지)
      else if(g>330){ const M2=T.motion, D=T.dummy; T.ctl.yaw=Math.atan2(D.motion.p.x-M2.p.x,D.motion.p.z-M2.p.z);
        if(g===340){ T.core.st=100; T.ctl.chg=true; } if(g===370){ T.ctl.chg=false; T.ctl.chgRel=true; }   // 0.5초 (덜 모음)
        if(g===440){ T.core.st=100; D.core.st=100; D.motion.blkBreak=0; D.motion.stun=0; T.ctl.chg=true; } if(g===536){ T.ctl.chg=false; T.ctl.chgRel=true; } }   // 1.6초 (다 모음)
      if(g!==330) T.frame(1/60); }
    const R=T.robot, D=T.dummy, M=R.motion, cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov;
    let P, L;
    if(cm==='ring'){ const ch=R.nodes.chest; ch.updateMatrixWorld(true); const c=ch.localToWorld(new V(0,0.12,0.15)), n=new V(0,0,1).transformDirection(ch.matrixWorld); P=c.clone().addScaledVector(n,1.25).add(new V(0.35,0.25,0)); L=c.clone().add(new V(0,0.12,0)); }
    else { const mid=R.motion.p.clone().lerp(D.motion.p,0.5), yaw=M.yaw, sx=Math.cos(yaw), sz=-Math.sin(yaw), fw=new V(Math.sin(yaw),0,Math.cos(yaw)), k=cm==='cut'?1.9:2.5; P=new V(mid.x-sx*k-fw.x*0.6,1.45,mid.z-sz*k-fw.z*0.6); L=new V(mid.x,1.05,mid.z); }
    if(!S.cam||cm==='cut'||S.cm!==cm){ S.cam={p:P.clone(),l:L.clone()}; S.cm=cm; } S.cam.p.lerp(P,0.12); S.cam.l.lerp(L,0.12);
    if(cm==='ring'&&D) D.root.visible=false;   // 게이지를 앞에서 가까이 보려고 이때만 연습 로봇을 숨김
    cam.position.copy(S.cam.p); cam.fov=40; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(S.cam.l); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88); if(D) D.root.visible=true;
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const gimg=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    const A=M.atk; return {s,g:gimg,st:`f${f} 모음${M.chgC.toFixed(2)} 강공격${A&&A.strong?'O':'-'} AI 휘청${D.motion.stun>T.CLOCK.now?1:0}`}; },[f,every,sc[3]]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  labels.push(sc[2]); if(f%40===0) console.log(r.st); idx++;
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels));
console.log('frames',idx,'errors',errs.length); await browser.close();
