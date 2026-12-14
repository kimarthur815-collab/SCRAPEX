// 칼자국 가까이: 장갑을 다 뗀 연습 로봇의 팔꿈치(고무)를 기본베기로 — 칼이 박혀 멈추고, 찢긴 자국이 달아올랐다 식고 전선이 늘어진다
// 1) 시험으로 칼자국 자리를 찾고 2) 같은 장면을 그 자리를 보는 고정 카메라로 다시 찍는다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'gclose', DIR=JSON.parse(process.argv[3]||'[0,0]'), AZ=+(process.argv[4]||0.5); fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate((d)=>{ window.__DIST=d; },+(process.argv[5]||0.5)); await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  window.__setup=()=>{ const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
    const M=T.motion, D=T.dummy; Object.assign(T.ctl,{my:1}); for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>0.95;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<30;i++) T.frame(1/60);
    for(const p of [...D.plates]) if(p.parent) p.parent.remove(p); T.core.st=100; }; });
// 1) 시험
const spot=await page.evaluate((DIR)=>{ const T=window.__T, D=(window.__setup(),T.dummy); T.ctl.atkQ={x:DIR[0],y:DIR[1]};
  for(let f=0;f<40;f++){ T.frame(1/60); let g=null; D.root.traverse(o=>{ if(o.userData&&o.userData.ownMat&&!g) g=o; });
    if(g){ g.updateMatrixWorld(true); const c=g.userData.c.clone().applyMatrix4(g.matrixWorld), n=g.userData.n.clone().transformDirection(g.matrixWorld); return {f, c:c.toArray(), n:n.toArray()}; } }
  return null; },DIR);
console.log('spot',JSON.stringify(spot)); if(!spot){ await browser.close(); process.exit(1); }
// 2) 다시 찍기: 고정 카메라 (칼자국 바깥쪽에서 조금 옆·위로)
await page.evaluate(([DIR,spot,AZ])=>{ const T=window.__T, V=T.V; window.__setup(); const c=new V(...spot.c), n=new V(...spot.n); n.y=0; n.normalize();
  const dir=n.clone().applyAxisAngle(new V(0,1,0),AZ).add(new V(0,0.25,0)).normalize(); window.__cp=c.clone().addScaledVector(dir,+(window.__DIST||0.5)); window.__cl=c.clone().add(new V(0,0.02,0)); T.ctl.atkQ={x:DIR[0],y:DIR[1]}; },[DIR,spot,AZ]);
let idx=0;
for(let f=0; f<240; ){
  const step=f<44?1:2;
  const r=await page.evaluate((step)=>{ const T=window.__T, cam=T.camera; for(let i=0;i<step;i++) T.frame(1/60);
    const keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov; cam.position.copy(window.__cp); cam.fov=38; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(window.__cl); cam.updateMatrixWorld();
    T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.9); cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return s; },step);
  fs.writeFileSync(path.join(out,`${String(idx).padStart(4,'0')}_${step}.jpg`),Buffer.from(r.split(',')[1],'base64')); idx++; f+=step;
}
console.log('frames',idx,'errors',errs.length); await browser.close();
