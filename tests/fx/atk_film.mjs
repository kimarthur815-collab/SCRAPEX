// 내려베기 영상용 프레임: [실제 속도] + [4배 느리게], 옆에서 · 게임 화면(뒤)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'atkfilm'; const dir=JSON.parse(process.argv[3]||'[0,0]'); const cam=JSON.parse(process.argv[4]||'[[-3.7,1.45,0.55],[0,1.27,0.35]]'); fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(process.env.FILE||'robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
const segs=[{tag:'real',n:30,steps:2,dt:1/60,lead:6},{tag:'slow',n:84,steps:1,dt:1/120,lead:12}];
let idx=0;
for(const g of segs){
  await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; if(T.setDummy) T.setDummy(false); T.resetAll(); T.setView('play'); for(let i=0;i<175;i++) T.frame(1/60); });
  for(let k=0;k<g.n;k++){
    const r=await page.evaluate(([steps,dt,press,dir,cam])=>{ const T=window.__T, V=T.V; if(press) T.ctl.atkQ={x:dir[0],y:dir[1]}; for(let i=0;i<steps;i++) T.frame(dt); const R=T.robot, res=[];
      const keep=T.camera.position.clone(), kq=T.camera.quaternion.clone();
      T.camera.position.copy(R.root.localToWorld(new V(...cam[0]))); T.camera.up.set(0,1,0); T.camera.lookAt(R.root.localToWorld(new V(...cam[1]))); T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.9));
      T.camera.position.copy(keep); T.camera.quaternion.copy(kq); T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.9));
      return res; },[g.steps,g.dt,k===g.lead,dir,cam]);
    const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r[0].split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r[1].split(',')[1],'base64'));
    fs.appendFileSync(path.join(out,'list.txt'),`${nm} ${g.tag}\n`); idx++;
  }
}
console.log('frames',idx,'errors',errs.length); await browser.close();
