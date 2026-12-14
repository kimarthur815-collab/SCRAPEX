// 다리 없이 기면서 베기: 앉은 채로 한 번, 연습 로봇 쪽으로 기어가며 여러 번 — 칼끝 최저 높이·맞힌 것 기록 + 옆 카메라 영상
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'cratk', total=+(process.argv[3]||600), every=+(process.argv[4]||2), FILE=process.env.FILE||'robot.html'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); for(let i=0;i<100;i++) T.frame(1/60);
  window.__log=[]; window.__a=null; window.__cam=null; });
let idx=0;
for(let f=0; f<total; f+=every){
  const r=await page.evaluate(([f,every])=>{ const T=window.__T, V=T.V, M=T.motion, K=T.robot.katana;
    for(let i=0;i<every;i++){ const g=f+i, D=T.dummy;
      if(D){ const Dp=D.motion.p; T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); const dd=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); T.ctl.my=g>=40&&dd>0.9?1:0; }
      const D2=T.dummy, dd2=D2?Math.hypot(M.p.x-D2.motion.p.x,M.p.z-D2.motion.p.z):9; if(g===10||(g>=60&&!M.atk&&dd2<=0.97&&g-(window.__lastA||0)>=42)){ T.core.st=100; T.ctl.atkQ={x:0,y:0}; window.__lastA=g; }
      T.frame(1/60);
      const A=M.atk; if(A&&!window.__a) window.__a={t:g,minTip:9,maxH:-9,ev:null,mode:M.mode,lean:0};
      if(window.__a){ const w=window.__a; K.g.updateMatrixWorld(true); const tip=new V(0,0.72,0).applyMatrix4(K.g.matrixWorld), hilt=new V(0,0,0).applyMatrix4(K.g.matrixWorld);
        w.minTip=Math.min(w.minTip,tip.y,hilt.y); w.maxH=Math.max(w.maxH,hilt.y); if(A&&A.bn&&!w.ev) w.ev='막힘'; if(A&&A.cut&&A.cut.size) w.ev='잘림';
        const up=new V(0,1,0).transformDirection(T.robot.nodes.chest.matrixWorld); w.lean=Math.max(w.lean,Math.acos(Math.min(1,up.y)));
        if(!A){ window.__log.push(`f${w.t} ${w.mode} 칼끝 최저 ${w.minTip.toFixed(3)} 손 최고 ${w.maxH.toFixed(2)} ${w.ev||'안 닿음'} 가슴기울기 ${(w.lean*57.3).toFixed(0)}°`); window.__a=null; } } }
    const cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov, R=T.robot, D=T.dummy;
    const mid=D?R.motion.p.clone().lerp(D.motion.p,0.45):R.motion.p.clone(); if(!window.__cam) window.__cam=mid.clone(); window.__cam.lerp(mid,0.1);
    const c=window.__cam, yaw=M.yaw, sx=Math.cos(yaw), sz=-Math.sin(yaw);
    const cy2=yaw+(window.__CAMA??0.9); cam.position.set(c.x+Math.sin(cy2)*2.2, 1.05, c.z+Math.cos(cy2)*2.2); cam.fov=42; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(c.x,0.45,c.z); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const g=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    return {s,g}; },[f,every]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64')); idx++;
}
console.log((await page.evaluate(()=>window.__log)).join('\n')); console.log('frames',idx,'errors',errs.length); await browser.close();
