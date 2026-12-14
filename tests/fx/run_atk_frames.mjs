import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out='runatk'; fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:420,height:460} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
const res=await page.evaluate(()=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1,run:true}); for(let i=0;i<60;i++) T.frame(1/60); T.ctl.atkQ={x:0,y:0}; const imgs=[];
  for(let f=0;f<=9;f++){ if(f) T.frame(1/60); const R=T.robot; T.camera.position.copy(R.root.localToWorld(new V(-2.4,1.2,0.6))); T.camera.up.set(0,1,0); T.camera.lookAt(R.root.localToWorld(new V(0,1.0,0.1))); T.camera.updateMatrixWorld(); T.render(); imgs.push(T.renderer.domElement.toDataURL('image/jpeg',0.9)); }
  return imgs; });
res.forEach((d,i)=>fs.writeFileSync(path.join(out,`f${i}.jpg`),Buffer.from(d.split(',')[1],'base64')));
await browser.close();
