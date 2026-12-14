// 튕김·칼자국·잘림 영상: 연습 로봇을 보며 계속 베기 (옆 카메라 + 게임 화면)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'bncfilm', total=+(process.argv[3]||600), every=+(process.argv[4]||2), dtS=+(process.argv[5]||60); fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1}); for(let i=0;i<100;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<15;i++) T.frame(1/60); window.__k=0; window.__cam=null; });
const DIRS=[[0,0],[0,-1],[0,1],[0,0],[0,-1],[0,1],[0,0],[0,-1],[0,0],[0,1],[0,-1],[0,0],[0,1],[0,-1]];
let idx=0;
for(let f=0; f<total; f+=every){
  const r=await page.evaluate(([f,every,DIRS,dtS])=>{ const T=window.__T, V=T.V, M=T.motion;
    for(let i=0;i<every;i++){ const g=f+i; const D=T.dummy;
      if(D){ const Dp=D.motion.p, dd=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.ctl.my=dd>0.85&&D.motion.mode!=='none'?1:0; }   // 연습 로봇을 보고, 멀어지면 다가감
      if(g%34===0&&T.ctl.my===0){ const d=DIRS[(window.__k++)%DIRS.length]; T.core.st=Math.max(T.core.st,40); T.ctl.atkQ={x:d[0],y:d[1]}; }
      T.frame(1/dtS); }
    const R=T.robot, Dm=T.dummy, mid=Dm?R.motion.p.clone().add(Dm.motion.p).multiplyScalar(0.5):R.motion.p.clone();
    if(!window.__cam) window.__cam=mid.clone(); window.__cam.lerp(mid,0.08);
    const c=window.__cam, keep=T.camera.position.clone(), kq=T.camera.quaternion.clone();
    const yaw=M.yaw, sx=Math.cos(yaw), sz=-Math.sin(yaw);   // 로봇 오른쪽에서 (두 로봇을 옆에서)
    T.camera.position.set(c.x-sx*3.1, 1.45, c.z-sz*3.1); T.camera.up.set(0,1,0); T.camera.lookAt(c.x,1.0,c.z); T.camera.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    T.camera.position.copy(keep); T.camera.quaternion.copy(kq); T.camera.updateMatrixWorld(); T.render(); const g=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    const A=M.atk; return {s,g,st:`f${f} ${A?(A.bn?'막힘':A.cut?'잘림':A.ph):'-'} ${Dm?Dm.motion.mode:'-'}`}; },[f,every,DIRS,dtS]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  if(f%60===0) console.log(r.st); idx++;
}
console.log('frames',idx,'errors',errs.length); await browser.close();
