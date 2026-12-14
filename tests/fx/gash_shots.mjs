// 칼자국(찢김) 확인: 연습 로봇 앞에서 베다가 칼이 박히면, 그 자국을 가까이서 (막 생겼을 때 · 식은 뒤) 찍는다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'gash', want=+(process.argv[3]||3), FILE=process.env.FILE||'robot.html'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:480} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1}); for(let i=0;i<110;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<20;i++) T.frame(1/60); });
const shot=async(nm,close)=>{ const r=await page.evaluate((close)=>{ const T=window.__T, V=T.V, cam=T.camera, g=close?window.__g:null; const keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov;
    let c=null, n=null; if(g){ g.mesh.updateMatrixWorld(true); c=g.mesh.userData.c.clone().applyMatrix4(g.mesh.matrixWorld); n=g.mesh.userData.n.clone().transformDirection(g.mesh.matrixWorld); }
    if(c){ cam.position.copy(c).addScaledVector(n,0.24).add(new V(0,0.03,0)); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld(); }
    T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.9);
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return s; }, close);
  fs.writeFileSync(path.join(out,nm+'.jpg'),Buffer.from(r.split(',')[1],'base64')); };
const DIRS=[[0,0],[0,-1],[0,1],[1,0],[-1,0],[0,0],[0,1],[0,-1]];
let got=0;
for(let k=0;k<DIRS.length&&got<want;k++){
  const ev=await page.evaluate((dir)=>{ const T=window.__T, M=T.motion, D=T.dummy; if(!D) return null; const Dp=D.motion.p;
    T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); for(let i=0;i<20;i++) T.frame(1/60);
    T.core.st=100; T.ctl.atkQ={x:dir[0],y:dir[1]};
    const before=new Set(); D.root.traverse(o=>{ if(o.userData&&o.userData.ownMat) before.add(o.uuid); });
    for(let f=0;f<40;f++){ T.frame(1/60); let g=null; D.root.traverse(o=>{ if(o.userData&&o.userData.ownMat&&!before.has(o.uuid)) g=o; });
      if(g){ window.__g={mesh:g}; let p=g.parent; while(p&&!(p.isGroup&&p.name)) p=p.parent; return {f, node:p?p.name:'?', kind:g.parent.userData.kind, len:g.geometry.attributes.position.count}; } }
    for(let i=0;i<30;i++) T.frame(1/60); return null; }, DIRS[k]);
  if(!ev){ console.log('dir',DIRS[k],'칼자국 없음'); continue; }
  console.log('dir',DIRS[k],JSON.stringify(ev));
  for(let i=0;i<4;i++) await page.evaluate(()=>window.__T.frame(1/60));
  await shot(`g${got}_hot`,true);
  await page.evaluate(()=>{ for(let i=0;i<150;i++) window.__T.frame(1/60); });
  await shot(`g${got}_cool`,true); await shot(`g${got}_wide`,false);
  got++;
}
console.log('errors',errs.length); await browser.close();
