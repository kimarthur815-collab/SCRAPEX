// 앉기 영상: 앉아서 다가가기 → 높게 오는 가로베기를 앉아 피함 → 앉아서 다리 베기 → 앉은 채 막기 → 앉은 채 점프 — 옆 카메라 + 게임 화면
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'crfilm', every=+(process.argv[3]||2), FILE=process.env.FILE||'robot.html'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('normal'); for(let i=0;i<60*3.2;i++) T.frame(1/60);
  const D=T.dummy; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.blk=false; c.crouch=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
  window.__S={cam:null}; });
const PH=[[0,'Ctrl 누르고 있기: 앉아서 천천히 다가감'],[200,'높게 오는 가로베기는 앉으면 머리 위로 지나감'],[420,'앉아서 베기: 낮게 가로베어 다리를 노림'],[560,'앉은 채로 막기'],[720,'앉은 채로 점프']];
const TOTAL=860; let idx=0; const labels=[];
for(let f=0; f<TOTAL; f+=every){
  const r=await page.evaluate(([f,every])=>{ const T=window.__T, S=window.__S, V=T.V, M=T.motion, D=T.dummy, DM=D.motion, c=D.motion.ctl;
    for(let i=0;i<every;i++){ const g=f+i, Dp=DM.p, d=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.ctl.mx=0; T.ctl.my=0; T.ctl.atkQ=null; T.ctl.blk=false; T.ctl.jumpQ=false;
      if(g<200){ T.ctl.crouch=g>=20; T.ctl.my=g>=50&&d>1.0?1:0; }
      else if(g<420){ T.ctl.crouch=true; if(g===230||g===330){ D.core.st=100; c.atkQ={x:g===230?1:-1,y:0}; } }
      else if(g<560){ T.ctl.crouch=true; if(g===440||g===500){ T.core.st=100; T.ctl.atkQ={x:0,y:0}; } }
      else if(g<720){ T.ctl.crouch=true; T.ctl.blk=g>=575&&g<700; if(g===600||g===655){ D.core.st=100; c.atkQ={x:0,y:g===600?-1:0}; } }
      else { T.ctl.crouch=g<780; if(g===770) T.ctl.jumpQ=true; }
      T.frame(1/60); }
    const R=T.robot, cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov;
    const mid=R.motion.p.clone().lerp(D.motion.p,0.5); if(!S.cam) S.cam=mid.clone(); S.cam.lerp(mid,0.08);
    const cc=S.cam, yaw=M.yaw, sx=Math.cos(yaw), sz=-Math.sin(yaw);
    cam.position.set(cc.x-sx*2.6, 1.25, cc.z-sz*2.6); cam.fov=42; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(cc.x,0.95,cc.z); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const gimg=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    const A=M.atk, DA=DM.atk; return {s,g:gimg,st:`f${f} 앉기${M.crW.toFixed(2)} 막기${M.blkW.toFixed(1)} 내베기${A?(A.bn?'닿음':A.ph):'-'} AI베기${DA?(DA.bn?'닿음':DA.ph):'-'}`}; },[f,every]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  labels.push(PH.filter(p=>p[0]<=f).pop()[1]); if(f%40===0) console.log(r.st); idx++;
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels));
console.log('frames',idx,'errors',errs.length); await browser.close();
