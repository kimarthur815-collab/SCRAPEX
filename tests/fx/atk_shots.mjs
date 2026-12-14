// 한 손 공격 방향별로 찍기: 준비 끝 · 베는 중 · 끝 · 되돌림
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'atkshots'; const dirs=JSON.parse(process.argv[3]||'[[0,0]]'); const frames=JSON.parse(process.argv[4]||'[6,10,13,15,21]');
const cams=JSON.parse(process.argv[5]); const W=+(process.argv[6]||560), H=+(process.argv[7]||560); const walk=+(process.argv[8]||0);
fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:W,height:H} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
for(const [dx,dy] of dirs){
  const res=await page.evaluate(([dx,dy,frames,cams,walk])=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.setView('play');
    T.ctl.mx=0; T.ctl.my=0; for(let i=0;i<175;i++) T.frame(1/60);
    if(walk){ T.ctl.my=walk; for(let i=0;i<40;i++) T.frame(1/60); }
    T.ctl.atkQ={x:dx,y:dy}; let f=0; const shots=[];
    for(const fr of frames){ while(f<fr){ T.frame(1/60); f++; } const R=T.robot, imgs=[];
      const keep=T.camera.position.clone(), kq=T.camera.quaternion.clone();
      for(const c of cams){ if(c==='game'){ T.camera.position.copy(keep); T.camera.quaternion.copy(kq); } else { T.camera.position.copy(R.root.localToWorld(new V(...c[0]))); T.camera.up.set(0,1,0); T.camera.lookAt(R.root.localToWorld(new V(...c[1]))); }
        T.camera.updateMatrixWorld(); T.render(); imgs.push(T.renderer.domElement.toDataURL('image/jpeg',0.9)); }
      T.camera.position.copy(keep); T.camera.quaternion.copy(kq);
      shots.push({f:fr, ph:T.motion.atk?T.motion.atk.ph:'-', imgs}); }
    return shots; },[dx,dy,frames,cams,walk]);
  for(const s of res) s.imgs.forEach((d,i)=>fs.writeFileSync(path.join(out,`d${dx}_${dy}_f${String(s.f).padStart(2,'0')}_c${i}.jpg`),Buffer.from(d.split(',')[1],'base64')));
  console.log('dir',dx,dy, res.map(s=>s.f+':'+s.ph).join(' '));
}
console.log('errors',errs.length); await browser.close();
