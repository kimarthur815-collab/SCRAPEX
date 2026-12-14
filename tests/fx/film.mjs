// 비교 영상용 프레임: 스타일마다 [실제 속도 1.9~2.9초] + [4배 느리게 2.12~2.72초] (+ A 파란 불똥 느리게)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out='fxfilm'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#keys,#toast,#pad,#bJump,#heads,#hint').forEach(e=>e.style.display='none'); const T=window.__T; T.setRender(false); T.setView('play'); for(let i=0;i<30;i++) T.frame(1/60); });
const segs=[]; for(const s of ['A','B','C','D']){ segs.push({s,ember:'hot',t0:1.9,n:30,steps:2,dt:1/60,tag:'real'}); segs.push({s,ember:'hot',t0:2.12,n:72,steps:1,dt:1/120,tag:'slow'}); }
segs.push({s:'A',ember:'blue',t0:2.2,n:54,steps:1,dt:1/120,tag:'slowblue'});
let idx=0;
for(const g of segs){
  await page.evaluate(([s,e,t0])=>{ const T=window.__T; T.FX.style=s; T.FX.ember=e; T.resetAll(); T.setView('play'); const n=Math.round(t0*60); for(let i=0;i<n;i++) T.frame(1/60); },[g.s,g.ember,g.t0]);
  for(let k=0;k<g.n;k++){
    const r=await page.evaluate(([steps,dt])=>{ const T=window.__T; for(let i=0;i<steps;i++) T.frame(dt); const R=T.robot, V=T.V, res=[];
      const keep=T.camera.position.clone(), kq=T.camera.quaternion.clone();
      T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.9));
      const cp=R.root.localToWorld(new V(-1.5,1.5,2.4)), tp=R.root.localToWorld(new V(-0.25,1.25,0.35)); T.camera.position.copy(cp); T.camera.up.set(0,1,0); T.camera.lookAt(tp); T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.9));
      T.camera.position.copy(keep); T.camera.quaternion.copy(kq); return res; },[g.steps,g.dt]);
    const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r[0].split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_f.jpg`),Buffer.from(r[1].split(',')[1],'base64'));
    fs.appendFileSync(path.join(out,'list.txt'),`${nm} ${g.s} ${g.tag}\n`); idx++;
  }
  console.log('seg',g.s,g.tag,'done',idx);
}
console.log('frames',idx,'errors',errs.length);
await browser.close();
